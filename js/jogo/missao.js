// Orca.ml: uma missão inteira em tela focada.
// Abertura (o caso na placa-diagrama do convés) → etapas → caso novo (transferência) → regra para o diário → comemoração.
// Uma voz por vez: quem fala está no lado, com o balão apontando para ele; o retorno de certo/errado sai desse balão,
// e a própria alternativa fica marcada (✓ verde-água / × âmbar). Quem é citado no enunciado aparece em miniatura.
import { t, tx, L } from './i18n.js';
import { h, rico, anunciar, limpar, retrato, nomeCurto, citados, fala } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { orcaViva, placaViva } from './mascote.js';
import { diagramaMundo, orcaMini } from './diagramas.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada, feitasNoMundo } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const XP_ETAPA = 10, XP_TRANSF = 20, XP_MISSAO = 25;

// o que cada um diz ao abrir o caso (sempre na 1ª pessoa)
const DIZ_ABERTURA = {
  orca: [['Eu acompanho você neste caso. Leia com calma: tudo o que precisa está na placa.', 'I\'ll walk you through this case. Read calmly: everything you need is on the plate.'],
    ['Este eu conheço bem. Olhe o desenho primeiro, depois o texto.', 'I know this one well. Look at the drawing first, then the text.'],
    ['Respire. Eu fico aqui do lado e falo quando você precisar.', 'Breathe. I\'ll stay right here and speak up when you need me.']],
  dani: [['Fui eu que montei isso, e acho que está certo. Me ajuda a conferir?', 'I set this up, and I think it\'s right. Can you help me check?'],
    ['Tenho uma ideia para este caso. Quero ver se ela aguenta suas perguntas.', 'I have an idea for this case. I want to see if it survives your questions.'],
    ['Estou com pressa de pôr no ar. Me segura se eu estiver errando?', 'I\'m in a hurry to ship this. Will you stop me if I\'m wrong?']],
  ilha: [['Eu só aprovo com evidência. Me mostre o número antes da opinião.', 'I only approve with evidence. Show me the number before the opinion.'],
    ['Já vi esse filme acabar mal. Quero entender o que você faria no meu lugar.', 'I\'ve seen this end badly before. I want to know what you\'d do in my place.'],
    ['O caso é sério. Vamos com calma, um passo de cada vez.', 'This case is serious. Let\'s go slowly, one step at a time.']],
};

export function telaMissao(C, raiz, id) {
  const mi = C.missoes[id];
  if (!mi || !liberada(C, id)) { location.hash = '#/'; return; }
  const mundo = C.mundos[mi.mundo - 1];
  const posNoMundo = mundo.missoes.indexOf(id) + 1;
  const reg = E.missao(id);
  const passos = ['abertura', ...mi.etapas.map((_, i) => i), 'transf', 'regra'];
  const total = passos.length;
  let passo = Math.min(reg.passo || 0, total - 1);
  const retomou = passo > 0;
  const ganhasAntes = idsGanhas(C, E.estado());
  let xpGanho = 0;
  const F = abrirFoco(raiz, {});
  F.contar(0, 0);

  // ---------- o lado: quem fala (placa viva) e o balão apontando para ele ----------
  const apresentador = ['dani', 'ilha'].includes(mi.quem) ? mi.quem : 'orca';
  const placas = { orca: orcaViva({ classe: 'no-palco' }) };
  if (apresentador !== 'orca') placas[apresentador] = placaViva(apresentador, { classe: 'no-palco' });
  let falante = 'orca';
  const balaoQuem = h('p', { class: 'balao-quem' });
  const balaoCorpo = h('div', { class: 'balao-corpo' });
  const balao = h('div', { class: 'balao balao-ponta', role: 'status' }, balaoQuem, balaoCorpo);
  const figura = h('div', { class: 'lado-figura' });
  const base = h('div', { class: 'lado-base' }, balao, figura);
  const termos = h('div', { class: 'termos-lado' });
  const naCena = h('div', { class: 'na-cena' });
  F.lado.append(base, naCena, termos);
  const quemFala = q => {
    falante = placas[q] ? q : 'orca';
    figura.replaceChildren(placas[falante].el);
    balaoQuem.textContent = nomeCurto(falante);
    base.className = `lado-base fala-${falante}`;
  };
  const reagir = tipo => placas[falante].reagir(tipo);
  const dizer = (...conteudo) => { limpar(balaoCorpo).append(...conteudo.map(c => typeof c === 'string' ? h('p', {}, c) : c?.pt || c?.en ? rico(c) : c)); };

  // "Palavras do caso": só os termos que aparecem nesta etapa, numa gaveta recolhida
  const palavras = (...textos) => {
    limpar(termos);
    const tudo = textos.map(x => typeof x === 'string' ? x : JSON.stringify(x || '')).join(' ').toLowerCase();
    const lista = (mi.termos || []).filter(tm => tudo.includes(tx(tm.t).toLowerCase()) || tx(tm.t).toLowerCase().split(/\s+/).filter(p => p.length > 4).some(p => tudo.includes(p)));
    if (!lista.length) return;
    termos.append(h('details', { class: 'gaveta-termos' }, h('summary', {}, L('Palavras desta etapa', 'Words in this step'), h('span', { class: 'gt-n' }, ` (${lista.length})`)),
      h('dl', { class: 'nota-termos' }, lista.map(tm => h('div', { class: 'etiqueta' }, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span')))))));
  };

  // a simulação avisa quando roda: a Orca comemora ou pensa junto (o painel de metas já mostra os números)
  F.corpo.addEventListener('sim-rodou', e => {
    if (e.detail.ok) { dizer(L('Fechou! Todas as metas acesas. Pode verificar.', 'Done! Every goal lit. You can check.')); reagir('feliz'); }
    else { dizer(L(`${e.detail.faltam} ${e.detail.faltam === 1 ? 'meta ficou âmbar' : 'metas ficaram âmbar'}. Que controle mexe nela, e o que ele piora do outro lado?`, `${e.detail.faltam} goal${e.detail.faltam === 1 ? ' is' : 's are'} amber. Which control moves it, and what does it make worse on the other side?`)); reagir('pensa'); }
  });
  ev('licao_inicio', { licao: id });

  const kicker = extra => h('p', { class: 'kicker' }, `${t('mundo', { n: mundo.numero })} · `, h('span', { lang: 'en' }, mundo.nome), ` · ${L('missão', 'mission')} ${posNoMundo}/${mundo.missoes.length}${extra ? ` · ${extra}` : ''}`);
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);
  // elenco em cena: quem o enunciado cita aparece em miniatura, com o nome
  const elenco = (...textos) => {
    const q = citados(...textos);
    if (!q.length) return null;
    return h('div', { class: 'elenco' }, q.map(k => h('figure', { class: `elenco-mini el-${k}` }, retrato(k, 'mini'), h('figcaption', {}, nomeCurto(k), h('small', {}, k === 'dani' ? L('a proposta é dela', 'her proposal') : L('quer evidência', 'wants evidence'))))));
  };

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total);
    som.pagina();
    const p = passos[passo];
    if (p === 'abertura') return abertura();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  const palco = raiz.querySelector('.palco');
  function abertura() {
    palco?.classList.add('em-abertura');
    quemFala(apresentador);
    palavras(mi.abertura, mi.ideia);
    // quem o caso cita (além de quem apresenta) entra na cena, ao lado da placa principal
    const outros = citados(mi.abertura, mi.ideia).filter(k => k !== apresentador);
    limpar(naCena).append(...outros.map(k => h('figure', { class: `elenco-mini el-${k}` }, retrato(k, 'mini'), h('figcaption', {}, nomeCurto(k), h('small', {}, k === 'dani' ? L('aprendiz da estação', 'station apprentice') : L('chefe de operações', 'head of operations'))))));
    limpar(F.corpo).append(
      kicker(mi.desafio ? t('desafioAto') : ''),
      h('h1', { tabindex: '-1' }, tx(mi.titulo)),
      h('section', { class: 'vigia caso' },
        h('div', { class: 'vigia-diagrama' }, diagramaMundo(mundo.numero)),
        rico(mi.abertura, 'div', { class: 'caso-texto' }),
        h('div', { class: 'caso-ideia' }, h('p', { class: 'caso-ideia-rot' }, L('A ideia deste caso', 'The idea in this case')), rico(mi.ideia, 'div'))),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    const frases = DIZ_ABERTURA[apresentador];
    dizer(retomou && passo === 0 ? L('Você parou aqui da última vez. Eu guardei o lugar.', 'You stopped here last time. I kept your place.') : L(...frases[(posNoMundo - 1) % frases.length]));
    reagir(null);
    limpar(F.botoes).append(botao(t('comecarMissao'), 'primario', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    palco?.classList.remove('em-abertura');
    limpar(naCena);
    quemFala('orca');
    reagir(null);
    palavras(ex.enunciado, ex.apoio, ex.opcoes, ex.contexto, ex.itens);
    const x = montarExercicio(ex);
    let pista = 0, demo = false, resolvido = false, certeza = null;
    const npistas = (ex.pistas || []).length;
    // a certeza: pedida em toda etapa (menos na simulação e no caso novo), antes de verificar
    const pedeCerteza = !transf && ex.tipo !== 'sim';
    const certezaEl = pedeCerteza ? h('div', { class: 'certeza', role: 'radiogroup', 'aria-labelledby': `cz-rot-${indice}` },
      h('p', { class: 'cz-rot', id: `cz-rot-${indice}` }, L('Minha certeza', 'How sure I am')),
      h('div', { class: 'cz-chave' }, [1, 2, 3].map(n => { const idc = `cz-${indice}-${n}`; const r = h('input', { type: 'radio', name: `certeza-${indice}`, id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; atualizar(); } }); return h('label', { for: idc, class: 'cz' }, r, h('span', {}, t(`certeza${n}`))); }))) : null;
    limpar(F.corpo).append(
      transf ? h('p', { class: 'kicker' }, `${t('casoNovo')} · ${L('outro sistema, a mesma ideia', 'another system, the same idea')}`) : kicker(L(`etapa\u00a0${indice + 1}\u00a0de\u00a0${mi.etapas.length}`, `step\u00a0${indice + 1}\u00a0of\u00a0${mi.etapas.length}`)),
      h('div', { class: 'pergunta-cab' }, h('h1', { tabindex: '-1' }, tx(ex.enunciado)), elenco(ex.enunciado, ex.apoio)),
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      (ex.contexto || []).map(contexto),
      h('div', { class: 'vigia resposta' }, x.el, certezaEl),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    dizer(ex.fala || (transf ? L('Caso novo: outro sistema, a mesma ideia. Desta vez eu não mostro o raciocínio antes.', 'New case: another system, the same idea. This time I won\'t show the reasoning first.')
      : ex.tipo === 'sim' ? L('Mexa nos controles e veja o desenho mudar. Quando quiser, rode a simulação: as metas acendem do lado.', 'Move the controls and watch the drawing change. When you\'re ready, run the simulation: the goals light up beside it.')
        : pedeCerteza ? L('Escolha com calma e diga quanta certeza você tem. Errar aqui não custa nada.', 'Choose calmly and say how sure you are. Getting it wrong here costs nothing.')
          : L('Escolha com calma; dá para tentar de novo.', 'Take your time; you can try again.')));

    const rotDica = () => pista === 0 ? t('pedirDica') : pista < npistas ? L('Mais uma dica', 'Another hint') : t('exemplo');
    const bDica = botao(t('pedirDica'), 'secundario', () => {
      if (resolvido) return;
      if (pista < npistas) {
        pista++;
        dizer(h('p', { class: 'balao-dica' }, L(`Dica ${pista} de ${npistas}`, `Hint ${pista} of ${npistas}`)), ex.pistas[pista - 1]);
        reagir('pensa');
      } else {
        demo = true;
        dizer(h('p', { class: 'balao-tit' }, t('exemplo')), ex.explica);
        bDica.disabled = true;
      }
      bDica.textContent = rotDica();
      anunciar(balaoCorpo.textContent);
    });
    if (!npistas && !ex.explica) bDica.hidden = true;
    const bVer = botao(t('verificar'), 'primario verificar', conferir);
    const atualizar = () => {
      const pronto = x.pronto() && (!pedeCerteza || certeza);
      bVer.setAttribute('aria-disabled', String(!pronto));
      bVer.classList.toggle('apagado', !pronto);
    };
    F.corpo.addEventListener('change', atualizar);
    F.corpo.addEventListener('input', atualizar);
    F.corpo.addEventListener('sim-rodou', atualizar);
    atualizar();
    limpar(F.botoes).append(bDica, bVer);
    focarTitulo();

    function conferir() {
      if (resolvido) return;
      const r = x.conferir();
      if (r.vazio || (pedeCerteza && !certeza)) {
        const msg = r.vazio || L('Antes de verificar, marque quanta certeza você tem.', 'Before checking, mark how sure you are.');
        dizer(h('div', { class: 'retorno aviso' }, h('p', { class: 'retorno-tit' }, msg)));
        reagir('pensa'); anunciar(msg);
        return;
      }
      const chave = `${id}.${transf ? 'T' : indice + 1}`;
      ev('resposta', { licao: id, exercicio: chave, acertou: !!r.ok, detalhe: r.detalhe });
      if (pedeCerteza && certeza) E.registrarPrevisao(id, indice, { certeza, acertou: !!r.ok });
      x.marcar(r);
      const calibra = certeza === 3 ? h('p', { class: 'calibra' }, t(r.ok ? 'calibrou' : 'surpresa')) : null;
      if (r.ok) {
        resolvido = true;
        x.travar();
        certezaEl?.querySelectorAll('input').forEach(i => { i.disabled = true; });
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista, demo, transf });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        dizer(h('div', { class: 'retorno ok' }, h('p', { class: 'retorno-tit' }, t('certo')),
          ex.falaOk ? rico(ex.falaOk) : null, calibra, r.porque ? rico(r.porque) : null, rico(ex.explica)));
        reagir('feliz'); som.certo();
        limpar(F.botoes).append(botao(t('seguir'), 'primario', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        mostrarBalao();
        anunciar(`${t('certo')} ${balaoCorpo.textContent}`);
      } else {
        if (r.porque || r.msg) E.registrarErro(id, r.detalhe || '');
        const dica = pista === 0 && npistas ? (pista = 1, ex.pistas[0]) : null;
        dizer(h('div', { class: 'retorno nao' }, h('p', { class: 'retorno-tit' }, r.quase ? t('quase') : t('ainda')),
          calibra, r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null,
          dica ? [h('p', { class: 'balao-dica' }, L(`Dica 1 de ${npistas}`, `Hint 1 of ${npistas}`)), rico(dica)] : h('p', { class: 'small' }, L('Mude a resposta e verifique de novo.', 'Change your answer and check again.'))));
        bDica.textContent = rotDica();
        reagir('murcha'); som.erro();
        mostrarBalao();
        anunciar(balaoCorpo.textContent);
      }
    }
  }

  // no celular o balão fica abaixo da pergunta: rola até ele, acima do piso de botões
  function mostrarBalao() {
    if (!matchMedia('(max-width: 760px)').matches) return;
    balao.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function regra() {
    quemFala('orca');
    limpar(termos);
    limpar(F.corpo).append(kicker(), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'lamina-regra' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    dizer(L('Esta eu gravo no diário de bordo. Você vai precisar dela lá embaixo.', 'I\'m engraving this one in the logbook. You\'ll need it further down.'));
    reagir('feliz');
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'primario', concluir));
    focarTitulo();
  }

  // a comemoração: a parada do convés acende no mapa e a Orca diz o que você acabou de fazer
  function concluir() {
    const primeira = !E.estado().missoes[id]?.concluida;
    E.concluirMissao(id);
    if (primeira) { xpGanho += XP_MISSAO; E.ganharXp(XP_MISSAO); }
    ev('licao_fim', { licao: id });
    F.progresso(1);
    som.fim();
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const idx = C.ordem.indexOf(id);
    const prox = C.ordem[idx + 1];
    const projetoAberto = !prox && C.projeto;
    const feitas = feitasNoMundo(mundo), n = mundo.missoes.length;
    const fechou = feitas === n;
    limpar(termos);
    quemFala('orca');
    // a trilha dos 12 conveses; a deste mundo acende (e as missões dele, uma a uma)
    const trilha = h('ol', { class: 'fim-trilha', 'aria-hidden': 'true' }, C.mundos.map(m => {
      const f = feitasNoMundo(m), atual = m.numero === mundo.numero;
      return h('li', { class: `${f === m.missoes.length ? 'acesa' : f ? 'meio' : ''}${atual ? ' atual' : ''}` }, h('b', {}, String(m.numero).padStart(2, '0')),
        atual ? h('span', { class: 'fim-aqui' }, orcaMini()) : null);
    }));
    const leds = h('p', { class: 'fim-leds' }, h('span', { class: 'visualmente-oculto' }, L(`${feitas} de ${n} missões do mundo ${mundo.numero}`, `${feitas} of ${n} missions in world ${mundo.numero}`)),
      mundo.missoes.map((mid, i) => h('i', { class: `${E.estado().missoes[mid]?.concluida ? 'on' : ''}${mid === id ? ' agora' : ''}`, 'aria-hidden': 'true' }, String(i + 1))));
    const dom = [L('Você usou o raciocínio pronto em alguma etapa: da próxima vez, tente sem ele.', 'You used the ready-made reasoning somewhere: next time, try without it.'),
      L('Você resolveu as etapas sem ver o raciocínio pronto.', 'You solved the steps without seeing the ready-made reasoning.'),
      L('Você resolveu tudo e ainda levou a ideia para um caso novo, sem ajuda.', 'You solved everything and carried the idea into a new case, without help.')][d - 1];
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('p', { class: 'kicker' }, `${t('mundo', { n: mundo.numero })} · `, h('span', { lang: 'en' }, mundo.nome)),
      h('h1', { tabindex: '-1' }, t('fimTitulo')),
      h('section', { class: `vigia fim-placa${fechou ? ' fechou' : ''}` },
        h('p', { class: 'fim-missao' }, tx(mi.titulo)), leds, trilha,
        h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.')),
        h('p', { class: 'fim-dominio' }, h('span', { class: 'fim-pips', 'aria-hidden': 'true' }, [1, 2, 3].map(k => h('i', { class: k <= d ? 'on' : '' }))), dom)),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }),
      // convés fechado: a equipe aparece para comemorar junto
      fechou ? h('div', { class: 'fim-equipe' },
        fala('ilha', 'feliz', h('p', {}, L(`Convés ${mundo.nome} conferido. Do jeito que você fez, eu assino.`, `${mundo.nome} deck checked. The way you did it, I would sign off.`))),
        fala('dani', 'feliz', h('p', {}, mundo.numero < C.mundos.length ? L('Copiei a regra no meu caderno. Bora para o próximo convés?', 'I copied the rule into my notebook. On to the next deck?') : L('Os doze conveses acesos! Agora é o Rota v4.', 'All twelve decks lit! Now it is Rota v4.')))) : null,
      avisoNovas(novas)));
    const regraTx = String(tx(mi.regra)).replace(/\*\*|`/g, '');
    const regraCurta = regraTx;
    dizer(fechou ? L(`O convés ${mundo.nome} está completo: a parada ${String(mundo.numero).padStart(2, '0')} acendeu no mapa!`, `The ${mundo.nome} deck is complete: stop ${String(mundo.numero).padStart(2, '0')} lit up on the map!`)
      : L(`Missão ${posNoMundo} de ${n} do convés ${mundo.nome} feita. Faltam ${n - feitas} para a parada acender.`, `Mission ${posNoMundo} of ${n} on the ${mundo.nome} deck done. ${n - feitas} more for the stop to light up.`),
    h('p', { class: 'balao-regra' }, L('Gravei no diário: ', 'Logged: '), h('q', {}, regraCurta)));
    reagir('feliz');
    limpar(F.botoes).append(
      botao(t('paraEstante'), 'secundario', () => { location.hash = '#/'; }),
      prox ? botao(t('proxima'), 'primario', () => { location.hash = `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'primario', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''} ${balaoCorpo.textContent}`);
  }

  ir(passo);
}

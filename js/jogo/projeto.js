// Orca.ml: projeto final. O Rota v4 no ar, do contrato ao incidente, decisão por decisão, diante da Comandante Ilha.
// Nota de 0 a 100 dividida em dimensões (com peso); cada decisão essencial pede pelo menos metade dos pontos dela;
// uma escolha crítica (que põe a operação em risco grave) reprova sozinha. Dá para refazer; vale a melhor nota aprovada.
// Aprovado, entra em missoes['projeto-final'] = { concluida, nota } (o banco confere no certificado).
import { t, tx, L } from './i18n.js';
import { h, rico, anunciar, limpar, nomeCurto } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { placaViva } from './mascote.js';
import { diagramaProjeto, assinaturaIlha } from './diagramas.js';
import { montarSala } from './sala.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const maxDe = d => Math.max(...d.opcoes.map(o => o.pontos));

// Avaliação pura (também usada pelos testes): nota por dimensão, essenciais, críticas e aprovação
export function avaliarProjeto(P, escolhas) {
  const dims = (P.dimensoes || []).map(dm => {
    const ds = P.decisoes.filter(d => d.dimensao === dm.id);
    const max = ds.reduce((s, d) => s + maxDe(d), 0);
    const tem = ds.reduce((s, d) => s + d.opcoes[escolhas[P.decisoes.indexOf(d)]].pontos, 0);
    return { ...dm, pontos: max ? Math.round(tem / max * dm.peso) : 0 };
  });
  const nota = dims.length ? dims.reduce((s, d) => s + d.pontos, 0) : P.decisoes.reduce((s, d, k) => s + d.opcoes[escolhas[k]].pontos, 0);
  const criticas = P.decisoes.filter((d, k) => d.opcoes[escolhas[k]].critica);
  const essFalhas = (P.essenciais || []).map(id => P.decisoes.find(d => d.id === id)).filter(Boolean)
    .filter(d => d.opcoes[escolhas[P.decisoes.indexOf(d)]].pontos * 2 < maxDe(d));
  return { nota, dims, criticas, essFalhas, aprovado: nota >= P.minimo && !criticas.length && !essFalhas.length };
}

// um mostrador redondo: o anel acende na fração (verde-água cheio, âmbar parcial; apagado antes de ter valor)
export function mostrador(rot, valor, max, { grande = false, sub = '', peso = false } = {}) {
  // peso: antes de avaliar, o anel mostra quanto a dimensão vale do total de 100 (gelo, não é nota)
  const frac = peso ? max / 100 : valor == null ? 0 : Math.max(0, Math.min(1, valor / max));
  const est = peso ? 'peso' : valor == null ? 'apagado' : frac >= .999 ? 'cheio' : frac >= .5 ? 'parcial' : 'baixo';
  const anel = h('span', { class: 'dial-anel', 'aria-hidden': 'true' }, h('b', {}, valor == null ? String(max) : String(valor)), h('small', {}, valor == null ? L('de 100', 'of 100') : `/${max}`));
  anel.style.setProperty('--p', String(Math.round(frac * 100)));
  return h('li', { class: `dial ${est}${grande ? ' grande' : ''}` }, anel, h('span', { class: 'dial-rot' }, rot, sub ? h('small', {}, sub) : null),
    h('span', { class: 'visualmente-oculto' }, valor == null ? `: ${max} ${L('pontos', 'points')}` : `: ${valor} ${L('de', 'of')} ${max}`));
}

export function telaProjeto(C, raiz) {
  const P = C.projeto;
  if (totalFeitas(C) < C.ordem.length) { location.hash = '#/'; return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  raiz.querySelector('.palco')?.classList.add('palco-projeto');
  // no projeto final a Comandante Ilha é quem está em cena: ela pergunta, ela avalia e ela assina
  const ilha = placaViva('ilha', { classe: 'no-palco' });
  const balaoCorpo = h('div', { class: 'balao-corpo' });
  const balao = h('div', { class: 'balao balao-ponta', role: 'status' }, h('p', { class: 'balao-quem' }, nomeCurto('ilha')), balaoCorpo);
  F.lado.append(h('div', { class: 'lado-base fala-ilha' }, balao, h('div', { class: 'lado-figura' }, ilha.el)));
  // o lugar do projeto: a ponte de comando, com o mar do último convés e um LED por decisão
  const sala = montarSala(raiz, F, { numero: 12, nome: '', rotulo: L('Ponte de comando · projeto final', 'Command bridge · final project'), passos: P.decisoes.length });
  const dizer = (...k) => limpar(balaoCorpo).append(...k.map(x => typeof x === 'string' ? h('p', {}, x) : x));
  const escolhas = [];
  const antes = idsGanhas(C, E.estado());
  const dimNome = id => tx((P.dimensoes || []).find(d => d.id === id)?.nome) || id;
  let i = -1;
  const focar = () => { F.corpo.querySelector('h1')?.focus({ preventScroll: true }); scrollTo({ top: 0 }); };

  function abertura() {
    F.progresso(0); F.contar(0, P.decisoes.length);
    sala.atualizar(0, -1);
    ilha.reagir(null);
    const melhor = E.estado().missoes[P.id]?.nota;
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
      h('section', { class: 'vigia caso' }, h('div', { class: 'vigia-diagrama' }, diagramaProjeto()),
        rico(String(tx(P.cenario)).match(/^[^:.]+[:.]?[^.]*\./)?.[0] || P.cenario, 'p', { class: 'caso-lead' }),
        P.numeros ? h('ul', { class: 'numeros-caso' }, P.numeros.map(n => h('li', {}, h('b', {}, n.v), h('span', {}, tx(n.r))))) : null,
        h('details', { class: 'caso-mais' }, h('summary', {}, L('O caso inteiro', 'The whole case')), rico(P.cenario, 'p'))),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }),
      h('section', { class: 'painel-dims', 'aria-labelledby': 'dims-t' }, h('h2', { id: 'dims-t', class: 'rot-gravado' }, L('Como eu vou avaliar', 'How I will grade it')),
        h('ul', { class: 'dials' }, (P.dimensoes || []).map(d => mostrador(tx(d.nome), null, d.peso, { peso: true })))),
      melhor ? h('p', { class: 'small' }, L(`Sua melhor nota aprovada até agora: ${melhor}.`, `Your best passing score so far: ${melhor}.`)) : null);
    dizer(L(`Quero o seu desenho do Rota v4 inteiro antes de assinar: ${P.decisoes.length} decisões, sem dicas.`, `I want your design of the whole Rota v4 before I sign: ${P.decisoes.length} decisions, no hints.`),
      L(`Aprovo a partir de ${P.minimo}, com metade dos pontos em cada decisão essencial. Uma escolha de risco grave reprova sozinha.`, `I approve from ${P.minimo}, with half the points on each essential decision. A seriously risky choice fails on its own.`));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn primario', onclick: () => { i = 0; decisao(); } }, L('Começar o projeto', 'Start the project')));
    focar();
  }

  const PERGUNTAS = [['Com que evidência você decide isso?', 'On what evidence do you decide this?'], ['E se der errado, quem percebe e em quanto tempo?', 'And if it goes wrong, who notices and how fast?'],
    ['Me convença com número, não com opinião.', 'Convince me with numbers, not opinion.'], ['O que isso custa para a fiscalização?', 'What does this cost the inspection team?']];
  function decisao() {
    F.progresso((i + 1) / (P.decisoes.length + 1)); F.contar(i + 1, P.decisoes.length);
    sala.atualizar(i, i);
    ilha.reagir('pensa');
    const d = P.decisoes[i];
    const x = montarExercicio({ tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes.map(o => ({ ...o, texto: o.curto || o.texto })) }); // no cartucho, a versão curta; a frase inteira volta no resultado
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${L('decisão', 'decision')} ${i + 1}/${P.decisoes.length} · ${tx(d.tema)}`),
      h('h1', { tabindex: '-1' }, tx(d.enunciado)), (d.contexto || []).map(contexto), h('div', { class: 'vigia resposta' }, x.el), h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    if (escolhas[i] != null) { const r = F.corpo.querySelectorAll('input[type=radio]')[escolhas[i]]; if (r) r.checked = true; }
    dizer(L(...PERGUNTAS[i % PERGUNTAS.length]));
    const ultima = i === P.decisoes.length - 1;
    const bOk = h('button', { type: 'button', class: 'btn primario verificar', onclick: () => {
      const marcada = [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(r => r.checked);
      if (marcada < 0) { dizer(h('div', { class: 'retorno aviso' }, h('p', { class: 'retorno-tit' }, t('escolhaUma')))); anunciar(t('escolhaUma')); return; }
      escolhas[i] = marcada;
      i++; i < P.decisoes.length ? decisao() : parecer();
    } }, ultima ? L('Entregar o projeto', 'Hand in the project') : L('Registrar', 'Record'));
    const atualizar = () => { const pronto = x.pronto(); bOk.setAttribute('aria-disabled', String(!pronto)); bOk.classList.toggle('apagado', !pronto); };
    x.el.addEventListener('change', atualizar); atualizar();
    limpar(F.botoes).append(i > 0 ? h('button', { type: 'button', class: 'btn secundario', onclick: () => { i--; decisao(); } }, L('Voltar', 'Back')) : null, bOk);
    focar();
  }

  // o painel de lâmpadas: 10 decisões numa grade 5×2; cada lâmpada mostra a nota e abre o porquê embaixo
  function painelLampadas() {
    const detalhe = h('div', { class: 'lamp-detalhe', 'aria-live': 'polite' });
    const botoes = [];
    const abrir = k => {
      const d = P.decisoes[k], o = d.opcoes[escolhas[k]], mx = maxDe(d);
      botoes.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
      limpar(detalhe).append(h('div', { class: `lamp-lamina ${o.critica ? 'critica' : o.pontos === mx ? 'cheio' : 'parcial'}` },
        h('p', { class: 'lamp-cab' }, h('b', {}, `${k + 1}. ${tx(d.tema)}`), h('span', { class: 'par-pts' }, `${o.pontos}/${mx}`),
          (P.essenciais || []).includes(d.id) ? h('span', { class: 'tag' }, L('essencial', 'essential')) : null, o.critica ? h('span', { class: 'tag alerta' }, L('crítica', 'critical')) : null),
        h('p', { class: 'par-dim' }, dimNome(d.dimensao)), rico(o.texto, 'p', { class: 'par-esc' }), rico(o.porque)));
    };
    const grade = h('ol', { class: 'parecer lampadas' }, P.decisoes.map((d, k) => {
      const o = d.opcoes[escolhas[k]], mx = maxDe(d);
      const cls = o.critica ? 'critica' : o.pontos === mx ? 'cheio' : 'parcial';
      const b = h('button', { type: 'button', class: `lampada ${cls}`, 'aria-pressed': 'false', onclick: () => abrir(k) },
        h('span', { class: 'lamp-luz', 'aria-hidden': 'true' }, h('span', { class: 'lamp-glifo' }, o.critica ? '×' : o.pontos === mx ? '✓' : '!'), h('span', { class: 'lamp-num' }, String(k + 1))),
        h('span', { class: 'lamp-n' }, String(k + 1)), h('span', { class: 'lamp-tema' }, tx(d.tema)),
        h('span', { class: 'lamp-pts' }, h('span', { class: 'lamp-est', 'aria-hidden': 'true' }, o.critica ? '× ' : o.pontos === mx ? '✓ ' : '! '), `${o.pontos}/${mx}`, (P.essenciais || []).includes(d.id) ? h('i', { class: 'lamp-ess', title: L('essencial', 'essential') }, h('span', { class: 'visualmente-oculto' }, L(', essencial', ', essential')), h('span', { 'aria-hidden': 'true' }, '◆')) : null));
      botoes.push(b);
      return h('li', {}, b);
    }));
    const primeira = P.decisoes.findIndex((d, k) => d.opcoes[escolhas[k]].pontos < maxDe(d));
    abrir(primeira >= 0 ? primeira : 0);
    // a legenda fica dentro da chapa do quadro, gravada no pé dela
    return h('div', { class: 'painel-lampadas' }, h('div', { class: 'quadro-lampadas' }, grade, h('p', { class: 'lamp-leg small' }, h('span', { 'aria-hidden': 'true' }, '◆ '), L('decisão essencial', 'essential decision'))), detalhe);
  }

  function parecer() {
    F.progresso(1); F.contar(P.decisoes.length, P.decisoes.length);
    const A = avaliarProjeto(P, escolhas);
    sala.marcar(P.decisoes.map((d, k) => d.opcoes[escolhas[k]].pontos === maxDe(d) ? 'feito' : 'alerta'));
    ev('resposta', { licao: 'projeto-final', acertou: A.aprovado, detalhe: `nota ${A.nota}${A.criticas.length ? ' critica' : ''}${A.essFalhas.length ? ' essencial' : ''}` });
    if (A.aprovado) {
      const m = E.missao(P.id);
      m.nota = Math.max(m.nota || 0, A.nota);
      E.concluirMissao(P.id);
      E.registrarAtividade(); E.salvar();
      som.fim(); ilha.reagir('feliz');
    } else { E.registrarAtividade(); E.salvar(); ilha.reagir('pensa'); }
    const novas = novasDesde(C, E.estado(), antes);
    const motivos = [];
    if (A.nota < P.minimo) motivos.push(L(`A nota ficou abaixo de ${P.minimo}.`, `The score is below ${P.minimo}.`));
    A.criticas.forEach(d => motivos.push(L(`Escolha crítica em “${tx(d.tema)}”: ela põe a operação em risco grave e reprova sozinha.`, `Critical choice in “${tx(d.tema)}”: it puts the operation at serious risk and fails on its own.`)));
    A.essFalhas.forEach(d => motivos.push(L(`“${tx(d.tema)}” é essencial e ficou com menos da metade dos pontos.`, `“${tx(d.tema)}” is essential and got less than half its points.`)));
    const perdeu = P.decisoes.filter((d, k) => d.opcoes[escolhas[k]].pontos < maxDe(d)).length;
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')),
      h('h1', { tabindex: '-1' }, A.aprovado ? L('A Comandante Ilha aprovou o Rota\u00a0v4', 'Commander Ilha approved Rota\u00a0v4') : L('A Comandante Ilha pediu ajustes', 'Commander Ilha asked for changes')),
      h('section', { class: `vigia nota-placa ${A.aprovado ? 'ok' : 'nao'}` },
        h('div', { class: 'nota-cab' },
          h('p', { class: 'nota-num' }, h('b', {}, String(A.nota)), h('span', {}, L(` de 100 · aprovação a partir de ${P.minimo}`, ` out of 100 · pass from ${P.minimo}`))),
          h('p', { class: 'nota-est' }, h('span', { 'aria-hidden': 'true' }, A.aprovado ? '✓ ' : '× '), A.aprovado ? L('Aprovado', 'Passed') : L('Ainda não aprovado', 'Not passed yet'))),
        h('ul', { class: 'dims dials' }, A.dims.map(d => mostrador(tx(d.nome), d.pontos, d.peso)))),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }),
      h('h2', {}, L('O porquê de cada escolha', 'The reason behind each choice')),
      h('p', { class: 'sub' }, perdeu === 1 ? L('Cada lâmpada é uma decisão. A âmbar perdeu pontos e já está aberta embaixo. Toque em qualquer lâmpada para ler.', 'Each lamp is a decision. The amber one lost points and is already open below. Tap any lamp to read.') : perdeu ? L(`Cada lâmpada é uma decisão. As ${perdeu} âmbar perderam pontos; a primeira delas já está aberta embaixo. Toque em qualquer lâmpada para ler.`, `Each lamp is a decision. The ${perdeu} amber ones lost points; the first is already open below. Tap any lamp to read.`) : L('Todas as lâmpadas acesas: você levou todos os pontos. Toque em uma para ler o porquê.', 'Every lamp lit: you took every point. Tap one to read why.')),
      painelLampadas(A));
    // a Ilha fala e assina
    dizer(...(A.aprovado ? [L('Contrato, dados honestos, promoção com evidência, implantação gradual e um plano para o incidente. Pode pôr no ar.', 'Contract, honest data, evidence-based promotion, gradual rollout and an incident plan. You can ship it.')]
      : [h('div', { class: 'retorno nao' }, h('p', { class: 'retorno-tit' }, L('Ainda não assino, por isto:', 'I won\'t sign yet, because:')), h('ul', {}, motivos.map(m => h('li', {}, m)))), L('Leia o porquê de cada escolha e refaça. Vale a melhor tentativa.', 'Read the reason behind each choice and redo it. Your best attempt counts.')]),
    A.aprovado ? h('div', { class: 'assina' }, assinaturaIlha(), h('p', {}, L('Comandante Ilha', 'Commander Ilha')), h('p', { class: 'assina-cargo' }, L('chefe de operações', 'head of operations'))) : null);
    // a insígnia nova fica na parede da coluna da Ilha, embaixo do console (a coluna não sobra vazia)
    const aviso = avisoNovas(novas);
    // (no celular a coluna da Ilha vem antes da nota: lá a insígnia desce para depois do porquê de cada escolha)
    if (aviso) { if (matchMedia('(max-width: 900px)').matches) F.corpo.append(aviso); else { aviso.classList.add('aviso-na-parede'); F.lado.append(aviso); } }
    limpar(F.botoes).append(h('button', { type: 'button', class: `btn ${A.aprovado ? 'secundario' : 'primario'}`, onclick: () => { escolhas.length = 0; aviso?.remove(); abertura(); } }, L('Refazer o projeto', 'Redo the project')),
      E.estado().missoes[P.id]?.concluida ? h('a', { class: `btn ${A.aprovado ? 'primario' : 'secundario'}`, href: '#/certificado' }, t('certificado')) : null);
    focar();
    anunciar(`${F.corpo.querySelector('h1').textContent}. ${A.nota}/100`);
  }
  abertura();
}

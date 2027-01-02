// Orca.ml: uma missão inteira em tela focada.
// Abertura (o caso na placa-diagrama do convés) → etapas → caso novo (transferência) → regra para o diário → comemoração.
// Uma voz por vez: quem fala está no lado, com o balão apontando para ele; o retorno de certo/errado sai desse balão,
// e a própria alternativa fica marcada (✓ verde-água / × âmbar). Quem é citado no enunciado aparece em miniatura.
import { aindaFechada } from './cuidados.js';
import { nomeMundo } from './nomes.js';
import { t, tx, L } from './i18n.js';
import { h, rico, anunciar, limpar, retrato, nomeCurto, citados, fala } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto, etiquetaMetas } from './exercicios.js';
import { orcaViva, placaViva } from './mascote.js';
import { diagramaMundo, orcaMini } from './diagramas.js';
import { montarSala } from './sala.js';
import { som, vozDoBicho } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada, feitasNoMundo, feita, extrasDe, proximaMissao } from './progresso.js';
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

// o ponto só fecha a frase se vier espaço depois: 16.000, 0.92 e modelo.pkl ficam inteiros
export const frasesDe = o => String(tx(o)).match(/\S[\s\S]*?(?:[.!?]+(?:["”»)]|\*\*)*(?=\s|$)|$)/g)?.map(f => f.trim()).filter(Boolean) || [String(tx(o))];

// Nas perguntas de resposta pronta, chutar até acertar não dá a marca máxima. Onde se monta, roda ou escreve, tentar faz parte e não conta.
const RESPOSTA = ['escolha', 'multipla', 'classificar', 'ordenar', 'numero'];

export function telaMissao(C, raiz, id) {
  const mi = C.missoes[id];
  if (!mi || !liberada(C, id)) { if (mi) aindaFechada(); location.replace('#/'); return; }
  const mundo = C.mundos[mi.mundo - 1];
  const posNoMundo = [...mundo.missoes, ...extrasDe(mundo)].indexOf(id) + 1;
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
  balao.addEventListener('click', () => balao.classList.remove('recolhido'));
  const figura = h('div', { class: 'lado-figura' });
  const base = h('div', { class: 'lado-base' }, balao, figura);
  const naCena = h('div', { class: 'elenco-lado' });
  F.lado.append(base, naCena);
  // o lugar: a placa do convés, a escotilha com o mar deste mundo e o console com um LED por etapa
  const nEtapas = mi.etapas.length + 1;
  const sala = montarSala(raiz, F, { numero: mundo.numero, nome: nomeMundo(mundo.nome), passos: nEtapas, extra: L('caso novo', 'new case') });
  // no celular o balão vem para cima da resposta (nunca fica atrás da barra de botões fixa)
  const celular = matchMedia('(max-width: 760px)');
  const encaixar = () => {
    const alvo = F.corpo.querySelector('.vigia.resposta, .fim-equipe');
    if (celular.matches && alvo) { base.classList.add('no-corpo'); alvo.before(base); base.after(naCena); }
    else if (base.parentNode !== F.lado) { base.classList.remove('no-corpo'); F.lado.prepend(base); base.after(naCena); }
  };
  celular.addEventListener?.('change', encaixar);
  const quemFala = q => {
    falante = placas[q] ? q : 'orca';
    figura.replaceChildren(placas[falante].el);
    balaoQuem.textContent = nomeCurto(falante);
    base.className = `lado-base fala-${falante}`;
  };
  const reagir = tipo => placas[falante].reagir(tipo);
  const dizer = (...conteudo) => { balao.classList.remove('recolhido'); limpar(balaoCorpo).append(...conteudo.map(c => typeof c === 'string' ? h('p', {}, c) : c?.pt || c?.en ? rico(c) : c)); };

  // Palavras do caso: um botão de glossário no alto da etapa (só quando algum termo da missão aparece nela); abre uma lâmina
  const glossario = (...textos) => {
    const tudo = textos.map(x => typeof x === 'string' ? x : JSON.stringify(x || '')).join(' ').toLowerCase();
    const lista = (mi.termos || []).filter(tm => tudo.includes(tx(tm.t).toLowerCase()) || tx(tm.t).toLowerCase().split(/\s+/).filter(p => p.length > 4).some(p => tudo.includes(p)));
    if (!lista.length) return null;
    const idp = `glos-${Math.random().toString(36).slice(2, 8)}`;
    const painel = h('dl', { class: 'glossario-lamina nota-termos', id: idp, hidden: true }, lista.map(tm => h('div', { class: 'etiqueta' }, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span')))));
    const bt = h('button', { type: 'button', class: 'glossario-bt', title: L('Termos que aparecem nesta etapa', 'Terms that appear in this step'), 'aria-expanded': 'false', 'aria-controls': idp, onclick: () => { const abre = painel.hidden; painel.hidden = !abre; bt.setAttribute('aria-expanded', String(abre)); } },
      h('span', { class: 'glos-ico', 'aria-hidden': 'true' }, 'Aa'), L('Glossário', 'Glossary'), h('span', { class: 'visualmente-oculto' }, L(' desta etapa:', ' for this step:')), h('span', { class: 'gt-n' }, ` ${lista.length}`));
    return { bt, painel };
  };
  const cabecalho = (k, G) => G ? [h('div', { class: 'kicker-linha' }, k, G.bt), G.painel] : k;

  // falas da Orca: variam por etapa (nada de repetir a mesma frase em toda tela)
  const semente = str => { let n = 7; for (const c of String(str)) n = (n * 31 + c.charCodeAt(0)) % 9973; return n; };
  const uma = (lista, chave) => L(...lista[semente(chave) % lista.length]);
  const FALA = {
    escolha: [['Uma delas resolve o caso; as outras parecem certas e não são. Diga também quanta certeza você tem.', 'One of them solves the case; the others look right and are not. Say how sure you are, too.'],
      ['Leia as três até o fim antes de marcar. A diferença costuma estar na última parte da frase.', 'Read all three to the end before choosing. The difference is usually in the last part of the sentence.'],
      ['Pense no que acontece na operação no dia seguinte, não só no número. Errar aqui não custa nada.', 'Think about what happens in operations the next day, not just the number. A miss here costs nothing.'],
      ['Se duas parecem boas, procure a que tem evidência. É essa que eu levaria para a Comandante.', 'If two look good, look for the one with evidence. That is the one I would take to the Commander.']],
    codigo: [['Leia o arquivo linha a linha. Uma linha só já muda o comportamento em produção.', 'Read the file line by line. A single line changes behaviour in production.'],
      ['Olhe a linha acesa primeiro, depois o resto do arquivo: o problema pode estar no que falta.', 'Look at the highlighted line first, then the rest: the problem may be what is missing.']],
    barras: [['Compare as duas séries faixa por faixa. Onde elas se afastam é onde está a história.', 'Compare both series range by range. Where they drift apart is where the story is.'],
      ['Antes de responder, ache a faixa que mais mudou. O resto é consequência.', 'Before answering, find the range that changed most. The rest follows from it.']],
    numero: [['Faça a conta no papel se precisar. Eu aceito uma pequena folga no arredondamento.', 'Work it out on paper if you need to. I accept a little rounding slack.'],
      ['Separe o que é por dia e o que é por mês antes de multiplicar.', 'Separate what is per day from what is per month before multiplying.']],
    ordenar: [['Pense no que precisa existir antes de cada passo. A ordem sai daí.', 'Think about what must exist before each step. The order follows from that.']],
    classificar: [['Um item de cada vez: para cada um, pergunte quem sofre se ele falhar.', 'One item at a time: for each, ask who suffers if it fails.']],
    multipla: [['Pode ser mais de uma. Marque só as que você defenderia diante da Comandante.', 'There may be more than one. Mark only the ones you would defend in front of the Commander.']],
    sim: [['Mexa nos controles e veja o desenho mudar. Quando quiser, ligue a chave de rodar: os mostradores acendem.', 'Move the controls and watch the drawing change. When ready, flip the run switch: the dials light up.'],
      ['Cada controle melhora uma meta e piora outra. Ache o ponto em que todas cabem.', 'Each control helps one goal and hurts another. Find the point where they all fit.']],
  };
  const SIM_OK = [['Todas as metas acesas. Antes de verificar, olhe o que você pagou por elas.', 'Every goal lit. Before checking, look at what you paid for them.'],
    ['Fechou. Esse ponto eu levaria para a reunião.', 'Done. I would take this setting to the meeting.'],
    ['Os mostradores ficaram verdes. Agora é só confirmar.', 'The dials are green. Now just confirm.'],
    ['Boa: cabe tudo. Repare no que ficou mais apertado.', 'Nice: everything fits. Notice which goal is tightest.']];
  // a fala de sucesso própria de cada simulador (o que ficou de troca, em vez de um "fechou" genérico)
  const SIM_OK_MOD = {
    limiar: ['Acendeu tudo. Repare quantos alertas sobram para os analistas: essa é a sua folga.', 'All lit. Notice how many alerts the analysts can still take: that is your slack.'],
    vazamento: ['Validação e produção agora contam a mesma história. Era isso que estava vazando.', 'Validation and production now tell the same story. That is what was leaking.'],
    sementes: ['Coube no orçamento de GPU. Agora leia a diferença com a margem do lado, não sozinha.', 'It fits the GPU budget. Now read the difference next to the margin, not on its own.'],
    capacidade: ['Cabe no pico. Olhe a utilização: é ela que diz quanto aguenta uma onda a mais.', 'It fits at peak. Look at utilization: it says how much an extra wave can take.'],
    canary: ['Poder alto, pouca gente exposta. Esse canário eu soltaria hoje.', 'High power, few people exposed. I would release this canary today.'],
    drift: ['Poucos alarmes falsos e o aviso chega a tempo. Assim a equipe não aprende a ignorar o alarme.', 'Few false alarms and the warning arrives in time. That way the team does not learn to ignore it.'],
    rag: ['O trecho certo chega ao contexto e a conta fecha. Agora veja o que cada trecho a mais custa.', 'The right chunk reaches the context and the bill fits. Now see what each extra chunk costs.'],
    roteamento: ['Qualidade dentro, custo dentro e nenhum erro do cache. Essa rota vai para o ar.', 'Quality in, cost in, and no cache mistakes. This route goes live.'],
  };
  // a cobrança da Comandante Ilha, depois que a simulação fecha (uma pergunta que ela faria na reunião)
  const COBRA = {
    limiar: ['Quantos casos reais ficaram de fora com esse limiar? É isso que eu pergunto na reunião.', 'How many real cases did this threshold leave out? That is what I ask in the meeting.'],
    vazamento: ['Se a validação e a produção ficaram perto, eu acredito no número. Se não, quero saber o que vazou.', 'If validation and production are close, I believe the number. If not, I want to know what leaked.'],
    sementes: ['A margem coube no orçamento. Mas a diferença ficou dentro dela? Se ficou, você não tem vencedor, e tudo bem dizer isso.', 'The margin fits the budget. But is the difference inside it? If so, you have no winner, and it is fine to say so.'],
    capacidade: ['Quanto sobra de capacidade no pico? Sem folga, a primeira onda de pedidos derruba a latência.', 'How much headroom is left at peak? With no slack, the first wave of requests breaks latency.'],
    canary: ['Se a v8 tiver defeito, quantos pedidos são afetados até o alarme tocar? É esse número que eu assino.', 'If v8 is faulty, how many requests are affected before the alarm fires? That is the number I sign.'],
    drift: ['Com que atraso você me avisa? Um alarme certo que chega tarde não salva ninguém.', 'How late will you warn me? A correct alarm that arrives late saves nobody.'],
    rag: ['A resposta certa chega entre os trechos? E quanto isso custa por mil perguntas?', 'Does the right answer reach the retrieved chunks? And what does it cost per thousand questions?'],
    roteamento: ['Quantas respostas erradas o cache vai servir por mês? Barato e errado não passa.', 'How many wrong answers will the cache serve per month? Cheap and wrong does not pass.'],
  };
  // a Dani reage ao que acontece na etapa (ela aprende junto)
  const DANI = {
    erro: [['Eu também teria ido nessa. O que ela esquece?', 'I would have picked that one too. What does it miss?'], ['Hum. Parecia tão certa…', 'Hmm. It looked so right…'], ['Anotei: essa engana.', 'Noted: that one is a trap.']],
    certo: [['Anotei no meu caderno!', 'Into my notebook it goes!'], ['Ah, agora fez sentido.', 'Oh, now it makes sense.'], ['Essa eu vou lembrar na próxima etapa.', 'I will remember this one in the next step.']],
  };
  const danaReage = (tipo, chave) => {
    F.corpo.querySelector('.elenco .fala-dani')?.remove();   // a Dani sai da miniatura e passa a falar no lado
    const el = h('div', { class: `fala fala-dani reacao-dani ${tipo}` }, retrato('dani', 'fala-retrato', tipo === 'certo' ? 'feliz' : 'pensa'),
      h('div', { class: 'fala-lamina balao-ponta' }, h('p', { class: 'fala-quem' }, nomeCurto('dani')), h('p', {}, uma(DANI[tipo], chave))));
    F.corpo.querySelectorAll('.reacao-dani').forEach(x => x.remove());
    // no computador a Dani fala embaixo da placa da resposta (ocupa a coluna da esquerda, como a Ilha nos simuladores);
    // no celular, ao lado da Orca
    const alvo = matchMedia('(min-width: 761px)').matches ? F.corpo.querySelector('.vigia.resposta') : null;
    if (alvo) { limpar(naCena); const base = [...F.corpo.querySelectorAll('.parapeito')].find(x => alvo.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING); (base || alvo).after(el); } else limpar(naCena).append(el);
  };

  // onde a Ilha fala na simulação: no computador, na coluna da direita; no celular, depois da base acesa da placa
  const ilhaNoLugar = el => {
    if (matchMedia('(min-width: 761px)').matches) return limpar(naCena).append(el);
    const alvo = F.corpo.querySelector('.vigia.resposta');
    if (!alvo) return;
    const base = [...F.corpo.querySelectorAll('.parapeito')].find(x => alvo.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
    (base || alvo).after(el);
  };
  // a pergunta da Ilha antes de a simulação fechar (no computador ela ocupa a coluna da direita desde o começo)
  const ilhaAntes = () => h('div', { class: 'cobra-ilha' }, fala('ilha', 'pensa', h('p', {}, L('Antes de rodar, me diga: qual meta você acha que vai apertar primeiro? Depois a gente confere.', 'Before you run it, tell me: which goal do you think will get tight first? Then we check.'))));
  // a simulação avisa quando roda: a Orca comemora ou pensa junto (o painel de metas já mostra os números)
  F.corpo.addEventListener('sim-rodou', e => {
    if (e.detail.ok) {
      const ex = passos[passo] === 'transf' ? mi.transf : mi.etapas[passos[passo]];
      dizer(SIM_OK_MOD[ex?.modelo] ? L(...SIM_OK_MOD[ex.modelo]) : uma(SIM_OK, `${id}${passo}`)); reagir('feliz');
      const q = COBRA[ex?.modelo];
      F.corpo.querySelector('.cobra-ilha')?.remove();
      if (q) {
        // no computador a Ilha cobra na coluna da direita, embaixo das etapas (a coluna ficava vazia); no celular,
        // depois da base acesa da placa da simulação (a régua fica logo abaixo do painel, e a Ilha numa fileira própria)
        const el = h('div', { class: 'cobra-ilha' }, fala('ilha', 'pensa', h('p', {}, L(...q))));
        ilhaNoLugar(el);
      }
    } else { F.corpo.querySelector('.cobra-ilha')?.remove(); ilhaNoLugar(ilhaAntes()); dizer(L(`${e.detail.faltam} ${e.detail.faltam === 1 ? 'meta ficou âmbar' : 'metas ficaram âmbar'}. Que controle mexe nela, e o que ele piora do outro lado?`, `${e.detail.faltam} goal${e.detail.faltam === 1 ? ' is' : 's are'} amber. Which control moves it, and what does it make worse on the other side?`)); reagir('pensa'); }
  });
  ev('licao_inicio', { licao: id });

  // no celular a etapa desce para uma linha própria (sem "·" sobrando no fim da primeira)
  const kicker = extra => h('p', { class: 'kicker' }, h('span', { class: 'kq-onde' }, h('span', { class: 'kq-lugar' }, `${t('mundo', { n: mundo.numero })} · `, nomeMundo(mundo.nome), ' · '), mi.extra ? L('missão extra', 'extra mission') : `${L('missão', 'mission')}\u00a0${posNoMundo}/${mundo.missoes.length}`),
    extra ? [h('span', { class: 'kq-sep', 'aria-hidden': 'true' }, ' · '), h('span', { class: 'kq-etapa' }, extra)] : null);
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);
  // elenco em cena: quem o enunciado cita aparece em miniatura, com o nome
  const elenco = (...textos) => {
    const q = citados(...textos);
    if (!q.length) return null;
    // quem o enunciado cita fala num balão igual ao dos outros (retrato gravado + lâmina com ponta), embaixo do título
    return h('div', { class: 'elenco elenco-falas' }, q.map(k => fala(k, h('p', {}, k === 'dani' ? L('A proposta é minha. Confere comigo?', 'This proposal is mine. Will you check it with me?') : L('Quero evidência, não opinião.', 'I want evidence, not opinion.')))));
  };

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total);
    sala.atualizar(Math.max(0, Math.min(nEtapas, passo - 1)), passo >= 1 && passo <= nEtapas ? passo - 1 : -1);
    som.pagina();
    const p = passos[passo];
    if (p === 'abertura') return abertura();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  const palco = raiz.querySelector('.palco');
  // um texto em frases: a primeira vira o lead da placa, as outras viram linhas curtas gravadas
  const textoEmLinhas = (o, cls) => { const fr = frasesDe(o); if (fr.length > 2 && fr[0].length < 60 && fr[0].length + fr[1].length < 170) fr.splice(0, 2, `${fr[0]} ${fr[1]}`); return h('div', { class: cls }, rico(fr[0], 'p', { class: 'caso-lead' }), fr.length > 1 ? h('ul', { class: 'caso-linhas' }, fr.slice(1).map(f => rico(f, 'li'))) : null); };
  const DIZ_CITADO = { dani: [['Fui eu que preparei isso. Quero ver se aguenta.', 'I prepared this. I want to see if it holds up.'], ['Me ajuda a não pôr no ar errado?', 'Help me not ship it wrong?']],
    ilha: [['Eu assino no fim. Quero ver evidência.', 'I sign at the end. I want to see evidence.'], ['Vou cobrar o número, não a opinião.', 'I will ask for the number, not the opinion.']] };

  // a placa da abertura mostra no máximo três frases (o começo do caso e a ideia em uma frase); o resto fica em "Ler o caso inteiro"
  function placaCurta() {
    const fa = frasesDe(mi.abertura), fi = frasesDe(mi.ideia);
    const nLead = fa[0].length < 45 && fa.length > 1 ? 2 : 1;
    const lead = fa.slice(0, nLead), restoA = fa.slice(nLead), restoI = fi.slice(1);
    const mais = restoA.length || restoI.length ? h('details', { class: 'caso-mais caso-inteiro' }, h('summary', {}, L('Ler o caso inteiro', 'Read the whole case')),
      restoA.length ? h('ul', { class: 'caso-linhas' }, restoA.map(f => rico(f, 'li'))) : null,
      restoI.length ? h('div', { class: 'caso-ideia-resto' }, h('p', { class: 'caso-ideia-rot' }, L('Mais sobre a ideia', 'More on the idea')), h('ul', { class: 'caso-linhas' }, restoI.map(f => rico(f, 'li')))) : null) : null;
    return [h('div', { class: 'caso-texto' }, lead.map(f => rico(f, 'p', { class: 'caso-lead' }))),
      h('div', { class: 'caso-ideia' }, h('p', { class: 'caso-ideia-rot' }, L('A ideia deste caso', 'The idea in this case')), h('div', { class: 'caso-ideia-tx' }, rico(fi[0], 'p', { class: 'caso-lead' }))),
      mais];
  }

  function abertura() {
    palco?.classList.add('em-abertura');
    quemFala(apresentador);
    limpar(naCena);
    const G = glossario(mi.abertura, mi.ideia);
    // quem o caso cita (além de quem apresenta) entra na cena e fala, logo abaixo da placa do caso
    const outros = citados(mi.abertura, mi.ideia).filter(k => k !== apresentador);
    limpar(F.corpo).append(
      cabecalho(kicker(mi.desafio ? t('desafioAto') : ''), G),
      h('h1', { tabindex: '-1' }, tx(mi.titulo)),
      h('section', { class: 'vigia caso' },
        h('div', { class: 'vigia-diagrama' }, diagramaMundo(mundo.numero)),
        ...placaCurta()),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    // quem o caso cita fala ao lado, embaixo da Orca (no computador nunca cai atrás da barra de botões; no celular vem logo
    // abaixo do balão dela, antes da placa)
    if (outros.length) naCena.append(h('div', { class: 'caso-elenco' }, outros.map(k => fala(k, h('p', {}, uma(DIZ_CITADO[k], id))))));
    const frases = DIZ_ABERTURA[apresentador];
    dizer(retomou && passo === 0 ? L('Você parou aqui da última vez. Eu guardei o lugar.', 'You stopped here last time. I kept your place.') : mi.fala || L(...frases[(posNoMundo - 1) % frases.length]));
    reagir(null);
    encaixar();
    limpar(F.botoes).append(botao(t('comecarMissao'), 'primario', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    palco?.classList.remove('em-abertura');
    limpar(naCena);
    quemFala('orca');
    reagir(null);
    const G = glossario(ex.enunciado, ex.apoio, ex.opcoes, ex.contexto, ex.itens);
    const chaveEx = `${id}.${transf ? 'T' : indice}`;
    const x = montarExercicio(ex);
    let chutes = 0, pista = 0, demo = false, resolvido = false, certeza = null;
    const npistas = (ex.pistas || []).length;
    // a certeza: pedida em toda etapa (menos na simulação e no caso novo), antes de verificar
    const pedeCerteza = !transf && ex.tipo !== 'sim';
    const certezaEl = pedeCerteza ? h('div', { class: 'certeza', role: 'radiogroup', 'aria-labelledby': `cz-rot-${indice}` },
      h('p', { class: 'cz-rot', id: `cz-rot-${indice}` }, L('Minha certeza', 'How sure I am')),
      h('div', { class: 'cz-chave' }, [1, 2, 3].map(n => { const idc = `cz-${indice}-${n}`; const r = h('input', { type: 'radio', name: `certeza-${indice}`, id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; atualizar(); } }); return h('label', { for: idc, class: 'cz' }, r, h('span', {}, t(`certeza${n}`))); }))) : null;
    limpar(F.corpo).append(
      cabecalho(transf ? h('p', { class: 'kicker' }, `${t('casoNovo')} · ${L('outro sistema, a mesma ideia', 'another system, the same idea')}`) : kicker(L(`etapa\u00a0${indice + 1}\u00a0de\u00a0${mi.etapas.length}`, `step\u00a0${indice + 1}\u00a0of\u00a0${mi.etapas.length}`)), G),
      // simulação: título curto (duas linhas no máximo), as metas numa etiqueta e o pedido inteiro para abrir
      h('div', { class: 'pergunta-cab' }, rico(ex.curto || ex.enunciado, 'h1', { tabindex: '-1' }), ex.curto ? etiquetaMetas(ex) : null,
        ex.curto ? h('details', { class: 'caso-mais pedido-inteiro' }, h('summary', {}, L('O pedido inteiro', 'The full request')), rico(ex.enunciado, 'p')) : null,
        elenco(ex.enunciado, ex.apoio)),
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      (ex.contexto || []).map(contexto),
      h('div', { class: 'vigia resposta' }, x.el, certezaEl),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    const tipoFala = ex.tipo === 'escolha' && (ex.contexto || []).some(c => c.tipo === 'codigo') ? 'codigo' : ex.tipo === 'escolha' && (ex.contexto || []).some(c => c.tipo === 'barras') ? 'barras' : ex.tipo;
    dizer(ex.fala || (transf ? L('Caso novo: outro sistema, a mesma ideia. Desta vez eu não mostro o raciocínio antes.', 'New case: another system, the same idea. This time I won\'t show the reasoning first.')
      : uma(FALA[tipoFala] || FALA.escolha, chaveEx)));
    // no celular a fala de abertura da etapa fica numa linha só (as alternativas sobem para antes da dobra); toque abre
    balao.classList.add('recolhido');
    // simulação no computador: antes de rodar, a Ilha já está na coluna da direita com a pergunta de antes da reunião
    // (depois que roda, a cobrança dela troca esta fala)
    if (ex.tipo === 'sim') ilhaNoLugar(ilhaAntes());
    encaixar();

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
        E.registrarEtapa(id, indice, { pista, demo, transf, erro: chutes });
        sala.atualizar(Math.max(0, Math.min(nEtapas, passo)), -1); // a lâmpada desta etapa acende em verde no acerto
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        // no balão, só a primeira frase do porquê (cabe em três linhas); o resto abre em "Por quê"
        const fr = [...(r.porque ? frasesDe(semEco(r.porque)) : []), ...(ex.explica ? frasesDe(ex.explica) : [])];
        const resto = fr.slice(1);
        dizer(h('div', { class: 'retorno ok' }, h('p', { class: 'retorno-tit' }, t('certo')),
          calibra, fr[0] ? rico(fr[0]) : null,
          ex.falaOk || resto.length ? h('details', { class: 'retorno-mais' }, h('summary', {}, L('Por quê', 'Why')), ex.falaOk ? rico(ex.falaOk) : null, resto.length ? rico(resto.join(' ')) : null) : null));
        reagir('feliz'); som.certo();
        if (ex.tipo !== 'sim') danaReage('certo', chaveEx); else limpar(naCena);
        limpar(F.botoes).append(botao(t('seguir'), 'primario', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        mostrarBalao();
        anunciar(`${t('certo')} ${balaoCorpo.textContent}`);
      } else {
        if (RESPOSTA.includes(ex.tipo)) chutes++;
        if (r.porque || r.msg) E.registrarErro(id, r.detalhe || '');
        const dica = pista === 0 && npistas ? (pista = 1, ex.pistas[0]) : null;
        dizer(h('div', { class: 'retorno nao' }, h('p', { class: 'retorno-tit' }, r.quase ? t('quase') : t('ainda')),
          calibra, r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null,
          dica ? [h('p', { class: 'balao-dica' }, L(`Dica 1 de ${npistas}`, `Hint 1 of ${npistas}`)), rico(dica)] : h('p', { class: 'small' }, L('Mude a resposta e verifique de novo.', 'Change your answer and check again.'))));
        bDica.textContent = rotDica();
        reagir('murcha'); som.erro();
        if (ex.tipo !== 'sim') danaReage('erro', chaveEx);
        x.soltar?.();
        atualizar();
        mostrarBalao();
        anunciar(balaoCorpo.textContent);
      }
    }
  }

  // o título do acerto já diz "Isso!": o porquê não repete a palavra
  function semEco(o) { const tira = v => String(v).replace(/^(Isso|Exato|Certo)[:!,.]\s*/i, '').replace(/^./, c => c.toUpperCase()); return typeof o === 'string' ? tira(o) : { pt: tira(o.pt), en: String(o.en).replace(/^(That's it|Exactly|Right)[:!,.]\s*/i, '').replace(/^./, c => c.toUpperCase()) }; }

  // no celular o balão fica abaixo da pergunta: rola até ele, acima do piso de botões
  function mostrarBalao() {
    if (!matchMedia('(max-width: 760px)').matches) return;
    balao.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function regra() {
    quemFala('orca');
    limpar(naCena);
    limpar(F.corpo).append(kicker(), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'lamina-regra' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }));
    dizer(L('Esta eu gravo no diário de bordo. Você vai precisar dela lá embaixo.', 'I\'m engraving this one in the logbook. You\'ll need it further down.'));
    reagir('feliz');
    encaixar();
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
    sala.atualizar(nEtapas, -1);
    som.fim();
    setTimeout(() => { if (F.corpo.isConnected && F.corpo.querySelector('.fim-trilha')) vozDoBicho(); }, 2100); // depois da música, o bicho comemora
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const idx = C.ordem.indexOf(id);
    const prox = mi.extra ? proximaMissao(C) : C.ordem[idx + 1];
    const projetoAberto = !prox && C.projeto;
    const feitas = feitasNoMundo(mundo), n = mundo.missoes.length;
    const fechou = feitas === n && !mi.extra;
    const extra = fechou ? extrasDe(mundo).find(x => !feita(x)) : null; // convite: quem não quiser, segue sem ela
    sala.missoes?.(mundo.missoes.map(mid => !!E.estado().missoes[mid]?.concluida), mi.extra);
    limpar(naCena);
    quemFala('orca');
    // a trilha dos 12 conveses; a deste mundo acende (e as missões dele, uma a uma)
    const trilha = h('ol', { class: 'fim-trilha', 'aria-hidden': 'true' }, C.mundos.map(m => {
      const f = feitasNoMundo(m), atual = m.numero === mundo.numero;
      // a orca (a mesma pílula do mapa) marca o próximo destino: o convés seguinte quando este fechou
      const alvo = fechou && mundo.numero < C.mundos.length ? mundo.numero + 1 : mundo.numero;
      return h('li', { class: `${f === m.missoes.length ? 'acesa' : f ? 'meio' : ''}${atual ? ' atual' : ''}${m.numero === alvo ? ' alvo' : ''}${Math.abs(m.numero - mundo.numero) <= 2 ? ' perto' : ''}` }, h('b', {}, String(m.numero).padStart(2, '0')),
        m.numero === alvo ? h('span', { class: 'fim-aqui pd-aqui' }, orcaMini(), h('span', {}, alvo === mundo.numero ? L('você está aqui', 'you are here') : L('próximo', 'next'))) : null);
    }));
    const leds = h('p', { class: 'fim-leds' }, h('span', { class: 'visualmente-oculto' }, L(`${feitas} de ${n} missões do convés ${mundo.numero}`, `${feitas} of ${n} missions in deck ${mundo.numero}`)),
      mundo.missoes.map((mid, i) => h('i', { class: `${E.estado().missoes[mid]?.concluida ? 'on' : ''}${mid === id ? ' agora' : ''}`, 'aria-hidden': 'true' }, String(i + 1))), mi.extra ? h('i', { class: 'on agora', 'aria-hidden': 'true' }, '+') : null);
    const dom = [L('Você usou o raciocínio pronto em alguma etapa: da próxima vez, tente sem ele.', 'You used the ready-made reasoning somewhere: next time, try without it.'),
      L('Você resolveu as etapas sem ver o raciocínio pronto.', 'You solved the steps without seeing the ready-made reasoning.'),
      L('Você resolveu tudo e ainda levou a ideia para um caso novo, sem dica.', 'You solved everything and carried the idea into a new case, with no hints.')][d - 1];
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('p', { class: 'kicker visualmente-oculto' }, `${t('mundo', { n: mundo.numero })} · `, nomeMundo(mundo.nome)),
      h('h1', { tabindex: '-1' }, fechou ? L('Convés concluído', 'Deck complete') : t('fimTitulo')),
      h('section', { class: `vigia fim-placa compartimento${fechou ? ' fechou' : ''}` },
        h('span', { class: 'comp-porta', 'aria-hidden': 'true' }), h('span', { class: 'comp-luz', 'aria-hidden': 'true' }),
        h('p', { class: 'fim-missao' }, tx(mi.titulo)), leds, trilha,
        h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.')),
        h('p', { class: 'fim-dominio', 'data-rot': L('domínio', 'mastery') }, h('span', { class: 'fim-pips', 'aria-hidden': 'true' }, [1, 2, 3].map(k => h('i', { class: k <= d ? 'on' : '' }))), h('span', { class: 'fim-dom-tx' }, dom))),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }),
      // convés fechado: a equipe aparece para comemorar junto
      fechou ? h('div', { class: 'fim-equipe' },
        fala('ilha', 'feliz', h('p', {}, L(`Convés ${nomeMundo(mundo.nome)} conferido. Do jeito que você fez, eu assino.`, `${nomeMundo(mundo.nome)} deck checked. The way you did it, I would sign off.`))),
        fala('dani', 'feliz', h('p', {}, mundo.numero < C.mundos.length ? L('Copiei a regra no meu caderno. Bora para o próximo convés?', 'I copied the rule into my notebook. On to the next deck?') : L('Os doze conveses acesos! Agora é o Rota v4.', 'All twelve decks lit! Now it is Rota v4.')))) : null,
      extra ? h('p', { class: 'fim-extra' }, L('Este convés tem uma missão extra: ', 'This deck has an extra mission: '), h('a', { href: `#/missao/${extra}` }, tx(C.missoes[extra].titulo)), L('. Não conta para o certificado.', '. It doesn\'t count towards the certificate.')) : null,
      avisoNovas(novas)));
    const regraTx = String(tx(mi.regra)).replace(/\*\*|`/g, '');
    const regraCurta = regraTx;
    dizer(fechou ? L(`O convés ${nomeMundo(mundo.nome)} está completo: a parada ${String(mundo.numero).padStart(2, '0')} acendeu no mapa!`, `The ${nomeMundo(mundo.nome)} deck is complete: stop ${String(mundo.numero).padStart(2, '0')} lit up on the map!`)
      : mi.extra ? L('Missão extra feita. Ela fica no seu diário e na revisão.', 'Extra mission done. It stays in your logbook and in the review.')
      : L(`Missão ${posNoMundo} de ${n} do convés ${nomeMundo(mundo.nome)} feita. Faltam ${n - feitas} para a parada acender.`, `Mission ${posNoMundo} of ${n} on the ${nomeMundo(mundo.nome)} deck done. ${n - feitas} more for the stop to light up.`),
    h('p', { class: 'balao-regra' }, L('Gravei no diário: ', 'Logged: '), h('q', {}, regraCurta)));
    reagir('feliz');
    encaixar();
    limpar(F.botoes).append(
      botao(t('paraEstante'), 'secundario', () => { location.hash = '#/'; }),
      prox ? botao(fechou ? L('Próximo convés', 'Next deck') : t('proxima'), 'primario', () => { location.hash = `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'primario', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''} ${balaoCorpo.textContent}`);
  }

  ir(passo);
}

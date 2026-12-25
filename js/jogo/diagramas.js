// Orca.ml: as placas-diagrama gravadas no acrílico. Uma por mundo (a ideia do convés desenhada) e uma por modelo do
// simulador (o desenho muda com os controles). Tudo em SVG feito de traço: o CSS acende a gravação (gelo com halo),
// o âmbar só marca o que é alerta e o verde-água só o que está certo. Os textos gravados são rótulos curtos; quem lê
// a tela recebe a mesma informação no texto ao lado (o SVG é aria-hidden).
import { s } from './ui.js';
import { L } from './i18n.js';
import { calcular } from './simulador.js';

const P = (d, cls = '') => s('path', { d, class: cls || null });
const T = (x, y, txt, cls = '', anc = 'middle') => s('text', { x, y, 'text-anchor': anc, class: `dg-t ${cls}`.trim() }, txt);
const R = (x, y, w, h, cls = '', rx = 4) => s('rect', { x, y, width: w, height: h, rx, class: cls || null });
const C = (cx, cy, r, cls = '') => s('circle', { cx, cy, r, class: cls || null });
const seta = (x1, y1, x2, y2, cls = '') => {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 7;
  return P(`M${x1},${y1} L${x2},${y2} M${x2 - k * Math.cos(a - .45)},${y2 - k * Math.sin(a - .45)} L${x2},${y2} L${x2 - k * Math.cos(a + .45)},${y2 - k * Math.sin(a + .45)}`, cls);
};
const caixa = (x, y, w, h, txt, cls = '') => [R(x, y, w, h, cls), T(x + w / 2, y + h / 2 + 5, txt, cls)];
const svg = (w, h, filhos, cls = '') => s('svg', { viewBox: `0 0 ${w} ${h}`, class: `diag ${cls}`.trim(), 'aria-hidden': 'true', focusable: 'false' }, filhos);
// curva de sino entre x0 e x1, centro c, largura w, altura a, base y
const sino = (x0, x1, c, w, a, y) => { let d = ''; for (let x = x0; x <= x1; x += 4) { const v = y - a * Math.exp(-((x - c) ** 2) / (2 * w * w)); d += `${d ? 'L' : 'M'}${x},${v.toFixed(1)}`; } return d; };
// sorteio fixo (o mesmo desenho sempre)
const sorte = semente => () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };

// ---------- mundos ----------
const MUNDOS = {
  1() { // ciclo de vida: do contrato ao monitor e de volta
    const nos = [['CONTRATO', 240, 34], ['DADOS', 400, 70], ['TREINO', 400, 150], ['REGISTRO', 240, 186], ['NO AR', 80, 150], ['MONITOR', 80, 70]];
    const out = [];
    nos.forEach(([t, x, y], i) => {
      const [, x2, y2] = nos[(i + 1) % nos.length];
      const dx = x2 - x, dy = y2 - y, n = Math.hypot(dx, dy);
      out.push(seta(x + dx / n * 60, y + dy / n * 22, x2 - dx / n * 60, y2 - dy / n * 22, i === 0 ? 'dg-forte' : ''));
      out.push(...caixa(x - 58, y - 15, 116, 30, t, i === 0 ? 'dg-forte' : '')); // caixa larga: CONTRATO e REGISTRO com respiro
    });
    out.push(C(240, 110, 22, 'dg-fosco'), T(240, 115, 'v1'));
    return out;
  },
  2() { // dados versionados e o corte no tempo
    const out = [];
    ['v1', 'v2', 'v3'].forEach((v, i) => { out.push(R(30 + i * 14, 30 + i * 14, 130, 90, i === 2 ? 'dg-forte' : 'dg-fosco'), T(30 + i * 14 + 18, 30 + i * 14 + 20, v, '', 'start')); });
    out.push(T(125, 160, 'hash 9f2c…', 'dg-p'));
    out.push(P('M220,120 H460'), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => P(`M${230 + i * 26},114 v12`)));
    out.push(R(222, 70, 160, 34, 'dg-fosco'), T(302, 92, L('treino', 'train')), R(392, 70, 66, 34), T(425, 92, L('valid.', 'valid.')));
    out.push(P('M387,52 V150', 'dg-forte dg-tracejado'), T(387, 168, L('corte no tempo', 'time cut')), seta(240, 140, 450, 140));
    return out;
  },
  3() { // experimentos: rodadas por semente, a média e a margem
    const out = [P('M50,170 H450'), P('M50,30 V170')];
    const r = sorte(7);
    [['A', 170, 92], ['B', 330, 100]].forEach(([n, x, m]) => {
      for (let i = 0; i < 9; i++) out.push(C(x - 30 + r() * 60, m + (r() - .5) * 70, 4, 'dg-ponto'));
      out.push(P(`M${x - 50},${m} H${x + 50}`, 'dg-forte'), P(`M${x},${m - 22} V${m + 22} M${x - 8},${m - 22} h16 M${x - 8},${m + 22} h16`), T(x, 192, `${L('modelo', 'model')} ${n}`));
    });
    out.push(T(60, 24, 'AUC', '', 'start'));
    return out;
  },
  4() { // registro: candidato, homologação, produção, com o portão da evidência
    const out = [];
    [['CANDIDATO', 20], ['STAGING', 180], ['PRODUÇÃO', 340]].forEach(([t, x], i) => {
      out.push(R(x, 60, 120, 70, i === 2 ? 'dg-forte' : ''), T(x + 60, 90, t), T(x + 60, 112, `v${7 + i}`, 'dg-p'));
      if (i < 2) out.push(seta(x + 124, 95, x + 156, 95));
    });
    out.push(P('M300,40 V150', 'dg-tracejado'), C(300, 40, 12, 'dg-certo'), P('M294,40 l4,4 8,-8', 'dg-certo'), T(300, 172, L('evidência', 'evidence')));
    out.push(R(180, 160, 120, 30, 'dg-fosco'), T(240, 180, L('arquivo', 'archive'), 'dg-p'));
    return out;
  },
  5() { // serviço: em lote (relógio) e em tempo real (pedidos, réplicas, p95)
    const out = [R(20, 40, 170, 120), T(105, 30, L('em lote', 'batch')), C(70, 100, 30), P('M70,100 V80 M70,100 l14,8'), ...[0, 1, 2, 3].map(i => R(115, 62 + i * 20, 60, 12, 'dg-fosco', 2))];
    out.push(T(340, 30, L('tempo real', 'online')));
    for (let i = 0; i < 4; i++) out.push(seta(220, 60 + i * 30, 290, 60 + i * 30));
    for (let i = 0; i < 3; i++) out.push(R(300, 50 + i * 40, 60, 28), T(330, 69 + i * 40, `r${i + 1}`, 'dg-p'));
    out.push(P('M372,160 H468', 'dg-fosco'), P('M374,160 C382,60 392,50 400,62 C410,80 420,124 440,146 C450,155 460,158 468,159', 'dg-forte'), P('M444,92 V160', 'dg-forte dg-tracejado'), T(444, 180, 'p95', 'dg-forte'));
    return out;
  },
  6() { // implantação gradual: o tráfego se divide, o canário e a volta
    return [P('M20,90 H180', 'dg-largo'), P('M180,90 C230,90 230,60 280,60 H360', 'dg-largo'), P('M180,90 C230,90 230,140 280,140 H360', 'dg-fino dg-forte'),
      ...caixa(370, 42, 90, 36, 'v7'), ...caixa(370, 122, 90, 36, 'v8', 'dg-forte'), T(300, 52, '95%', 'dg-p'), T(300, 162, '5%', 'dg-p'),
      P('M415,162 C415,196 120,196 120,104', 'dg-alerta dg-tracejado'), T(260, 196, 'rollback', 'dg-alerta')];
  },
  7() { // monitoramento: a distribuição de referência e a de agora, e o PSI
    const out = [P('M30,170 H330')];
    const ref = [20, 46, 80, 96, 70, 40, 18], hoje = [10, 22, 40, 70, 96, 84, 50];
    ref.forEach((v, i) => out.push(R(40 + i * 40, 170 - v, 32, v, 'dg-tracejado', 0)));
    hoje.forEach((v, i) => out.push(R(48 + i * 40, 170 - v, 18, v, 'dg-fosco', 0)));
    out.push(P('M380,150 A60,60 0 0 1 470,150'), P('M425,150 L452,108', 'dg-alerta'), C(425, 150, 5), T(425, 180, 'PSI 0,21', 'dg-alerta'));
    return out;
  },
  8() { // atributos: uma definição, dois caminhos (treino e serviço) que precisam bater
    return [...caixa(180, 80, 120, 44, 'feature store', 'dg-forte'), ...caixa(20, 20, 120, 36, L('treino', 'training')), ...caixa(20, 150, 120, 36, L('serviço', 'serving')),
      seta(180, 92, 142, 46), seta(180, 112, 142, 162), P('M340,102 H460'), T(400, 92, L('mesma definição', 'same definition'), 'dg-p'),
      T(80, 112, '=', 'dg-certo dg-grande')];
  },
  9() { // recuperação: pergunta, índice de vetores, os k trechos e o modelo
    const out = [...caixa(10, 82, 80, 36, L('pergunta', 'question')), seta(92, 100, 130, 100)];
    const r = sorte(3);
    for (let i = 0; i < 24; i++) out.push(C(150 + (i % 6) * 18 + r() * 6, 50 + Math.floor(i / 6) * 30 + r() * 6, 4, i === 7 || i === 15 ? 'dg-forte' : 'dg-ponto'));
    out.push(R(136, 36, 130, 128, 'dg-tracejado'), T(200, 186, L('índice', 'index'), 'dg-p'), seta(270, 100, 300, 100));
    [0, 1, 2].forEach(i => out.push(R(306, 58 + i * 30, 70, 22, i === 0 ? 'dg-forte' : 'dg-fosco', 2)));
    out.push(T(340, 50, 'top-k', 'dg-p'), seta(380, 100, 400, 100), ...caixa(404, 82, 66, 36, 'LLM'));
    return out;
  },
  10() { // agentes: ferramentas com permissão e o humano no portão
    const out = [C(240, 100, 34, 'dg-forte'), T(240, 105, L('agente', 'agent'))];
    [[70, 40, L('busca', 'search')], [70, 160, L('leitura', 'read')], [410, 40, L('escrita', 'write')]].forEach(([x, y, t]) => { out.push(...caixa(x - 50, y - 16, 100, 32, t), P(`M${x + (x < 240 ? 50 : -50)},${y} L${x < 240 ? 208 : 272},${y < 100 ? 84 : 116}`)); });
    out.push(R(380, 140, 60, 44, 'dg-alerta'), P('M394,140 v-10 a16,16 0 0 1 32,0 v10', 'dg-alerta'), T(410, 200, L('aprovação humana', 'human approval'), 'dg-alerta'), P('M272,116 L380,156', 'dg-alerta dg-tracejado'));
    return out;
  },
  11() { // avaliação de LLM: o conjunto, o juiz e o placar (qualidade, segurança, custo)
    const out = [...[0, 1, 2, 3].map(i => R(20 + i * 6, 50 + i * 6, 90, 100, 'dg-fosco')), T(80, 178, L('conjunto de teste', 'test set'), 'dg-p'), seta(132, 100, 172, 100), ...caixa(176, 80, 80, 40, L('juiz', 'judge')), seta(260, 100, 296, 100)];
    [[L('qualidade', 'quality'), 92], [L('segurança', 'safety'), 70], [L('custo', 'cost'), 40]].forEach(([t, v], i) => { out.push(T(300, 66 + i * 40, t, 'dg-p', 'start'), R(300, 72 + i * 40, 160, 10, '', 2), R(300, 72 + i * 40, 160 * v / 100, 10, i === 2 ? 'dg-alerta dg-cheio' : 'dg-cheio', 2)); });
    return out;
  },
  12() { // operação: a linha do tempo do incidente
    const etapas = [L('alerta', 'alert'), L('mitigar', 'mitigate'), L('causa', 'root cause'), L('pós-incidente', 'post-incident')];
    const out = [P('M30,110 H450')];
    etapas.forEach((t, i) => { const x = 60 + i * 120; out.push(C(x, 110, 14, i === 0 ? 'dg-alerta' : i === 3 ? 'dg-certo' : ''), T(x, i % 2 ? 160 : 76, t, i === 0 ? 'dg-alerta' : '')); });
    out.push(C(400, 40, 22), P('M400,40 V26 M400,40 l10,6'));
    return out;
  },
};
export function diagramaMundo(n) {
  const f = MUNDOS[n] || MUNDOS[1];
  return svg(480, 200, f(), 'diag-mundo');
}

// O projeto final: a trilha de um navio que some do AIS perto da área protegida
export function diagramaProjeto() {
  const out = [P('M300,30 h150 v140 h-150 z', 'dg-tracejado'), T(375, 190, L('área protegida', 'protected area'), 'dg-p'),
    P('M20,160 C80,150 120,120 180,110', 'dg-forte'), P('M180,110 C220,104 250,96 280,90', 'dg-tracejado'), T(196, 72, L('AIS desligado', 'AIS off'), 'dg-p'),
    P('M280,90 C320,84 360,100 390,120', 'dg-forte'), P('M384,112 l10,8 -12,4', 'dg-forte'), ...[0, 1, 2, 3].map(i => C(40 + i * 40, 158 - i * 14, 3, 'dg-ponto'))];
  return svg(480, 200, out, 'diag-mundo');
}

// ---------- simulador: um desenho por modelo, refeito a cada mudança nos controles ----------
// Cada modelo tem dois desenhos: o largo (computador) e o estreito (celular, 340 de largura, em pé), para que no
// celular nenhum rótulo fique menor que ~11 px nem encoste em outro traço.
const W = 520, H = 210, WC = 340;
const br = v => String(v).replace('.', L(',', '.'));
const mil = n => Math.round(n).toLocaleString(L('pt-BR', 'en-GB'));
// o teto de uma meta "no máximo" (o tamanho da caixa de contexto, por exemplo); sem meta, um padrão
const teto = (meta, k, padrao) => { const g = (meta || []).find(x => x.m === k && x.op === '<='); return g ? g.v : padrao; };
// os k pedaços que a busca trouxe, espalhados pelo manual (sempre os mesmos para o mesmo k)
const escolhidos = (n, k) => { const s = new Set(); if (k >= n) { for (let i = 0; i < n; i++) s.add(i); return s; } for (let j = 0; j < k; j++) s.add(Math.min(n - 1, Math.floor((j + .5) * n / k))); return s; };
// uma faixa de fluxo cheia (a espessura é a fatia): sai de [y0a, y0b] em x0 e chega a [y1a, y1b] em x1, segue até xf
const ramo = (x0, y0a, y0b, x1, y1a, y1b, xf, cls) => { const xm = (x0 + x1) / 2; return P(`M${x0},${y0a} C${xm},${y0a} ${xm},${y1a} ${x1},${y1a} H${xf} V${y1b} H${x1} C${xm},${y1b} ${xm},${y0b} ${x0},${y0b} Z`, cls); };

function limiarDes(c, d, meta, e) {
  const w = e ? WC : W, x0 = e ? 16 : 30, x1 = w - (e ? 16 : 30), x = v => x0 + v * (x1 - x0), y0 = e ? 128 : 150;
  const out = [P(`M${x0},${y0} H${x1}`), P(sino(x0, x1, x(.25), (x1 - x0) * .12, e ? 86 : 100, y0), 'dg-fosco-l'), P(sino(x0, x1, x(.72), (x1 - x0) * .1, e ? 40 : 46, y0), 'dg-forte')];
  const lx = x(c.limiar);
  out.push(R(lx, 22, x1 - lx, y0 - 22, 'dg-area', 0), P(`M${lx},16 V${y0 + 6}`, 'dg-forte dg-grosso'),
    T(Math.max(e ? 64 : 60, Math.min(w - (e ? 64 : 60), lx)), 12, `${L('limiar', 'threshold')} ${br((+c.limiar).toFixed(2))}`, 'dg-forte'));
  out.push(T(x(.25), y0 - (e ? 92 : 106), L('normais', 'normal'), 'dg-p'), (() => { // longe da linha do limiar: perto dela, o rótulo começa 12 px depois da linha (ou termina 12 px antes, se não couber)
      const yc = y0 - (e ? 48 : 54), larg = 98, perto = Math.abs(x(.72) - lx) < larg / 2 + 14;
      if (!perto) return T(x(.72), yc, L('casos reais', 'real cases'), 'dg-p');
      return lx + 12 + larg <= x1 ? T(lx + 12, yc, L('casos reais', 'real cases'), 'dg-p', 'start') : T(lx - 12, yc, L('casos reais', 'real cases'), 'dg-p', 'end');
    })(),
    lx > x1 - (e ? 90 : 130) ? T(lx - 10, 46, L('← alertas', '← alerts'), 'dg-p', 'end') : T(lx + 10, 46, L('alertas →', 'alerts →'), 'dg-p', 'start'));
  // a fila de revisão: chegada (misturada) ou maior escore primeiro; a equipe revisa as quatro primeiras
  const alt = [.4, .9, .55, .3, .8, .65, .35, .95, .5, .7];
  const fila = c.fila === 'escore' ? [...alt].sort((a, b) => b - a) : alt;
  const passo = e ? 22 : 24, larg = e ? 14 : 16, base = e ? 208 : 218, ah = e ? 28 : 22, fx = e ? 20 : 40;
  fila.forEach((v, i) => out.push(R(fx + i * passo, base - v * ah, larg, v * ah, i < 4 ? 'dg-cheio' : 'dg-fosco', 1)));
  const topo = base - ah - 6;
  out.push(P(`M${fx - 5},${topo} v${ah + 8} M${fx + 4 * passo - 3},${topo} v${ah + 8}`, 'dg-forte'), T(fx + 2 * passo - 4, topo - 8, L('revisados', 'reviewed'), 'dg-forte'));
  // o eixo do escore (de 0 a 1, escrito nas pontas) e o que são as barras da fila
  out.push(T(x0, y0 + 16, '0', 'dg-p dg-mini', 'start'), T(x1, y0 + 16, L('escore 1', 'score 1'), 'dg-p dg-mini', 'end'));
  if (e) out.push(T(fx, base + 24, c.fila === 'escore' ? L('fila: por escore', 'queue: by score') : L('fila: por chegada', 'queue: by arrival'), 'dg-p', 'start'),
    T(fx, base + 42, L('cada barra é um alerta na fila;', 'each bar is an alert in the queue;'), 'dg-p dg-mini', 'start'), T(fx, base + 58, L('a equipe revisa os 4 primeiros', 'the team reviews the first 4'), 'dg-p dg-mini', 'start'));
  else out.push(T(fx + 10 * passo + 8, base - 28, c.fila === 'escore' ? L('fila: por escore', 'queue: by score') : L('fila: por chegada', 'queue: by arrival'), 'dg-p', 'start'),
    // o mesmo texto do celular, em três linhas curtas (longe da borda do painel)
    T(fx + 10 * passo + 8, base - 10, L('cada barra é um alerta', 'each bar is an alert'), 'dg-p dg-mini', 'start'), T(fx + 10 * passo + 8, base + 6, L('na fila; a equipe revisa', 'in the queue; the team'), 'dg-p dg-mini', 'start'),
    T(fx + 10 * passo + 8, base + 22, L('os 4 primeiros', 'reviews the first 4'), 'dg-p dg-mini', 'start'));
  return { o: out, h: e ? base + 64 : base + 34 };
}

function vazamentoDes(c, d, meta, e) {
  const w = e ? WC : W, n = 20, pas = e ? 15.4 : 24, lb = e ? 12 : 20, x0 = e ? 16 : 20;
  const out = [T(x0, e ? 14 : 24, L('linha do tempo das viagens', 'trip timeline'), 'dg-p', 'start')];
  const yb = e ? 34 : 36, hb = e ? 34 : 40;
  for (let i = 0; i < n; i++) {
    const val = c.divisao === 'temporal' ? i >= 15 : c.divisao === 'grupo' ? [3, 4, 9, 13, 18].includes(i) : i % 4 === 1;
    out.push(R(x0 + i * pas, yb, lb, hb, val ? 'dg-cheio' : 'dg-fosco', 1));
  }
  const yt = yb + hb + 22;
  if (c.divisao === 'temporal') { const xc = x0 + 15 * pas - (pas - lb) / 2; out.push(P(`M${xc},${yb - 8} V${yb + hb + 8}`, 'dg-forte dg-grosso'), T(w - (e ? 16 : 20), yt, L('validação = futuro', 'validation = future'), 'dg-forte', 'end')); }
  else out.push(T(w / 2, yt, c.divisao === 'grupo' ? L('viagens inteiras, mas meses misturados', 'whole trips, but months mixed') : L('mesma viagem dos dois lados', 'same trip on both sides'), 'dg-alerta'));
  const largo = c.ajuste === 'antes', ya = yt + 16, wa = largo ? w - 2 * x0 : (e ? 220 : 356);
  out.push(R(x0, ya, wa, 28, largo ? 'dg-alerta' : 'dg-forte'), T(x0 + wa / 2, ya + 19, largo ? L('o pré-processamento vê a validação', 'pre-processing sees validation') : L('ajuste só no treino', 'fit on training only'), largo ? 'dg-alerta' : 'dg-forte'));
  const inc = c.coluna === 'incluir', yc = ya + 46, wc = e ? 170 : 200;
  out.push(R(x0, yc, wc, 30, inc ? 'dg-alerta' : 'dg-fosco'), T(x0 + wc / 2, yc + 20, 'inspecionado_em', inc ? 'dg-alerta' : 'dg-removida'));
  if (inc) out.push(e ? T(x0 + wc + 10, yc + 20, L('← vem do futuro', '← from the future'), 'dg-alerta', 'start') : [seta(330, yc + 15, x0 + wc + 6, yc + 15, 'dg-alerta'), T(400, yc + 20, L('vem do futuro', 'comes from the future'), 'dg-alerta')]);
  else out.push(P(`M${x0 + 4},${yc + 15} H${x0 + wc - 4}`, 'dg-risco'), T(x0 + wc + 10, yc + 20, L('coluna removida', 'column removed'), 'dg-forte', 'start'));
  return { o: out.flat(), h: yc + 40 };
}

function sementesDes(c, d, meta, e) {
  const w = e ? WC : W, xe = e ? 44 : 56, xd = w - (e ? 10 : 20), yb = e ? 186 : 180;
  // o eixo do AUC com valores: o meio é a média dos dois modelos e 60 px valem 2,5 desvios entre sementes
  const kpx = 2.5 * (d?.dp ?? 0.012) / 60, meioAuc = ((d?.media_a ?? 0.812) + (d?.media_b ?? 0.805)) / 2;
  const out = [P(`M${xe},${yb} H${xd}`), P(`M${xe},34 V${yb}`), P(`M${xe - 6},42 L${xe},32 L${xe + 6},42`), ...[70, 110, 150].map(y => P(`M${xe - 4},${y} h4`)),
    ...[70, 110, 150].map(y => T(xe - 8, y + 5, br((meioAuc + (107 - y) * kpx).toFixed(2)), 'dg-p', 'end')),
    T(xe + 10, 18, L('AUC por semente (↑ maior)', 'AUC per seed (↑ higher)'), 'dg-p', 'start')];
  const n = c.sementes, rA = sorte(11), rB = sorte(29);
  const sp = e ? 90 : 120, esp = e ? 100 : 120;
  const pares = [];
  for (let i = 0; i < n; i++) { const ea = (rA() - .5) * esp; pares.push({ a: 110 + ea, b: 104 + (c.regra === 'pareada' ? ea + (rB() - .5) * 8 : (rB() - .5) * esp) }); }
  // na regra pareada, a mesma semente fica na mesma coluna dos dois lados, em ordem: as linhas dos pares não se cruzam
  if (c.regra === 'pareada') pares.sort((p, q) => p.a - q.a);
  const cols = e ? [['A', 98], ['B', 248]] : [['A', 150], ['B', 360]];
  const xp = (x, i) => x - sp / 2 + (i + .5) * sp / Math.max(n, 1);
  if (c.regra === 'pareada') pares.forEach((p, i) => out.push(P(`M${xp(cols[0][1], i)},${p.a} L${xp(cols[1][1], i)},${p.b}`, 'dg-par')));
  cols.forEach(([k, x]) => {
    const ys = pares.map(p => (k === 'A' ? p.a : p.b));
    ys.forEach((y, i) => out.push(C(xp(x, i), y, e ? 4 : 5, 'dg-ponto')));
    const y = c.regra === 'melhor' ? Math.min(...ys) : ys.reduce((a, b) => a + b, 0) / n;
    const cls = c.regra === 'melhor' ? 'dg-alerta dg-grosso' : 'dg-forte dg-grosso';
    out.push(P(`M${x - 20},${y} H${x + 20}`, cls), T(x, yb + 20, `${L('modelo', 'model')} ${k}`));
  });
  // a legenda fica embaixo, num lugar só (nada de rótulo no meio das linhas)
  const leg = c.regra === 'melhor' ? L('melhor rodada de cada modelo', 'best run of each model') : L('média de cada modelo', 'mean of each model');
  out.push(P(`M${xd - (e ? 150 : 190)},${yb + 40} h22`, c.regra === 'melhor' ? 'dg-alerta dg-grosso' : 'dg-forte dg-grosso'), T(xd - (e ? 122 : 162), yb + 45, e ? (c.regra === 'melhor' ? L('melhor rodada', 'best run') : L('média', 'mean')) : leg, c.regra === 'melhor' ? 'dg-alerta' : 'dg-p', 'start'));
  out.push(e ? T(xe, yb + 45, `${n} ${n === 1 ? L('semente', 'seed') : L('sementes', 'seeds')}`, 'dg-p', 'start') : T(xd, 18, `${n} ${n === 1 ? L('semente', 'seed') : L('sementes', 'seeds')}`, 'dg-p', 'end'));
  return { o: out, h: yb + 52 };
}

function capacidadeDes(c, d, meta, e) {
  // pedidos chegam pela esquerda, esperam juntar o lote (relógio), entram nas réplicas (os quadradinhos acesos são o lote
  // médio de verdade; os apagados, o lote máximo; a régua na base de cada uma é a carga) e saem com a latência p95
  const r = calcular('capacidade', c, d);
  const out = [T(16, 18, L('pedidos', 'requests'), 'dg-p', 'start')];
  for (let i = 0; i < 9; i++) out.push(C(22 + (i % 3) * 14, 40 + Math.floor(i / 3) * 14 + (i % 2) * 4, 3.4, 'dg-ponto'));
  out.push(seta(66, 58, 90, 58));
  const a = c.espera / 50 * Math.PI * 2 * .999, cx = 114, cy = 58;
  out.push(C(cx, cy, 20), c.espera ? P(`M${cx},${cy - 20} A20,20 0 ${a > Math.PI ? 1 : 0} 1 ${cx + 20 * Math.sin(a)},${cy - 20 * Math.cos(a)}`, 'dg-forte dg-grosso') : null, P(`M${cx},${cy} V${cy - 13}`));
  // no celular a espera vai em duas linhas embaixo do relógio, longe da carga e do lote das réplicas
  if (e) out.push(T(cx - 6, cy + 40, L('espera', 'wait'), 'dg-p'), T(cx - 6, cy + 58, `${c.espera} ms`, 'dg-p'));
  else out.push(T(cx, cy + 42, `${L('espera', 'wait')} ${c.espera} ms`, 'dg-p'));
  out.push(seta(136, 58, e ? 156 : 166, 58));
  const n = c.replicas, porLinha = e ? 4 : 6, col = Math.min(n, porLinha), lin = Math.ceil(n / porLinha);
  const xr = e ? 162 : 172, area = e ? 164 : 250, larg = Math.min(e ? 38 : 46, area / col - 6), alt = e ? 46 : lin > 1 ? 52 : 70, gy = 8;
  const slots = Math.min(c.lote, 16), cheios = Math.min(slots, Math.round(r.lote_efetivo / Math.max(1, c.lote) * slots));
  const u = Math.min(1, r.utilizacao), estourou = r.utilizacao >= 1;
  for (let i = 0; i < n; i++) {
    const x = xr + (i % porLinha) * (larg + 6), y = (e ? 14 : 24) + Math.floor(i / porLinha) * (alt + gy);
    out.push(R(x, y, larg, alt, estourou ? 'dg-alerta' : ''));
    const lado = Math.min(e ? 6 : 8, (larg - 8) / 4 - 2);
    for (let k = 0; k < slots; k++) out.push(R(x + 5 + (k % 4) * (lado + 2), y + 6 + Math.floor(k / 4) * (lado + 2), lado, lado, k < cheios ? 'dg-cheio' : 'dg-fosco', 1));
    // a carga da réplica: uma régua na base do rack (trilho apagado + o quanto está ocupada)
    out.push(R(x + 4, y + alt - 10, larg - 8, 5, 'dg-fosco', 1), R(x + 4, y + alt - 10, Math.max(1, (larg - 8) * u), 5, estourou ? 'dg-alerta dg-cheio' : 'dg-cheio', 1));
  }
  const baseR = (e ? 14 : 24) + lin * (alt + gy) - gy;
  const rotCarga = `${L('carga', 'load')} ${Math.round(Math.min(9.99, r.utilizacao) * 100)}% · ${L('lote', 'batch')} ${br(r.lote_efetivo)} ${L('de', 'of')} ${c.lote}`;
  const p95 = `p95 ${r.p95_ms >= 99999 ? '∞' : mil(r.p95_ms)} ms`;
  if (e) {
    const xm = xr + (col * (larg + 6) - 6) / 2;
    // a carga e o lote logo embaixo dos racks (presos a eles), depois a saída
    out.push(T(xm, baseR + 20, `${L('carga', 'load')} ${Math.round(Math.min(9.99, r.utilizacao) * 100)}%`, estourou ? 'dg-alerta' : 'dg-forte'), T(xm, baseR + 38, `${L('lote', 'batch')} ${br(r.lote_efetivo)} ${L('de', 'of')} ${c.lote}`, 'dg-p'),
      seta(xm, baseR + 46, xm, baseR + 66), T(xm, baseR + 84, L('respostas', 'responses'), 'dg-p'), T(xm, baseR + 104, p95, r.p95_ms >= 99999 ? 'dg-alerta' : 'dg-forte'));
    return { o: out.filter(Boolean), h: Math.max(184, baseR + 112) };
  }
  const xf = xr + col * (larg + 6);
  out.push(seta(xf, 58, xf + 30, 58), T(xf + 36, 54, L('respostas', 'responses'), 'dg-p', 'start'), T(xf + 36, 76, p95, r.p95_ms >= 99999 ? 'dg-alerta' : 'dg-forte', 'start'),
    T(xr, baseR + 22, rotCarga, estourou ? 'dg-alerta' : 'dg-p', 'start'));
  return { o: out.filter(Boolean), h: Math.max(126, baseR + 34) };
}

function canaryDes(c, d, meta, e) {
  // o fluxo se divide em duas faixas cheias: a espessura de cada uma é a fatia do tráfego
  const T0 = e ? 56 : 64, f = c.fatia / 100, tc = Math.max(2, T0 * f), tp = T0 - tc;
  const xa = e ? 16 : 20, xs = e ? 96 : 150, xb = e ? 196 : 300, xbox = e ? 232 : 370, wb = e ? 72 : 80;
  const yc = e ? 94 : 96, y7 = e ? 54 : 56, y8 = e ? 138 : 136;
  const out = [R(xa, yc - T0 / 2, xs - xa, T0, 'dg-faixa', 0),
    ramo(xs, yc - T0 / 2, yc - T0 / 2 + tp, xb, y7 - tp / 2, y7 + tp / 2, xbox - 6, 'dg-faixa'),
    ramo(xs, yc - T0 / 2 + tp, yc + T0 / 2, xb, y8 - tc / 2, y8 + tc / 2, xbox - 6, 'dg-faixa dg-faixa-v8'),
    ...caixa(xbox, y7 - 16, wb, 32, 'v7'), ...caixa(xbox, y8 - 16, wb, 32, 'v8', 'dg-forte'),
    T((xs + xb) / 2 + 20, y7 - tp / 2 - 8, `${100 - c.fatia}%`, 'dg-p'), T((xs + xb) / 2 + 20, y8 + tc / 2 + 18, `${c.fatia}%`, 'dg-forte'),
    // de onde sai o tráfego: todo o tráfego entra pela esquerda
    ...(e ? [T((xa + xs) / 2, yc - T0 / 2 - 26, L('tráfego', 'traffic'), 'dg-p'), T((xa + xs) / 2, yc - T0 / 2 - 10, '100%', 'dg-p')]
      : [T((xa + xs) / 2, yc - T0 / 2 - 8, L('tráfego 100%', 'traffic 100%'), 'dg-p')])];
  // o limite: uma linha de corte na saída da v8 (se o erro passar disso, a v8 é desligada)
  const xl = xbox + wb + (e ? 6 : 12);
  out.push(P(`M${xl},${y8 - 22} V${y8 + 22}`, 'dg-forte dg-tracejado dg-grosso'),
    e ? T(xbox + wb, y8 + 44, `${L('corta se o erro passar', 'cut if error exceeds')} +${c.limite}%`, 'dg-p', 'end') : T(xl + 4, y8 + 42, `${L('corta se o erro passar', 'cut if error exceeds')} +${c.limite}%`, 'dg-p', 'end'));
  // a régua da janela: a mesma escala dos controles (as cinco posições igualmente espaçadas)
  const V = [10, 30, 60, 120, 240], rx0 = e ? 30 : 60, rx1 = e ? 310 : 460, yr = e ? 228 : 218;
  const xm = i => rx0 + i * (rx1 - rx0) / (V.length - 1), ia = Math.max(0, V.indexOf(c.janela));
  out.push(T(e ? 16 : 20, yr - 18, L('janela (min)', 'window (min)'), 'dg-p', 'start'), P(`M${rx0},${yr} H${rx1}`),
    R(rx0, yr - 6, xm(ia) - rx0, 12, 'dg-cheio', 2), ...V.map((m, i) => [P(`M${xm(i)},${yr - 8} v16`, i === ia ? 'dg-forte' : ''), T(xm(i), yr + 26, `${m}`, i === ia ? 'dg-forte' : 'dg-p')]).flat());
  return { o: out, h: yr + 34 };
}

function driftDes(c, d, meta, e) {
  const out = [], b0 = e ? 16 : 30, pas = e ? 44 : 42, yb = e ? 140 : 150;
  const ref = [18, 40, 70, 90, 64, 36, 16], hoje = [12, 26, 52, 78, 88, 58, 26];
  out.push(P(`M${b0 - 6},${yb} H${b0 + 6 * pas + 40}`));
  ref.forEach((v, i) => out.push(R(b0 + i * pas, yb - v, 34, v, 'dg-tracejado', 0)));
  hoje.forEach((v, i) => out.push(R(b0 + 8 + i * pas, yb - v, 18, v, 'dg-fosco', 0)));
  const refTxt = c.referencia === 'sazonal' ? [L('referência:', 'reference:'), L('a mesma hora em outros dias', 'same hour on other days')] : [L('referência:', 'reference:'), L('fixa, todas as horas', 'fixed, all hours')];
  // no celular a legenda quebra em duas linhas para não passar da borda da placa
  if (e) out.push(T(b0, 14, refTxt[0], 'dg-p', 'start'), T(b0, 32, refTxt[1], 'dg-p', 'start'));
  else out.push(T(b0, 18, `${refTxt[0]} ${refTxt[1]}`, 'dg-p', 'start'));
  // janela: colchete proporcional (escala log)
  const jw = 40 + Math.log(c.janela) / Math.log(72) * (e ? 250 : 260);
  out.push(P(`M${b0},${yb + 22} v8 H${b0 + jw} v-8`, 'dg-forte'), T(b0 + jw / 2, yb + 48, `${L('janela', 'window')} ${c.janela} h`, 'dg-p'));
  // o mostrador do alarme: escala de 0,05 a 0,30 escrita nas pontas, ponteiro no limiar escolhido
  const cx = e ? 96 : 430, cy = e ? yb + 140 : 132, r = e ? 56 : 62, v0 = .05, v1 = .3;
  const ang = v => Math.PI * (1 - (v - v0) / (v1 - v0));
  const pt = (v, rr) => `${(cx + rr * Math.cos(ang(v))).toFixed(1)},${(cy - rr * Math.sin(ang(v))).toFixed(1)}`;
  out.push(P(`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`), ...[.05, .1, .15, .2, .25, .3].map(v => P(`M${pt(v, r)} L${pt(v, r - 8)}`)),
    P(`M${cx},${cy} L${pt(c.limiar, r - 12)}`, 'dg-forte dg-grosso'), C(cx, cy, 5, 'dg-ponto'),
    T(cx - r, cy + 20, br(v0.toFixed(2)), 'dg-p'), T(cx + r, cy + 20, br(v1.toFixed(2)), 'dg-p'));
  if (e) out.push(T(cx + r + 26, cy - 30, L('alarme', 'alarm'), 'dg-p', 'start'), T(cx + r + 26, cy - 8, `PSI ≥ ${br(c.limiar)}`, 'dg-forte', 'start'));
  else out.push(T(cx, cy - r - 24, `${L('alarme', 'alarm')}: PSI ≥ ${br(c.limiar)}`, 'dg-forte'));
  return { o: out, h: e ? cy + 32 : H };
}

function ragDes(c, d, meta, e) {
  const w = e ? WC : W, x0 = e ? 16 : 20;
  const out = [T(x0, 16, L('manual em pedaços', 'manual in chunks'), 'dg-p', 'start'), T(w - x0, 16, `${c.pedaco} ${L('tok/pedaço', 'tok/chunk')}`, 'dg-p', 'end')];
  const larg = 6 + c.pedaco / 2048 * (e ? 46 : 74), n = Math.floor((w - 2 * x0) / (larg + 4));
  const k = Math.min(c.k, 20), sel = escolhidos(n, k);
  // em cima, acesos, os k pedaços que a busca trouxe do manual
  for (let i = 0; i < n; i++) out.push(R(x0 + i * (larg + 4), 26, larg, 28, sel.has(i) ? 'dg-forte dg-aceso' : 'dg-fosco', 1));
  const yk = 116, kw = Math.min(14, (e ? 150 : 260) / k - 3), xf = x0 + (k * (kw + 3) - 3) / 2;
  // o funil (ou a seta) desce dos pedaços acesos do manual até a fila dos k trechos
  if (c.reranker === 'sim') {
    const tb = Math.max(x0, xf - 34), te = xf + 34, ta = x0, tz = e ? w * .62 : w * .5;
    out.push(P(`M${ta},64 L${tz},64 L${te},98 L${tb},98 Z`), T((ta + tz) / 2 + 6, 84, L('reordenador: 50 → k', 'reranker: 50 → k'), 'dg-p'), seta(xf, 100, xf, yk - 4));
  } else out.push(seta(xf, 62, xf, yk - 6));
  for (let i = 0; i < k; i++) out.push(R(x0 + i * (kw + 3), yk, kw, 24, 'dg-forte dg-cheio', 1));
  // (no celular em duas linhas, para não encostar na seta nem na caixa do contexto)
  out.push(...(e ? [T(x0, yk + 44, `k = ${c.k}`, 'dg-p', 'start'), T(x0, yk + 62, L('trechos', 'chunks'), 'dg-p', 'start')] : [T(x0, yk + 44, `k = ${c.k} ${L('trechos', 'chunks')}`, 'dg-p', 'start')]));
  // à direita, a janela de contexto numa escala redonda (0 até um pouco acima do teto da meta): a linha gravada é o
  // limite; enche com os pedaços (k × pedaço) e, por cima, as instruções; a folga é a distância até a linha
  const prompt = d.prompt_tokens ?? 600, ped = c.k * c.pedaco, tok = ped + prompt, cap = teto(meta, 'tokens', 16000);
  const passo = cap > 8000 ? 5000 : 1000, esc = Math.max(Math.ceil(cap * 1.4 / passo) * passo, Math.ceil(tok / passo) * passo);
  const bx = e ? 156 : 296, bw = e ? 72 : 100, by = e ? 98 : 84, bh = e ? 90 : 96, ih = bh - 8;
  const fP = Math.min(1, ped / esc), fI = Math.min(1 - fP, prompt / esc), passou = tok > cap;
  const hP = ih * fP, hI = ih * fI, yl = by + bh - 4 - ih * Math.min(1, cap / esc);
  const folga = cap - tok;
  const ys = by + bh - 16;
  out.push(seta(x0 + k * (kw + 3) + 6, yk + 12, bx - 4, ys), T(bx + bw / 2, by - 8, L('contexto do LLM', 'LLM context'), 'dg-p'), R(bx, by, bw, bh),
    R(bx + 5, by + bh - 4 - hP, bw - 10, hP, passou ? 'dg-alerta dg-cheio' : 'dg-cheio', 1),
    hI > .5 ? R(bx + 5, by + bh - 4 - hP - hI, bw - 10, hI, passou ? 'dg-alerta dg-fosco' : 'dg-instr', 1) : null,
    // o limite gravado e a escala escrita ao lado
    P(`M${bx - 6},${yl} H${bx + bw + 2}`, passou ? 'dg-alerta' : 'dg-forte dg-tracejado'),
    // o limite numa linha só, ao lado da tracejada (o topo da escala fica sozinho no alto)
    T(bx + bw + (e ? 6 : 10), yl + 4, `${L('limite', 'limit')} ${mil(cap)}`, e ? 'dg-p dg-mini' : 'dg-p', 'start'),
    T(bx + bw + 8, by + 10, mil(esc), 'dg-p', 'start'), T(bx + bw + 8, by + bh, '0', 'dg-p', 'start'),
    e ? T(bx - 2, by + bh + 20, `${mil(tok)} tokens`, passou ? 'dg-alerta' : 'dg-forte', 'start') : T(bx + bw / 2, by + bh + 20, `${mil(tok)} tokens`, passou ? 'dg-alerta' : 'dg-forte'),
    // a legenda dos dois tons do enchimento, logo embaixo da caixa
    R(bx - 2, by + bh + 31, 12, 12, passou ? 'dg-alerta dg-cheio' : 'dg-cheio', 1), T(bx + 16, by + bh + 42, `${mil(ped)} ${L('trechos', 'chunks')}`, 'dg-p dg-mini', 'start'),
    R(bx - 2, by + bh + 51, 12, 12, passou ? 'dg-alerta dg-fosco' : 'dg-instr', 1), T(bx + 16, by + bh + 62, `${mil(prompt)} ${L('instruções', 'prompt')}`, 'dg-p dg-mini', 'start'),
    T(bx - 2, by + bh + 84, passou ? `${L('passou', 'over by')} ${mil(-folga)}` : `${L('folga', 'headroom')} ${mil(folga)}`, passou ? 'dg-alerta' : 'dg-p', 'start'));
  if (passou) out.push(T(bx + bw / 2, by + 18, L('não cabe', 'overflows'), 'dg-alerta'));
  return { o: out.filter(Boolean), h: by + bh + 92 };
}

function roteamentoDes(c, d, meta, e) {
  const cache = c.cache !== 'nao', nomeCache = { nao: L('desligado', 'off'), exato: L('exato', 'exact'), semantico: L('semântico', 'semantic') }[c.cache];
  const nomes = { pequeno: L('pequeno', 'small'), medio: L('médio', 'medium'), grande: L('grande', 'large') };
  const ativo = m => c.modelo === m || (c.modelo === 'roteado' && m !== 'medio');
  if (e) {
    const out = [...caixa(16, 22, 84, 36, L('pedido', 'request')), seta(104, 40, 128, 40), R(132, 12, 110, 56, cache ? 'dg-forte' : 'dg-tracejado'), T(187, 36, 'cache'), T(187, 56, nomeCache, 'dg-p'),
      seta(187, 72, 187, 96), C(187, 116, 18, c.modelo === 'roteado' ? 'dg-forte' : ''), T(161, 121, L('roteador', 'router'), 'dg-p', 'end')];
    [['pequeno', 16], ['medio', 126], ['grande', 236]].forEach(([m, x]) => {
      out.push(P(`M187,134 L${x + 44},162`, ativo(m) ? 'dg-forte' : 'dg-fino dg-tracejado'), R(x, 164, 88, 32, ativo(m) ? 'dg-forte' : 'dg-fosco'), T(x + 44, 185, nomes[m], ativo(m) ? '' : 'dg-p'));
    });
    const sw = 308 * c.saida / 1024;
    out.push(T(16, 226, `${L('saída', 'output')} ≤ ${c.saida} tok`, 'dg-p', 'start'), R(16, 236, 308, 12, '', 3), R(16, 236, sw, 12, 'dg-cheio', 3),
      ...[[0, 'start'], [512, 'middle'], [1024, 'end']].map(([v, a]) => T(16 + v / 1024 * 308, 268, String(v), 'dg-p', a)), ...[0, 512, 1024].map(v => P(`M${16 + v / 1024 * 308},248 v6`)));
    return { o: out, h: 274 };
  }
  const out = [...caixa(10, 84, 74, 36, L('pedido', 'request')), seta(86, 102, 112, 102)];
  out.push(R(116, 70, 90, 64, cache ? 'dg-forte' : 'dg-tracejado'), T(161, 96, 'cache'), T(161, 116, nomeCache, 'dg-p'));
  out.push(seta(208, 102, 240, 102), C(262, 102, 20, c.modelo === 'roteado' ? 'dg-forte' : ''), T(262, 66, L('roteador', 'router'), 'dg-p'));
  [['pequeno', 40], ['medio', 102], ['grande', 164]].forEach(([m, y]) => {
    out.push(P(`M282,102 L340,${y + 16}`, ativo(m) ? 'dg-forte' : 'dg-fino dg-tracejado'), R(344, y, 96, 32, ativo(m) ? 'dg-forte' : 'dg-fosco'), T(392, y + 21, nomes[m], ativo(m) ? '' : 'dg-p'));
  });
  // a saída numa régua de 0 a 1024 tokens, com a escala gravada à esquerda da barra
  const sw = c.saida / 1024 * 112;
  out.push(seta(442, 116, 450, 116), R(454, 60, 28, 112, '', 3), R(454, 172 - sw, 28, sw, 'dg-cheio', 3), T(516, 18, L('saída', 'output'), 'dg-p', 'end'), T(516, 38, `≤ ${c.saida} tok`, 'dg-p dg-mini', 'end'),
    ...[[0, '0'], [512, '512'], [1024, '1024']].map(([v, r]) => T(490, 172 - v / 1024 * 112 + 4, r, 'dg-p dg-mini', 'start')),
    ...[0, 512, 1024].map(v => P(`M482,${172 - v / 1024 * 112} h5`)));
  return { o: out, h: 204 };
}

const SIM = { limiar: limiarDes, vazamento: vazamentoDes, sementes: sementesDes, capacidade: capacidadeDes, canary: canaryDes, drift: driftDes, rag: ragDes, roteamento: roteamentoDes };
export function diagramaSim(modelo, cfg, dados, meta, estreito) {
  const f = SIM[modelo];
  const r = f ? f(cfg, dados || {}, meta || [], !!estreito) : { o: [], h: H };
  return svg(estreito ? WC : W, r.h, r.o, `diag-sim diag-${modelo}${estreito ? ' diag-cel' : ''}`);
}

// ---------- miudezas gravadas ----------
// a orca de perfil, para o marcador "você está aqui" (traço simples)
export function orcaMini(cls = '') {
  // o marcador desenhado pela arte (img/marcador-orca.svg): a orca de verdade em miniatura, cabeça à esquerda,
  // dorsal alta e reta, mancha do olho, ventre branco, sela cinza e caudal na horizontal
  const im = document.createElement('img');
  im.className = `orca-mini ${cls}`.trim();
  im.src = 'img/marcador-orca.svg'; im.alt = ''; im.width = 64; im.height = 32; im.decoding = 'async';
  im.setAttribute('aria-hidden', 'true');
  return im;
}
// assinatura da Comandante Ilha (um traço contínuo, como caneta em acrílico)
export function assinaturaIlha() {
  return s('svg', { viewBox: '0 0 220 70', class: 'assinatura', 'aria-hidden': 'true', focusable: 'false' },
    P('M8,48 C14,20 22,12 24,22 C26,34 18,52 20,54 C24,58 32,28 38,30 C42,32 36,50 42,50 C48,50 50,26 54,28 C58,30 52,52 60,50 C70,46 70,30 78,32 C86,34 76,52 86,50 C98,48 104,28 116,30 C126,32 114,52 128,48 C142,44 150,36 162,38 C176,40 168,52 182,46 C194,40 204,34 212,36'),
    P('M30,60 C80,56 140,58 200,54', 'dg-fino'));
}
// selo da estação: anel com a orca e as iniciais
export function seloEstacao() {
  const out = [C(60, 60, 56), C(60, 60, 48, 'dg-tracejado')];
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; out.push(P(`M${60 + 52 * Math.cos(a)},${60 + 52 * Math.sin(a)} L${60 + 56 * Math.cos(a)},${60 + 56 * Math.sin(a)}`)); }
  // a silhueta da orca (dorsal alta, mancha do olho, sela atrás da dorsal), nadando dentro do anel
  const orca = [P('M22,64 C26,54 40,49 56,50 L62,30 L67,51 C78,52 86,55 92,57 L108,52 L101,59 L108,66 L92,62 C82,67 70,72 52,72 C36,72 24,70 22,64 Z', 'selo-orca'),
    P('M31,59 C34,56 41,56 44,59 C41,61 34,61 31,59 Z', 'selo-mancha'), P('M66,53 C72,52 78,54 82,57 C76,58 70,57 66,53 Z', 'selo-sela'), P('M26,66 C38,70 54,70 70,66', 'selo-ventre'), P('M40,66 C44,72 50,76 56,74 C52,70 48,68 46,66', 'selo-ventre')];
  return s('svg', { viewBox: '0 0 120 120', class: 'selo-estacao', 'aria-hidden': 'true', focusable: 'false' }, out, orca, T(60, 96, 'ORC', 'selo-sigla'));
}

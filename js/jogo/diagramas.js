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
      out.push(seta(x + dx / n * 52, y + dy / n * 22, x2 - dx / n * 52, y2 - dy / n * 22, i === 0 ? 'dg-forte' : ''));
      out.push(...caixa(x - 48, y - 15, 96, 30, t, i === 0 ? 'dg-forte' : ''));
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
    out.push(P('M380,160 C400,40 420,40 440,160', 'dg-forte'), P('M425,60 V160', 'dg-alerta'), T(430, 180, 'p95', 'dg-alerta'));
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
    P('M20,160 C80,150 120,120 180,110', 'dg-forte'), P('M180,110 C220,104 250,96 280,90', 'dg-tracejado dg-alerta'), T(232, 80, L('AIS desligado', 'AIS off'), 'dg-alerta'),
    P('M280,90 C320,84 360,100 390,120', 'dg-forte'), P('M384,112 l10,8 -12,4', 'dg-forte'), ...[0, 1, 2, 3].map(i => C(40 + i * 40, 158 - i * 14, 3, 'dg-ponto'))];
  return svg(480, 200, out, 'diag-mundo');
}

// ---------- simulador: um desenho por modelo, refeito a cada mudança nos controles ----------
const W = 520, H = 210;
const SIM = {
  limiar(c) {
    const x = v => 30 + v * 460, y0 = 150;
    const out = [P(`M30,${y0} H490`), P(sino(30, 490, x(.25), 55, 100, y0), 'dg-fosco-l'), P(sino(30, 490, x(.72), 45, 46, y0), 'dg-forte')];
    const lx = x(c.limiar);
    out.push(R(lx, 22, 490 - lx, y0 - 22, 'dg-area', 0), P(`M490,22 V${y0}`, 'dg-tracejado dg-fino'), P(`M${lx},16 V${y0 + 6}`, 'dg-forte dg-grosso'), T(Math.max(60, Math.min(460, lx)), 12, `${L('limiar', 'threshold')} ${String(c.limiar).replace('.', L(',', '.'))}`, 'dg-forte'));
    out.push(T(x(.25), y0 - 104, L('normais', 'normal'), 'dg-p'), T(x(.72), y0 - 52, L('casos reais', 'real cases'), 'dg-p'), T(Math.min(470, lx + 50), 40, L('alertas →', 'alerts →'), 'dg-p'));
    // a fila de revisão: chegada (misturada) ou maior escore primeiro
    const alt = [.4, .9, .55, .3, .8, .65, .35, .95, .5, .7];
    const fila = c.fila === 'escore' ? [...alt].sort((a, b) => b - a) : alt;
    fila.forEach((v, i) => out.push(R(40 + i * 24, 200 - v * 28, 16, v * 28, i < 4 ? 'dg-cheio' : 'dg-fosco', 1)));
    out.push(P('M34,168 v34 M134,168 v34', 'dg-forte'), T(84, 166, L('revisados', 'reviewed'), 'dg-forte'), T(300, 196, c.fila === 'escore' ? L('fila: maior escore primeiro', 'queue: highest score first') : L('fila: ordem de chegada', 'queue: arrival order'), 'dg-p', 'start'));
    return out;
  },
  vazamento(c) {
    const out = [T(20, 24, L('linha do tempo das viagens', 'trip timeline'), 'dg-p', 'start')];
    const n = 20;
    for (let i = 0; i < n; i++) {
      const val = c.divisao === 'temporal' ? i >= 15 : c.divisao === 'grupo' ? [3, 4, 9, 13, 18].includes(i) : i % 4 === 1;
      out.push(R(20 + i * 24, 36, 20, 40, val ? 'dg-cheio' : 'dg-fosco', 1));
    }
    if (c.divisao === 'temporal') out.push(P('M378,28 V86', 'dg-forte dg-grosso'), T(430, 100, L('validação = futuro', 'validation = future'), 'dg-forte'));
    else out.push(T(260, 100, c.divisao === 'grupo' ? L('viagens inteiras, mas meses misturados', 'whole trips, but months mixed') : L('mesma viagem dos dois lados', 'same trip on both sides'), 'dg-alerta'));
    const largo = c.ajuste === 'antes';
    out.push(R(20, 116, largo ? 476 : 356, 28, largo ? 'dg-alerta' : 'dg-forte'), T(largo ? 258 : 198, 135, largo ? L('o pré-processamento vê a validação', 'pre-processing sees validation') : L('ajuste só no treino', 'fit on training only'), largo ? 'dg-alerta' : 'dg-forte'));
    const inc = c.coluna === 'incluir';
    out.push(R(20, 162, 200, 30, inc ? 'dg-alerta' : 'dg-fosco'), T(120, 182, 'inspecionado_em', inc ? 'dg-alerta' : 'dg-p'));
    if (inc) out.push(seta(330, 177, 226, 177, 'dg-alerta'), T(400, 182, L('vem do futuro', 'comes from the future'), 'dg-alerta'));
    else out.push(P('M24,177 H216', 'dg-forte'), T(330, 182, L('coluna removida', 'column removed'), 'dg-forte'));
    return out;
  },
  sementes(c, d) {
    const out = [P('M40,180 H500'), P('M40,30 V180'), ...[46, 106, 166].map((y, i) => [P(`M34,${y} h6`), T(30, y + 4, ['+', '·', '−'][i], 'dg-p', 'end')]).flat(), T(46, 22, L('AUC por semente', 'AUC per seed'), 'dg-p', 'start')];
    const n = c.sementes, rA = sorte(11), rB = sorte(29);
    const ys = { A: [], B: [] };
    for (let i = 0; i < n; i++) { const e = (rA() - .5) * 120; ys.A.push(106 + e); ys.B.push(100 + (c.regra === 'pareada' ? e + (rB() - .5) * 16 : (rB() - .5) * 120)); }
    [['A', 140], ['B', 350]].forEach(([k, x]) => {
      ys[k].forEach((y, i) => out.push(C(x - 60 + (i + .5) * 120 / Math.max(n, 1), y, 5, 'dg-ponto')));
      if (c.regra === 'melhor') { const y = Math.min(...ys[k]); out.push(P(`M${x - 70},${y} H${x + 70}`, 'dg-alerta dg-grosso'), T(x + 76, y + 4, L('melhor', 'best'), 'dg-alerta', 'start')); }
      else { const m = ys[k].reduce((a, b) => a + b, 0) / n; out.push(P(`M${x - 70},${m} H${x + 70}`, 'dg-forte dg-grosso'), T(x + 76, m + 4, L('média', 'mean'), 'dg-p', 'start')); }
      out.push(T(x, 200, `${L('modelo', 'model')} ${k}`));
    });
    if (c.regra === 'pareada') ys.A.forEach((y, i) => { const xa = 140 - 60 + (i + .5) * 120 / n, xb = 350 - 60 + (i + .5) * 120 / n; out.push(P(`M${xa},${y} L${xb},${ys.B[i]}`, 'dg-tracejado dg-fino')); });
    out.push(T(500, 22, `${n} ${n === 1 ? L('semente', 'seed') : L('sementes', 'seeds')}`, 'dg-p', 'end'));
    return out;
  },
  capacidade(c, d) {
    // pedidos chegam pela esquerda, esperam juntar o lote (relógio), entram nas réplicas (os quadradinhos acesos são o lote
    // médio de verdade; os apagados, o lote máximo) e saem pela direita com a latência p95
    const r = calcular('capacidade', c, d);
    const out = [T(20, 22, L('pedidos', 'requests'), 'dg-p', 'start')];
    for (let i = 0; i < 9; i++) out.push(C(24 + (i % 3) * 14, 46 + Math.floor(i / 3) * 14 + (i % 2) * 4, 3.4, 'dg-ponto'));
    out.push(seta(70, 64, 100, 64));
    // relógio da espera
    const a = c.espera / 50 * Math.PI * 2 * .999, cx = 124, cy = 64;
    out.push(C(cx, cy, 20), c.espera ? P(`M${cx},${cy - 20} A20,20 0 ${a > Math.PI ? 1 : 0} 1 ${cx + 20 * Math.sin(a)},${cy - 20 * Math.cos(a)}`, 'dg-forte dg-grosso') : null, P(`M${cx},${cy} V${cy - 13}`), T(cx, 102, `${L('espera', 'wait')} ${c.espera} ms`, 'dg-p'));
    out.push(seta(146, 64, 172, 64));
    const n = c.replicas, col = Math.min(n, 6), lin = Math.ceil(n / 6), larg = Math.min(46, 250 / col - 6), alt = lin > 1 ? 52 : 70;
    const slots = Math.min(c.lote, 16), cheios = Math.min(slots, Math.round(r.lote_efetivo / Math.max(1, c.lote) * slots));
    for (let i = 0; i < n; i++) {
      const x = 178 + (i % 6) * (larg + 6), y = 30 + Math.floor(i / 6) * (alt + 8);
      out.push(R(x, y, larg, alt, r.utilizacao >= 1 ? 'dg-alerta' : ''));
      const lado = Math.min(8, (larg - 8) / 4 - 2);
      for (let k = 0; k < slots; k++) out.push(R(x + 5 + (k % 4) * (lado + 2), y + 6 + Math.floor(k / 4) * (lado + 2), lado, lado, k < cheios ? 'dg-cheio' : 'dg-fosco', 1));
      // a carga: uma barra na base de cada réplica
      const u = Math.min(1, r.utilizacao);
      out.push(R(x + 4, y + alt - 9, (larg - 8) * u, 4, r.utilizacao >= 1 ? 'dg-alerta dg-cheio' : 'dg-cheio', 1));
    }
    const xf = 178 + col * (larg + 6) + 4;
    out.push(seta(xf, 64, xf + 28, 64), T(514, 100, L('respostas', 'responses'), 'dg-p', 'end'), T(514, 122, `p95 ${r.p95_ms >= 99999 ? '∞' : r.p95_ms} ms`, r.p95_ms >= 99999 ? 'dg-alerta' : 'dg-forte', 'end'));
    out.push(T(20, 182, `${n} ${n === 1 ? L('réplica', 'replica') : L('réplicas', 'replicas')} · ${L('lote médio', 'avg batch')} ${String(r.lote_efetivo).replace('.', L(',', '.'))} ${L('de', 'of')} ${c.lote}`, 'dg-p', 'start'),
      T(20, 204, `${L('carga de cada réplica', 'load per replica')}: ${Math.round(Math.min(9.99, r.utilizacao) * 100)}%`, r.utilizacao >= 1 ? 'dg-alerta' : 'dg-p', 'start'));
    return out.filter(Boolean);
  },
  canary(c) {
    // o fluxo se divide: a espessura de cada ramo é a fatia
    const total = 44, fc = Math.max(1.5, total * c.fatia / 100), fp = Math.max(1.5, total - fc);
    const out = [P('M20,70 H150', 'dg-fluxo'), P('M150,70 C210,70 210,50 270,50 H360', 'dg-fluxo'), P('M150,70 C210,70 210,110 270,110 H360', 'dg-fluxo dg-canario')];
    out[0].style.strokeWidth = `${total}px`; out[1].style.strokeWidth = `${fp}px`; out[2].style.strokeWidth = `${fc}px`;
    out.push(...caixa(370, 34, 80, 32, 'v7'), ...caixa(370, 94, 80, 32, 'v8', 'dg-forte'), T(300, 18, `${100 - c.fatia}%`, 'dg-p'), T(300, 150, `${c.fatia}%`, 'dg-forte'));
    // a régua da janela com a varredura
    const xm = m => 40 + Math.log(m / 10 + 1) / Math.log(25) * 420;
    out.push(P('M40,176 H460'), ...[10, 30, 60, 120, 240].map(m => [P(`M${xm(m)},170 v12`), T(xm(m), 200, `${m}`, 'dg-p')]).flat());
    out.push(R(40, 168, xm(c.janela) - 40, 16, 'dg-cheio', 2), T(20, 164, L('janela (min)', 'window (min)'), 'dg-p', 'start'));
    // o limite de erros, linha sobre a taxa do v8
    out.push(P('M462,94 V130', 'dg-p'), P(`M456,${130 - Math.min(36, c.limite / 100 * 36)} h14`, 'dg-forte dg-grosso'), T(492, 116, `+${c.limite}%`, 'dg-forte'), T(492, 140, L('limite', 'limit'), 'dg-p'));
    return out;
  },
  drift(c) {
    const out = [P('M20,150 H330')];
    const ref = [18, 40, 70, 90, 64, 36, 16], hoje = [12, 26, 52, 78, 88, 58, 26];
    ref.forEach((v, i) => out.push(R(30 + i * 42, 150 - v, 34, v, 'dg-tracejado', 0)));
    hoje.forEach((v, i) => out.push(R(38 + i * 42, 150 - v, 18, v, 'dg-fosco', 0)));
    out.push(T(30, 20, c.referencia === 'sazonal' ? L('referência: a mesma hora em outros dias', 'reference: same hour other days') : L('referência: fixa, todas as horas', 'reference: fixed, all hours'), 'dg-p', 'start'));
    // janela: colchete proporcional (escala log)
    const jw = 40 + Math.log(c.janela) / Math.log(72) * 260;
    out.push(P(`M30,176 v8 H${30 + jw} v-8`, 'dg-forte'), T(30 + jw / 2, 202, `${L('janela', 'window')} ${c.janela} h`, 'dg-p'));
    // o mostrador do PSI com a marca do limiar
    const ang = v => Math.PI * (1 - v / .3), cx = 430, cy = 140, r = 64;
    const pt = (v, rr) => `${cx + rr * Math.cos(ang(v))},${cy - rr * Math.sin(ang(v))}`;
    out.push(P(`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`), ...[0, .1, .2, .3].map(v => P(`M${pt(v, r)} L${pt(v, r - 8)}`)), P(`M${pt(c.limiar, r + 6)} L${pt(c.limiar, r - 16)}`, 'dg-forte dg-grosso'));
    out.push(T(cx, cy + 22, `${L('alarme', 'alarm')}: PSI ≥ ${String(c.limiar).replace('.', L(',', '.'))}`, 'dg-forte'));
    if (c.referencia === 'sazonal') { for (let i = 0; i < 24; i++) out.push(C(cx - 46 + (i % 12) * 8.4, 34 + Math.floor(i / 12) * 10, 2.4, i % 12 === 9 ? 'dg-forte' : 'dg-ponto')); out.push(T(cx, 66, L('24 h: compara a mesma hora', '24 h: same hour compared'), 'dg-p')); }
    return out;
  },
  rag(c) {
    const out = [T(20, 20, L('manual dividido em pedaços', 'manual split into chunks'), 'dg-p', 'start')];
    const larg = 6 + c.pedaco / 2048 * 74, n = Math.floor(470 / (larg + 4));
    for (let i = 0; i < n; i++) out.push(R(20 + i * (larg + 4), 30, larg, 30, i === 2 ? 'dg-forte' : 'dg-fosco', 1));
    out.push(T(500, 20, `${c.pedaco} ${L('tokens por pedaço', 'tokens per chunk')}`, 'dg-p', 'end'));
    let y = 96;
    if (c.reranker === 'sim') { out.push(P('M150,80 L370,80 L300,120 L220,120 Z'), T(260, 104, L('reordenador: 50 → k', 'reranker: 50 → k'), 'dg-p')); y = 140; }
    else out.push(seta(260, 70, 260, 120));
    const k = Math.min(c.k, 20), kw = Math.min(14, 300 / k - 3), yk = y + (c.reranker === 'sim' ? 0 : 34);
    for (let i = 0; i < k; i++) out.push(R(30 + i * (kw + 3), yk, kw, 24, i === 0 ? 'dg-forte dg-cheio' : 'dg-fosco', 1));
    out.push(T(30, 200, `k = ${c.k} ${L('trechos', 'chunks')}`, 'dg-p', 'start'));
    // à direita, a janela de contexto do LLM enche com k × pedaço
    const tok = c.k * c.pedaco, cheio = Math.min(1, tok / 16000);
    out.push(seta(30 + k * (kw + 3) + 6, yk + 12, 368, yk + 12), R(372, 84, 128, 96), R(378, 174 - 84 * cheio, 116, 84 * cheio, tok > 16000 ? 'dg-alerta dg-cheio' : 'dg-cheio', 2),
      T(436, 78, L('contexto do LLM', 'LLM context'), 'dg-p'), T(436, 200, `${tok.toLocaleString(L('pt-BR', 'en-GB'))} tokens`, tok > 16000 ? 'dg-alerta' : 'dg-p'));
    return out;
  },
  roteamento(c) {
    const out = [...caixa(10, 84, 74, 36, L('pedido', 'request')), seta(86, 102, 112, 102)];
    const cache = c.cache !== 'nao';
    out.push(R(116, 70, 90, 64, cache ? 'dg-forte' : 'dg-tracejado'), T(161, 96, 'cache'), T(161, 116, { nao: L('desligado', 'off'), exato: L('exato', 'exact'), semantico: L('semântico', 'semantic') }[c.cache], 'dg-p'));
    out.push(seta(208, 102, 240, 102), C(262, 102, 20, c.modelo === 'roteado' ? 'dg-forte' : ''), T(262, 140, L('roteador', 'router'), 'dg-p'));
    const ms = [['pequeno', 40], ['medio', 102], ['grande', 164]];
    ms.forEach(([m, y]) => {
      const ativo = c.modelo === m || (c.modelo === 'roteado' && m !== 'medio');
      out.push(P(`M282,102 L340,${y + 16}`, ativo ? 'dg-forte' : 'dg-fino dg-tracejado'), R(344, y, 96, 32, ativo ? 'dg-forte' : 'dg-fosco'), T(392, y + 21, { pequeno: L('pequeno', 'small'), medio: L('médio', 'medium'), grande: L('grande', 'large') }[m], ativo ? '' : 'dg-p'));
    });
    const sw = c.saida / 1024 * 56;
    out.push(seta(442, 116, 456, 116), R(458, 60, 56, 112, '', 3), R(458, 172 - sw * 2, 56, sw * 2, 'dg-cheio', 3), T(486, 50, L('saída', 'output'), 'dg-p'), T(486, 192, `≤ ${c.saida} tok`, 'dg-p'));
    return out;
  },
};
export function diagramaSim(modelo, cfg, dados) {
  const f = SIM[modelo];
  return svg(W, H, f ? f(cfg, dados || {}) : [], `diag-sim diag-${modelo}`);
}

// ---------- miudezas gravadas ----------
// a orca de perfil, para o marcador "você está aqui" (traço simples)
export function orcaMini(cls = '') {
  return s('svg', { viewBox: '0 0 64 32', class: `orca-mini ${cls}`.trim(), 'aria-hidden': 'true', focusable: 'false' },
    P('M4,18 C8,10 20,8 34,10 L38,2 L42,11 C50,12 54,14 58,10 L62,8 L60,16 L62,24 L58,21 C52,22 46,26 30,26 C16,26 6,24 4,18 Z', 'om-corpo'),
    P('M12,16 C14,14 20,14 22,16 C20,18 14,18 12,16 Z', 'om-mancha'), C(10, 16, 1.2, 'om-olho'), P('M10,22 C18,25 30,25 40,22', 'om-ventre'));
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

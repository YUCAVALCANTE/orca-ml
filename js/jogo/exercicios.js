// Orca.ml: os tipos de exercício. Cada um monta a sua área e sabe conferir a própria resposta.
//   escolha     uma opção certa entre três ou quatro (rádio nativo, com o porquê de cada opção)
//   multipla    marcar todas as opções que valem (caixas de marcar)
//   classificar pôr cada item num grupo (um grupo de rádios por item)
//   ordenar     pôr em ordem com Subir e Descer (etapas de um processo)
//   sim         simulação: um modelo determinístico (js/jogo/simulador.js); a pessoa mexe nos controles, roda e confere as metas
//   numero      calcular um valor (custo, recall, poder, tokens…)
// Contextos (antes das opções): recibos, tabela, nota, ficha, fluxo, codigo e barras.
import { t, tx, L } from './i18n.js';
import { h, s, rico, numeroBR } from './ui.js';
import { MODELOS, calcular, cumpre } from './simulador.js';

let serie = 0;
const novoId = p => `${p}-${++serie}`;

// ---------- contextos ----------
export function contexto(c) {
  if (c.tipo === 'recibos') return h('div', { class: 'recibos' }, c.itens.map(r => h('div', { class: 'recibo' }, h('b', {}, tx(r.rot)), h('span', {}, tx(r.val)))));
  if (c.tipo === 'tabela') return tabela(c.colunas, c.linhas, c.legenda);
  if (c.tipo === 'nota') return h('div', { class: 'nota-papel' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null, rico(c.texto));
  if (c.tipo === 'ficha') return h('dl', { class: 'ficha-cat' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null,
    c.linhas.map(([k, v]) => h('div', {}, h('dt', {}, tx(k)), h('dd', {}, tx(v)))));
  if (c.tipo === 'fluxo') return fluxo(c);
  if (c.tipo === 'codigo') return codigo(c);
  if (c.tipo === 'barras') return barras(c);
  return null;
}

function tabela(colunas, linhas, legenda, marcar) {
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(legenda) || L('Tabela', 'Table') },
    h('table', { class: 'tab-papel' },
      legenda ? h('caption', {}, tx(legenda)) : null,
      h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, linhas.map((l, i) => {
        const tr = h('tr', {}, l.map(v => v === '' || v == null
          ? h('td', { class: 'vazio' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('vazio', 'empty')))
          : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? numeroBR(v) : tx(v))));
        if (marcar) marcar(tr, i);
        return tr;
      }))));
}

// Linhagem desenhada como papel preso: colunas de caixas ligadas da esquerda para a direita
function fluxo(c) {
  return h('figure', { class: 'fluxo' },
    h('ol', { class: 'fluxo-cols' }, c.colunas.map(col => h('li', {}, h('ul', {}, col.map(n => h('li', { class: `no${n.destaque ? ' destaque' : ''}` }, tx(n.t))))))),
    c.legenda ? h('figcaption', {}, tx(c.legenda)) : null);
}

// ---------- fichas (rádio e caixa) ----------
function fichas(tipo, opcoes, nome, rotulo) {
  const lista = h('div', { class: 'fichas', role: tipo === 'radio' ? 'radiogroup' : 'group', 'aria-label': rotulo });
  const inputs = opcoes.map((o, i) => {
    const id = novoId('op');
    const inp = h('input', { type: tipo, id, name: nome, value: String(i), class: 'visualmente-oculto' });
    lista.append(h('label', { class: `ficha ficha-${tipo}`, for: id }, inp, h('span', { class: 'l', 'aria-hidden': 'true' }, 'ABCDEFG'[i]), rico(o.texto, 'span', { class: 'ft' }), h('span', { class: 'marc', 'aria-hidden': 'true' })));
    return inp;
  });
  return { lista, inputs };
}

// ---------- tipos ----------
const TIPOS = {
  escolha(ex) {
    const { lista, inputs } = fichas('radio', ex.opcoes, novoId('esc'), tx(ex.enunciado));
    return {
      el: lista, focar: () => inputs[0],
      conferir() {
        const i = inputs.findIndex(x => x.checked);
        if (i < 0) return { vazio: t('escolhaUma') };
        const o = ex.opcoes[i];
        return { ok: !!o.certa, porque: o.porque, detalhe: `opcao ${'ABCDEFG'[i]}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  multipla(ex) {
    const { lista, inputs } = fichas('checkbox', ex.opcoes, novoId('mul'), tx(ex.enunciado));
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Marque todas as que valem.', 'Mark every one that applies.')), lista), focar: () => inputs[0],
      conferir() {
        const marc = inputs.map(x => x.checked);
        if (!marc.some(Boolean)) return { vazio: t('escolhaAlgo') };
        const faltam = ex.opcoes.filter((o, i) => o.certa && !marc[i]).length;
        const sobram = ex.opcoes.filter((o, i) => !o.certa && marc[i]).length;
        if (!faltam && !sobram) return { ok: true };
        const msg = [faltam ? L(`Falta marcar ${faltam}.`, `${faltam} still unmarked.`) : '', sobram ? L(`${sobram} marcada${sobram > 1 ? 's' : ''} não vale${sobram > 1 ? 'm' : ''}.`, `${sobram} marked one${sobram > 1 ? 's don\'t' : ' doesn\'t'} apply.`) : ''].join(' ').trim();
        return { ok: false, quase: faltam + sobram === 1, msg, detalhe: `faltam ${faltam} sobram ${sobram}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  classificar(ex) {
    const grupos = ex.itens.map((it, i) => {
      const nome = novoId('cl');
      const radios = ex.categorias.map(c => {
        const id = novoId('cat');
        const r = h('input', { type: 'radio', name: nome, id, value: c.id, class: 'visualmente-oculto' });
        return { r, lab: h('label', { class: 'gaveta-op', for: id }, r, h('span', {}, tx(c.nome))) };
      });
      const fs = h('fieldset', { class: 'item-cl' }, h('legend', {}, rico(it.texto, 'span')), h('div', { class: 'gavetas-op' }, radios.map(x => x.lab)));
      return { fs, radios, it };
    });
    return {
      el: h('div', { class: 'classificar' }, grupos.map(g => g.fs)), focar: () => grupos[0].radios[0].r,
      conferir() {
        const esc = grupos.map(g => g.radios.find(x => x.r.checked)?.r.value);
        if (esc.some(v => !v)) return { vazio: t('classifiqueTodos') };
        const erradas = grupos.filter((g, i) => esc[i] !== g.it.cat);
        grupos.forEach((g, i) => g.fs.classList.toggle('errado', esc[i] !== g.it.cat));
        if (!erradas.length) return { ok: true };
        return { ok: false, quase: erradas.length === 1, msg: L(`${erradas.length} ${erradas.length > 1 ? 'itens estão na gaveta errada' : 'item está na gaveta errada'} (marcados em vermelho).`, `${erradas.length} item${erradas.length > 1 ? 's are' : ' is'} in the wrong drawer (marked in red).`), detalhe: `erradas ${erradas.length}` };
      },
      travar() { grupos.forEach(g => { g.fs.classList.remove('errado'); g.radios.forEach(x => { x.r.disabled = true; }); }); },
    };
  },
  ordenar(ex) {
    // embaralha de um jeito fixo (sempre o mesmo para a mesma missão) e nunca deixa já na ordem certa
    const n = ex.itens.length;
    let semente = JSON.stringify(ex.itens).length + n * 7919;
    const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
    const ordem = ex.itens.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    if (ordem.every((x, i) => x === i)) ordem.reverse();
    const lista = h('ol', { class: 'ordenar' });
    let travado = false;
    const pintar = (foco) => {
      lista.replaceChildren(...ordem.map((idx, pos) => {
        const cima = h('button', { type: 'button', class: 'ord-btn', disabled: pos === 0 || travado, 'aria-label': `${t('ordemCima')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, -1) }, h('span', { 'aria-hidden': 'true' }, '▲'));
        const baixo = h('button', { type: 'button', class: 'ord-btn', disabled: pos === n - 1 || travado, 'aria-label': `${t('ordemBaixo')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, 1) }, h('span', { 'aria-hidden': 'true' }, '▼'));
        return h('li', { class: 'ord-item' }, h('span', { class: 'ord-n', 'aria-hidden': 'true' }, String(pos + 1)), rico(ex.itens[idx], 'span', { class: 'ft' }), h('span', { class: 'ord-acoes' }, cima, baixo));
      }));
      if (foco) {
        const [pos, dir] = foco;
        const alvo = lista.children[pos]?.querySelectorAll('button')[dir < 0 ? 0 : 1];
        (alvo && !alvo.disabled ? alvo : lista.children[pos]?.querySelector('button:not([disabled])'))?.focus();
      }
    };
    const mover = (pos, d) => {
      const novo = pos + d;
      [ordem[pos], ordem[novo]] = [ordem[novo], ordem[pos]];
      pintar([novo, d]);
      const vivo = document.getElementById('anuncio');
      if (vivo) vivo.textContent = `${tx(ex.itens[ordem[novo]])}: ${t('posicao', { a: novo + 1, b: n })}`;
    };
    pintar();
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Use Subir e Descer até a ordem fazer sentido.', 'Use Up and Down until the order makes sense.')), lista),
      focar: () => lista.querySelector('button:not([disabled])'),
      conferir() {
        const fora = ordem.filter((x, i) => x !== i).length;
        if (!fora) return { ok: true };
        return { ok: false, quase: fora === 2, msg: L(`${fora} etapas fora do lugar.`, `${fora} steps out of place.`), detalhe: `fora ${fora}` };
      },
      travar() { travado = true; pintar(); },
    };
  },
  sim(ex) { return simulacao(ex); },
  numero(ex) {
    const id = novoId('num');
    const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'num-campo' });
    return {
      el: h('p', { class: 'num-linha' }, h('label', { for: id }, tx(ex.rotulo) || L('Sua resposta', 'Your answer')), h('span', { class: 'num-caixa' }, inp, ex.unidade ? h('span', { class: 'num-un' }, tx(ex.unidade)) : null)),
      focar: () => inp,
      conferir() {
        let bruto = inp.value.replace(/\s/g, '').replace('%', '');
        if (/^-?\d{1,3}([.,]\d{3})+$/.test(bruto) && Math.abs(ex.resposta) >= 1000) bruto = bruto.replace(/[.,]/g, ''); // 25.088 ou 25,088 = vinte e cinco mil
        const v = parseFloat(bruto.replace(',', '.'));
        if (!isFinite(v)) return { vazio: t('digiteNumero') };
        const ok = Math.abs(v - ex.resposta) <= (ex.tolerancia ?? 0.05);
        if (ok) return { ok: true };
        return { ok: false, porque: ex.dicaErro, detalhe: 'numero' };
      },
      travar() { inp.disabled = true; },
    };
  },
};

export function montarExercicio(ex) {
  const tipo = TIPOS[ex.tipo];
  if (!tipo) throw new Error(`tipo de exercício desconhecido: ${ex.tipo}`);
  return tipo(ex);
}


// ---------- contexto: código com números de linha e as linhas em destaque ----------
function codigo(c) {
  const linhas = String(c.texto).split('\n');
  const dest = new Set(c.destaque || []);
  const tit = tx(c.titulo);
  const ling = c.ling && c.ling !== 'text' ? c.ling : '';
  return h('figure', { class: 'codigo' },
    h('figcaption', { class: 'codigo-cab' }, h('span', { class: 'codigo-arq' }, tit || L('Código', 'Code')), ling ? h('span', { class: 'codigo-ling' }, ling) : null,
      dest.size ? h('span', { class: 'codigo-leg' }, h('i', { 'aria-hidden': 'true' }), L('linha em destaque', 'highlighted line')) : null),
    h('div', { class: 'codigo-rolagem', tabindex: '0', role: 'region', 'aria-label': `${tit || L('Código', 'Code')}${L(' (role para o lado se precisar)', ' (scroll sideways if needed)')}` },
      h('pre', { lang: 'en' }, h('code', {}, linhas.map((l, i) => h('span', { class: `cl${dest.has(i + 1) ? ' dest' : ''}${/^\s*(#|--|\/\/)/.test(l) ? ' coment' : ''}` },
        h('span', { class: 'cl-n', 'aria-hidden': 'true' }, String(i + 1)),
        dest.has(i + 1) ? h('span', { class: 'visualmente-oculto' }, L(`Linha ${i + 1}, em destaque: `, `Line ${i + 1}, highlighted: `)) : null,
        h('span', { class: 'cl-t' }, l || ' '), '\n'))))));
}

// ---------- contexto: histograma em SVG (uma ou duas séries; a segunda é hachurada, não só outra cor) ----------
let serieGraf = 0;
function barras(c) {
  const id = `gr${++serieGraf}`;
  const series = c.series.slice(0, 2), n = c.rotulos.length;
  const un = tx(c.unidade);
  const max = Math.max(1, ...series.flatMap(x => x.v));
  const topo = Math.ceil(max / 10) * 10 || max;
  const W = 560, H = 250, esq = 44, dir = 10, cima = 14, baixo = 40;
  const lw = (W - esq - dir) / n, bw = Math.min(34, (lw - 10) / series.length);
  const y = v => cima + (H - cima - baixo) * (1 - v / topo);
  const marcas = [0, topo / 2, topo];
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'barras-svg', 'aria-hidden': 'true', focusable: 'false' },
    s('defs', {}, s('pattern', { id: `${id}-hach`, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      s('rect', { width: 6, height: 6, class: 'b2-fundo' }), s('line', { x1: 0, y1: 0, x2: 0, y2: 6, class: 'b2-linha' }))),
    marcas.map(v => [s('line', { x1: esq, x2: W - dir, y1: y(v), y2: y(v), class: 'gr-grade' }),
      s('text', { x: esq - 6, y: y(v) + 4, class: 'gr-eixo', 'text-anchor': 'end' }, `${numeroBR(v)}${un === '%' ? '%' : ''}`)]),
    c.rotulos.map((r, i) => [
      series.map((se, k) => { const v = se.v[i], x0 = esq + i * lw + (lw - bw * series.length) / 2 + k * bw;
        return s('rect', { x: x0 + 1, y: y(v), width: bw - 2, height: Math.max(0, y(0) - y(v)), class: k ? 'b2' : 'b1', fill: k ? `url(#${id}-hach)` : null }); }),
      s('text', { x: esq + i * lw + lw / 2, y: H - baixo + 18, class: 'gr-rot', 'text-anchor': 'middle' }, tx(r))]),
    s('line', { x1: esq, x2: W - dir, y1: y(0), y2: y(0), class: 'gr-base' }));
  const legenda = h('ul', { class: 'gr-legenda', 'aria-hidden': 'true' }, series.map((se, k) => h('li', {}, h('span', { class: `gr-amostra ${k ? 'a2' : 'a1'}` }), tx(se.nome))),
    un ? h('li', { class: 'gr-un' }, L(`unidade: ${un}`, `unit: ${un}`)) : null);
  const tabelaOculta = h('div', { class: 'visualmente-oculto' }, h('table', {}, h('caption', {}, tx(c.legenda) || L('Gráfico de barras', 'Bar chart')),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Faixa', 'Range')), series.map(se => h('th', { scope: 'col' }, tx(se.nome))))),
    h('tbody', {}, c.rotulos.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, tx(r)), series.map(se => h('td', {}, `${numeroBR(se.v[i])}${un ? ` ${un}` : ''}`)))))));
  return h('figure', { class: 'barras' }, c.legenda ? h('figcaption', {}, tx(c.legenda)) : null, legenda,
    h('div', { class: 'barras-caixa', tabindex: '0', role: 'region', 'aria-label': `${tx(c.legenda) || L('Gráfico', 'Chart')}${L(' (role para o lado se precisar)', ' (scroll sideways if needed)')}` }, svg), tabelaOculta);
}

// ---------- simulação ----------
// Nomes dos controles e das leituras de cada modelo (o mesmo nome pode significar coisas diferentes em modelos diferentes)
const CTRL = {
  limiar: { pt: 'Limiar de alerta', en: 'Alert threshold' }, fila: { pt: 'Ordem da revisão', en: 'Review order' },
  divisao: { pt: 'Divisão treino/validação', en: 'Train/validation split' }, ajuste: { pt: 'Ajuste do pré-processamento', en: 'Pre-processing fit' }, coluna: { pt: 'Coluna inspecionado_em', en: 'inspecionado_em column' },
  sementes: { pt: 'Sementes por modelo', en: 'Seeds per model' }, regra: { pt: 'Como comparar', en: 'How to compare' },
  replicas: { pt: 'Réplicas', en: 'Replicas' }, lote: { pt: 'Tamanho máximo do lote', en: 'Maximum batch size' }, espera: { pt: 'Espera para juntar o lote (ms)', en: 'Wait to fill the batch (ms)' },
  fatia: { pt: 'Fatia do tráfego (%)', en: 'Traffic slice (%)' }, janela: { pt: 'Janela (minutos)', en: 'Window (minutes)' }, limite: { pt: 'Limite de erros', en: 'Error limit' },
  pedaco: { pt: 'Tamanho do pedaço (tokens)', en: 'Chunk size (tokens)' }, k: { pt: 'Trechos recuperados (k)', en: 'Retrieved chunks (k)' }, reranker: { pt: 'Reordenador', en: 'Reranker' },
  modelo: { pt: 'Modelo', en: 'Model' }, cache: { pt: 'Cache', en: 'Cache' }, saida: { pt: 'Limite de saída (tokens)', en: 'Output limit (tokens)' },
};
const CTRL_MODELO = { drift: { limiar: { pt: 'Limiar do PSI', en: 'PSI threshold' }, janela: { pt: 'Janela (horas)', en: 'Window (hours)' } }, canary: { limite: { pt: 'Limite (erro relativo, %)', en: 'Limit (relative error, %)' } } };
const VAL = {
  chegada: { pt: 'ordem de chegada', en: 'arrival order' }, escore: { pt: 'maior escore primeiro', en: 'highest score first' },
  aleatoria: { pt: 'aleatória', en: 'random' }, grupo: { pt: 'por viagem (grupo)', en: 'by voyage (group)' }, temporal: { pt: 'temporal', en: 'by time' },
  antes: { pt: 'no conjunto inteiro, antes de dividir', en: 'on the whole set, before splitting' }, depois: { pt: 'só no treino, depois de dividir', en: 'on training only, after splitting' },
  incluir: { pt: 'incluir', en: 'include' }, remover: { pt: 'remover', en: 'remove' },
  melhor: { pt: 'melhor rodada de cada', en: 'best run of each' }, media: { pt: 'média de cada', en: 'mean of each' }, pareada: { pt: 'pareada (mesmas sementes)', en: 'paired (same seeds)' },
  fixa: { pt: 'fixa, todas as horas juntas', en: 'fixed, all hours together' }, sazonal: { pt: 'sazonal, da mesma hora', en: 'seasonal, same hour' },
  nao: { pt: 'não', en: 'no' }, sim: { pt: 'sim', en: 'yes' }, exato: { pt: 'exato', en: 'exact' }, semantico: { pt: 'semântico', en: 'semantic' },
  pequeno: { pt: 'pequeno', en: 'small' }, medio: { pt: 'médio', en: 'medium' }, grande: { pt: 'grande', en: 'large' }, roteado: { pt: 'roteado (pequeno → grande)', en: 'routed (small → large)' },
};
// formato de cada leitura: pct, dec2, dec3, brl, ms, int, h, simnao
const MET = {
  recall: ['Recall do modelo', 'Model recall', 'pct'], recall_efetivo: ['Recall efetivo', 'Effective recall', 'pct'], precisao: ['Precisão', 'Precision', 'pct'],
  alertas: ['Alertas por dia', 'Alerts per day', 'int'], revisados: ['Revisados', 'Reviewed', 'int'], perdidos: ['Casos perdidos', 'Missed cases', 'int'], custo: ['Custo do dia', 'Daily cost', 'brl'],
  auc_val: ['AUC na validação', 'Validation AUC', 'dec3'], auc_prod: ['AUC em produção', 'Production AUC', 'dec3'], diferenca: ['Diferença', 'Difference', 'dec3'],
  margem: ['Margem (95%)', 'Margin (95%)', 'dec3'], conclusivo: ['Conclusivo', 'Conclusive', 'simnao'], vies_melhor: ['Viés da melhor rodada', 'Best-run bias', 'dec3'], horas: ['Horas de GPU', 'GPU hours', 'h'],
  capacidade: ['Capacidade (pedidos/s)', 'Capacity (requests/s)', 'int'], lote_efetivo: ['Lote médio', 'Average batch', 'dec1'], utilizacao: ['Utilização', 'Utilisation', 'pct'], p95_ms: ['Latência p95', 'p95 latency', 'ms'], custo_dia: ['Custo por dia', 'Cost per day', 'brl'],
  pedidos: ['Pedidos na janela', 'Requests in window', 'int'], poder: ['Poder', 'Power', 'pct'], alarme_falso: ['Alarme falso', 'False alarm', 'pct'], expostos: ['Pedidos expostos', 'Exposed requests', 'int'], afetados: ['Afetados se houver defeito', 'Affected if faulty', 'int'],
  falsos_mes: ['Alarmes falsos por mês', 'False alarms per month', 'dec2'], deteccao: ['Chance de detectar', 'Chance to detect', 'pct'], atraso_h: ['Atraso até detectar', 'Delay to detect', 'h'],
  mrr: ['MRR', 'MRR', 'dec2'], tokens: ['Tokens de entrada', 'Input tokens', 'int'], latencia_ms: ['Latência', 'Latency', 'ms'], custo_mil_perguntas: ['Custo por mil perguntas', 'Cost per thousand questions', 'brl2'],
  qualidade: ['Qualidade', 'Quality', 'dec2'], respostas_erradas_cache: ['Respostas erradas do cache', 'Wrong cached answers', 'int'], custo_mes: ['Custo por mês', 'Cost per month', 'brl'],
  fatia: ['Fatia', 'Slice', 'pctInt'], minutos: ['Duração', 'Duration', 'min'],
};
const MET_MODELO = { rag: { recall: ['Recall@k', 'Recall@k', 'dec2'] }, sementes: { diferenca: ['Diferença medida', 'Measured difference', 'dec3'] } };
const nomeCtrl = (m, k) => tx(CTRL_MODELO[m]?.[k] || CTRL[k]) || k;
const nomeVal = v => (VAL[v] ? tx(VAL[v]) : numeroBR(v));
const defMet = (m, k) => MET_MODELO[m]?.[k] || MET[k] || [k, k, 'dec2'];
const milhar = n => Math.round(n).toLocaleString(L('pt-BR', 'en-GB'));
const dec = (n, c) => Number(n).toLocaleString(L('pt-BR', 'en-GB'), { minimumFractionDigits: c, maximumFractionDigits: c });
function fmt(tipo, v) {
  if (tipo === 'pct') return `${dec(v * 100, v * 100 % 1 ? 1 : 0)}%`;
  if (tipo === 'pctInt') return `${v}%`;
  if (tipo === 'dec1') return dec(v, 1);
  if (tipo === 'dec2') return dec(v, 2);
  if (tipo === 'dec3') return dec(v, 3);
  if (tipo === 'brl') return `R$ ${milhar(v)}`;
  if (tipo === 'brl2') return `R$ ${dec(v, 2)}`;
  if (tipo === 'ms') return `${milhar(v)} ms`;
  if (tipo === 'h') return `${milhar(v)} h`;
  if (tipo === 'min') return `${milhar(v)} min`;
  if (tipo === 'simnao') return v ? L('sim', 'yes') : L('não', 'no');
  return milhar(v);
}
const OP = { '>=': ['pelo menos', 'at least', '≥'], '<=': ['no máximo', 'at most', '≤'], '==': ['igual a', 'equal to', '='] };

function simulacao(ex) {
  const M = MODELOS[ex.modelo];
  const m = ex.modelo;
  const cfg = { ...(M.padrao || {}), ...ex.inicial };
  let resultado = null, rodada = null, travado = false;
  const status = h('p', { class: 'sim-status', 'aria-live': 'polite' }, L('Mexa nos controles e aperte Rodar simulação.', 'Change the controls and press Run simulation.'));
  const campos = ex.controles.map(k => {
    const d = M.controles[k];
    const rot = nomeCtrl(m, k);
    if (d.tipo === 'faixa') {
      const id = novoId('sim');
      const saida = h('output', { for: id, class: 'sim-valor' }, numeroBR(cfg[k]));
      const inp = h('input', { type: 'range', id, min: d.min, max: d.max, step: d.passo, value: cfg[k], class: 'sim-faixa' });
      const casas = String(d.passo).split('.')[1]?.length || 0;
      const ler = () => { cfg[k] = +(+inp.value).toFixed(casas); saida.textContent = numeroBR(cfg[k]); inp.setAttribute('aria-valuetext', numeroBR(cfg[k])); mudou(); };
      inp.setAttribute('aria-valuetext', numeroBR(cfg[k]));
      inp.addEventListener('input', ler);
      return { k, inps: [inp], el: h('div', { class: 'sim-campo' }, h('div', { class: 'sim-rot' }, h('label', { for: id }, rot), saida), inp,
        h('div', { class: 'sim-lim', 'aria-hidden': 'true' }, h('span', {}, numeroBR(d.min)), h('span', {}, numeroBR(d.max)))) };
    }
    const nome = novoId('simop');
    const inps = [];
    const ops = d.valores.map(v => {
      const id = novoId('sv');
      const r = h('input', { type: 'radio', name: nome, id, value: String(v), class: 'visualmente-oculto', onchange: () => { cfg[k] = v; mudou(); } });
      r.checked = v === cfg[k];
      inps.push(r);
      return h('label', { class: 'sim-op', for: id }, r, h('span', {}, nomeVal(v)));
    });
    return { k, inps, el: h('fieldset', { class: 'sim-campo sim-opcoes' }, h('legend', {}, rot), h('div', { class: 'sim-ops' }, ops)) };
  });
  const metas = h('ul', { class: 'sim-metas' });
  const outras = h('dl', { class: 'sim-outras' });
  function pintarMetas() {
    limpar(metas, ex.meta.map(g => {
      const [pt, en, tipo] = defMet(m, g.m);
      const ok = resultado ? cumpre([g], resultado) : null;
      const est = ok == null ? 'espera' : ok ? 'ok' : 'nao';
      return h('li', { class: `sim-meta ${est}` },
        h('span', { class: 'sm-ico', 'aria-hidden': 'true' }, ok == null ? '·' : ok ? '✓' : '✕'),
        h('span', { class: 'sm-nome' }, L(pt, en)),
        h('span', { class: 'sm-alvo' }, `${L('meta', 'goal')} ${OP[g.op][2]} ${fmt(tipo, g.v)}`),
        h('span', { class: 'sm-val' }, resultado ? fmt(tipo, resultado[g.m]) : '—'),
        h('span', { class: 'sm-est' }, ok == null ? L('ainda não rodou', 'not run yet') : ok ? L('cumprida', 'met') : L('não cumprida', 'not met')));
    }));
    const naMeta = new Set(ex.meta.map(g => g.m));
    limpar(outras, resultado ? Object.entries(resultado).filter(([k]) => !naMeta.has(k)).map(([k, v]) => { const [pt, en, tipo] = defMet(m, k); return h('div', {}, h('dt', {}, L(pt, en)), h('dd', {}, fmt(tipo, v))); }) : []);
    outras.hidden = !resultado;
  }
  function mudou() {
    if (resultado && rodada !== JSON.stringify(cfg)) { area.classList.add('desatualizada'); status.textContent = L('Você mudou um controle: rode de novo para ver o efeito.', 'You changed a control: run again to see the effect.'); }
  }
  const botao = h('button', { type: 'button', class: 'btn sim-rodar', onclick: rodar }, L('Rodar simulação', 'Run simulation'));
  function rodar() {
    if (travado) return;
    resultado = calcular(m, cfg, ex.dados);
    rodada = JSON.stringify(cfg);
    area.classList.remove('desatualizada');
    pintarMetas();
    const f = ex.meta.filter(g => !cumpre([g], resultado)).length;
    status.textContent = !f ? L('Todas as metas cumpridas. Aperte Verificar.', 'Every goal met. Press Check.')
      : L(`${f} de ${ex.meta.length} metas ainda não cumpridas.`, `${f} of ${ex.meta.length} goals not met yet.`);
    area.dispatchEvent(new CustomEvent('sim-rodou', { bubbles: true, detail: { ok: !f } }));
  }
  pintarMetas();
  const area = h('div', { class: 'sim' },
    h('fieldset', { class: 'sim-controles' }, h('legend', {}, L('Controles', 'Controls')), campos.map(c => c.el), botao),
    h('section', { class: 'sim-painel', 'aria-label': L('Leituras da simulação', 'Simulation readings') },
      h('p', { class: 'sim-painel-tit' }, L('Metas', 'Goals')), metas, outras, status));
  return {
    el: area, focar: () => campos[0]?.inps[0],
    conferir() {
      if (!resultado) return { vazio: L('Rode a simulação antes de verificar.', 'Run the simulation before checking.') };
      if (rodada !== JSON.stringify(cfg)) return { vazio: L('Você mudou um controle: rode de novo antes de verificar.', 'You changed a control: run again before checking.') };
      const falt = ex.meta.filter(g => !cumpre([g], resultado));
      if (!falt.length) return { ok: true, detalhe: `sim ${rodada}`.slice(0, 300) };
      return { ok: false, quase: falt.length === 1, msg: L(`Ainda falta: ${falt.map(g => L(...defMet(m, g.m))).join(', ')}.`, `Still missing: ${falt.map(g => L(...defMet(m, g.m))).join(', ')}.`), detalhe: `sim ${rodada}`.slice(0, 300) };
    },
    travar() { travado = true; botao.disabled = true; campos.forEach(c => c.inps.forEach(i => { i.disabled = true; })); },
  };
}

function limpar(el, ...k) { el.replaceChildren(...k.flat().filter(x => x != null && x !== '').map(x => (x instanceof Node ? x : document.createTextNode(String(x))))); }

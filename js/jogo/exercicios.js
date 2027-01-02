// Orca.ml: os tipos de exercício. Cada um monta a sua área e sabe conferir a própria resposta.
//   escolha     uma opção certa entre três ou quatro (etiquetas de acrílico com rádio nativo escondido)
//   multipla    marcar todas as opções que valem (caixas de marcar)
//   classificar pôr cada item num grupo (uma chave seletora por item)
//   ordenar     pôr em ordem com Subir e Descer (etapas de um processo)
//   sim         simulação: um modelo determinístico (js/jogo/simulador.js) desenhado numa placa holográfica
//   numero      calcular um valor (custo, recall, poder, tokens…)
// Cada tipo devolve: el, focar(), pronto() (já dá para verificar?), conferir(), marcar(r) (o certo/errado na própria
// alternativa) e travar(). Contextos (antes das opções): recibos, tabela, nota, ficha, fluxo, codigo e barras.
import { t, tx, L } from './i18n.js';
import { h, s, rico, numeroBR } from './ui.js';
import { MODELOS, calcular, cumpre } from './simulador.js';
import { diagramaSim } from './diagramas.js';

let serie = 0;
const novoId = p => `${p}-${++serie}`;
const marcaGlifo = ok => h('span', { class: 'ficha-marca', 'aria-hidden': 'true' }, ok ? '✓' : '×');
const marcaTexto = ok => h('span', { class: 'visualmente-oculto ficha-marca-tx' }, ok ? L(' (sua escolha: certa)', ' (your choice: right)') : L(' (sua escolha: não é esta)', ' (your choice: not this one)'));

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

// Tabela = painéis de instrumento comparados: uma placa por linha (o nome gravado em cima) e, em cada coluna numérica,
// um mostrador cujo anel enche na proporção do maior valor da coluna (o maior fica aceso). Colunas de texto viram leituras.
// No celular as placas se empilham. Quem usa leitor de tela recebe a tabela de verdade (escondida da vista).
const numDe = v => { const m = String(v).replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').match(/-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(',', '.')) : null; };
const formaDe = v => String(v).replace(/[\d.,]+/g, '#').trim();
function tabela(colunas, linhas, legenda) {
  const val = v => v === '' || v == null ? '—' : typeof v === 'number' ? numeroBR(v) : tx(v);
  const real = h('div', { class: 'visualmente-oculto' }, h('table', {},
    legenda ? h('caption', {}, tx(legenda)) : null,
    h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
    h('tbody', {}, linhas.map(l => h('tr', {}, l.map(v => h('td', {}, v === '' || v == null ? L('vazio', 'empty') : val(v))))))));
  // coluna numérica: todos os valores têm número e a mesma forma (mesma unidade), e há pelo menos duas linhas
  const numerica = colunas.map((_, j) => j > 0 && linhas.length > 1 && linhas.every(l => l[j] !== '' && l[j] != null && numDe(val(l[j])) != null) && new Set(linhas.map(l => formaDe(val(l[j])))).size === 1);
  const maxCol = colunas.map((_, j) => numerica[j] ? Math.max(...linhas.map(l => Math.abs(numDe(val(l[j]))))) : 0);
  const placas = h('div', { class: 'instrumentos paineis', 'aria-hidden': 'true' },
    linhas.map(l => h('div', { class: 'instr painel-comp' },
      h('p', { class: 'instr-tit' }, h('span', { class: 'instr-rot' }, tx(colunas[0])), h('b', {}, val(l[0]))),
      h('dl', { class: 'instr-leituras', style: null }, l.slice(1).map((v, i) => {
        const j = i + 1;
        if (!numerica[j]) return h('div', { class: 'leitura-tx' }, h('dt', {}, tx(colunas[j])), h('dd', { class: v === '' || v == null ? 'vazio' : null }, val(v)));
        // o número grande, gravado; embaixo, uma régua que enche na escala certa (porcentagem de 0 a 100%, o resto
        // em relação ao maior valor da coluna). O maior da coluna fica aceso.
        const n = Math.abs(numDe(val(v))), pct = /%/.test(val(v));
        const frac = pct ? Math.min(1, n / 100) : maxCol[j] ? n / maxCol[j] : 0;
        const regua = h('span', { class: 'mini-regua' }, h('i'));
        regua.firstChild.style.width = `${Math.round(frac * 100)}%`;
        const maior = maxCol[j] && n >= maxCol[j] - 1e-9 && linhas.some(l => Math.abs(numDe(val(l[j]))) < maxCol[j]);
        return h('div', { class: `leitura-dial${maior ? ' maior' : ''}` }, h('dd', {}, h('span', { class: 'mini-num' }, val(v)), regua), h('dt', {}, tx(colunas[j])));
      })))));
  placas.querySelectorAll('.instr-leituras').forEach(dl => dl.style.setProperty('--n', String(Math.min(4, dl.childElementCount))));
  // a legenda com " · " vira um quadro de dados: cada dado numa plaquinha, com o número em destaque
  const leg = legenda ? tx(legenda) : '';
  // (um primeiro pedaço curto, como "Últimos 90 dias", é o cabeçalho do quadro, não uma célula a mais)
  const partes = leg.split(' · '), cab = partes.length > 2 && partes[0].length <= 24 ? partes.shift() : null;
  const quadro = leg.includes(' · ') ? h('ul', { class: `dados-caso${cab ? ' com-cab' : ''}`, 'aria-hidden': 'true' }, cab ? h('li', { class: 'dc-cab' }, cab) : null, partes.map(p => {
    const m = p.match(/^(.*?)(\d[\d.,]*(?:%|\s?(?:h|d|dias|days)\b)?)(.*)$/);
    return h('li', {}, m ? [m[1], h('b', {}, m[2]), m[3]] : p);
  })) : null;
  quadro?.style.setProperty('--n', String(partes.length));
  const temRegua = numerica.some(Boolean);
  // a escala das réguas, escrita uma vez embaixo dos painéis
  const escala = temRegua ? h('p', { class: 'instr-escala', 'aria-hidden': 'true' }, h('i', { class: 'mini-regua mini-amostra' }, h('i')),
    L('régua: % de 0 a 100; contagem, pelo maior da\u00a0coluna', 'gauge: % from 0 to 100; counts, by the column\u00a0maximum')) : null;
  return h('figure', { class: 'tabela-instr' }, leg ? (quadro || h('figcaption', { 'aria-hidden': 'true' }, leg)) : null, placas, escala, real);
}

// Linhagem desenhada como papel preso: colunas de caixas ligadas da esquerda para a direita
function fluxo(c) {
  return h('figure', { class: 'fluxo' },
    h('ol', { class: 'fluxo-cols' }, c.colunas.map(col => h('li', {}, h('ul', {}, col.map(n => h('li', { class: `no${n.destaque ? ' destaque' : ''}` }, tx(n.t))))))),
    c.legenda ? h('figcaption', {}, tx(c.legenda)) : null);
}

// ---------- etiquetas de opção (rádio e caixa) ----------
function fichas(tipo, opcoes, nome, rotulo) {
  const lista = h('div', { class: 'fichas', role: tipo === 'radio' ? 'radiogroup' : 'group', 'aria-label': rotulo });
  const labels = [];
  const inputs = opcoes.map((o, i) => {
    const id = novoId('op');
    const inp = h('input', { type: tipo, id, name: nome, value: String(i), class: 'visualmente-oculto' });
    const lab = h('label', { class: `ficha ficha-${tipo}`, for: id }, inp, h('span', { class: 'l', 'aria-hidden': 'true' }, 'ABCDEFG'[i]), rico(o.texto, 'span', { class: 'ft' }));
    labels.push(lab); lista.append(lab);
    return inp;
  });
  // mudar a escolha depois de um erro apaga as marcas
  const limparMarcas = () => labels.forEach(l => { l.classList.remove('certa', 'errada'); l.querySelectorAll('.ficha-marca, .ficha-marca-tx').forEach(x => x.remove()); });
  lista.addEventListener('change', limparMarcas);
  const marcarEm = (i, ok) => { limparMarcas(); labels[i].classList.add(ok ? 'certa' : 'errada'); labels[i].append(marcaGlifo(ok), marcaTexto(ok)); };
  return { lista, inputs, labels, marcarEm, limparMarcas };
}

// ---------- tipos ----------
const TIPOS = {
  escolha(ex) {
    const F = fichas('radio', ex.opcoes, novoId('esc'), tx(ex.enunciado));
    let ultima = -1;
    return {
      el: F.lista, focar: () => F.inputs[0],
      pronto: () => F.inputs.some(x => x.checked),
      conferir() {
        const i = F.inputs.findIndex(x => x.checked);
        if (i < 0) return { vazio: t('escolhaUma') };
        ultima = i;
        const o = ex.opcoes[i];
        return { ok: !!o.certa, porque: o.porque, detalhe: `opcao ${'ABCDEFG'[i]}` };
      },
      marcar(r) { if (ultima >= 0) F.marcarEm(ultima, !!r.ok); },
      // depois de um erro a escolha é solta (a marca × fica): Verificar só volta quando outra opção for escolhida
      soltar() { F.inputs.forEach(x => { x.checked = false; }); },
      travar() { F.inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  multipla(ex) {
    const F = fichas('checkbox', ex.opcoes, novoId('mul'), tx(ex.enunciado));
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Marque todas as que valem.', 'Mark every one that applies.')), F.lista), focar: () => F.inputs[0],
      pronto: () => F.inputs.some(x => x.checked),
      conferir() {
        const marc = F.inputs.map(x => x.checked);
        if (!marc.some(Boolean)) return { vazio: t('escolhaAlgo') };
        const faltam = ex.opcoes.filter((o, i) => o.certa && !marc[i]).length;
        const sobram = ex.opcoes.filter((o, i) => !o.certa && marc[i]).length;
        if (!faltam && !sobram) return { ok: true };
        const msg = [faltam ? L(`Falta marcar ${faltam}.`, `${faltam} still unmarked.`) : '', sobram ? L(`${sobram} marcada${sobram > 1 ? 's' : ''} não vale${sobram > 1 ? 'm' : ''} (com ×).`, `${sobram} marked one${sobram > 1 ? 's don\'t' : ' doesn\'t'} apply (with ×).`) : ''].join(' ').trim();
        return { ok: false, quase: faltam + sobram === 1, msg, detalhe: `faltam ${faltam} sobram ${sobram}` };
      },
      marcar(r) {
        F.limparMarcas();
        ex.opcoes.forEach((o, i) => { if (!F.inputs[i].checked) return; if (r.ok || !o.certa) { F.labels[i].classList.add(o.certa ? 'certa' : 'errada'); F.labels[i].append(marcaGlifo(!!o.certa), marcaTexto(!!o.certa)); } });
      },
      travar() { F.inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  classificar(ex) {
    const grupos = ex.itens.map(it => {
      const nome = novoId('cl');
      const radios = ex.categorias.map(c => {
        const id = novoId('cat');
        const r = h('input', { type: 'radio', name: nome, id, value: c.id, class: 'visualmente-oculto' });
        return { r, lab: h('label', { class: 'gaveta-op', for: id }, r, h('span', {}, tx(c.nome))) };
      });
      const fs = h('fieldset', { class: 'item-cl' }, h('legend', {}, rico(it.texto, 'span')), h('div', { class: 'gavetas-op' }, radios.map(x => x.lab)));
      fs.addEventListener('change', () => { fs.classList.remove('errado', 'certo'); fs.querySelector('.ficha-marca')?.remove(); });
      return { fs, radios, it };
    });
    return {
      el: h('div', { class: 'classificar' }, grupos.map(g => g.fs)), focar: () => grupos[0].radios[0].r,
      pronto: () => grupos.every(g => g.radios.some(x => x.r.checked)),
      conferir() {
        const esc = grupos.map(g => g.radios.find(x => x.r.checked)?.r.value);
        if (esc.some(v => !v)) return { vazio: t('classifiqueTodos') };
        const erradas = grupos.filter((g, i) => esc[i] !== g.it.cat);
        if (!erradas.length) return { ok: true };
        return { ok: false, quase: erradas.length === 1, msg: L(`${erradas.length} ${erradas.length > 1 ? 'itens estão no grupo errado' : 'item está no grupo errado'} (marcados com ×).`, `${erradas.length} item${erradas.length > 1 ? 's are' : ' is'} in the wrong group (marked with ×).`), detalhe: `erradas ${erradas.length}` };
      },
      marcar(r) {
        grupos.forEach(g => {
          const certo = g.radios.find(x => x.r.checked)?.r.value === g.it.cat;
          g.fs.querySelector('.ficha-marca')?.remove();
          g.fs.classList.toggle('errado', !certo); g.fs.classList.toggle('certo', !!r.ok);
          if (!certo || r.ok) g.fs.querySelector('legend').append(marcaGlifo(certo));
        });
      },
      travar() { grupos.forEach(g => g.radios.forEach(x => { x.r.disabled = true; })); },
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
    let travado = false, mexeu = false, marcas = null;
    const pintar = (foco) => {
      lista.replaceChildren(...ordem.map((idx, pos) => {
        const cima = h('button', { type: 'button', class: 'ord-btn', disabled: pos === 0 || travado, 'aria-label': `${t('ordemCima')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, -1) }, h('span', { 'aria-hidden': 'true' }, '▲'));
        const baixo = h('button', { type: 'button', class: 'ord-btn', disabled: pos === n - 1 || travado, 'aria-label': `${t('ordemBaixo')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, 1) }, h('span', { 'aria-hidden': 'true' }, '▼'));
        const ok = marcas ? idx === pos : null;
        return h('li', { class: `ord-item${ok === true ? ' certa' : ok === false ? ' errada' : ''}` }, h('span', { class: 'ord-n', 'aria-hidden': 'true' }, String(pos + 1)), rico(ex.itens[idx], 'span', { class: 'ft' }),
          ok == null ? null : [marcaGlifo(ok), marcaTexto(ok)], travado ? null : h('span', { class: 'ord-acoes' }, cima, baixo));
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
      mexeu = true; marcas = null;
      pintar([novo, d]);
      lista.dispatchEvent(new Event('change', { bubbles: true }));
      const vivo = document.getElementById('anuncio');
      if (vivo) vivo.textContent = `${tx(ex.itens[ordem[novo]])}: ${t('posicao', { a: novo + 1, b: n })}`;
    };
    pintar();
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Use Subir e Descer até a ordem fazer sentido.', 'Use Up and Down until the order makes sense.')), lista),
      focar: () => lista.querySelector('button:not([disabled])'),
      pronto: () => mexeu,
      conferir() {
        if (!mexeu) return { vazio: L('Mude pelo menos um item de lugar antes de verificar.', 'Move at least one item before checking.') };
        const fora = ordem.filter((x, i) => x !== i).length;
        if (!fora) return { ok: true };
        return { ok: false, quase: fora === 2, msg: L(`${fora} etapas fora do lugar (marcadas com ×).`, `${fora} steps out of place (marked with ×).`), detalhe: `fora ${fora}` };
      },
      marcar() { marcas = true; pintar(); },
      travar() { travado = true; pintar(); },
    };
  },
  sim(ex) { return simulacao(ex); },
  numero(ex) {
    const id = novoId('num');
    const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'num-campo' });
    const caixa = h('span', { class: 'num-caixa' }, inp, ex.unidade ? h('span', { class: 'num-un' }, tx(ex.unidade)) : null);
    inp.addEventListener('input', () => { caixa.classList.remove('certa', 'errada'); caixa.querySelector('.ficha-marca')?.remove(); });
    return {
      el: h('p', { class: 'num-linha' }, h('label', { for: id }, tx(ex.rotulo) || L('Sua resposta', 'Your answer')), caixa),
      focar: () => inp,
      pronto: () => inp.value.trim() !== '',
      conferir() {
        let bruto = inp.value.replace(/\s/g, '').replace('%', '');
        if (/^-?\d{1,3}([.,]\d{3})+$/.test(bruto) && Math.abs(ex.resposta) >= 1000) bruto = bruto.replace(/[.,]/g, ''); // 25.088 ou 25,088 = vinte e cinco mil
        const v = parseFloat(bruto.replace(',', '.'));
        if (!isFinite(v)) return { vazio: t('digiteNumero') };
        const ok = Math.abs(v - ex.resposta) <= (ex.tolerancia ?? 0.05);
        if (ok) return { ok: true };
        return { ok: false, porque: ex.dicaErro, detalhe: 'numero' };
      },
      marcar(r) { caixa.classList.add(r.ok ? 'certa' : 'errada'); caixa.querySelector('.ficha-marca')?.remove(); caixa.append(marcaGlifo(!!r.ok)); },
      travar() { inp.disabled = true; },
    };
  },
};

export function montarExercicio(ex) {
  const tipo = TIPOS[ex.tipo];
  if (!tipo) throw new Error(`tipo de exercício desconhecido: ${ex.tipo}`);
  return tipo(ex);
}

// ---------- contexto: código gravado numa placa, com números de linha; as linhas longas quebram com recuo ----------
function codigo(c) {
  const linhas = String(tx(c.texto)).split('\n');
  const dest = new Set(c.destaque || []);
  const tit = tx(c.titulo);
  const ling = c.ling && c.ling !== 'text' ? c.ling : '';
  const pre = h('pre', { lang: 'en', class: 'codigo-rolagem', tabindex: '0' }, h('code', {}, linhas.map((l, i) => {
    const recuo = (l.match(/^\s*/)[0] || '').length;
    const m = l.match(/^(\s*(?:-\s+)?[\w.\-"']+:\s+)(.*)$/);
    const chave = m ? m[1] : (l.match(/^\s*/)[0] || ''), valor = m ? m[2] : l.slice(chave.length);
    const el = h('span', { class: `cl${dest.has(i + 1) ? ' dest' : ''}${/^\s*(#|--|\/\/)/.test(l) ? ' coment' : ''}` },
      h('span', { class: 'cl-n', 'aria-hidden': 'true' }, String(i + 1)),
      dest.has(i + 1) ? h('span', { class: 'visualmente-oculto' }, L(`Linha ${i + 1}, em destaque: `, `Line ${i + 1}, highlighted: `)) : null,
      h('span', { class: 'cl-t' }, h('span', { class: 'cl-k' }, chave), h('span', { class: 'cl-v' }, valor || (chave ? '' : ' '))), '\n');
    el.style.setProperty('--recuo', `${Math.min(recuo, 16)}ch`);
    return el;
  })));
  const fig = h('figure', { class: 'codigo' },
    h('figcaption', { class: 'codigo-cab' }, h('span', { class: 'codigo-arq' }, tit || L('Código', 'Code')), ling ? h('span', { class: 'codigo-ling' }, ling) : null,
      dest.size ? h('span', { class: 'codigo-leg' }, h('i', { 'aria-hidden': 'true' }), L('linha em destaque', 'highlighted line')) : null),
    pre);
  // no celular a linha quebra: a chave ("campo: ") fica numa coluna e o valor em outra, então a continuação cai sempre
  // embaixo do valor; a linha que quebrou ganha um "↪" sob o número
  const marcarQuebras = () => pre.querySelectorAll('.cl').forEach(cl => {
    const v = cl.querySelector('.cl-v'); if (!v) return;
    const lh = parseFloat(getComputedStyle(v).lineHeight) || 18;
    cl.classList.toggle('quebrada', v.getBoundingClientRect().height > lh * 1.5);
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => requestAnimationFrame(marcarQuebras)).observe(pre);
  return fig;
}

// ---------- contexto: histograma em HTML (as faixas cabem em qualquer largura; a 2ª série é hachurada) ----------
// Se as faixas pulam (ex.: 20–25 e depois 50–59), o eixo mostra a quebra entre elas.
function barras(c) {
  const series = c.series.slice(0, 2);
  const un = tx(c.unidade);
  const max = Math.max(1, ...series.flatMap(x => x.v));
  const topo = Math.ceil(max / 10) * 10 || max;
  const num = r => { const m = String(tx(r)).match(/^(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)/); return m ? [parseFloat(m[1].replace(',', '.')), parseFloat(m[2].replace(',', '.'))] : null; };
  const faixas = c.rotulos.map(num);
  const colunas = [], rotulos = [];
  c.rotulos.forEach((r, i) => {
    if (i && faixas[i] && faixas[i - 1] && Math.abs(faixas[i][0] - faixas[i - 1][1]) > 1e-9) {
      colunas.push(h('div', { class: 'gr-salto', 'data-rot': L('salto', 'gap') }, h('span', {}, '≈')));
      rotulos.push(h('span', { class: 'gr-salto-rot' }, L('salto', 'gap')));
    }
    colunas.push(h('div', { class: 'gr-col' }, series.map((se, k) => {
      const b = h('i', { class: `gr-b b${k + 1}` }, se.v[i] ? h('span', { class: 'gr-v' }, `${numeroBR(se.v[i])}`) : null);
      b.style.height = `${(se.v[i] / topo * 100).toFixed(1)}%`;
      return b;
    })));
    // a faixa em duas partes ("10–" e "15"): no celular uma fica embaixo da outra, grande o bastante para ler
    const pr = String(tx(r)).match(/^(.+?[–-])(.+)$/);
    rotulos.push(h('span', { class: 'gr-rot' }, pr ? [h('span', {}, pr[1]), h('span', {}, pr[2])] : tx(r)));
  });
  const legenda = h('ul', { class: 'gr-legenda', 'aria-hidden': 'true' }, series.map((se, k) => h('li', {}, h('span', { class: `gr-amostra ${k ? 'a2' : 'a1'}` }), tx(se.nome))),
    un && !String(tx(c.legenda)).includes(un) ? h('li', { class: 'gr-un' }, L(`valores em ${un}`, `values in ${un}`)) : null);
  const tabelaOculta = h('div', { class: 'visualmente-oculto' }, h('table', {}, h('caption', {}, tx(c.legenda) || L('Gráfico de barras', 'Bar chart')),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Faixa', 'Range')), series.map(se => h('th', { scope: 'col' }, tx(se.nome))))),
    h('tbody', {}, c.rotulos.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, tx(r)), series.map(se => h('td', {}, `${numeroBR(se.v[i])}${un ? ` ${un}` : ''}`)))))));
  return h('figure', { class: 'barras' }, c.legenda ? h('figcaption', {}, tx(c.legenda)) : null, legenda,
    h('div', { class: 'gr', 'aria-hidden': 'true' },
      h('div', { class: 'gr-y' }, [topo, topo / 2, 0].map(v => h('span', {}, `${numeroBR(v)}${un === '%' ? '%' : ''}`))),
      h('div', { class: 'gr-area' }, colunas), h('div', { class: 'gr-rots' }, rotulos)), tabelaOculta);
}

// ---------- simulação ----------
// Nomes dos controles e das leituras de cada modelo (o mesmo nome pode significar coisas diferentes em modelos diferentes)
const CTRL = {
  limiar: { pt: 'Limiar de alerta', en: 'Alert threshold' }, fila: { pt: 'Ordem da revisão', en: 'Review order' },
  divisao: { pt: 'Divisão treino/validação', en: 'Train/validation split' }, ajuste: { pt: 'Pré-processamento', en: 'Pre-processing' }, coluna: { pt: 'Coluna inspecionado_em', en: 'inspecionado_em column' },
  sementes: { pt: 'Sementes por modelo', en: 'Seeds per model' }, regra: { pt: 'Como comparar', en: 'How to compare' },
  replicas: { pt: 'Réplicas', en: 'Replicas' }, lote: { pt: 'Tamanho máximo do lote', en: 'Maximum batch size' }, espera: { pt: 'Espera para juntar o lote (ms)', en: 'Wait to fill the batch (ms)' },
  fatia: { pt: 'Fatia do tráfego (%)', en: 'Traffic slice (%)' }, janela: { pt: 'Janela (minutos)', en: 'Window (minutes)' }, limite: { pt: 'Limite de erros', en: 'Error limit' },
  pedaco: { pt: 'Tamanho do pedaço (tokens)', en: 'Chunk size (tokens)' }, k: { pt: 'Trechos recuperados (k)', en: 'Retrieved chunks (k)' }, reranker: { pt: 'Reordenador', en: 'Reranker' },
  referencia: { pt: 'Referência', en: 'Reference' }, modelo: { pt: 'Modelo', en: 'Model' }, cache: { pt: 'Cache', en: 'Cache' }, saida: { pt: 'Limite de saída (tokens)', en: 'Output limit (tokens)' },
};
const CTRL_MODELO = { drift: { limiar: { pt: 'Limiar do PSI', en: 'PSI threshold' }, janela: { pt: 'Janela (horas)', en: 'Window (hours)' } }, canary: { limite: { pt: 'Limite de erro (+%)', en: 'Error limit (+%)' } } };
// valores das chaves: rótulo curto (cabe na chave) e, quando precisa, uma nota que aparece embaixo da posição escolhida
const VAL = {
  chegada: { pt: 'chegada', en: 'arrival', nota: ['revisa na ordem em que os alertas chegam', 'reviews alerts in the order they arrive'] }, escore: { pt: 'maior escore', en: 'top score', nota: ['revisa primeiro os alertas de escore mais alto', 'reviews the highest-scoring alerts first'] },
  aleatoria: { pt: 'aleatória', en: 'random', nota: ['linhas sorteadas: a mesma viagem cai dos dois lados', 'random rows: the same trip lands on both sides'] }, grupo: { pt: 'por viagem', en: 'by voyage', nota: ['viagens inteiras de um lado só, meses misturados', 'whole voyages on one side, months mixed'] }, temporal: { pt: 'temporal', en: 'by time', nota: ['validação só com as viagens mais recentes', 'validation only with the most recent voyages'] },
  antes: { pt: 'conjunto todo', en: 'whole set', nota: ['ajustado antes de dividir: enxerga a validação', 'fitted before splitting: it sees validation'] }, depois: { pt: 'só no treino', en: 'training only', nota: ['ajustado depois de dividir, só com o treino', 'fitted after splitting, on training only'] },
  incluir: { pt: 'incluir', en: 'include' }, remover: { pt: 'remover', en: 'remove' },
  melhor: { pt: 'melhor rodada', en: 'best run', nota: ['compara a melhor rodada de cada modelo', 'compares the best run of each model'] }, media: { pt: 'média', en: 'mean', nota: ['compara a média das sementes de cada modelo', 'compares the mean over seeds of each model'] }, pareada: { pt: 'pareada', en: 'paired', nota: ['as mesmas sementes nos dois modelos, diferença par a par', 'the same seeds on both models, difference pair by pair'] },
  fixa: { pt: 'fixa', en: 'fixed', nota: ['todas as horas do dia juntas', 'all hours of the day together'] }, sazonal: { pt: 'sazonal', en: 'seasonal', nota: ['compara com a mesma hora de outros dias', 'compares with the same hour on other days'] },
  nao: { pt: 'não', en: 'no' }, sim: { pt: 'sim', en: 'yes' }, exato: { pt: 'exato', en: 'exact' }, semantico: { pt: 'semântico', en: 'semantic' },
  pequeno: { pt: 'pequeno', en: 'small' }, medio: { pt: 'médio', en: 'medium' }, grande: { pt: 'grande', en: 'large' }, roteado: { pt: 'roteado', en: 'routed', nota: ['o pequeno responde; o grande só quando precisa', 'the small one answers; the large one only when needed'] },
};
// formato de cada leitura: pct, dec2, dec3, brl, ms, int, h, simnao
const MET = {
  recall: ['Recall do modelo', 'Model recall', 'pct'], recall_efetivo: ['Recall efetivo', 'Effective recall', 'pct'], precisao: ['Precisão', 'Precision', 'pct'],
  alertas: ['Alertas por dia', 'Alerts per day', 'int'], revisados: ['Revisados', 'Reviewed', 'int'], perdidos: ['Casos perdidos', 'Missed cases', 'int'], custo: ['Custo do dia', 'Daily cost', 'brl'],
  auc_val: ['AUC na validação', 'Validation AUC', 'dec3'], auc_prod: ['AUC em produção', 'Production AUC', 'dec3'], diferenca: ['Diferença', 'Difference', 'dec3'],
  margem: ['Margem (95%)', 'Margin (95%)', 'dec3'], conclusivo: ['Conclusivo', 'Conclusive', 'simnao'], vies_melhor: ['Viés da melhor rodada', 'Best-run bias', 'dec3'], horas: ['Horas de GPU', 'GPU hours', 'h'],
  capacidade: ['Capacidade (pedidos/s)', 'Capacity (requests/s)', 'int'], lote_efetivo: ['Lote médio', 'Average batch', 'dec1'], utilizacao: ['Utilização', 'Utilisation', 'pct'], p95_ms: ['Latência p95', 'p95 latency', 'ms'], custo_dia: ['Custo por dia', 'Cost per day', 'brl'],
  pedidos: ['Pedidos na janela', 'Requests in window', 'int'], poder: ['Poder', 'Power', 'pct'], alarme_falso: ['Alarme falso', 'False alarm', 'pct'], expostos: ['Pedidos na v8 durante a janela', 'Requests on v8 in the window', 'int'], afetados: ['Afetados até o alarme, se a v8 falhar', 'Affected before the alarm, if v8 fails', 'int'],
  falsos_mes: ['Alarmes falsos por mês', 'False alarms per month', 'dec2'], deteccao: ['Chance de detectar', 'Chance to detect', 'pct'], atraso_h: ['Atraso até detectar', 'Delay to detect', 'h'],
  mrr: ['MRR', 'MRR', 'dec2'], tokens: ['Tokens de entrada', 'Input tokens', 'int'], latencia_ms: ['Latência', 'Latency', 'ms'], custo_mil_perguntas: ['Custo por mil perguntas', 'Cost per thousand questions', 'brl2'],
  qualidade: ['Qualidade', 'Quality', 'dec2'], respostas_erradas_cache: ['Erros do cache', 'Cache errors', 'int'], custo_mes: ['Custo por mês', 'Cost per month', 'brl'],
  fatia: ['Fatia', 'Slice', 'pctInt'], minutos: ['Duração', 'Duration', 'min'],
};
const MET_MODELO = { rag: { recall: ['Recall@k', 'Recall@k', 'dec2'] }, sementes: { diferenca: ['Diferença medida', 'Measured difference', 'dec3'] } };
const nomeCtrl = (m, k) => tx(CTRL_MODELO[m]?.[k] || CTRL[k]) || k;
const nomeVal = v => (VAL[v] ? L(VAL[v].pt, VAL[v].en) : numeroBR(v));
const notaVal = v => (VAL[v]?.nota ? L(...VAL[v].nota) : '');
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
  if (tipo === 'ms') return Math.abs(v) >= 1000 ? `${dec(v / 1000, v % 1000 ? 1 : 0)} s` : `${milhar(v)} ms`; // a mesma unidade do mostrador
  if (tipo === 'h') return `${milhar(v)} h`;
  if (tipo === 'min') return `${milhar(v)} min`;
  if (tipo === 'simnao') return v ? L('sim', 'yes') : L('não', 'no');
  return milhar(v);
}
// leituras que repetem outra (mesmo valor e mesmo sentido) não aparecem duas vezes
const DUPLA = [['recall', 'recall_efetivo'], ['pedidos', 'expostos'], ['alertas', 'revisados']];
const OP = { '>=': ['pelo menos', 'at least', '≥'], '<=': ['no máximo', 'at most', '≤'], '==': ['igual a', 'equal to', '='] };


// O mostrador de uma meta: o arco é o valor numa escala fixa (meta "pelo menos" em porcentagem: de 0 a 100%; nas outras,
// a meta fica sempre em 3/4 do arco, e o que passa dela é o quanto estourou ou sobrou), com a marca da meta gravada no lugar dela. A cor diz só o estado: verde-água cumprida, âmbar não.
// o fim da escala: um número redondo logo acima de 4/3 da meta (a meta cai perto de 3/4 do arco e a escala se lê)
function redondo(x) { const e = 10 ** Math.floor(Math.log10(x)); for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * e >= x - 1e-9) return m * e; return 10 * e; }
function escalaMeta(tipo, g, v) {
  if (typeof v === 'boolean' || g.op === '==') return { f: v == null ? 0 : 1, m: null, S: null };
  const fracao = (tipo === 'pct' || /^dec/.test(tipo)) && g.v > 0 && g.v <= 1; // medidas de 0 a 1 (recall, MRR, poder, qualidade)
  const S = g.op === '>=' && fracao ? 1 : g.op === '>=' && tipo === 'pctInt' ? 100 : g.v > 0 ? redondo(g.v * 4 / 3) : null;
  const val = v == null ? 0 : Math.max(0, Math.abs(v));
  if (S == null) { const S0 = redondo(Math.max(val, 7.5) * 4 / 3); return { f: Math.min(1, val / S0), m: 0, S: S0 }; } // meta "no máximo 0": a marca no começo do arco e a escala de 0 a um número redondo
  return { f: Math.min(1, val / S), m: Math.min(1, Math.abs(g.v) / S), S };
}
const ARCO0 = 135, ARCO = 270, RAIO = 40, ESP = 7;
const pArco = (f, r) => { const a = (ARCO0 + ARCO * f) * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
const arco = (f, r) => { const [x0, y0] = pArco(0, r), [x1, y1] = pArco(f, r); return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${ARCO * f > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`; };
// o número do mostrador cabe numa linha grande; a unidade vai embaixo, pequena
function fmtDial(tipo, v) {
  if (typeof v === 'boolean' || tipo === 'simnao') return [v ? L('sim', 'yes') : L('não', 'no'), ''];
  if (tipo === 'brl') return Math.abs(v) >= 1e6 ? [`R$ ${dec(v / 1e6, 1)}`, L('milhões', 'million')] : Math.abs(v) >= 1000 ? [`R$ ${dec(v / 1000, 1)}`, L('mil', 'thousand')] : [`R$ ${milhar(v)}`, ''];
  if (tipo === 'brl2') return [`R$ ${dec(v, 2)}`, ''];
  if (tipo === 'ms') return v >= 99999 ? ['∞', 'ms'] : v >= 1000 ? [dec(v / 1000, v < 10000 ? 2 : 1), 's'] : [milhar(v), 'ms'];
  if (tipo === 'h') return [milhar(v), 'h'];
  if (tipo === 'min') return [milhar(v), 'min'];
  if (tipo === 'int' && Math.abs(v) >= 10000) return [dec(v / 1000, 1), L('mil', 'thousand')];
  return [fmt(tipo, v), ''];
}
// a escala escrita nas pontas do arco, curta (0 e o fim)
function fmtEscala(tipo, v) {
  if (v === 0 && tipo !== 'pct') return '0';
  if (tipo === 'pct') return `${Math.round(v * 100)}%`;
  if (tipo === 'brl') return v >= 1000 ? `${dec(v / 1000, v % 1000 ? 1 : 0)} ${L('mil', 'k')}` : milhar(v);
  if (tipo === 'ms') return v >= 1000 ? `${dec(v / 1000, v % 1000 ? 1 : 0)} s` : `${milhar(v)} ms`;
  if (tipo === 'int' && v >= 10000) return `${dec(v / 1000, 0)} ${L('mil', 'k')}`;
  return fmt(tipo, v);
}
// O mostrador de uma meta: o arco é o valor na escala escrita embaixo (0 até um número redondo, com a meta perto de 3/4);
// a marca branca é a meta. Ponta reta, para o arco nunca passar da marca quando o valor está dentro. Zero = um ponto
// aceso no começo do arco. A cor diz só o estado: verde-água cumprida, âmbar não.
function mostrador(tipo, g, v, est) {
  const { f, m, S } = escalaMeta(tipo, g, v);
  const [num, un] = v == null ? ['— —', ''] : fmtDial(tipo, v);
  const filhos = [s('path', { d: arco(1, RAIO), class: 'md-trilho' })];
  if (v != null && f > .004) filhos.push(s('path', { d: arco(f, RAIO), class: 'md-valor' }));
  else if (v != null) { const [x, y] = pArco(0, RAIO); filhos.push(s('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 4.5, class: 'md-zero' })); }
  if (m != null && v != null) { const [x0, y0] = pArco(m, RAIO - ESP / 2 + 1), [x1, y1] = pArco(m, RAIO + ESP / 2 + 5); filhos.push(s('path', { d: `M${x0.toFixed(2)},${y0.toFixed(2)} L${x1.toFixed(2)},${y1.toFixed(2)}`, class: 'md-meta' })); }
  return h('span', { class: 'sm-dial-bloco', 'aria-hidden': 'true' },
    h('span', { class: 'sm-dial' },
      s('svg', { viewBox: '0 0 100 100', class: 'md-svg', focusable: 'false' }, filhos),
      h('span', { class: `sm-val${num.length > 4 ? ' longo' : ''}` }, num, un ? h('small', {}, un) : null)),
    S != null ? h('span', { class: 'sm-escala' }, h('span', {}, fmtEscala(tipo, 0)), h('span', {}, fmtEscala(tipo, S))) : h('span', { class: 'sm-escala vazia' }, '\u00a0'));
}
// quanto sobra até o teto (meta "no máximo") ou quanto falta até o piso (meta "pelo menos")
function folga(tipo, g, v, ok) {
  if (v == null || typeof v === 'boolean' || g.op === '==' || tipo === 'simnao') return null;
  const dif = Math.abs(g.v - v);
  if (ok && (!dif || fmt(tipo, dif) === fmt(tipo, 0))) return h('span', { class: 'sm-folga neutro' }, L('no limite', 'right at the limit'));
  if (g.op === '<=') return h('span', { class: `sm-folga${ok ? '' : ' passou'}` }, ok ? `${L('folga', 'headroom')} ${fmt(tipo, dif)}` : `${L('passou', 'over by')} ${fmt(tipo, dif)}`);
  if (!ok) return h('span', { class: 'sm-folga passou' }, `${L('faltam', 'short by')} ${fmt(tipo, dif)}`);
  return h('span', { class: 'sm-folga' }, `${L('folga', 'headroom')} +${fmt(tipo, dif)}`); // meta "pelo menos" batida: quanto passou do piso
}

// A simulação é um console da estação: em cima o desenho do modelo (muda na hora com os controles); embaixo os
// instrumentos gravados no acrílico: régua com marcas (faixa), régua de posições (números) ou chave giratória (palavras),
// e a chave de rodar embutida no console. Ao lado ficam os mostradores das metas: apagados até a primeira rodada, depois
// o anel enche na proporção do valor em relação à meta e acende verde-água (cumprida) ou âmbar (estourada).
// a escala gravada sob a régua de uma faixa: as pontas e três valores redondos no meio, cada um no seu lugar
// (os valores do meio são múltiplos de um passo redondo, então ficam a distâncias iguais; as marcas longas da régua caem neles)
function valoresEscala(d, casas) {
  const span = d.max - d.min;
  let grao = d.passo;
  for (const k of [1, 2, 2.5, 3, 4, 5, 10, 20, 25, 50, 100]) { grao = d.passo * k; if (span / grao <= 4) break; }
  const meio = [];
  for (let v = Math.ceil((d.min + 1e-9) / grao) * grao; v < d.max - 1e-9; v += grao) if (v - d.min >= grao / 2 && d.max - v >= grao / 2) meio.push(+v.toFixed(casas));
  return [d.min, ...meio, d.max];
}
function escalaFaixa(d, casas) {
  const span = d.max - d.min;
  const el = h('div', { class: 'sim-lim sim-lim-escala', 'aria-hidden': 'true' });
  valoresEscala(d, casas).forEach(v => { const e = h('span', {}, numeroBR(casas ? (+v).toFixed(casas) : v)); e.style.left = `calc(13px + (100% - 26px) * ${(v - d.min) / span})`; el.append(e); });
  return el;
}

function simulacao(ex) {
  const M = MODELOS[ex.modelo];
  const m = ex.modelo;
  const cfg = { ...(M.padrao || {}), ...ex.inicial };
  let resultado = null, rodada = null, travado = false;
  const status = h('p', { class: 'sim-status visualmente-oculto', 'aria-live': 'polite' }, L('Mexa nos controles e ligue a chave Rodar simulação.', 'Change the controls and flip the Run simulation switch.'));
  const desenho = h('div', { class: 'sim-desenho' });
  // no celular o desenho é outro (em pé, com rótulos legíveis); troca na hora se a tela girar
  const estreito = matchMedia('(max-width: 760px)');
  const redesenhar = () => desenho.replaceChildren(diagramaSim(m, cfg, ex.dados, ex.meta, estreito.matches));
  estreito.addEventListener?.('change', () => redesenhar());
  const campos = ex.controles.map(k => {
    const d = M.controles[k];
    const rot = nomeCtrl(m, k);
    if (d.tipo === 'faixa') {
      const id = novoId('sim');
      const saida = h('output', { for: id, class: 'sim-valor' }, numeroBR(cfg[k]));
      const inp = h('input', { type: 'range', id, min: d.min, max: d.max, step: d.passo, value: cfg[k], class: 'sim-faixa' });
      const casas = String(d.passo).split('.')[1]?.length || 0;
      const marcas = h('div', { class: 'sim-marcas', 'aria-hidden': 'true' });
      const nM = Math.min(20, Math.round((d.max - d.min) / d.passo));
      const rotulados = valoresEscala(d, casas);
      for (let i = 0; i <= nM; i++) { const vi = d.min + i * (d.max - d.min) / nM; marcas.append(h('i', { class: rotulados.some(r => Math.abs(r - vi) < d.passo / 2) ? 'm-longa' : '' })); }
      const ler = () => { cfg[k] = +(+inp.value).toFixed(casas); const vt = numeroBR(casas ? cfg[k].toFixed(casas) : cfg[k]); saida.textContent = vt; inp.setAttribute('aria-valuetext', vt); mudou(); };
      inp.setAttribute('aria-valuetext', numeroBR(cfg[k]));
      inp.addEventListener('input', ler);
      return { k, inps: [inp], el: h('div', { class: 'sim-campo sim-regua' }, h('div', { class: 'sim-rot' }, h('label', { for: id }, rot), h('span', { class: 'sim-visor' }, saida)),
        h('div', { class: 'sim-trilho' }, marcas, inp),
        escalaFaixa(d, casas)) };
    }
    const rotId = novoId('simrot');
    const numerico = d.valores.every(v => typeof v === 'number');
    const nota = h('p', { class: 'sim-nota' });
    if (numerico) {
      // números: uma régua com entalhes (o valor é a posição do entalhe); os números gravados embaixo também mexem a régua
      const id = novoId('sim');
      const n = d.valores.length;
      const idx = () => Math.max(0, d.valores.indexOf(cfg[k]));
      const saida = h('output', { for: id, class: 'sim-valor' }, numeroBR(cfg[k]));
      const inp = h('input', { type: 'range', id, min: 0, max: n - 1, step: 1, value: idx(), class: 'sim-faixa' });
      const entalhes = h('div', { class: 'sim-entalhes', 'aria-hidden': 'true' });
      const marcas = h('div', { class: 'sim-marcas' });
      const pintar = () => {
        saida.textContent = numeroBR(cfg[k]); inp.setAttribute('aria-valuetext', numeroBR(cfg[k]));
        [...entalhes.children].forEach((el, i) => el.classList.toggle('ativo', i === idx()));
      };
      d.valores.forEach((v, i) => {
        marcas.append(h('i', { class: 'm-longa' }));
        const e = h('span', { onclick: () => { if (inp.disabled) return; inp.value = String(i); ler(); } }, numeroBR(v));
        e.style.left = `calc(13px + (100% - 26px) * ${n > 1 ? i / (n - 1) : 0})`;
        entalhes.append(e);
      });
      const ler = () => { cfg[k] = d.valores[+inp.value]; pintar(); mudou(); };
      inp.addEventListener('input', ler);
      pintar();
      return { k, inps: [inp], el: h('div', { class: 'sim-campo sim-regua sim-degraus' }, h('div', { class: 'sim-rot' }, h('label', { for: id }, rot), h('span', { class: 'sim-visor' }, saida)),
        h('div', { class: 'sim-trilho' }, marcas, inp), entalhes) };
    }
    // palavras: uma chave giratória. As posições ficam gravadas em leque à direita do botão; tocar no botão gira para a
    // próxima, tocar numa posição vai direto. Por baixo há rádios (teclado e leitor de tela), escondidos.
    const nome = novoId('simop');
    const inps = [];
    const n = d.valores.length;
    const abre = n <= 2 ? 34 : n === 3 ? 48 : 60, R = n <= 2 ? 50 : n === 3 ? 54 : 58;
    const ang = i => (n > 1 ? -abre + i * 2 * abre / (n - 1) : 0);
    const altura = Math.round(2 * R * Math.sin(abre * Math.PI / 180) + 40);
    const cx = 34, cy = altura / 2;
    const ponteiro = h('span', { class: 'chave-ponteiro' });
    const giro = () => {
      const i = Math.max(0, d.valores.indexOf(cfg[k]));
      ponteiro.style.setProperty('--giro', `${ang(i)}deg`);
      riscos.forEach((r, j) => r.classList.toggle('ativo', j === i)); // o risco da posição escolhida acende até o nome
      nota.textContent = notaVal(cfg[k]);
      nota.hidden = !nota.textContent;
    };
    const escolher = v => { cfg[k] = v; inps.forEach(r => { r.checked = r.value === String(v); }); giro(); mudou(); };
    const riscos = [];
    const ops = d.valores.map((v, i) => {
      const id = novoId('sv');
      const r = h('input', { type: 'radio', name: nome, id, value: String(v), class: 'visualmente-oculto', onchange: () => escolher(v) });
      r.checked = v === cfg[k];
      inps.push(r);
      const a = ang(i) * Math.PI / 180;
      riscos.push(s('path', { d: `M${cx + 31 * Math.cos(a)},${cy + 31 * Math.sin(a)} L${cx + (R - 3) * Math.cos(a)},${cy + (R - 3) * Math.sin(a)}` }));
      const lab = h('label', { class: 'giro-pos', for: id }, r, h('span', {}, nomeVal(v)));
      lab.style.left = `${cx + R * Math.cos(a) - 4}px`;
      lab.style.top = `${cy + R * Math.sin(a) - 15}px`;
      return lab;
    });
    const botaoGiro = h('span', { class: 'chave-botao', 'aria-hidden': 'true', onclick: () => {
      if (inps[0]?.disabled) return;
      const i = Math.max(0, d.valores.indexOf(cfg[k]));
      escolher(d.valores[(i + 1) % n]);
    } }, ponteiro);
    botaoGiro.style.left = `${cx - 26}px`;
    botaoGiro.style.top = `${cy - 26}px`;
    const gravado = s('svg', { class: 'giro-riscos', 'aria-hidden': 'true', focusable: 'false', width: 240, height: altura, viewBox: `0 0 240 ${altura}` }, s('circle', { cx, cy, r: 31 }), riscos);
    const instr = h('div', { class: 'sim-giro' }, gravado, botaoGiro, ops);
    instr.style.height = `${altura}px`;
    giro();
    return { k, inps, el: h('div', { class: 'sim-campo sim-opcoes sim-chave', role: 'radiogroup', 'aria-labelledby': rotId }, h('p', { class: 'sim-rot', id: rotId }, rot), instr, nota) };
  });
  const metas = h('ul', { class: 'sim-metas' });
  const outras = h('dl', { class: 'sim-outras' });
  function pintarMetas() {
    limpar(metas, ex.meta.map(g => {
      const [pt, en, tipo] = defMet(m, g.m);
      const ok = resultado ? cumpre([g], resultado) : null;
      const est = ok == null ? 'espera' : ok ? 'ok' : 'nao';
      const v = resultado ? resultado[g.m] : null;
      const dial = mostrador(tipo, g, v, est);
      return h('li', { class: `sim-meta ${est}` }, dial,
        h('span', { class: 'sm-nome' }, ok == null ? null : h('span', { class: 'sm-marca', 'aria-hidden': 'true' }, ok ? '✓' : '×'), L(pt, en)),
        h('span', { class: 'sm-alvo' }, `${L('meta', 'goal')} ${OP[g.op][2]} ${fmt(tipo, g.v)}`),
        folga(tipo, g, v, ok) || h('span', { class: 'sm-folga vazia', 'aria-hidden': 'true' }, '\u00a0'),
        h('span', { class: 'visualmente-oculto' }, resultado ? `: ${fmt(tipo, resultado[g.m])}, ${ok ? L('cumprida', 'met') : L('não cumprida', 'not met')}` : `: ${L('ainda não rodou', 'not run yet')}`));
    }));
    const naMeta = new Set(ex.meta.map(g => g.m));
    const vistos = new Set(naMeta);
    const lista = resultado ? Object.entries(resultado).filter(([k, v]) => {
      if (naMeta.has(k)) return false;
      const par = DUPLA.find(p => p.includes(k));
      const outro = par && par.find(x => x !== k);
      if (outro && vistos.has(outro) && resultado[outro] === v) return false;
      vistos.add(k); return true;
    }) : [];
    // "conclusivo: não" é um resultado válido (a diferença ainda está dentro da margem), não um alerta: fica neutro e diz "sem vencedor"
    limpar(outras, lista.map(([k, v]) => { const [pt, en, tipo] = defMet(m, k); return h('div', {}, h('dt', {}, L(pt, en)), h('dd', {}, k === 'conclusivo' && !v ? L('não · sem vencedor', 'no · no winner') : fmt(tipo, v))); }));
    outras.hidden = !lista.length;
  }
  function mudou() {
    redesenhar();
    if (resultado && rodada !== JSON.stringify(cfg)) { area.classList.add('desatualizada'); botao.classList.add('pedindo'); botao.classList.remove('ligado'); status.textContent = L('Você mudou um controle: rode de novo para ver o efeito.', 'You changed a control: run again to see the effect.'); }
    area.dispatchEvent(new Event('change', { bubbles: true }));
  }
  // a chave de rodar: um interruptor embutido no console (alavanca + luz), não um botão de formulário
  const botao = h('button', { type: 'button', class: 'sim-rodar interruptor pedindo', onclick: rodar },
    h('span', { class: 'int-alavanca', 'aria-hidden': 'true' }, h('i')), h('span', { class: 'int-rot' }, L('Rodar simulação', 'Run simulation')), h('span', { class: 'int-luz', 'aria-hidden': 'true' }));
  function rodar() {
    if (travado) return;
    resultado = calcular(m, cfg, ex.dados);
    rodada = JSON.stringify(cfg);
    area.classList.remove('desatualizada');
    area.classList.add('rodou');
    botao.classList.add('ligado');
    botao.classList.remove('pedindo');
    pintarMetas();
    const f = ex.meta.filter(g => !cumpre([g], resultado)).length;
    status.textContent = !f ? L('Todas as metas cumpridas. Aperte Verificar.', 'Every goal met. Press Check.')
      : L(`${f} de ${ex.meta.length} metas ainda não cumpridas.`, `${f} of ${ex.meta.length} goals not met yet.`);
    area.dispatchEvent(new CustomEvent('sim-rodou', { bubbles: true, detail: { ok: !f, faltam: f, total: ex.meta.length } }));
  }
  redesenhar();
  pintarMetas();
  const area = h('div', { class: 'sim' },
    h('section', { class: 'sim-placa', 'aria-label': L('Console da simulação', 'Simulation console') },
      desenho,
      h('div', { class: 'sim-console' },
        h('div', { class: 'sim-controles', role: 'group', 'aria-label': L('Controles', 'Controls') }, campos.map(c => c.el)),
        h('div', { class: 'sim-acao' }, botao))),
    h('section', { class: 'sim-painel', 'aria-label': L('Metas da simulação', 'Simulation goals') },
      h('p', { class: 'sim-painel-tit' }, L('Metas', 'Goals')), metas, outras, status));
  return {
    el: area, focar: () => campos[0]?.inps[0],
    pronto: () => !!resultado && rodada === JSON.stringify(cfg),
    conferir() {
      if (!resultado) return { vazio: L('Rode a simulação antes de verificar.', 'Run the simulation before checking.') };
      if (rodada !== JSON.stringify(cfg)) return { vazio: L('Você mudou um controle: rode de novo antes de verificar.', 'You changed a control: run again before checking.') };
      const falt = ex.meta.filter(g => !cumpre([g], resultado));
      if (!falt.length) return { ok: true, detalhe: `sim ${rodada}`.slice(0, 300) };
      return { ok: false, quase: falt.length === 1, msg: L(`Ainda falta: ${falt.map(g => L(...defMet(m, g.m))).join(', ')}.`, `Still missing: ${falt.map(g => L(...defMet(m, g.m))).join(', ')}.`), detalhe: `sim ${rodada}`.slice(0, 300) };
    },
    marcar() {},
    travar() { travado = true; botao.disabled = true; campos.forEach(c => c.inps.forEach(i => { i.disabled = true; })); },
  };
}

function limpar(el, ...k) { el.replaceChildren(...k.flat().filter(x => x != null && x !== '').map(x => (x instanceof Node ? x : document.createTextNode(String(x))))); }

// a etiqueta das metas de uma simulação, gravada embaixo do título curto ("Recall@k ≥ 0,92 · Tokens ≤ 3.200 …")
export function etiquetaMetas(ex) {
  if (ex.tipo !== 'sim' || !ex.meta?.length) return null;
  return h('ul', { class: 'etiqueta-metas', 'aria-label': L('Metas', 'Goals') }, ex.meta.map(g => {
    const [pt, en, tipo] = defMet(ex.modelo, g.m);
    return h('li', {}, h('span', { class: 'em-nome' }, L(pt, en)), ` ${OP[g.op][2]} `, h('b', {}, fmt(tipo, g.v)));
  }));
}

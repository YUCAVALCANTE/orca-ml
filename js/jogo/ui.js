// Orca.ml: peças de tela (HTML e SVG sem innerHTML; o texto do conteúdo nunca vira HTML).
import { t, tx, L } from './i18n.js';

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

// Texto do conteúdo com **destaque** e `código` (nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  String(tx(o)).split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (/^`[^`]+`$/.test(p)) el.append(h('code', {}, p.slice(1, -1)));
    else if (p) el.append(p);
  });
  return el;
}

const QUEM = { orca: 'quemOrca', dani: 'quemDani', ilha: 'quemIlha' };
const NOME_CURTO = { orca: 'Orca', dani: 'Dani', ilha: 'Comandante Ilha' };
export const nomeQuem = q => t(QUEM[q] || 'quemOrca');
export const nomeCurto = q => NOME_CURTO[q] || 'Orca';
// retrato: a plaquinha 4:3 com a cabeça e a dorsal enquadradas (img/bichos/cabeca-*.webp, 240×180)
export const retrato = (quem, classe = '', estado = '') => h('img', { class: `retrato ${classe}`, src: `img/bichos/cabeca-${QUEM[quem] ? quem : 'orca'}${estado ? `-${estado}` : ''}.webp`, alt: '', width: 240, height: 180 });
// quem é citado no texto (a Dani e a Comandante Ilha entram em cena quando o enunciado fala delas)
export function citados(...textos) {
  const tudo = textos.map(x => tx(x)).join(' ');
  return ['dani', 'ilha'].filter(q => (q === 'dani' ? /\bDani\b/ : /\bIlha\b/).test(tudo));
}

// Fala de um personagem: o retrato gravado e o balão com a ponta virada para ele
export function fala(quem, ...conteudo) {
  const q = QUEM[quem] ? quem : 'orca';
  const estado = typeof conteudo[0] === 'string' && ['feliz', 'pensa'].includes(conteudo[0]) ? conteudo.shift() : '';
  return h('div', { class: `fala fala-${q}` }, retrato(q, 'fala-retrato', estado), h('div', { class: 'fala-lamina balao-ponta' }, h('p', { class: 'fala-quem' }, nomeCurto(q)), ...conteudo));
}

export const numeroBR = n => String(n).replace('.', L(',', '.'));

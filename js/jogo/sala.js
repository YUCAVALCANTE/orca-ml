// Orca.ml: o lugar das telas de dentro. Cada missão acontece num convés da estação: uma placa de identificação
// ("CONVÉS 05 · SERVING") presa no alto da moldura, uma escotilha com o mar daquele convés (a arte de cada mundo) e,
// embaixo dela, o console da missão: um LED por etapa (aceso = feita, piscando = a de agora).
// No celular nada fica atrás de texto: a escotilha vira uma faixa recortada acima do conteúdo, com a placa embaixo.
import { L } from './i18n.js';
import { h } from './ui.js';

const nn = n => String(n).padStart(2, '0');

export function montarSala(raiz, F, { numero, nome, janela, passos = 0, rotulo, extra = null }) {
  const palco = raiz.querySelector('.palco');
  if (!palco) return { atualizar() {} };
  const src = janela || `img/janelas/mundo-${nn(numero)}.webp`;
  const texto = rotulo || `${L('Convés', 'Deck')} ${nn(numero)} · ${nome}`;
  const img = cls => {
    const el = h('img', { class: cls, src, alt: '', width: 640, height: 640, decoding: 'async' });
    el.addEventListener('error', () => el.closest('.sala-faixa, .parede')?.classList.add('sem-arte'));
    return el;
  };
  // a placa do convés (e, no celular, a faixa da escotilha acima dela)
  const topo = h('div', { class: 'sala-topo', 'aria-hidden': 'true' },
    h('div', { class: 'sala-faixa' }, img('sala-faixa-img')),
    h('p', { class: 'placa-conves' }, h('i', { class: 'pc-rebite' }), h('span', {}, texto), h('i', { class: 'pc-rebite' })));
  palco.prepend(topo);
  // a parede da coluna de quem fala: a escotilha e o console da missão
  // cada LED tem o número gravado embaixo; com `extra`, o último é o caso novo (marcado "C" e explicado na legenda)
  const nNum = extra ? passos - 1 : passos;
  let leds = Array.from({ length: passos }, () => h('i', { class: 'led' }));
  const casas = leds.map((l, i) => h('span', { class: 'cm-casa' }, l, h('b', {}, i < nNum ? String(i + 1) : 'C')));
  const rotEl = h('span', { class: 'cm-rot' }, L('etapas', 'steps'));
  const ledsEl = h('span', { class: 'cm-leds' }, casas);
  const legEl = extra ? h('span', { class: 'cm-legenda' }, `C = ${extra}`) : null;
  const consoleEl = h('div', { class: `console-missao${passos > 8 ? ' cm-longo' : ''}` },
    rotEl, ledsEl, legEl,
    h('span', { class: 'cm-grade' }, Array.from({ length: 8 }, () => h('i'))));
  const parede = h('div', { class: 'parede', 'aria-hidden': 'true' }, h('div', { class: 'escotilha' }, img('escotilha-img')), passos ? consoleEl : null);
  F.lado.append(parede);
  return {
    atualizar(feitos, atual) {
      leds.forEach((l, i) => { l.className = `led${i < feitos ? ' feito' : ''}${i === atual ? ' agora' : ''}`; });
    },
    // o resultado no próprio console: cada LED com o estado da sua etapa ('feito' verde, 'alerta' âmbar)
    marcar(estados) {
      leds.forEach((l, i) => { l.className = `led${estados[i] ? ` ${estados[i]}` : ''}`; });
    },
    // no fim do convés o console passa a mostrar as missões do convés (acesas = feitas), não as etapas da missão
    missoes(feitas, extra) {
      rotEl.textContent = L('missões do convés', 'deck missions');
      leds = feitas.map(f => h('i', { class: `led${f ? ' feito' : ''}` }));
      ledsEl.replaceChildren(...leds.map((l, i) => h('span', { class: 'cm-casa' }, l, h('b', {}, String(i + 1)))), extra ? h('span', { class: 'cm-casa' }, h('i', { class: 'led feito' }), h('b', {}, '+')) : '');
      legEl?.remove();
      consoleEl.classList.remove('cm-longo');
    },
  };
}

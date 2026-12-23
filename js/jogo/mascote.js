// Orca.ml: a Orca viva, gravada numa placa de acrílico acesa pela borda. Três gravações da mesma placa (normal, feliz,
// pensa) ficam empilhadas e o CSS mostra uma de cada vez; a placa respira devagar (o brilho da borda sobe e desce) e o
// LED da base muda de cor com o estado. feliz: ergue o focinho e a placa acende mais. pensa: baixa o focinho, LED âmbar.
// Com "reduzir movimento" só troca a gravação.
import { h } from './ui.js';

const ESTADOS = ['feliz', 'pensa'];
// tamanho das placas (proporção das imagens de img/bichos; o CSS ajusta a largura)
export const PLACA = { orca: [760, 480], dani: [440, 310], ilha: [860, 440] };

export function placaViva(quem = 'orca', { classe = '' } = {}) {
  const [w, ht] = PLACA[quem] || PLACA.orca;
  const gravacao = e => h('img', { class: `pl-${e}`, src: `img/bichos/${quem}-${e}.webp`, alt: '', width: w, height: ht, decoding: 'async' });
  const el = h('div', { class: `placa-viva pv-${quem} ${classe}`, 'aria-hidden': 'true' },
    h('div', { class: 'pv-flutua' }, gravacao('normal'), gravacao('feliz'), gravacao('pensa')), h('span', { class: 'pv-led' }));
  let tempo = null;
  return {
    el,
    reagir(tipo) {
      el.classList.remove(...ESTADOS, 'murcha');
      void el.offsetWidth;
      if (!tipo) return;
      const e = tipo === 'murcha' ? 'pensa' : tipo;   // erro = a Orca pensa junto (nada de bicho triste)
      el.classList.add(e);
      clearTimeout(tempo);
      if (tipo === 'pensa') tempo = setTimeout(() => el.classList.remove('pensa'), 2600);
    },
  };
}
export const orcaViva = (op = {}) => placaViva('orca', op);

// Orca.ml: insígnias gravadas. Celebram o que o próprio jogo consegue observar (fechar um ato, resolver casos novos
// sem ajuda, revisar, ter certeza e acertar). Não liberam nada: XP não substitui domínio (GDD).
import { L } from './i18n.js';
import { h } from './ui.js';
import { icone } from './icones.js';

const feitas = (st, ids) => ids.filter(id => st.missoes[id]?.concluida).length;
const doAto = (n, nome, icon) => ({
  id: `ato-${n}`, icone: icon, nome,
  desc: { pt: `Concluir todas as missões do ato ${n}.`, en: `Complete every mission in act ${n}.` },
  medir: (C, st) => { const ids = C.mundos.filter(m => m.ato === n).flatMap(m => m.missoes); return [feitas(st, ids), ids.length]; },
});
export const CONQUISTAS = [
  { id: 'primeira', icone: 'ancora', nome: { pt: 'Primeiro mergulho', en: 'First dive' }, desc: { pt: 'Concluir a primeira missão.', en: 'Complete the first mission.' },
    medir: (C, st) => [Math.min(1, feitas(st, C.ordem)), 1] },
  doAto(1, { pt: 'Reconhecer', en: 'Recognise' }, 'luneta'),
  doAto(2, { pt: 'Construir', en: 'Build' }, 'ferramenta'),
  doAto(3, { pt: 'Diagnosticar', en: 'Diagnose' }, 'medidor'),
  doAto(4, { pt: 'Defender', en: 'Defend' }, 'escudo'),
  { id: 'transferir', icone: 'sonar', nome: { pt: 'Caso novo, sem ajuda', en: 'New case, no help' }, desc: { pt: 'Resolver 6 casos novos sem pedir dica.', en: 'Solve 6 new cases without a hint.' },
    medir: (C, st) => [Math.min(6, Object.values(st.missoes).filter(m => m.transf && !m.transf.demo && !m.transf.pista).length), 6] },
  { id: 'calibrado', icone: 'nivel', nome: { pt: 'Certeza calibrada', en: 'Calibrated confidence' }, desc: { pt: 'Dizer "tenho certeza" e acertar 5 vezes.', en: 'Say "I\'m sure" and be right 5 times.' },
    medir: (C, st) => [Math.min(5, Object.values(st.missoes).filter(m => m.previsoes?.[0]?.certeza === 3 && m.previsoes[0].acertou).length), 5] },
  { id: 'revisao', icone: 'relogio', nome: { pt: 'Vigília', en: 'Night watch' }, desc: { pt: 'Revisar os cartões em 5 dias diferentes.', en: 'Review the cards on 5 different days.' },
    medir: (C, st) => [Math.min(5, (st.revisoes || []).length), 5] },
  { id: 'sequencia', icone: 'fogo', nome: { pt: 'Três dias seguidos', en: 'Three days in a row' }, desc: { pt: 'Jogar em 3 dias seguidos.', en: 'Play on 3 days in a row.' },
    medir: (C, st) => { let m = 0, run = 0, ant = null; for (const d of st.dias) { run = ant === d - 1 ? run + 1 : 1; ant = d; m = Math.max(m, run); } return [Math.min(3, m), 3]; } },
  { id: 'projeto', icone: 'navio', nome: { pt: 'Rota v4 no ar', en: 'Rota v4 live' }, desc: { pt: 'Ter o projeto final aprovado pela Comandante Ilha.', en: 'Get the final project approved by Commander Ilha.' },
    medir: (C, st) => [st.missoes['projeto-final']?.concluida ? 1 : 0, 1] },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => { const [a, b] = c.medir(C, st); return { ...c, a, b, ganha: b > 0 && a >= b }; });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// a insígnia é um brasão gravado próprio (img/insignias/<id>.svg); se a imagem faltar, volta o ícone de traço
export function selo(c, ganha = true) {
  const ico = icone(c.icone);
  const img = h('img', { class: 'selo-img', src: `img/insignias/${c.id}.svg`, alt: '', width: 64, height: 64, decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(ico));
  return h('span', { class: `selo selo-brasao${ganha ? ' ganho' : ''}`, 'aria-hidden': 'true' }, img);
}
export function avisoNovas(novas) {
  if (!novas.length) return null;
  // uma lâmina de acrílico que acende: a insígnia gravada grande, com halo, e o nome embaixo
  return h('div', { class: 'novas lamina-insignia' }, h('p', { class: 'retorno-tit' }, novas.length > 1 ? L(`${novas.length} insígnias novas acesas`, `${novas.length} new insignia lit`) : L('Insígnia nova acesa', 'New insignia lit')),
    h('ul', {}, novas.map(c => h('li', {}, selo(c, true), h('span', {}, h('b', {}, L(c.nome.pt, c.nome.en)), h('small', {}, L(c.desc.pt, c.desc.en)))))));
}

// Orca.ml: o nome dos mundos. Em português, o nome traduzido vem em destaque e o original em inglês, pequeno, ao lado.
import { L } from './i18n.js';
import { h } from './ui.js';

export const EM_PORTUGUES = {
  'Lifecycle': 'Ciclo de vida',
  'Data': 'Dados',
  'Experiments': 'Experimentos',
  'Registry': 'Registro',
  'Serving': 'Serviço',
  'Deploy': 'Implantação',
  'Monitor': 'Monitor',
  'Features': 'Atributos',
  'Retrieval': 'Busca',
  'Agents': 'Agentes',
  'Evaluate': 'Avaliação',
  'Operate': 'Operação',
};
export const nomeMundo = nome => L(EM_PORTUGUES[nome] || nome, nome);

/** O nome para títulos: traduzido, com o original pequeno ao lado quando os dois são diferentes. */
export function nomeDoMundo(nome) {
  const curto = nomeMundo(nome);
  return h('span', { class: 'nome-mundo' }, curto, curto === nome ? null : h('small', { class: 'nome-en', lang: 'en' }, ` ${nome}`));
}

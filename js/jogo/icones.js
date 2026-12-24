// Orca.ml: ícones de traço simples (24 × 24), como gravação a laser no acrílico: conveses do mapa, insígnias e atalhos do painel.
import { s } from './ui.js';
export const ICONES = {
  banco: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
  tabela: 'M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14M15 5v14',
  pacote: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9M8 5.3l8 4.4',
  raio: 'M13 2L4 14h7l-1 8 9-12h-7z',
  foguete: 'M12 2c3 2.5 4.5 6 4.5 10l-1.5 4H9l-1.5-4C7.5 8 9 4.5 12 2zM12 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3M7.5 12L4 15.5 5 19l4-3M16.5 12l3.5 3.5-1 3.5-4-3M10 19.5l2 2.5 2-2.5',
  pulso: 'M2 12h4l2-6 4 12 3-9 2 3h5',
  engrenagens: 'M9 5.5l.6-1.8h2.8l.6 1.8 1.6.9 1.8-.6 1.4 2.4-1.3 1.4v1.8l1.3 1.4-1.4 2.4-1.8-.6-1.6.9-.6 1.8H9.6L9 16.5l-1.6-.9-1.8.6-1.4-2.4 1.3-1.4v-1.8L4.2 9.2l1.4-2.4 1.8.6zM11 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4M18 15.5l2.5 1v2.5l-2.5 1-1.5 2h-2',
  farol: 'M10 3h4l1 3H9zM9 6h6l1.5 14h-9zM8 11h8M7.6 15.5h8.8M5 20h14M15 4.5l5-1.5M15 6.5l5 1.5M9 4.5L4 3M9 6.5L4 8',
  ancora: 'M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4M12 7v14M8 10h8M4 13c0 4.5 3.6 8 8 8s8-3.5 8-8M4 13l-1.5 2M4 13l2 1.5M20 13l1.5 2M20 13l-2 1.5',
  onda2: 'M2 9c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1M2 15c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1',
  sonar: 'M12 12m-1 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0M8 8a5.6 5.6 0 0 0 0 8M16 8a5.6 5.6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
  tensor: 'M4 8l8-4 8 4-8 4zM4 8v8l8 4V12M20 8v8l-8 4M8 6v8M16 6v8',
  neuronio: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M2 6l6.5 4M2 18l6.5-4M15.8 12H22',
  seta: 'M3 12h14M13 7l5 5-5 5M3 6v12',
  ladeira: 'M3 6c4 0 5 12 9 12s5-8 9-8M15 14l-3 4-1-5',
  volta: 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5',
  curva: 'M3 5c2 0 3 14 9 14s7-4 9-4M3 19h18',
  camadas: 'M5 5h2v14H5zM11 3h2v18h-2zM17 7h2v10h-2zM7 9l4-3M7 15l4 3M13 6l4 3M13 18l4-3',
  filtro: 'M4 4h16v16H4zM4 10h16M10 4v16M14 14h4v4h-4z',
  onda: 'M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0M2 18h20',
  pontos: 'M6 7h.01M9 9h.01M7 11h.01M16 15h.01M18 17h.01M15 18h.01M17 6h.01M4 20l16-16',
  lupa: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5L20 20M7 10h6',
  blocos: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  pincel: 'M19 3l-8 9 1 1 9-8zM11 12c-3 0-5 2-5 5 0 1-1 2-3 2 2 2 9 2 9-6z',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  frasco: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10',
  bolha: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M8.5 9a4 4 0 0 1 3-2.5',
  balanca: 'M12 4v16M7 20h10M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM12 4l-1-1h2z',
  lista: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  etiqueta: 'M3 12l9-9h8v8l-9 9zM15.5 8.5h.01',
  cracha: 'M6 3h12v18H6zM9 3v3h6V3M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 18c.6-1.8 1.7-2.5 3-2.5s2.4.7 3 2.5',
  alvo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
  coroa: 'M4 18h16M5 18l-1-10 5 4 3-6 3 6 5-4-1 10',
  cascata: 'M4 5h5v4H4zM4 15h5v4H4zM15 10h5v4h-5zM9 7c3 0 3 5 6 5M9 17c3 0 3-5 6-5',
  cadeado: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3M12 14v3',
  chave: 'M14 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10M10.5 12.5L4 19M7 16l2 2M5 18l2 2',
  engrenagem: 'M19.19 10.24 L21.89 10.51 L21.89 13.49 L19.19 13.76 L18.33 15.84 L20.05 17.93 L17.93 20.05 L15.84 18.33 L13.76 19.19 L13.49 21.89 L10.51 21.89 L10.24 19.19 L8.16 18.33 L6.07 20.05 L3.95 17.93 L5.67 15.84 L4.81 13.76 L2.11 13.49 L2.11 10.51 L4.81 10.24 L5.67 8.16 L3.95 6.07 L6.07 3.95 L8.16 5.67 L10.24 4.81 L10.51 2.11 L13.49 2.11 L13.76 4.81 L15.84 5.67 L17.93 3.95 L20.05 6.07 L18.33 8.16 Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  escudo: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  colunas: 'M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18',
  estrela: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  folha: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7',
  relogio: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
  fogo: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1.5 1 2 2 2 3 1-2 1-4 1-7z',
  olho: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  pena: 'M20 4C12 4 6 9 5 19M5 19l3-3M9 15c4 0 8-3 9-8',
  // insígnias dos quatro atos (próprias: não repetem os ícones dos mundos)
  luneta: 'M3.5 14.5l12-5.5 1.8 3.8-12 5.5zM15.5 9l3.2-1.5 1.8 3.8-3.2 1.5M9.5 16.3L8 21M11.5 15.4l2 5.6M3.5 14.5l1.8 3.8',
  ferramenta: 'M15 3.5a4.5 4.5 0 0 0-4.3 5.9L3.8 16.3a1.8 1.8 0 0 0 2.5 2.5l6.9-6.9A4.5 4.5 0 0 0 20.5 9l-2.8 2.8-2.6-.6-.6-2.6L17.3 5.8A4.5 4.5 0 0 0 15 3.5z',
  medidor: 'M3.5 17a8.5 8.5 0 1 1 17 0M12 17l4.2-5.2M6 12.5l1.3.8M12 8.5V10M18 12.5l-1.3.8M2.5 20h19M12 17m-1.2 0a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0-2.4 0',
  nivel: 'M2.5 9h19v6h-19zM9.5 9v6M14.5 9v6M12 12m-1.3 0a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0-2.6 0M5 18.5h14',
  // o Rota v4 no ar: o navio na água, com o radar varrendo e o sinal subindo
  navio: 'M3 15h18l-2.5 4h-13zM7.5 15v-3h7v3M11 12V7.5M8 6.5a4.2 4.2 0 0 1 6 0M5.8 4.4a7.4 7.4 0 0 1 10.4 0M2 21.5c1.7-.8 3.3-.8 5 0s3.3.8 5 0 3.3-.8 5 0 3.3.8 5 0',
};
// Ícones dos doze mundos, copiados das gravações de img/icones/*.svg (mesmo traço; aqui herdam a cor do texto)
export const ICONES_ARTE = {"alvo":[["circle",{"cx":"12","cy":"12","r":"9"}],["circle",{"cx":"12","cy":"12","r":"5"}],["circle",{"cx":"12","cy":"12","r":"1.2"}],["path",{"d":"M12 3v3M12 18v3M3 12h3M18 12h3"}]],"balanca":[["path",{"d":"M12 3v17M7 20.5h10M4 7.5h16M12 3.8l-.1 0"}],["path",{"d":"M6.5 7.5 3.5 14h6zM17.5 7.5 14.5 14h6z"}],["path",{"d":"M3.5 14a3 2 0 0 0 6 0M14.5 14a3 2 0 0 0 6 0"}]],"banco":[["ellipse",{"cx":"12","cy":"5.5","rx":"7.5","ry":"2.8"}],["path",{"d":"M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"}],["path",{"d":"M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"}]],"chave":[["circle",{"cx":"8","cy":"15.5","r":"4.5"}],["circle",{"cx":"8","cy":"15.5","r":"1.3"}],["path",{"d":"m11.3 12.3 8.7-8.8M16.5 7l2.5 2.5M14.3 9.2l1.8 1.8"}]],"engrenagens":[["circle",{"cx":"9","cy":"10","r":"2.6"}],["path",{"d":"M9 3.8v2M9 14.2v2M2.8 10h2M13.2 10h2M4.6 5.6l1.4 1.4M12 13l1.4 1.4M4.6 14.4 6 13M12 7l1.4-1.4"}],["circle",{"cx":"17","cy":"17","r":"1.8"}],["path",{"d":"M17 13.2v1.4M17 19.4v1.4M13.2 17h1.4M19.4 17h1.4"}]],"estrela":[["path",{"d":"m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"}]],"farol":[["path",{"d":"M9.5 21 10.5 9h3l1 12z"}],["path",{"d":"M8.5 9h7M10 6.5h4V9h-4zM12 6.5V4"}],["path",{"d":"M15.5 5.5 21 3.5M15.5 7.8 21 9.3M8.5 5.5 3 3.5M8.5 7.8 3 9.3"}],["path",{"d":"M7 21h10"}]],"foguete":[["path",{"d":"M12 2.5c3.6 2.3 5.4 6 5 10.5l-2.6 3.2H9.6L7 13c-.4-4.5 1.4-8.2 5-10.5z"}],["circle",{"cx":"12","cy":"9.5","r":"2"}],["path",{"d":"M7 13l-2.5 2.8 1 3.2 4.1-2.8M17 13l2.5 2.8-1 3.2-4.1-2.8M10.5 19.5 12 22l1.5-2.5"}]],"lupa":[["circle",{"cx":"10.5","cy":"10.5","r":"6.5"}],["path",{"d":"m15.3 15.3 5.7 5.7"}],["path",{"d":"M7.8 9a3.2 3.2 0 0 1 2.7-1.8"}]],"pacote":[["path",{"d":"M12 2.8 20.5 7.3v9.4L12 21.2 3.5 16.7V7.3z"}],["path",{"d":"M3.5 7.3 12 11.8l8.5-4.5M12 11.8v9.4M7.8 5l8.5 4.6"}]],"pulso":[["path",{"d":"M2.5 12.5h4.2l2.1-5.5 3.6 11 2.6-7.5 1.4 2h5.1"}]],"raio":[["path",{"d":"M13.5 2.5 5 13.5h6l-1.5 8 8.5-11h-6z"}]],"tabela":[["rect",{"x":"3","y":"4","width":"18","height":"16","rx":"2"}],["path",{"d":"M3 9h18M3 14.5h18M9 9v11M15 9v11"}]]};
export function icone(nome, classe = '') {
  if (ICONES_ARTE[nome]) return s('svg', { viewBox: '0 0 24 24', class: `ico ${classe}`, 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.75', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    ICONES_ARTE[nome].map(([tag, at]) => s(tag, at)));
  return s('svg', { viewBox: '0 0 24 24', class: `ico ${classe}`, 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: ICONES[nome] || ICONES.estrela, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
}

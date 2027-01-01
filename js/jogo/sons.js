// Orca.ml: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Casco de aço e notas compridas com eco.
// Dois controles nos ajustes: os sons do jogo e a voz do bicho. Nada toca antes do primeiro toque da pessoa.
let ligado = true, voz = true, a = null, ultimo = 0;
export const somLigado = () => ligado;
export const vozLigada = () => voz;
export function ligarSons(sons, bicho) { ligado = !!sons; voz = !!bicho; }

const vezes = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const METAL = [[1, 1, 1], [2.32, .5, .6], [4.25, .3, .35], [6.63, .15, .2]];
const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const sopro = (t, d, v, f, { ate = f, q = 1, ataque = 0.01, tipo = 'bandpass' } = {}) => {
    const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(k).connect(g).connect(saida); s.start(t);
  };
  const sino = (f, t, d, v, p = [[1, 1, 1], [2, .4, .7], [3.01, .22, .45]], tipo = 'sine') => p.forEach(([m, w, e]) => tom(f * m, t, d * e, v * w, tipo));
  const voz = (t, d, v, alt, formas, { tremor = 0, q = 5, ataque = 0.04, solta = 0.35, tipo = 'sawtooth', ar = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(), linha = (p, L) => L.forEach((x, i) => i ? p.linearRampToValueAtTime(x, t + d * i / (L.length - 1)) : p.setValueAtTime(x, t));
    o.type = tipo; linha(o.frequency, alt.length > 1 ? alt : [alt[0], alt[0]]);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.setValueAtTime(v, t + Math.max(ataque, d * (1 - solta))); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    let fim = g; if (tremor) { const m = a.createGain(), l = a.createOscillator(), p = a.createGain(); m.gain.value = 0.55; p.gain.value = 0.45; l.frequency.value = tremor; l.connect(p).connect(m.gain); g.connect(m); fim = m; l.start(t); l.stop(t + d); }
    formas.forEach(([L, w]) => { const k = a.createBiquadFilter(), z = a.createGain(); k.type = 'bandpass'; k.Q.value = q; linha(k.frequency, L.length > 1 ? L : [L[0], L[0]]); z.gain.value = w; o.connect(k).connect(z).connect(g); if (ar) sopro(t, d, v * w * ar, L[0], { ate: L.at(-1), q, ataque }); });
    fim.connect(saida); o.start(t); o.stop(t + d + 0.05);
  };
  const eco = (atraso, volta) => { const e = a.createDelay(1), r = a.createGain(), e0 = a.createGain(); e.delayTime.value = atraso; r.gain.value = volta; e0.connect(saida); e0.connect(e); e.connect(r); r.connect(e); r.connect(saida); return mesa(a, e0); };
  return { tom, sopro, sino, voz, eco, a, saida };
};
const VOLUME = {certo: 0.37, erro: 0.62, pagina: 0.68, fim: 0.31, bicho: 0.35};
const SONS = {
  pagina: ({ sopro }, t) => { sopro(t, .22, .4, 3800, { ate: 1500, q: 1.5, ataque: .01 }); return .24; },
  certo: ({ eco }, t) => { const m = eco(.21, .4); m.tom(520, t, .35, .32, 'sine', { ate: 780, ataque: .05 }); m.tom(780, t + .26, .4, .3, 'sine', { ate: 1040, ataque: .04 }); return 1.7; },
  erro: ({ voz, sino }, t) => { voz(t, .6, .8, [130, 170, 115], [[[500, 900, 420], 1], [[1500], .3]], { q: 6, tremor: 13 }); sino(220, t, .5, .25, METAL); return .75; },
  fim: ({ eco }, t) => { const m = eco(.23, .38); [[390, 520], [520, 700], [585, 880], [780, 1170]].forEach(([f, g], i) => m.tom(f, t + i * .3, i > 2 ? 1.1 : .45, .26, 'sine', { meio: g, ate: g, ataque: .07 })); m.tom(260, t + .9, 1.3, .25, 'triangle', { ataque: .2 }); return 3; },
  bicho: ({ eco }, t) => { const m = eco(.19, .3); vezes(16, i => m.sopro(t + i * .045 * (1 - i * .018), .008, .8, 5200, { q: 2, ataque: .001 })); m.voz(t + .75, .75, .5, [620, 1150, 900, 1500], [[[1500, 2600], 1], [[3600], .4]], { q: 2, ataque: .06 }); m.tom(1900, t + 1.5, .5, .25, 'sine', { meio: 3100, ate: 2300, ataque: .05 }); return 2.6; } 
};
function tocar(nome) {
  if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    a ||= new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
    const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
    SONS[nome](mesa(a, g), a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
// dois sons no mesmo instante viram um só
function efeito(nome) {
  if (!ligado || performance.now() - ultimo < 250) return;
  ultimo = performance.now(); tocar(nome);
}
export const som = { certo: () => efeito('certo'), erro: () => efeito('erro'), pagina: () => efeito('pagina'), fim: () => efeito('fim') };
let falou = 0;
export function vozDoBicho() {
  if (!voz || performance.now() - falou < 900) return;
  falou = performance.now(); tocar('bicho');
}

// Orca.ml: abertura do jogo, rotas e telas da estação (início, descida pelos conveses, mundo, diário de bordo, insígnias).
// Rotas: #/  #/mundo/N  #/missao/ID  #/revisao  #/diagnostico[/N]  #/projeto  #/diario  #/conquistas  #/certificado
import { aindaFechada } from './cuidados.js';
import { nomeMundo, nomeDoMundo } from './nomes.js';
import { t, tx, L, getLang, setLang, idiomaInicial } from './i18n.js';
import { h, rico, anunciar, limpar, retrato, nomeCurto, cliqueSeparado } from './ui.js';
import * as E from './estado.js';
import { orcaViva, placaViva } from './mascote.js';
import { icone } from './icones.js';
import { ligarSons, vozLigada, vozDoBicho } from './sons.js';
import { andarNoMapa } from './caminho.js';
import { diagramaMundo, orcaMini } from './diagramas.js';
import { telaMissao } from './missao.js';
import { telaRevisao, itensDevidos, itensDisponiveis } from './revisao.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaProjeto } from './projeto.js';
const colaInicio = (s) => s.replace(' ', '\u00a0');
import { telaCertificado } from './certificado.js';
import { calcularConquistas, selo } from './conquistas.js';
import { fecharFoco } from './foco.js';
import { situacao, mundoLiberado, feitasNoMundo, proximaMissao, totalFeitas, dominio, feita, extrasDe, comExtras } from './progresso.js';
import { iniciarMetricas } from './metricas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';

const raiz = document.getElementById('app');
const topo = document.getElementById('topo');
let C = null;

// clicar no bicho, em qualquer tela: ele dá um pulinho e fala
document.addEventListener('click', e => {
  const b = e.target.closest?.('.pv-orca');
  if (!b) return;
  if (!document.documentElement.classList.contains('sem-movimento')) b.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-7%)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out', composite: 'add' });
  vozDoBicho();
});

// ---------- ajustes visuais ----------
function aplicarAjustes() {
  const a = E.estado().ajustes;
  ligarSons(a.sons !== false, a.somBicho ?? a.sons !== false); // quem já jogava sem som continua sem som
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('contraste', !!a.contraste);
  const reduz = a.animacoes === false || (a.animacoes == null && matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.documentElement.classList.toggle('sem-movimento', reduz);
}

function abrirAjustes() {
  const voltar = document.activeElement;
  const a = E.estado().ajustes;
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const alternar = (chave, rot, desc) => {
    const id = `aj-${chave}`;
    const c = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { if (chave === 'sons') E.ajustar('somBicho', vozLigada()); E.ajustar(chave, c.checked); aplicarAjustes(); if (chave === 'somBicho') vozDoBicho(); } });
    c.checked = chave === 'animacoes' ? !document.documentElement.classList.contains('sem-movimento') : chave === 'somBicho' ? vozLigada() : a[chave] !== false && !!a[chave];
    return h('div', { class: 'aj-linha' }, h('label', { for: id }, rot), c, desc ? h('p', { class: 'small' }, desc) : null);
  };
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { type: 'button', class: 'btn perigo', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    h('div', { class: 'aj-linha' }, h('span', { id: 'aj-idioma' }, t('idioma')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'aj-idioma' }, ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => { trocarIdioma(l); fechar(); } }, l === 'pt' ? 'Português' : 'English')))),
    alternar('textoMaior', t('textoMaior')), alternar('contraste', t('contraste')), alternar('animacoes', t('animacoes')), alternar('sons', L('Sons do jogo', 'Game sounds')), alternar('somBicho', L('Som do bicho', 'Animal sounds')),
    alternar('metricas', t('metricas'), t('metricasTx')), h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

function trocarIdioma(l) {
  setLang(l, true);
  document.title = t('titulo');
  const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
  rota();
}

// ---------- topo ----------
function montarTopo() {
  limpar(topo).append(h('div', { class: 'topo-in' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCf') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, 'Orca', h('b', {}, '.ml')),
    h('nav', { class: 'topo-acoes', 'aria-label': L('Atalhos', 'Shortcuts') },
      h('button', { type: 'button', class: 'botao-icone idioma', 'aria-label': L('EN · mudar para inglês', 'PT · switch to Portuguese'), onclick: () => trocarIdioma(getLang() === 'pt' ? 'en' : 'pt') }, getLang() === 'pt' ? 'EN' : 'PT'),
      h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('ajustes'), onclick: abrirAjustes }, icone('engrenagem')),
      botaoConta())));
}

const rodape = () => h('footer', { class: 'rodape' },
  h('p', {}, t('rodape')),
  h('p', { class: 'links' }, h('a', { href: 'ementa/' }, t('ementa')), h('a', { href: 'aulas/' }, L('Aulas em texto', 'Lessons in text')), h('a', { href: '/code-fauna/privacidade/' }, t('privacidade')), h('a', { href: '/code-fauna/termos/' }, t('termosUso')), h('a', { href: 'https://github.com/YUCAVALCANTE/orca-ml' }, t('codigo'))));

// ---------- peças de arte com posições (lidas dos JSON do desenho; se faltarem, posições padrão) ----------
let LUGARES = null, PARADAS = null;
const TAM = { cena: [1440, 860], cenaCel: [860, 760], mapa: [1440, 1100], mapaCel: [780, 2490] };
async function lerJson(url) { try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch { return null; } }
// a etiqueta INCIDENTE já diz o que é: no título da placa o prefixo "Incidente:" sai (e a primeira letra sobe)
const semPrefixoIncidente = tit => { const r = String(tit).replace(/^\s*(Incidente|Incident)\s*:\s*/i, ''); return r.charAt(0).toUpperCase() + r.slice(1); };

// Aceita {desktop:[[x,y]...], celular:[[x,y]...]} em pixels da imagem, ou o formato antigo {paradas:[{desktop:{x,y}, celular:{x,y}}]} em %
export function paradasDe(j) {
  const pct = (p, [w, ht]) => Array.isArray(p) ? [p[0] / w * 100, p[1] / ht * 100] : [p.x, p.y];
  const fill = lista => { const out = lista.slice(0, 13); while (out.length < 13) { const u = out[out.length - 1] || [50, 50]; out.push([u[0], Math.min(96, u[1] + 6)]); } return out; };
  if (j && Array.isArray(j.desktop)) return { d: fill(j.desktop.map(p => pct(p, TAM.mapa))), c: fill((j.celular || j.desktop).map(p => pct(p, j.celular ? TAM.mapaCel : TAM.mapa))) };
  if (j && Array.isArray(j.paradas)) return { d: fill(j.paradas.map(p => pct(p.desktop, TAM.mapa))), c: fill(j.paradas.map(p => pct(p.celular || p.desktop, TAM.mapaCel))) };
  const d = [], c = [];
  for (let i = 0; i < 13; i++) { d.push([8 + (i % 7) * 14, 12 + Math.floor(i / 7) * 45 + (i % 2) * 8]); c.push([i % 2 ? 70 : 30, 4 + i * 7.4]); }
  return { d, c };
}
// cena-lugares.json: {orca:{x,y,w}} ou {orca:[x,y,w]}, opcionalmente dentro de {desktop:…, celular:…}; em pixels ou %
export function lugaresDe(j) {
  if (!j) return null;
  const um = (o, [W, H]) => {
    if (!o) return null;
    const [x, y, w] = Array.isArray(o) ? o : [o.x, o.y, o.w ?? o.largura ?? o.l];
    if (![x, y, w].every(Number.isFinite)) return null;
    const px = x > 100 || y > 100 || w > 100;
    return px ? [x / W * 100, y / H * 100, w / W * 100] : [x, y, w];
  };
  const base = j.desktop || j, cel = j.celular || null;
  const r = {};
  for (const q of ['orca', 'dani', 'ilha']) { const d = um(base[q], TAM.cena); if (d) r[q] = { d, c: cel ? um(cel[q], TAM.cenaCel) : null }; }
  return Object.keys(r).length ? r : null;
}
const css = (el, vars) => { for (const [k, v] of Object.entries(vars)) if (v != null) el.style.setProperty(k, typeof v === 'number' ? `${v.toFixed(2)}%` : v); return el; };

// ---------- início: a sala de controle, a placa de entrada, o placar, o painel e a descida ----------
function telaInicio() {
  const st = E.estado();
  const prox = proximaMissao(C);
  const nv = E.nivel();
  const novo = !Object.keys(st.missoes).length;
  const placas = LUGARES ? Object.entries(LUGARES).map(([q, p]) => {
    const pv = placaViva(q, { classe: 'na-cena' });
    css(pv.el, { '--x': p.d[0], '--y': p.d[1], '--w': p.d[2], '--xc': p.c?.[0], '--yc': p.c?.[1], '--wc': p.c?.[2] });
    if (!p.c) pv.el.classList.add('so-desktop');
    return pv;
  }) : [];
  if (placas.length) setTimeout(() => placas.find(p => p.el.classList.contains('pv-orca'))?.reagir('feliz'), 900);
  const cena = h('figure', { class: 'cena' }, h('div', { class: 'cena-in' },
    h('picture', { class: 'cena-quadro' }, h('source', { media: '(max-width: 760px)', srcset: 'img/cena-fundo-cel.webp', width: 860, height: 760 }),
      h('img', { class: 'cena-fundo', src: 'img/cena-fundo.webp', width: 1440, height: 860, fetchpriority: 'high', alt: L('A sala de controle da Estação Pelágica, sob o mar: por uma janela grande se vê um cardume e a silhueta de um navio; nas bancadas, placas de acrílico gravadas e acesas pela borda mostram o ciclo de vida de um modelo, um alerta de drift, um histograma e um gráfico de canário. Em três placas maiores estão gravadas a Comandante Ilha, uma jubarte; a Orca, guia da estação; e a Dani, uma foca filhote.', 'The control room of Pelagic Station, under the sea: through a large window you see a school of fish and the outline of a ship; on the benches, edge-lit engraved acrylic plates show a model lifecycle, a drift alert, a histogram and a canary chart. Three larger plates show Commander Ilha, a humpback whale; Orca, the station guide; and Dani, a seal pup.') })),
    placas.map(p => p.el),
    // o progresso acende a própria estação: uma régua de 12 luzes na janela, uma por convés concluído
    h('p', { class: 'cena-conveses', 'aria-hidden': 'true' }, h('span', {}, L('conveses acesos', 'decks lit')),
      h('span', { class: 'cc-luzes' }, C.mundos.map(m => h('i', { class: feitasNoMundo(m) === m.missoes.length ? 'on' : feitasNoMundo(m) ? 'meio' : '' })))))); 
  const proxDef = prox && C.missoes[prox];
  const proxMundo = proxDef ? C.mundos[proxDef.mundo - 1] : null;
  const entrada = h('section', { class: 'entrada placa-acr', 'aria-labelledby': 'titulo' },
    h('p', { class: 'kicker' }, L('MLOps e LLMOps, do contrato ao incidente', 'MLOps and LLMOps, from contract to incident')),
    h('h1', { id: 'titulo', tabindex: '-1' }, 'Orca', h('span', {}, '.ml')),
    h('p', { class: 'slogan' }, L('Colocar modelos no ar. E manter.', 'Put models into production. And keep them there.')),
    h('p', { class: 'lead' }, t('lead')),
    proxDef ? h('div', { class: 'proxima' },
      h('p', { class: 'proxima-rot' }, h('span', { class: 'pr-g' }, h('span', { class: 'pr-longo' }, novo ? L('Primeira parada', 'First stop') : L('Próxima missão', 'Next mission')), h('span', { class: 'pr-curto', 'aria-hidden': 'true' }, novo ? L('1ª parada', '1st stop') : L('Próxima', 'Next'))), ' ', h('span', { class: 'pr-g' }, `· ${t('mundo', { n: proxMundo.numero })}`), ' ', h('span', { class: 'pr-g pr-nome' }, h('span', { class: 'pr-sep' }, '· '), h('span', {}, nomeMundo(proxMundo.nome)))),
      h('p', { class: 'proxima-tit' }, tx(proxDef.titulo)),
      h('a', { class: 'btn primario grande', href: `#/missao/${prox}` }, novo ? t('comecar') : t('continuar')))
      : C.projeto && !st.missoes[C.projeto.id]?.concluida ? h('a', { class: 'btn primario grande', href: '#/projeto' }, t('projeto'))
        : h('a', { class: 'btn primario grande', href: '#/certificado' }, t('certificado')),
    novo ? h('p', { class: 'small' }, t('primeiraVez'), ' ', h('a', { href: '#/diagnostico' }, t('jaSei'))) : null);
  const meta = st.meta?.porSemana || 0;
  const nivelFrac = nv.prox ? Math.max(0.04, Math.min(1, ((st.xp || 0) - nv.atual) / (nv.prox - nv.atual))) : 1;
  const nivelLuz = h('i');
  nivelLuz.style.width = `${(nivelFrac * 100).toFixed(0)}%`; // pelo CSSOM: a CSP não deixa atributo style
  // a meta da semana: sete LEDs (um por dia jogado) e uma só chave que gira entre sem meta, 2, 3 e 5 dias
  const diasSemana = E.diasNaSemana();
  const ciclo = [0, 2, 3, 5];
  const proxMeta = ciclo[(ciclo.indexOf(meta) + 1) % ciclo.length];
  const placar = h('section', { class: 'placar placa-acr', 'aria-label': L('Seu placar', 'Your score') },
    h('dl', {},
      h('div', {}, h('dt', {}, t('xp')), h('dd', {}, String(st.xp || 0))),
      h('div', {}, h('dt', {}, t('nivel')), h('dd', {}, `${nv.n}`, h('small', {}, t(`nivelNome${nv.n}`)))),
      h('div', {}, h('dt', {}, h('span', { class: 'rot-longo' }, t('sequencia')), h('span', { class: 'rot-curto', 'aria-hidden': 'true' }, L('Dias de estudo', 'Study days'))), h('dd', {}, String(E.diasEstudo())))),
    h('div', { class: 'trilho', 'aria-hidden': 'true' }, nivelLuz),
    h('div', { class: 'meta' },
      h('p', { class: 'meta-rot' }, t('meta')),
      h('p', { class: 'meta-leds', 'aria-hidden': 'true' }, Array.from({ length: 7 }, (_, k) => h('i', { class: `${k < diasSemana ? 'on' : ''}${meta && k === meta - 1 ? ' alvo' : ''}` }, meta && k === meta - 1 ? h('b', { class: 'meta-tique' }) : null))),
      h('p', { class: 'meta-tx' }, meta ? t('metaDias', { a: Math.min(diasSemana, meta), b: meta }) : L(`${diasSemana} ${diasSemana === 1 ? 'dia' : 'dias'} nesta semana, sem meta`, `${diasSemana} day${diasSemana === 1 ? '' : 's'} this week, no goal`),
        ' ', h('button', { type: 'button', class: 'meta-chave', 'aria-label': meta ? L(`mudar meta: hoje ${meta} dias, vai para ${proxMeta ? `${proxMeta} dias` : 'sem meta'}`, `change goal: now ${meta} days, goes to ${proxMeta ? `${proxMeta} days` : 'no goal'}`) : L(`pôr meta de ${proxMeta} dias`, `set goal of ${proxMeta} days`), onclick: () => { E.definirMeta(proxMeta); rota(); } },
          meta ? L('mudar meta', 'change goal') : L('pôr meta', 'set goal'), h('span', { 'aria-hidden': 'true' }, ' ▸')))));
  const dev = itensDevidos(C).length, nCartoes = itensDisponiveis(C).length;
  const conq = calcularConquistas(C, st);
  const ganhas = conq.filter(c => c.ganha).length;
  // o painel da estação: instrumentos redondos numa régua de alumínio (o anel acende na fração)
  // frac = null: o instrumento não mede uma fração (sem denominador), então o aro fica só gravado, sem arco aceso
  // num = há pendências: o aro fica só gravado, com a quantidade no centro (quantidade, não progresso)
  const instrumento = (href, ic, rot, sub, frac, curto, emDia, num) => {
    const anel = h('span', { class: `ins-anel${frac == null ? ' sem-arco' : ''}${emDia ? ' em-dia' : ''}${num ? ' com-num' : ''}`, 'aria-hidden': 'true' }, num ? h('b', { class: 'ins-num' }, String(num)) : icone(ic));
    if (frac != null) anel.style.setProperty('--p', String(Math.round(Math.max(0, Math.min(1, frac)) * 100)));
    return h('li', {}, h('a', { class: 'instrumento', href }, anel, h('span', { class: 'ins-rot' }, Array.isArray(rot) ? [h('span', { class: 'rot-longo' }, rot[0]), h('span', { class: 'rot-curto', 'aria-hidden': 'true' }, rot[1])] : rot), h('span', { class: 'ins-sub' }, sub), curto ? h('span', { class: 'ins-curto', 'aria-hidden': 'true' }, curto) : null));
  };
  const painel = h('nav', { class: 'painel', 'aria-label': t('gavetas') }, h('ul', {},
    instrumento('#/revisao', 'relogio', t('revisao'), dev ? L(`${dev} ${dev === 1 ? 'cartão' : 'cartões'} para hoje`, `${dev} card${dev === 1 ? '' : 's'} for today`) : t('revisaoNada'), dev ? null : 1, dev ? L(`${dev} hoje`, `${dev} today`) : L('nada hoje', 'none today'), !dev, dev),
    instrumento('#/diario', 'folha', [t('diario'), L('Diário', 'Log')], t('diarioTx', { n: totalFeitas(C), b: C.ordem.length }), totalFeitas(C) / C.ordem.length, L(`${totalFeitas(C)} regras`, `${totalFeitas(C)} rules`)),
    instrumento('#/conquistas', 'estrela', t('conquistas'), t('conquistasTx', { a: ganhas, b: conq.length }), ganhas / conq.length, `${ganhas}/${conq.length}`),
    instrumento('#/diagnostico', 'sonar', [t('jaSei'), L('Já sei', 'I know')], t('jaSeiTx'), null, L('teste rápido', 'quick test')),
    instrumento('#/certificado', 'cracha', t('certificado'), t('certificadoTx', { a: totalFeitas(C), b: C.ordem.length }), totalFeitas(C) / C.ordem.length, L(`${totalFeitas(C)} missões`, `${totalFeitas(C)} missions`))),
    h('span', { class: 'painel-regua', 'aria-hidden': 'true' }));
  limpar(raiz).append(h('div', { class: 'casa' }, cena, h('div', { class: 'casa-faixa' }, entrada, h('div', { class: 'casa-col' }, placar, painel)), descida(), rodape()));
  const vez = proximaMissao(C);
  andarNoMapa(raiz.querySelector('.paradas .marco-anda'), [...raiz.querySelectorAll('[data-mundo]')].map(el => ({ id: el.dataset.mundo, el })), String(vez ? C.missoes[vez].mundo : ''), { olha: -1 });
}

// ---------- a descida: a placa do mapa, com as 12 paradas (uma por mundo) e o projeto final no fundo ----------
function descida() {
  const P = PARADAS || paradasDe(null);
  const projetoFeito = C.projeto && E.estado().missoes[C.projeto.id]?.concluida;
  const tudo = totalFeitas(C) >= C.ordem.length;
  const prox = proximaMissao(C);
  const mundoAqui = prox ? C.missoes[prox].mundo : null;
  const itens = C.mundos.map((m, i) => parada(m, P.d[i], P.c[i], m.numero === mundoAqui));
  if (C.projeto) {
    const conteudo = [h('span', { class: 'pd-no', 'aria-hidden': 'true' }, icone('estrela')),
      h('span', { class: 'pd-tx' }, h('span', { class: 'pd-nome' }, t('projeto')), h('span', { class: 'pd-tema' }, tx(C.projeto.titulo))),
      tudo ? null : h('span', { class: 'visualmente-oculto' }, `. ${L('Abre quando todas as missões estiverem concluídas', 'Opens when every mission is complete')}`)];
    itens.push(css(h('li', { class: `parada projeto${tudo ? '' : ' travada'}${projetoFeito ? ' completa' : ''}${P.d[12][0] > 60 ? ' rot-esq' : ''}` },
      tudo ? h('a', { href: '#/projeto' }, conteudo) : h('span', { class: 'pd-in', 'aria-disabled': 'true' }, conteudo)), { '--x': P.d[12][0], '--y': P.d[12][1], '--xc': P.c[12][0], '--yc': P.c[12][1] }));
  }
  const mAqui = mundoAqui ? C.mundos[mundoAqui - 1] : null;
  const faltam = mAqui ? mAqui.missoes.length - feitasNoMundo(mAqui) : 0;
  const falaMapa = mAqui ? L(`Estou esperando você no convés ${String(mAqui.numero).padStart(2, '0')}, ${nomeMundo(mAqui.nome)}. ${faltam === mAqui.missoes.length ? 'Ainda está\u00a0apagado.' : `Faltam ${faltam} ${faltam === 1 ? 'missão' : 'missões'} para a parada acender.`}`, `I'm waiting for you on deck ${String(mAqui.numero).padStart(2, '0')}, ${nomeMundo(mAqui.nome)}. ${faltam === mAqui.missoes.length ? 'It is still dark.' : `${faltam} more mission${faltam === 1 ? '' : 's'} to light the stop.`}`)
    : L('Todas as paradas acesas. Lá no fundo, o projeto final espera por você.', 'Every stop is lit. Down at the bottom, the final project awaits.');
  return h('section', { class: 'mapa', 'aria-labelledby': 'mapa-t' },
    h('h2', { id: 'mapa-t' }, t('estante')), h('p', { class: 'sub' }, t('estanteTx')),
    h('div', { class: 'fala fala-orca mapa-fala' }, retrato('orca', 'fala-retrato'), h('div', { class: 'fala-lamina balao-ponta' }, h('p', { class: 'fala-quem' }, nomeCurto('orca')), h('p', {}, falaMapa))),
    h('p', { class: 'atos visualmente-oculto' }, C.atos.map((a, i) => h('span', {}, h('b', {}, t('ato', { n: i + 1 })), ' ', tx(a.nome), ` · ${L('conveses', 'decks')} ${i * 3 + 1}–${i * 3 + 3}`))),
    h('div', { class: 'descida' },
      h('picture', { class: 'descida-fundo', 'aria-hidden': 'true' }, h('source', { media: '(max-width: 900px)', srcset: 'img/mapa-jogo-cel.webp' }), h('img', { src: 'img/mapa-jogo.webp', alt: '', loading: 'lazy' })),
      h('ol', { class: 'paradas' }, itens)));
}

function parada(m, d, c, aqui) {
  const lib = mundoLiberado(C, m);
  const f = feitasNoMundo(m), n = m.missoes.length;
  const est = !lib ? 'travada' : f === n ? 'completa' : f ? 'meio' : 'aberta';
  const conteudo = [
    h('span', { class: 'pd-no', 'aria-hidden': 'true' }, h('b', {}, String(m.numero).padStart(2, '0'))),
    h('span', { class: 'pd-tx' }, h('span', { class: 'pd-nome' }, nomeMundo(m.nome)),
      aqui ? h('span', { class: 'pd-aqui' }, h('span', { class: 'marco-anda' }, orcaMini()), h('span', {}, L('você está aqui', 'you are here'))) : null,
      h('span', { class: 'pd-tema' }, tx(m.tema)),
      h('span', { class: 'pd-leds', 'aria-hidden': 'true' }, m.missoes.map(id => h('i', { class: situacao(C, id) === 'concluida' ? 'on' : '' }))),
      f === n && extrasDe(m).length ? h('span', { class: 'pd-extra' }, extrasDe(m).every(feita) ? L('missão extra feita', 'extra mission done') : L('+ 1 missão extra', '+ 1 extra mission')) : null),
    h('span', { class: 'visualmente-oculto' }, `. ${t('mundo', { n: m.numero })}. ${lib ? t('missoesDe', { a: f, b: n }) : t('travado', { n: m.numero - 1 })}`)];
  // perto do prumo (a linha da âncora no meio do mapa), o selo "você está aqui" sai para o lado de fora da linha
  const prumo = aqui && Math.abs(d[0] - 50) < 18 ? (d[0] >= 50 ? ' prumo-dir' : ' prumo-esq') : '';
  const li = h('li', { class: `parada ${est}${aqui ? ' aqui' : ''}${d[0] > 60 ? ' rot-esq' : ''}${prumo}`, 'data-mundo': m.numero },
    lib ? h('a', { href: `#/mundo/${m.numero}` }, conteudo) : h('span', { class: 'pd-in', 'aria-disabled': 'true' }, conteudo));
  return css(li, { '--x': d[0], '--y': d[1], '--xc': c[0], '--yc': c[1] });
}

// ---------- um mundo: a placa do convés, as três missões em etiquetas e o que você vai saber ----------
function telaMundo(n) {
  const m = C.mundos[n - 1];
  if (!m || !mundoLiberado(C, m)) { if (m) aindaFechada(); location.replace('#/'); return; }
  const ato = C.atos[m.ato - 1];
  const vivo = orcaViva({ classe: 'no-mundo' });
  const ex = extrasDe(m);
  const sits = m.missoes.map(id => situacao(C, id));
  const tudo = sits.every(x => x === 'concluida');
  const proxI = sits.findIndex(x => x !== 'concluida' && x !== 'travada');
  if (tudo) setTimeout(() => vivo.reagir('feliz'), 700);
  const ESTADO = { concluida: L('feita', 'done'), emAndamento: L('em andamento', 'in progress'), nova: L('nova', 'new'), pulada: t('pulada') };
  const fala = tudo ? ex.some(id => !feita(id)) ? L('Este convés está aceso. Chegou uma missão extra: ela mostra como achar onde a resposta demora e custa.', 'This deck is lit. An extra mission has arrived: it shows how to find where an answer gets slow and costly.') : L(`Este convés está aceso. Se quiser, refaça uma missão sem ver o raciocínio para subir o domínio.`, `This deck is lit. If you like, replay a mission without the reasoning to raise your mastery.`)
    : L(`A próxima é a missão\u00a0${proxI + 1}, “${colaInicio(tx(C.missoes[m.missoes[proxI]].titulo))}”. Eu vou junto.`, `Next up is mission ${proxI + 1}, “${colaInicio(tx(C.missoes[m.missoes[proxI]].titulo))}”. I'm coming with you.`);
  const nicho = (id, i) => {
    const mi = C.missoes[id], sit = situacao(C, id), prox = !mi.extra && i === proxI;
    const d = dominio(C, id);
    const acao = t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar');
    const dentro = [
      h('span', { class: `nicho-escotilha${mi.desafio ? ' com-tranca' : ''}`, 'aria-hidden': 'true' }, h('span', { class: 'nicho-vidro' }, sit === 'concluida' ? '✓' : mi.extra ? '+' : String(i + 1)),
        mi.desafio ? h('span', { class: `nicho-tranca${sit === 'concluida' ? ' aberta' : ''}` }, h('i')) : null),
      h('span', { class: `nicho-led ${sit}${prox ? ' proxima' : ''}`, 'aria-hidden': 'true' }),
      // a placa fica pendurada na escotilha por uma corrente curta (não é um cartão solto)
      h('span', { class: 'nicho-corrente', 'aria-hidden': 'true' }),
      sit === 'travada' ? null : h('span', { class: 'visualmente-oculto' }, `${acao}: `),
      h('span', { class: 'cap-tx nicho-placa' },
        mi.desafio ? h('span', { class: 'tag tag-incidente nicho-tag' }, t('desafioAto')) : null,
        h('span', { class: 'cap-tit' }, mi.desafio ? semPrefixoIncidente(tx(mi.titulo)) : tx(mi.titulo)),
        h('span', { class: 'cap-sit' }, sit === 'travada' ? [h('span', { class: 'nicho-cadeado', 'aria-hidden': 'true' }, icone('cadeado')), mi.extra ? L('Abre quando as três missões estiverem feitas', 'Opens once all three missions are done') : L(`Abre quando a missão\u00a0${i} estiver feita`, `Opens once mission ${i} is done`)] : ESTADO[sit] || sit,
          d ? h('span', { class: 'cap-pips', title: L(`domínio ${d} de 3`, `mastery ${d} of 3`) }, h('span', { class: 'cap-dom', 'aria-hidden': 'true' }, L('domínio', 'mastery')), h('span', { class: 'visualmente-oculto' }, L(`, domínio ${d} de 3`, `, mastery ${d} of 3`)), [1, 2, 3].map(k => h('i', { class: k <= d ? 'on' : '', 'aria-hidden': 'true' }))) : null),
        // a ação é um botão gravado na própria placa
        sit === 'travada' ? null : h('span', { class: 'nicho-acao', 'aria-hidden': 'true' }, `▸ ${acao}`))];
    return h('li', { class: `cap nicho ${sit}${prox ? ' proxima' : ''}` },
      sit === 'travada' ? h('div', { class: 'nicho-porta', 'aria-disabled': 'true' }, dentro)
        : h('a', { class: 'nicho-porta', href: `#/missao/${id}` }, dentro));
  };
  // o convés como lugar: a placa de identificação no alto da moldura, a parede de painéis e, na coluna da Orca, a
  // escotilha com o mar deste convés e o console com um LED por missão (o mesmo vocabulário das telas de missão)
  const nn = String(m.numero).padStart(2, '0');
  const janela = h('img', { class: 'escotilha-img', src: `img/janelas/mundo-${nn}.webp`, alt: '', width: 640, height: 640, decoding: 'async' });
  const parede = h('div', { class: 'parede parede-mundo', 'aria-hidden': 'true' }, h('div', { class: 'escotilha' }, janela));
  janela.addEventListener('error', () => parede.classList.add('sem-arte'));
  // o diário deste convés, gravado na parede embaixo da escotilha: a regra de cada missão aparece quando ela termina
  const diario = h('section', { class: 'placa-regras', 'aria-labelledby': 'pr-t' }, h('h2', { id: 'pr-t', class: 'rot-gravado' }, L('Diário deste convés', 'This deck\'s log')),
    h('ol', {}, m.missoes.map((id, i) => sits[i] === 'concluida'
      ? h('li', { class: 'feita' }, h('b', {}, `${i + 1}`), rico(C.missoes[id].regra, 'span'))
      : h('li', {}, h('b', {}, `${i + 1}`), h('span', { class: 'pr-vazia' }, L('a regra aparece quando a missão terminar', 'the rule appears once the mission is done')))),
      ex.filter(feita).map(id => h('li', { class: 'feita' }, h('b', {}, '+'), rico(C.missoes[id].regra, 'span')))));
  const colOrca = h('div', { class: 'conves-orca' }, h('div', { class: 'fala-lamina balao-ponta ponta-baixo' }, h('p', { class: 'fala-quem' }, nomeCurto('orca')), h('p', {}, fala)), vivo.el);
  // no computador a escotilha e o diário ficam na coluna da Orca; no celular descem para depois das missões
  const pe = h('div', { class: 'conves-pe' });
  const mq = matchMedia('(max-width: 900px)');
  // (no celular a escotilha decorativa sai: entre as missões e o diário ela começava do nada)
  const arrumar = () => { if (!pe.isConnected && !colOrca.isConnected) return; if (mq.matches) { parede.remove(); pe.append(diario); } else colOrca.append(parede, diario); };
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('div', { class: 'conves sala-conves' },
      // no celular: a faixa da escotilha deste convés acima da placa, como nas telas de missão
      h('div', { class: 'sala-faixa conves-faixa', 'aria-hidden': 'true' }, h('img', { class: 'sala-faixa-img', src: `img/janelas/mundo-${nn}.webp`, alt: '', width: 640, height: 640, decoding: 'async' })),
      h('p', { class: 'placa-conves conves-placa-id', 'aria-hidden': 'true' }, h('i', { class: 'pc-rebite' }), h('span', {}, `${L('Convés', 'Deck')} ${nn} · ${nomeMundo(m.nome)}`), h('i', { class: 'pc-rebite' })),
      h('section', { class: 'vigia conves-placa' },
        h('p', { class: 'kicker' }, `${t('ato', { n: m.ato })} · ${tx(ato.nome)}`, h('span', { class: 'visualmente-oculto' }, ` · ${L('convés', 'deck')} ${nn}, ${L('mundo', 'world')} ${m.numero}`)),
        h('h1', { tabindex: '-1' }, nomeDoMundo(m.nome), h('small', {}, tx(m.tema))),
        h('div', { class: 'vigia-diagrama' }, diagramaMundo(m.numero)),
        rico(m.missao, 'p', { class: 'lead' }),
        h('div', { class: 'conves-sabe' }, h('h2', { class: 'rot-gravado' }, t('vaiSaber')), rico(m.sabe))),
      h('div', { class: 'parapeito', 'aria-hidden': 'true' }),
      h('section', { class: 'conves-trilha', 'aria-labelledby': 'sum-t' },
        h('h2', { id: 'sum-t', class: 'rot-gravado' }, L('As três missões do convés', 'The three missions on this deck')),
        // cada missão é um nicho do convés: uma escotilha com o número (✓ feita, cadeado fechada), um LED de estado e o
        // nome gravado embaixo. O nicho inteiro é a porta (sem botão de formulário).
        h('ol', { class: 'sumario nichos' }, m.missoes.map(nicho)),
        ex.length ? [h('h2', { class: 'rot-gravado nicho-extra-t' }, L('Missão extra', 'Extra mission')), h('p', { class: 'nicho-extra-p' }, L('Não conta para o certificado nem tranca o caminho.', 'It doesn\'t count towards the certificate or block the way.')), h('ol', { class: 'sumario nichos nichos-extra' }, ex.map(nicho))] : null),
      colOrca, pe),
    rodape()));
  arrumar();
  mq.addEventListener('change', arrumar);
  raiz.querySelector('h1').focus();
}

// ---------- diário de bordo: as regras das missões concluídas, gravadas por convés ----------
function telaDiario() {
  const feitas = comExtras(C).filter(feita);
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'diario' }, h('h1', { tabindex: '-1' }, t('diario')),
      h('p', { class: 'sub' }, L('Cada missão concluída grava a sua regra aqui, no convés em que você a aprendeu.', 'Each mission you complete engraves its rule here, on the deck where you learned it.')),
      feitas.length ? h('div', { class: 'placas' }, C.mundos.filter(m => [...m.missoes, ...extrasDe(m)].some(feita)).map(m => h('section', { class: 'placa-acr placa-diario' },
        h('h2', {}, h('span', { class: 'placa-n', 'aria-hidden': 'true' }, icone(m.icone)), h('span', {}, `${String(m.numero).padStart(2, '0')} `, nomeDoMundo(m.nome)), h('small', {}, tx(m.tema))),
        h('ul', {}, [...m.missoes, ...extrasDe(m)].filter(feita).map(id => h('li', {}, h('b', {}, tx(C.missoes[id].titulo)), rico(C.missoes[id].regra, 'span')))))))
        : h('div', { class: 'vazio placa-acr' }, retrato('orca'),
          h('p', {}, L('O diário de bordo ainda está vazio. Cada missão concluída deixa aqui a sua regra.', 'The logbook is still empty. Each mission you complete leaves its rule here.')))),
    chaoComOrca(feitas.length ? 'feliz' : 'pensa'),
    rodape()));
  raiz.querySelector('h1').focus();
}

// a Orca na base da página (diário e insígnias); reage quando você chega até ela
function chaoComOrca(estado) {
  const vivo = orcaViva({ classe: 'no-chao' });
  if (estado && 'IntersectionObserver' in window) {
    const ob = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); setTimeout(() => vivo.reagir(estado), 300); } }, { threshold: .6 });
    ob.observe(vivo.el);
  }
  return h('div', { class: 'chao-orca' }, vivo.el);
}

// ---------- insígnias: gravadas numa placa; acendem quando você ganha ----------
function telaConquistas() {
  const lista = calcularConquistas(C, E.estado());
  const n = lista.filter(c => c.ganha).length;
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'selos-pag' }, h('h1', { tabindex: '-1' }, t('conquistas')),
      h('p', { class: 'sub' }, L(`Insígnias por coisas que o jogo consegue ver você fazer. Não liberam nada: só acendem. ${n} de ${lista.length} acesas.`, `Insignia for things the game can see you do. They unlock nothing: they just light up. ${n} of ${lista.length} lit.`)),
      h('ul', { class: 'selos' }, lista.map(c => h('li', { class: `placa-acr${c.ganha ? ' ganho' : ''}` }, selo(c, c.ganha),
        h('p', { class: 'selo-nome' }, L(c.nome.pt, c.nome.en)), h('p', { class: 'small' }, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'selo-prog' }, c.ganha ? h('span', {}, h('span', { 'aria-hidden': 'true' }, '✓ '), L('Acesa', 'Lit')) : `${c.a}/${c.b}`))))),
    chaoComOrca(n ? 'feliz' : null),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- roteador ----------
function rota() {
  if (!C) return;
  document.querySelectorAll('dialog[open]').forEach(d => { if (!d.classList.contains('ajustes')) return; });
  const [, tela, arg] = (location.hash || '#/').replace(/^#/, '').split('/');
  fecharFoco();
  montarTopo();
  document.title = t('titulo');
  if (tela === 'missao') telaMissao(C, raiz, arg);
  else if (tela === 'mundo') telaMundo(+arg);
  else if (tela === 'revisao') telaRevisao(C, raiz);
  else if (tela === 'diagnostico') telaDiagnostico(C, raiz, arg ? +arg : null);
  else if (tela === 'projeto') telaProjeto(C, raiz);
  else if (tela === 'diario') telaDiario();
  else if (tela === 'conquistas') telaConquistas();
  else if (tela === 'certificado') { limpar(raiz); telaCertificado(C, raiz); raiz.append(rodape()); raiz.querySelector('h1')?.focus(); }
  else { telaInicio(); if (rota.vezes++) raiz.querySelector('h1')?.focus(); else scrollTo(0, 0); }
}
rota.vezes = 0;

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', aplicarAjustes);
  try {
    const [r, lug, par] = await Promise.all([fetch('conteudo/jogo.json?v=2'), lerJson('img/cena-lugares.json'), lerJson('img/mapa-jogo-paradas.json')]);
    C = await r.json();
    LUGARES = lugaresDe(lug); PARADAS = paradasDe(par);
  } catch {
    limpar(raiz).append(h('p', { class: 'erro-carga' }, t('erroCarregar')));
    return;
  }
  addEventListener('hashchange', rota);
  iniciarMetricas();
  rota();
  if (!E.armazenamentoOk()) anunciar(t('semArmazenamento'));
  const aoMudarConta = () => { if (!document.body.classList.contains('em-foco')) rota(); else montarTopo(); };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();

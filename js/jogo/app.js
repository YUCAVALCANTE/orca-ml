// Orca.ml: abertura do jogo, rotas e telas da estação (início, descida pelos conveses, mundo, diário de bordo, insígnias).
// Rotas: #/  #/mundo/N  #/missao/ID  #/revisao  #/diagnostico[/N]  #/projeto  #/diario  #/conquistas  #/certificado
import { t, tx, L, getLang, setLang, idiomaInicial } from './i18n.js';
import { h, rico, anunciar, limpar, retrato } from './ui.js';
import * as E from './estado.js';
import { orcaViva, placaViva } from './mascote.js';
import { icone } from './icones.js';
import { telaMissao } from './missao.js';
import { telaRevisao, itensDevidos } from './revisao.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaProjeto } from './projeto.js';
import { telaCertificado } from './certificado.js';
import { calcularConquistas, selo } from './conquistas.js';
import { fecharFoco } from './foco.js';
import { situacao, mundoLiberado, feitasNoMundo, proximaMissao, totalFeitas, dominio } from './progresso.js';
import { iniciarMetricas } from './metricas.js';
import { iniciarConta, botaoConta } from './conta.js';

const raiz = document.getElementById('app');
const topo = document.getElementById('topo');
let C = null;

// ---------- ajustes visuais ----------
function aplicarAjustes() {
  const a = E.estado().ajustes;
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
    const c = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { E.ajustar(chave, c.checked); aplicarAjustes(); } });
    c.checked = chave === 'animacoes' ? !document.documentElement.classList.contains('sem-movimento') : a[chave] !== false && !!a[chave];
    return h('div', { class: 'aj-linha' }, h('label', { for: id }, rot), c, desc ? h('p', { class: 'small' }, desc) : null);
  };
  let confirmar = false;
  const apagar = h('button', { type: 'button', class: 'btn perigo', onclick: () => {
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(); anunciar(t('apagado')); fechar(); rota();
  } }, t('apagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    h('div', { class: 'aj-linha' }, h('span', { id: 'aj-idioma' }, t('idioma')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'aj-idioma' }, ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => { trocarIdioma(l); fechar(); } }, l === 'pt' ? 'Português' : 'English')))),
    alternar('textoMaior', t('textoMaior')), alternar('contraste', t('contraste')), alternar('animacoes', t('animacoes')), alternar('sons', t('sons')),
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
const TAM = { cena: [1440, 860], cenaCel: [860, 860], mapa: [1440, 1100], mapaCel: [780, 2000] };
async function lerJson(url) { try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch { return null; } }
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
    h('picture', { class: 'cena-quadro' }, h('source', { media: '(max-width: 760px)', srcset: 'img/cena-fundo-cel.webp', width: 860, height: 860 }),
      h('img', { class: 'cena-fundo', src: 'img/cena-fundo.webp', width: 1440, height: 860, fetchpriority: 'high', alt: L('A sala de controle da Estação Pelágica, sob o mar: por uma janela grande se vê um cardume e a silhueta de um navio; nas bancadas, placas de acrílico gravadas e acesas pela borda mostram o ciclo de vida de um modelo, um alerta de drift, um histograma e um gráfico de canário. Em três placas maiores estão gravadas a Comandante Ilha, uma jubarte; a Orca, guia da estação; e a Dani, uma foca filhote.', 'The control room of Pelagic Station, under the sea: through a large window you see a school of fish and the outline of a ship; on the benches, edge-lit engraved acrylic plates show a model lifecycle, a drift alert, a histogram and a canary chart. Three larger plates show Commander Ilha, a humpback whale; Orca, the station guide; and Dani, a seal pup.') })),
    placas.map(p => p.el)));
  const proxDef = prox && C.missoes[prox];
  const entrada = h('section', { class: 'entrada placa-acr', 'aria-labelledby': 'titulo' },
    h('p', { class: 'kicker' }, L('MLOps e LLMOps, do contrato ao incidente', 'MLOps and LLMOps, from contract to incident')),
    h('h1', { id: 'titulo', tabindex: '-1' }, 'Orca', h('span', {}, '.ml')),
    h('p', { class: 'slogan' }, L('Colocar modelos no ar. E manter.', 'Put models into production. And keep them there.')),
    h('p', { class: 'lead' }, t('lead')),
    proxDef && !novo ? h('p', { class: 'proxima-missao' }, h('span', {}, t('proximaMissao')), ' ', tx(proxDef.titulo)) : null,
    proxDef ? h('a', { class: 'btn primario grande', href: `#/missao/${prox}` }, novo ? t('comecar') : t('continuar'))
      : C.projeto && !st.missoes[C.projeto.id]?.concluida ? h('a', { class: 'btn primario grande', href: '#/projeto' }, t('projeto'))
        : h('a', { class: 'btn primario grande', href: '#/certificado' }, t('certificado')),
    novo ? h('p', { class: 'small' }, t('primeiraVez'), ' ', h('a', { href: '#/diagnostico' }, t('jaSei'))) : null);
  const meta = st.meta?.porSemana || 0;
  const nivelFrac = nv.prox ? Math.max(0.04, Math.min(1, ((st.xp || 0) - nv.atual) / (nv.prox - nv.atual))) : 1;
  const nivelLuz = h('i');
  nivelLuz.style.width = `${(nivelFrac * 100).toFixed(0)}%`; // pelo CSSOM: a CSP não deixa atributo style
  const placar = h('section', { class: 'placar placa-acr', 'aria-label': L('Seu placar', 'Your score') },
    h('dl', {},
      h('div', {}, h('dt', {}, t('xp')), h('dd', {}, String(st.xp || 0))),
      h('div', {}, h('dt', {}, t('nivel')), h('dd', {}, `${nv.n}`, h('small', {}, t(`nivelNome${nv.n}`)))),
      h('div', {}, h('dt', {}, t('sequencia')), h('dd', {}, String(E.sequencia())))),
    h('div', { class: 'trilho', 'aria-hidden': 'true' }, nivelLuz),
    h('div', { class: 'meta' }, h('span', { id: 'meta-rot' }, t('meta')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'meta-rot' }, [2, 3, 5].map(n => h('button', { type: 'button', 'aria-pressed': String(meta === n), onclick: () => { E.definirMeta(meta === n ? 0 : n); rota(); } }, L(`${n} dias`, `${n} days`)))),
      meta ? h('p', { class: 'small' }, t('metaDias', { a: Math.min(E.diasNaSemana(), meta), b: meta })) : null));
  const dev = itensDevidos(C).length;
  const conq = calcularConquistas(C, st);
  const atalho = (href, ic, rot, sub, alerta) => h('li', {}, h('a', { class: `atalho${alerta ? ' alerta' : ''}`, href }, h('span', { class: 'at-ico', 'aria-hidden': 'true' }, icone(ic)), h('span', { class: 'at-tx' }, h('b', {}, rot), h('small', {}, sub))));
  const painel = h('nav', { class: 'painel', 'aria-label': t('gavetas') }, h('ul', {},
    atalho('#/revisao', 'relogio', t('revisao'), dev ? t('revisaoTx', { n: dev }) : t('revisaoNada'), dev > 0),
    atalho('#/diario', 'folha', t('diario'), t('diarioTx', { n: totalFeitas(C) })),
    atalho('#/conquistas', 'estrela', t('conquistas'), t('conquistasTx', { a: conq.filter(c => c.ganha).length, b: conq.length })),
    atalho('#/diagnostico', 'sonar', t('jaSei'), t('jaSeiTx')),
    atalho('#/certificado', 'cracha', t('certificado'), t('certificadoTx', { a: totalFeitas(C), b: C.ordem.length }))));
  limpar(raiz).append(h('div', { class: 'casa' }, cena, h('div', { class: 'casa-faixa' }, entrada, placar), painel, descida(), rodape()));
}

// ---------- a descida: a placa do mapa, com as 12 paradas (uma por mundo) e o projeto final no fundo ----------
function descida() {
  const P = PARADAS || paradasDe(null);
  const projetoFeito = C.projeto && E.estado().missoes[C.projeto.id]?.concluida;
  const tudo = totalFeitas(C) >= C.ordem.length;
  const itens = C.mundos.map((m, i) => parada(m, P.d[i], P.c[i]));
  if (C.projeto) {
    const conteudo = [h('span', { class: 'pd-no', 'aria-hidden': 'true' }, icone('estrela')),
      h('span', { class: 'pd-tx' }, h('span', { class: 'pd-nome' }, t('projeto')), h('span', { class: 'pd-tema' }, tx(C.projeto.titulo))),
      tudo ? null : h('span', { class: 'visualmente-oculto' }, `. ${L('Abre quando todas as missões estiverem concluídas', 'Opens when every mission is complete')}`)];
    itens.push(css(h('li', { class: `parada projeto${tudo ? '' : ' travada'}${projetoFeito ? ' completa' : ''}${P.d[12][0] > 60 ? ' rot-esq' : ''}${P.c[12][0] > 55 ? ' rotc-esq' : ''}` },
      tudo ? h('a', { href: '#/projeto' }, conteudo) : h('span', { class: 'pd-in', 'aria-disabled': 'true' }, conteudo)), { '--x': P.d[12][0], '--y': P.d[12][1], '--xc': P.c[12][0], '--yc': P.c[12][1] }));
  }
  return h('section', { class: 'mapa', 'aria-labelledby': 'mapa-t' },
    h('h2', { id: 'mapa-t' }, t('estante')), h('p', { class: 'sub' }, t('estanteTx')),
    h('p', { class: 'atos' }, C.atos.map((a, i) => h('span', {}, h('b', {}, t('ato', { n: i + 1 })), ' ', tx(a.nome), ` · ${L('mundos', 'worlds')} ${i * 3 + 1}–${i * 3 + 3}`))),
    h('div', { class: 'descida' },
      h('picture', { class: 'descida-fundo', 'aria-hidden': 'true' }, h('source', { media: '(max-width: 900px)', srcset: 'img/mapa-fundo-cel.webp' }), h('img', { src: 'img/mapa-fundo.webp', alt: '', loading: 'lazy' })),
      h('ol', { class: 'paradas' }, itens)));
}

function parada(m, d, c) {
  const lib = mundoLiberado(C, m);
  const f = feitasNoMundo(m), n = m.missoes.length;
  const est = !lib ? 'travada' : f === n ? 'completa' : f ? 'meio' : 'aberta';
  const conteudo = [
    h('span', { class: 'pd-no', 'aria-hidden': 'true' }, h('b', {}, String(m.numero).padStart(2, '0'))),
    h('span', { class: 'pd-tx' }, h('span', { class: 'pd-nome', lang: 'en' }, m.nome), h('span', { class: 'pd-tema' }, tx(m.tema)),
      h('span', { class: 'pd-leds', 'aria-hidden': 'true' }, m.missoes.map(id => h('i', { class: situacao(C, id) === 'concluida' ? 'on' : '' })))),
    h('span', { class: 'visualmente-oculto' }, `. ${t('mundo', { n: m.numero })}. ${lib ? t('missoesDe', { a: f, b: n }) : t('travado', { n: m.numero - 1 })}`)];
  const li = h('li', { class: `parada ${est}${d[0] > 60 ? ' rot-esq' : ''}${c[0] > 55 ? ' rotc-esq' : ''}`, 'data-mundo': m.numero },
    lib ? h('a', { href: `#/mundo/${m.numero}` }, conteudo) : h('span', { class: 'pd-in', 'aria-disabled': 'true' }, conteudo));
  return css(li, { '--x': d[0], '--y': d[1], '--xc': c[0], '--yc': c[1] });
}

// ---------- um mundo: a placa do convés, as três missões em etiquetas e o que você vai saber ----------
function telaMundo(n) {
  const m = C.mundos[n - 1];
  if (!m || !mundoLiberado(C, m)) { location.hash = '#/'; return; }
  const ato = C.atos[m.ato - 1];
  const vivo = orcaViva({ classe: 'no-mundo' });
  const tudo = m.missoes.every(id => situacao(C, id) === 'concluida');
  if (tudo) setTimeout(() => vivo.reagir('feliz'), 700);
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('div', { class: 'mundo-aberto' },
      h('section', { class: 'mundo-cab placa-acr' },
        h('span', { class: 'mundo-ico', 'aria-hidden': 'true' }, icone(m.icone), h('b', {}, String(m.numero).padStart(2, '0'))),
        h('div', { class: 'mundo-tit' },
          h('p', { class: 'kicker' }, `${t('ato', { n: m.ato })} · ${tx(ato.nome)} · ${t('mundo', { n: m.numero })}`),
          h('h1', { tabindex: '-1' }, h('span', { lang: 'en' }, m.nome), h('small', {}, tx(m.tema))),
          rico(m.missao, 'p', { class: 'lead' }))),
      h('section', { class: 'mundo-missoes', 'aria-labelledby': 'sum-t' },
        h('h2', { id: 'sum-t', class: 'visualmente-oculto' }, t('sumario')),
        h('ol', { class: 'sumario' }, m.missoes.map((id, i) => {
          const mi = C.missoes[id], sit = situacao(C, id);
          const d = dominio(C, id);
          return h('li', { class: `cap ${sit}` },
            h('span', { class: 'cap-n', 'aria-hidden': 'true' }, String(i + 1)),
            h('div', { class: 'cap-tx' },
              h('p', { class: 'cap-tit' }, tx(mi.titulo), mi.desafio ? h('span', { class: 'tag alerta' }, t('desafioAto')) : null),
              h('p', { class: 'cap-sit' }, h('i', { class: 'led', 'aria-hidden': 'true' }), t(sit === 'travada' ? 'nova' : sit), d ? ` · ${t(`nivel${d}`)}` : '')),
            sit === 'travada' ? h('span', { class: 'cap-trava' }, L('Depois da anterior', 'After the previous one'))
              : h('a', { class: `btn ${sit === 'concluida' ? '' : 'primario'} mini`, href: `#/missao/${id}`, 'aria-label': `${t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar')}: ${tx(mi.titulo)}` },
                t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar')));
        }))),
      h('div', { class: 'mundo-chao' },
        h('section', { class: 'mundo-sabe placa-acr' }, h('h2', {}, t('vaiSaber')), rico(m.sabe)),
        vivo.el)),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- diário de bordo: as regras das missões concluídas, gravadas por convés ----------
function telaDiario() {
  const feitas = C.ordem.filter(id => E.estado().missoes[id]?.concluida);
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'diario' }, h('h1', { tabindex: '-1' }, t('diario')),
      h('p', { class: 'sub' }, L('Cada missão concluída grava a sua regra aqui, no convés em que você a aprendeu.', 'Each mission you complete engraves its rule here, on the deck where you learned it.')),
      feitas.length ? h('div', { class: 'placas' }, C.mundos.filter(m => m.missoes.some(id => feitas.includes(id))).map(m => h('section', { class: 'placa-acr placa-diario' },
        h('h2', {}, h('span', { class: 'placa-n', 'aria-hidden': 'true' }, icone(m.icone)), h('span', {}, `${String(m.numero).padStart(2, '0')} `, h('span', { lang: 'en' }, m.nome)), h('small', {}, tx(m.tema))),
        h('ul', {}, m.missoes.filter(id => feitas.includes(id)).map(id => h('li', {}, h('b', {}, tx(C.missoes[id].titulo)), rico(C.missoes[id].regra, 'span')))))))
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
    const [r, lug, par] = await Promise.all([fetch('conteudo/jogo.json?v=1'), lerJson('img/cena-lugares.json'), lerJson('img/mapa-paradas.json')]);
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
  iniciarConta(() => { if (!document.body.classList.contains('em-foco')) rota(); else montarTopo(); });
}
iniciar();

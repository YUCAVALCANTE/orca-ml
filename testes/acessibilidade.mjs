// Auditoria de acessibilidade do jogo: axe-core (WCAG 2.0, 2.1 e 2.2, A e AA, mais boas práticas) em todas as telas,
// no computador (1280 × 900), no iPhone 13 e em 320 px, em português e inglês; também confere rolagem lateral,
// alvos de toque de pelo menos 24 px, foco visível e o modo sem movimento. O jogo só entra com zero problemas.
// Uso: node testes/acessibilidade.mjs http://localhost:8765/
import fs from 'fs';
import { createRequire } from 'module';
import { C, CHAVE, responder, botao } from './ajudante.mjs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');

// progresso semeado: tudo concluído há dois dias (a revisão tem fichas e todas as telas abrem)
const dia = 86400000;
const SEMENTE = { v: 1, ajustes: { textoMaior: false, contraste: false, animacoes: null, sons: false, metricas: true }, licoes: {}, dias: [], meta: { porSemana: 3 },
  revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 400,
  missoes: Object.fromEntries(C.ordem.map(id => [id, { etapas: { 0: { pista: 0, demo: false } }, transf: null, concluida: true, concluidaEm: Date.now() - 2 * dia, passo: 0, previsoes: {}, erros: [] }])) };

// uma missão por tipo de exercício, para auditar cada tela de pergunta
// (e uma por contexto: código e histograma)
const alvos = [];
for (const tipo of ['escolha', 'multipla', 'classificar', 'ordenar', 'sim', 'numero', 'ctx:codigo', 'ctx:barras']) {
  for (const id of C.ordem) {
    const k = C.missoes[id].etapas.findIndex(e => tipo.startsWith('ctx:') ? (e.contexto || []).some(c => c.tipo === tipo.slice(4)) : e.tipo === tipo);
    if (k >= 0) { alvos.push({ tipo, id, k }); break; }
  }
}

let problemas = 0;
async function auditar(p, nome) {
  await p.waitForTimeout(250);
  // (do topo da página: o piso de botões fixo não pode cobrir um alvo só por causa da rolagem do teste)
  await p.evaluate(() => { if (!document.querySelector('dialog[open]')) scrollTo(0, 0); });
  // no acerto, a medida sai de onde a pessoa lê: o "Por quê" no meio da tela, e não na beirada do piso fixo
  await p.evaluate(() => document.querySelector('.retorno-mais > summary')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
  const extra = await p.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`rolagem lateral (${document.documentElement.scrollWidth}px)`);
    if (!document.querySelector('script[src="/code-fauna/js/medicao.js"]')) out.push('sem medicao.js');
    if (!document.body.classList.contains('em-foco') && !document.querySelector('.foco') && !document.querySelector('.nao-achou')) {
      if (!document.querySelector('a[href="/code-fauna/privacidade/"]') || !document.querySelector('a[href="/code-fauna/termos/"]')) out.push('sem links de privacidade e termos');
    }
    if (!/Code Fauna/.test(document.querySelector('a[href="/code-fauna/"], a[href="https://yucavalcante.com/code-fauna/"]')?.textContent || '')) out.push('sem "‹ Code Fauna" no topo');
    document.querySelectorAll('a, button, select, input:not(.visualmente-oculto):not(.sr), label.ficha, label.gaveta-op, label.regra, label.cz').forEach(el => {
      const q = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (!q.width || !q.height || cs.visibility === 'hidden' || el.closest('p, li.cap-tit, dd, .cert-verifique')) return;
      if (q.width < 24 || q.height < 24) out.push(`alvo pequeno (${Math.round(q.width)}×${Math.round(q.height)}): ${(el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 40)}`);
    });
    return out;
  });
  // foco visível: o primeiro elemento do Tab precisa de contorno
  // (começa do topo do documento: o salto para o conteúdo e o elemento seguinte; depois tira o foco)
  const sy = await p.evaluate(() => { document.activeElement?.blur?.(); const y = scrollY; window.focus(); return y; });
  let foco = '';
  for (let k = 0; k < 2; k++) {
    await p.keyboard.press('Tab');
    foco = foco || await p.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return ''; const cs = getComputedStyle(el); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 ? '' : `${el.tagName}.${el.className}`; });
  }
  await p.evaluate(y => { document.activeElement?.blur?.(); scrollTo(0, y); }, sy);
  if (foco) extra.push(`foco sem contorno visível: ${foco}`);
  for (const v of r.violations) { problemas++; console.log(`✗ ${nome}: ${v.id} (${v.impact}) → ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`); }
  for (const x of extra) { problemas++; console.log(`✗ ${nome}: ${x}`); }
  if (!r.violations.length && !extra.length) console.log(`✓ ${nome}`);
}

const b = await chromium.launch();
const telas = [['computador', { viewport: { width: 1280, height: 900 } }], ['iPhone 13', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 } }]].filter((_, i) => !process.argv[3] || i === Number(process.argv[3])); // 0, 1 ou 2: uma tela só
for (const [rot, disp] of telas) {
  for (const lang of ['pt', 'en']) {
    const ctx = await b.newContext({ ...disp, bypassCSP: true, locale: lang === 'pt' ? 'pt-BR' : 'en-GB', reducedMotion: lang === 'pt' ? 'reduce' : 'no-preference' });
    // a 404 usa caminhos absolutos (/orca-ml/...), como no GitHub Pages; aqui o servidor serve o repositório na raiz
    await ctx.route(/\/orca-ml\//, r => r.continue({ url: r.request().url().replace('/orca-ml/', '/') }));
    const p = await ctx.newPage();
    await p.addInitScript(([s, l, k]) => { if (!localStorage.getItem(k)) { localStorage.setItem(k, s); localStorage.setItem('code-fauna-idioma', l); } }, [JSON.stringify(SEMENTE), lang, CHAVE]);
    const n = t => `${rot} ${lang} · ${t}`;
    let vez = 0;
    const ir = async hash => { const m = hash.match(/missao\/(\w+)/); if (m) await p.evaluate(([id, k]) => { const e = JSON.parse(localStorage.getItem(k)); if (e?.missoes?.[id]) { e.missoes[id].passo = 0; localStorage.setItem(k, JSON.stringify(e)); } }, [m[1], CHAVE]).catch(() => {}); await p.goto(`${BASE}?a=${++vez}${hash}`); await p.locator('main h1, .foco-corpo h1').first().waitFor(); };
    await ir('#/'); await auditar(p, n('início'));
    await p.locator('.topo-acoes .botao-icone').nth(1).click(); await p.locator('dialog.ajustes').waitFor(); await auditar(p, n('ajustes')); await p.keyboard.press('Escape');
    await ir('#/mundo/7'); await auditar(p, n('volume aberto'));
    await ir('#/mundo/11'); await auditar(p, n('convés com missão extra'));
    await ir('#/diario'); await auditar(p, n('diário'));
    await ir('#/conquistas'); await auditar(p, n('selos'));
    await ir('#/certificado'); await auditar(p, n('certificado'));
    await ir('#/revisao'); await auditar(p, n('revisão'));
    await ir('#/diagnostico'); await auditar(p, n('já sei um pouco'));
    await ir('#/projeto'); await auditar(p, n('projeto final'));
    await botao(p, lang === 'pt' ? 'Começar o projeto' : 'Start the project').click(); await auditar(p, n('decisão do projeto'));
    for (const [k, d] of C.projeto.decisoes.entries()) { await p.locator('.foco-corpo .fichas label').first().click(); await p.locator('.piso-botoes .btn').last().click(); }
    await p.locator('.parecer').waitFor(); await auditar(p, n('resultado do projeto'));
    if (lang === 'pt') {
      // páginas estáticas: ementa, aulas e 404 (leitura sem JavaScript, SEO)
      for (const [cam, nome] of [['ementa/', 'ementa'], ['aulas/', 'índice das aulas'], ['aulas/01/', 'aula do mundo 1'], ['aulas/10/', 'aula do mundo 10'], ['404.html', 'página 404']]) {
        await p.goto(BASE + cam); await p.locator('h1').first().waitFor(); await auditar(p, n(nome));
      }
      await ir('#/missao/m01a'); await auditar(p, n('abertura da missão'));
      for (const a of alvos) {
        const mi = C.missoes[a.id];
        await ir(`#/missao/${a.id}`);
        await p.locator('.piso-botoes .btn').last().click();
        for (let k = 0; k < a.k; k++) { await responder(p, mi.etapas[k]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor({ timeout: 4000 }).catch(() => { throw new Error(`${a.id} etapa ${k + 1}`); }); await botao(p, 'Seguir').click(); }
        await auditar(p, n(`pergunta (${a.tipo})`));
        if (a.tipo === 'sim') { await p.locator('.sim-rodar').click(); await auditar(p, n('simulação rodada')); }
        await botao(p, 'Verificar').click({ force: true }); await auditar(p, n(`aviso (${a.tipo})`));
        await p.locator('.piso-botoes .btn').first().click();
        await responder(p, mi.etapas[a.k]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
        await auditar(p, n(`acerto (${a.tipo})`));
      }
      // erro, regra para o diário e fim
      await ir('#/missao/m01a'); await p.locator('.piso-botoes .btn').last().click();
      await responder(p, C.missoes.m01a.etapas[0], false); await botao(p, 'Verificar').click(); await auditar(p, n('erro'));
      await responder(p, C.missoes.m01a.etapas[0]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
      for (const [k, ex] of [...C.missoes.m01a.etapas, C.missoes.m01a.transf].entries()) { if (k) { await responder(p, ex); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor(); } await botao(p, 'Seguir').click(); }
      await auditar(p, n('regra para o diário'));
      await botao(p, 'Anotar e concluir').click(); await p.locator('.fim').waitFor(); await auditar(p, n('fim da missão'));
    }
    await ctx.close();
  }
}
await b.close();
console.log(problemas ? `\n${problemas} problema(s).` : '\nNenhum problema encontrado.');
process.exit(problemas ? 1 : 0);

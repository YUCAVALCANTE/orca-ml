// Joga o Orca.ml inteiro pela interface, no Chromium: as 36 missões em ordem (com cada tipo de exercício, inclusive as
// simulações, aplicando a solução do conteúdo), erra de propósito para ver o retorno, usa as dicas, confere a descida,
// o mundo, o diário de bordo, as insígnias, a revisão, "Já sei um pouco", o projeto final (reprovando por uma escolha
// crítica e depois aprovando), o certificado local, PT/EN e celular. Uso: node testes/jogo.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, CHAVE, jogarMissao, fazerProjeto, responder, botao } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const p = await ctx.newPage();
const erros = [];
p.on('pageerror', e => erros.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });

// início
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.parada[data-mundo]').count() === 12, 'descida com 12 mundos');
ok(await p.locator('.parada.travada[data-mundo]').count() === 11, 'só o primeiro mundo aberto no começo');
ok(await p.locator('.parada.projeto').count() === 1, 'projeto final no fundo da descida');
ok(await p.locator('.voltar-cf[href="/code-fauna/"]').count() === 1, 'botão de voltar à Code Fauna no topo');
ok(await p.locator('a[href="/code-fauna/privacidade/"]').count() === 1 && await p.locator('a[href="/code-fauna/termos/"]').count() === 1, 'links de privacidade e termos no rodapé');
ok(await p.title() === 'Curso de MLOps e LLMOps grátis · Orca.ml', 'título da página');

// primeira missão: errar, pedir dica, depois acertar
const m1 = C.missoes.m01a;
await p.goto(`${BASE}#/missao/m01a`);
await botao(p, 'Começar a missão').click();
ok(await botao(p, 'Verificar').getAttribute('aria-disabled') === 'true', 'verificar fica apagado sem escolha');
await responder(p, m1.etapas[0], false);
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.nao').count() === 1, 'resposta errada mostra o retorno de erro');
ok(await p.locator('.placa-viva.pensa').count() >= 1, 'a Orca pensa junto depois do erro');
ok((await p.locator('.balao').textContent()).length > 10, 'a Orca dá a primeira dica sozinha depois do erro');
await p.locator('.piso-botoes .btn').first().click();
await p.locator('.piso-botoes .btn').first().click();
ok(await p.locator('.balao .balao-tit').count() === 1, 'a última dica mostra o raciocínio');

// simulação: verificar sem rodar avisa; rodar com a configuração inicial não cumpre a meta
const idSim = C.ordem.find(id => C.missoes[id].etapas.some(e => e.tipo === 'sim'));
const kSim = C.missoes[idSim].etapas.findIndex(e => e.tipo === 'sim');
await p.evaluate(([id, k, ch, ant]) => { const e = JSON.parse(localStorage.getItem(ch)) || {}; e.v = 1; e.missoes = e.missoes || {}; if (ant) e.missoes[ant] = { etapas: {}, concluida: true, passo: 0, previsoes: {}, erros: [] }; e.missoes[id] = { etapas: {}, transf: null, concluida: false, passo: k + 1, previsoes: {}, erros: [] }; localStorage.setItem(ch, JSON.stringify(e)); }, [idSim, kSim, CHAVE, C.ordem[C.ordem.indexOf(idSim) - 1]]);
await p.goto(`${BASE}?s=1#/missao/${idSim}`); await p.reload();
await p.locator('.sim').waitFor();
await botao(p, 'Verificar').click({ force: true });
ok(/Rode a simulação/.test(await p.locator('.retorno').textContent()), 'simulação: verificar antes de rodar avisa');
await p.locator('.sim-rodar').click();
ok(await p.locator('.sim-meta.nao').count() >= 1, 'simulação: a configuração inicial mostra meta não cumprida (com texto)');
ok(/não cumprida/.test(await p.locator('.sim-metas').textContent()), 'simulação: estado da meta em texto, não só cor');
await p.evaluate(ch => localStorage.removeItem(ch), CHAVE);

// textos partidos em frases: nenhum pedaço se perde e o ponto de milhar não fecha frase
{
  const r = await p.evaluate(async base => {
    const { frasesDe } = await import(`${base}js/jogo/missao.js`);
    return frasesDe('40 × 400 = 16.000 pelos casos perdidos. O recall foi 0.92! **Fim.** Salve em modelo.pkl.');
  }, BASE);
  ok(r.length === 4 && r[0] === '40 × 400 = 16.000 pelos casos perdidos.' && r[3] === 'Salve em modelo.pkl.', `frases inteiras, sem corte no ponto de milhar (${JSON.stringify(r).slice(0, 200)})`);
}

// todas as missões, em ordem
const tipos = new Set(), contextos = new Set();
for (const id of C.ordem) {
  await jogarMissao(p, BASE, id, { aoExercicio: ex => { tipos.add(ex.tipo); (ex.contexto || []).forEach(c => contextos.add(c.tipo)); } });
  ok(await p.locator('.fim h1').textContent() === (id.endsWith('c') ? 'Convés concluído' : 'Missão concluída'), `${id} concluída`);
}
ok(['escolha', 'multipla', 'classificar', 'ordenar', 'sim', 'numero'].every(t => tipos.has(t)), `todos os tipos jogados (${[...tipos].join(', ')})`);
ok(['codigo', 'barras', 'tabela'].every(t => contextos.has(t)), `contextos vistos (${[...contextos].join(', ')})`);
const st = await p.evaluate(ch => JSON.parse(localStorage.getItem(ch)), CHAVE);
ok(C.ordem.every(id => st.missoes[id]?.concluida), 'progresso salvo com as 36 missões');
ok(st.xp > 1000, `XP acumulado (${st.xp})`);

// descida completa, mundo, diário, insígnias
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.parada.completa[data-mundo]').count() === 12, 'as 12 paradas acesas');
ok(await p.locator('.parada.projeto a').count() === 1, 'projeto final aberto');
await p.goto(`${BASE}#/mundo/5`);
ok(await p.locator('.cap.concluida').count() === 3, 'mundo 5 com as 3 missões concluídas');
await p.goto(`${BASE}#/diario`);
ok(await p.locator('.diario li').count() === 36, 'diário com 36 regras');

// missão extra: aberta para quem terminou, fora da conta do certificado; feita, entra no diário
for (const id of C.mundos.flatMap(m => m.extras || [])) {
  const n = C.missoes[id].mundo;
  await p.goto(`${BASE}#/mundo/${n}`); await p.locator('.nichos-extra').waitFor();
  ok(await p.locator(`.nichos-extra a[href="#/missao/${id}"]`).count() === 1 && await p.locator('.cap').count() === 4, `${id}: aparece como extra, já aberta`);
  await jogarMissao(p, BASE, id);
  ok(await p.locator('.fim h1').textContent() === 'Missão concluída' && /Missão extra feita/.test(await p.locator('.balao').textContent()), `${id}: o fim diz que é extra`);
  await p.goto(`${BASE}#/diario`); await p.locator('.diario li').first().waitFor();
  ok(await p.locator('.diario li').count() === 37, `${id}: a regra entra no diário`);
}
// a extra fica fechada até o convés dela terminar, e o fim da terceira missão convida sem obrigar
{ const c6 = await b.newContext({ locale: 'pt-BR' }), g = await c6.newPage(); g.setDefaultTimeout(8000);
  const ids = C.ordem.slice(0, C.ordem.indexOf('m11c')), feita = { etapas: {}, previsoes: {}, erros: [], concluida: true, concluidaEm: 1, passo: 0 };
  await g.addInitScript(([c, ids, f]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, JSON.stringify({ v: 1, missoes: Object.fromEntries(ids.map(i => [i, f])) })); }, [CHAVE, ids, feita]);
  await g.goto(`${BASE}#/missao/m11d`); await g.locator('.entrada h1').waitFor(); ok(true, 'extra fechada antes da hora volta ao mapa');
  await g.goto(`${BASE}#/mundo/11`); await g.locator('.nichos-extra').waitFor(); ok(await g.locator('.nichos-extra li.travada').count() === 1, 'no convés, a extra aparece fechada');
  await jogarMissao(g, BASE, 'm11c');
  ok(await g.locator('.fim-extra a[href="#/missao/m11d"]').count() === 1 && await botao(g, 'Próximo convés').count() === 1, 'o fim do convés 11 convida para a extra e deixa seguir');
  await c6.close(); }

// projeto final: uma escolha crítica reprova mesmo com o resto perfeito; depois aprova com as melhores
await p.goto(`${BASE}#/projeto`);
await botao(p, 'Começar o projeto').click();
const P = C.projeto;
const kCrit = P.decisoes.findIndex(d => d.opcoes.some(o => o.critica));
for (const [k, d] of P.decisoes.entries()) {
  const i = k === kCrit ? d.opcoes.findIndex(o => o.critica) : d.opcoes.reduce((m, o, j) => o.pontos > d.opcoes[m].pontos ? j : m, 0);
  await p.locator('.foco-corpo .fichas label').nth(i).click();
  await botao(p, k === P.decisoes.length - 1 ? 'Entregar o projeto' : 'Registrar').click();
}
await p.locator('.parecer').waitFor();
ok((await p.locator('.foco-corpo h1').textContent()).includes('pediu ajustes'), 'escolha crítica reprova sozinha');
ok(/crítica/.test(await p.locator('.retorno.nao').textContent()), 'o motivo da reprovação aparece');
ok(await p.locator('.parecer li').count() === P.decisoes.length, 'porquê de cada escolha');
ok(await p.locator('.dims li').count() === P.dimensoes.length, 'nota por dimensão');
await fazerProjeto(p, BASE);
ok((await p.locator('.foco-corpo h1').textContent()).includes('aprovou'), 'projeto final aprovado com as melhores decisões');
ok(/100/.test(await p.locator('.nota-num').textContent()), 'nota máxima com as melhores decisões');
const st2 = await p.evaluate(ch => JSON.parse(localStorage.getItem(ch)), CHAVE);
ok(st2.missoes['projeto-final']?.concluida && st2.missoes['projeto-final'].nota === 100, 'projeto final salvo com a nota');
await p.goto(`${BASE}#/conquistas`); await p.locator('.selos li').first().waitFor();
ok(await p.locator('.selos li.ganho').count() >= 6, 'insígnias ganhas');
await p.goto(`${BASE}#/certificado`);
await p.locator('.certificado').waitFor();
ok((await p.locator('.cert-texto').textContent()).includes('36 missões'), 'certificado local com as 36 missões');
ok(/Carga horária: \d+ horas/.test(await p.locator('.cert-carga').textContent()), 'certificado com carga horária');

// revisão (fichas vencidas: volta a data de conclusão em 2 dias)
await p.evaluate(ch => { const e = JSON.parse(localStorage.getItem(ch)); for (const m of Object.values(e.missoes)) m.concluidaEm -= 2 * 86400000; localStorage.setItem(ch, JSON.stringify(e)); }, CHAVE);
await p.goto(`${BASE}#/revisao`); await p.reload();
await p.locator('.foco-corpo h1').waitFor();
ok(await p.locator('.foco-corpo .fichas label').count() >= 2, 'revisão mostra uma ficha');

// "Já sei um pouco" num navegador limpo libera o ato 2
const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', isMobile: true, hasTouch: true });
const q = await ctx2.newPage();
q.on('pageerror', e => erros.push(e.message));
await q.goto(`${BASE}#/diagnostico/2`);
const ids2 = C.mundos.filter(m => m.ato === 2).flatMap(m => m.missoes);
for (const k of [0, 1, 2, 3]) {
  const ex = C.missoes[ids2[Math.round(k * (ids2.length - 1) / 3)]].revisao[0];
  await q.locator('.foco-corpo .fichas label').nth(ex.opcoes.findIndex(o => o.certa)).click();
  await q.locator('.piso-botoes .btn').click();
}
await q.goto(BASE);
await q.locator('.entrada h1').waitFor();
ok(await q.locator('a[href="#/mundo/4"]').count() === 1, 'diagnóstico liberou o ato 2');
ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular sem rolagem lateral');

// inglês
await q.goto(`${BASE}?lang=en`);
await q.locator('.entrada h1').waitFor();
ok(/Start|Continue/.test(await q.locator('.entrada .btn').textContent()), 'inglês pelo ?lang=en');
ok(await q.evaluate(() => document.documentElement.lang) === 'en', 'lang="en" no html');

ok(!erros.length, 'sem erros de JavaScript: ' + erros.join(' | '));
await b.close();
console.log(`jogo: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);

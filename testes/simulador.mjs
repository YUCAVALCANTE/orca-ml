// Confere cada simulador do jogo sem navegador: a configuração inicial NÃO cumpre a meta (senão o exercício não
// ensina nada) e a solução cumpre. Os modelos são contas sem sorteio, então o resultado é igual em qualquer máquina.
// Uso: node testes/simulador.mjs
import fs from 'fs';
import { calcular, cumpre, MODELOS } from '../js/jogo/simulador.js';
const arqJ = process.argv.find(a => a.endsWith(".json"));
const J = JSON.parse(fs.readFileSync(arqJ || new URL("../conteudo/jogo.json", import.meta.url)));
let n = 0, falhas = 0;
const todos = [];
for (const m of Object.values(J.missoes)) for (const ex of [...m.etapas, m.transf]) if (ex && ex.tipo === 'sim') todos.push([m.id, ex]);
for (const [id, ex] of todos) {
  n++;
  if (!MODELOS[ex.modelo]) { falhas++; console.log(`FALHA ${id}: modelo ${ex.modelo} não existe`); continue; }
  for (const k of ex.controles) if (!MODELOS[ex.modelo].controles[k]) { falhas++; console.log(`FALHA ${id}: controle ${k} não existe`); }
  const ini = calcular(ex.modelo, ex.inicial, ex.dados), sol = calcular(ex.modelo, { ...ex.inicial, ...ex.solucao }, ex.dados);
  if (cumpre(ex.meta, ini)) { falhas++; console.log(`FALHA ${id}: a configuração inicial já cumpre a meta`, ini); }
  if (!cumpre(ex.meta, sol)) { falhas++; console.log(`FALHA ${id}: a solução não cumpre a meta`, sol); }
  if (process.argv.includes('--mostrar')) console.log(id, ex.modelo, 'inicial', JSON.stringify(ini), 'solução', JSON.stringify(sol));
}
console.log(`simuladores: ${n} exercícios, ${falhas} falhas`);
if (!n || falhas) process.exit(1);

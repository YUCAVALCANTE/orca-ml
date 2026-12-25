// Orca.ml: simuladores da Estação Pelágica. Cada modelo é uma conta determinística (sem sorteio), igual em qualquer
// máquina, para o CI conferir que a configuração inicial NÃO cumpre a meta e que a solução cumpre.
// Os números são simplificados, mas as relações são as de produção: custo de erro contra limiar, vazamento contra
// divisão, ruído entre sementes, fila contra capacidade, amostra contra poder estatístico, janela contra alarme falso,
// recuperação contra tokens e qualidade contra custo.
//
// Cada modelo tem: controles (o que a pessoa mexe), calcular(cfg, dados) → métricas, e as métricas têm nome e formato.
// Um exercício 'sim' diz: modelo, controles liberados, inicial, dados (números do cenário), meta e solucao.

// ---------- matemática ----------
function erf(x) { // Abramowitz-Stegun 7.1.26
  const s = Math.sign(x); x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
export const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const arred = (v, c = 4) => Math.round(v * 10 ** c) / 10 ** c;

// ---------- modelos ----------
// ---------- auxiliares ----------
function lgamma(x) { // Lanczos
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1; let a = c[0]; const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
// P(X <= k), X ~ Binomial(n, p), somando na escala log (n inteiro, até dezenas de milhares)
export function binomCdf(k, n, p) {
  if (k < 0) return 0; if (k >= n) return 1;
  const ln = lgamma(n + 1); let s = 0;
  for (let i = 0; i <= k; i++) s += Math.exp(ln - lgamma(i + 1) - lgamma(n - i + 1) + i * Math.log(p) + (n - i) * Math.log1p(-p));
  return Math.min(1, s);
}
// percentil de uma mistura de lognormais [{w, mediana, p95}] por bissecção
function percentilMistura(comps, q) {
  const F = x => comps.reduce((a, c) => { const sg = Math.log(c.p95 / c.mediana) / 1.645; return a + c.w * Phi((Math.log(x) - Math.log(c.mediana)) / sg); }, 0);
  let lo = 1, hi = 600000;
  for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); if (F(m) < q) lo = m; else hi = m; }
  return hi;
}
// fator do valor esperado e do desvio do máximo de n normais padrão (tabela conhecida)
const MAX_N = { 1: [0, 1], 2: [0.564, 0.826], 3: [0.846, 0.748], 4: [1.029, 0.701], 5: [1.163, 0.669], 6: [1.267, 0.645], 7: [1.352, 0.628],
  8: [1.424, 0.614], 9: [1.485, 0.603], 10: [1.539, 0.594], 11: [1.586, 0.586], 12: [1.629, 0.579] };

// ---------- modelos ----------
export const MODELOS = {
  // Mundo 1: o limiar decide quantos alertas a equipe recebe; a capacidade decide quantos ela consegue olhar.
  // Escores dos positivos ~ N(mp, dp); negativos ~ N(mn, dp). dados: volume (casos/dia), prevalencia, custo_fn, custo_fp, capacidade (alertas/dia)
  // fila 'chegada': a equipe olha os alertas na ordem em que chegam até acabar a capacidade; o resto vira caso perdido.
  // fila 'escore': a equipe olha primeiro os de maior escore (equivale a revisar o top-K do dia).
  limiar: {
    controles: { limiar: { tipo: 'faixa', min: 0.05, max: 0.95, passo: 0.05 }, fila: { tipo: 'opcoes', valores: ['chegada', 'escore'] } },
    padrao: { fila: 'chegada' },
    calcular(c, d) {
      const mp = d.mp ?? 0.68, mn = d.mn ?? 0.32, dp = d.dp ?? 0.14, cap = d.capacidade ?? Infinity;
      const pos = d.volume * d.prevalencia, neg = d.volume - pos;
      const em = t => ({ vp: pos * (1 - Phi((t - mp) / dp)), fp: neg * (1 - Phi((t - mn) / dp)) });
      const a = em(c.limiar);
      const alertas = a.vp + a.fp;
      let vpR = a.vp, fpR = a.fp; // o que a equipe de fato revisa
      if (alertas > cap) {
        if ((c.fila ?? 'chegada') === 'escore') { // acha o corte em que os alertas cabem na capacidade
          let lo = c.limiar, hi = 1.5;
          for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, x = em(m); if (x.vp + x.fp > cap) lo = m; else hi = m; }
          const x = em(hi); vpR = x.vp; fpR = x.fp;
        } else { const f = cap / alertas; vpR = a.vp * f; fpR = a.fp * f; }
      }
      const perdidos = pos - vpR;
      return { recall: arred(a.vp / pos), recall_efetivo: arred(vpR / pos), precisao: arred(alertas ? a.vp / alertas : 0), alertas: Math.round(alertas),
        revisados: Math.round(Math.min(alertas, cap)), perdidos: Math.round(perdidos), custo: Math.round(perdidos * d.custo_fn + fpR * d.custo_fp) };
    },
  },

  // Mundo 2: a divisão e o pré-processamento decidem se a validação mente. auc_prod = o que o modelo faz no mês seguinte;
  // auc_val = o que a pessoa vê. dados: base (AUC real com a montagem correta), encoding (true se há target encoding no pré-processamento)
  vazamento: {
    controles: {
      divisao: { tipo: 'opcoes', valores: ['aleatoria', 'grupo', 'temporal'] },
      ajuste: { tipo: 'opcoes', valores: ['antes', 'depois'] },
      coluna: { tipo: 'opcoes', valores: ['incluir', 'remover'] },
    },
    calcular(c, d) {
      const base = d.base ?? 0.78;
      let val = base, prod = base;
      if (c.divisao === 'aleatoria') { val += 0.07; prod -= 0.01; } // mesma viagem dos dois lados, futuro ensinando o passado; escolhas de ajuste viciadas
      if (c.divisao === 'grupo') val += 0.03;           // sem repetir viagem, mas ainda mistura meses
      if (c.ajuste === 'antes') val += d.encoding ? 0.08 : 0.03; // estatísticas (e, pior, médias do alvo) calculadas com a validação junto
      if (c.coluna === 'incluir') { val += 0.12; prod -= 0.12; } // a coluna só existe depois do fato: em produção chega vazia
      val = Math.min(val, 0.99);
      return { auc_val: arred(val, 3), auc_prod: arred(prod, 3), diferenca: arred(val - prod, 3) };
    },
  },

  // Mundo 3: duas configurações com médias quase iguais; cada rodada varia com a semente.
  // regra 'melhor' = compara a melhor rodada de cada lado; 'media' = médias; 'pareada' = mesma semente e mesma divisão nos dois lados
  // (as rodadas pareadas andam juntas: correlação rho, e o ruído da diferença cai).
  // dados: media_a, media_b, dp (desvio entre sementes), horas (por rodada), rho
  sementes: {
    controles: { sementes: { tipo: 'faixa', min: 1, max: 12, passo: 1 }, regra: { tipo: 'opcoes', valores: ['melhor', 'media', 'pareada'] } },
    calcular(c, d) {
      const n = c.sementes, dp = d.dp ?? 0.012, rho = d.rho ?? 0.6;
      const dif = (d.media_a ?? 0.812) - (d.media_b ?? 0.805);
      let ep, vies = 0;
      if (c.regra === 'melhor') { const [, sn] = MAX_N[n]; ep = dp * Math.SQRT2 * sn; vies = dp * MAX_N[n][0]; }
      else if (c.regra === 'pareada') ep = dp * Math.sqrt(2 * (1 - rho) / n);
      else ep = dp * Math.sqrt(2 / n);
      return { diferenca: arred(dif, 3), margem: arred(1.96 * ep, 4), conclusivo: Math.abs(dif) > 1.96 * ep ? 1 : 0, vies_melhor: arred(vies, 4),
        horas: n * 2 * (d.horas ?? 3) };
    },
  },

  // Mundo 5: réplicas, lote dinâmico e espera máxima contra a latência p95 e o custo. O lote só enche se chegar pedido
  // suficiente enquanto a réplica trabalha ou espera: lote efetivo = mín(lote, 1 + chegadas no tempo de serviço + espera).
  // dados: rps (pedidos por segundo), base_ms (tempo fixo por lote), por_item_ms, custo_hora (por réplica)
  // A utilização é medida contra o lote máximo cheio: rps por réplica ÷ vazão que ela teria se todo lote saísse com
  // o tamanho máximo. Com lote efetivo menor, a ocupação real da GPU é maior que esse número; é uma escolha didática.
  capacidade: {
    controles: {
      replicas: { tipo: 'faixa', min: 1, max: 12, passo: 1 },
      lote: { tipo: 'opcoes', valores: [1, 4, 8, 16, 32] },
      espera: { tipo: 'opcoes', valores: [0, 5, 10, 25, 50] },
    },
    calcular(c, d) {
      const base = d.base_ms ?? 18, item = d.por_item_ms ?? 2.5;
      const t = b => base + item * b;
      const cheia = c.lote / t(c.lote) * 1000;            // pedidos/s de uma réplica com lote sempre cheio (o máximo)
      const lam = d.rps / c.replicas;                     // pedidos/s que chegam em cada réplica
      let b = 1;
      for (let i = 0; i < 50; i++) b = Math.min(c.lote, 1 + lam * (c.espera + t(b)) / 1000);
      const rho = lam / cheia;                            // fração do máximo que a réplica precisa entregar
      const enche = c.lote > 1 ? Math.min(c.espera, (b - 1) / lam * 1000) : 0;
      const p95 = rho >= 1 ? 99999 : Math.round(enche + t(b) + t(b) * 3 * rho / (1 - rho));
      return { capacidade: Math.round(cheia * c.replicas), lote_efetivo: arred(b, 1), utilizacao: arred(Math.min(rho, 9.99), 3), p95_ms: p95,
        custo_dia: Math.round(c.replicas * (d.custo_hora ?? 9) * 24) };
    },
  },

  // Mundo 6: canário. A versão nova tem taxa de erro maior; com poucos pedidos, a diferença some no ruído.
  // Conta exata (binomial): volta se os erros do canário passarem do corte p0 × (1 + limite). p0 vem de um braço de controle
  // grande o bastante para ser tratado como conhecido. Uma olhada só, no fim da janela (olhar várias vezes infla o alarme falso).
  // dados: rpm (pedidos/min), p0 (erro da versão atual), p1 (erro da nova)
  canary: {
    controles: {
      fatia: { tipo: 'opcoes', valores: [1, 5, 10, 25, 50] },
      janela: { tipo: 'opcoes', valores: [10, 30, 60, 120, 240] },
      limite: { tipo: 'opcoes', valores: [10, 20, 50, 100] },
    },
    calcular(c, d) {
      const n = Math.round(d.rpm * c.fatia / 100 * c.janela);
      const k = Math.floor(n * d.p0 * (1 + c.limite / 100)); // volta se erros > k
      const poder = 1 - binomCdf(k, n, d.p1);
      const alarmeFalso = 1 - binomCdf(k, n, d.p0);
      return { pedidos: n, fatia: c.fatia, minutos: c.janela, poder: arred(poder, 3), alarme_falso: arred(alarmeFalso, 3), expostos: n, afetados: Math.round(n * (d.p1 - d.p0)) };
    },
  },

  // Mundo 7: alarme de drift por PSI. Dois ruídos: o da amostra (cai com o volume da janela) e o do ciclo do dia (maré, luz),
  // que aparece quando a referência mistura todas as horas e a janela é curta. Janela longa ou referência da mesma hora tiram o ciclo.
  // dados: volume_hora (leituras/h), psi_normal, psi_mudanca (média depois da mudança real), sazonal (amplitude do ciclo numa janela de 1 h), faixas
  drift: {
    controles: {
      limiar: { tipo: 'opcoes', valores: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3] },
      janela: { tipo: 'opcoes', valores: [1, 6, 24, 72] },
      referencia: { tipo: 'opcoes', valores: ['fixa', 'sazonal'] },
    },
    padrao: { referencia: 'fixa' },
    calcular(c, d) {
      const n = (d.volume_hora ?? 60) * c.janela, B = d.faixas ?? 10;
      const vies = (B - 1) / n, dp = Math.max(1e-4, 1.4 * (B - 1) / n + 0.6 * Math.sqrt(2 * (B - 1)) / n);
      const ciclo = (c.referencia ?? 'fixa') === 'sazonal' ? 0 : (d.sazonal ?? 0.12) * ({ 1: 1, 6: 0.65, 24: 0.08, 72: 0.03 }[c.janela]);
      const fases = Array.from({ length: 24 }, (_, i) => (1 + Math.sin(i / 24 * 2 * Math.PI)) / 2);
      const p = m => fases.reduce((a, s) => a + 1 - Phi((c.limiar - (m + vies + ciclo * s)) / dp), 0) / fases.length;
      const pFalso = p(d.psi_normal ?? 0.02), pDetecta = p(d.psi_mudanca ?? 0.2);
      const janelasMes = 720 / c.janela;
      const atraso = pDetecta < 1e-3 ? 9999 : Math.round(c.janela / pDetecta + c.janela / 2);
      return { falsos_mes: arred(janelasMes * pFalso, 2), deteccao: arred(pDetecta, 3), atraso_h: atraso };
    },
  },

  // Mundo 9: recuperação para RAG. Pedaço grande dilui o sentido, pedaço pequeno parte a evidência. O reranker só REORDENA:
  // ele melhora o recall@k porque busca 50 candidatos e escolhe os k melhores; sem ele, os k vêm direto da busca.
  // Métricas de ordem: recall@k (a evidência está entre os k) e MRR (quão no alto ela vem).
  // dados: preco_milhao_tokens (R$ por milhão de tokens de entrada), prompt_tokens (instruções + pergunta)
  rag: {
    controles: {
      pedaco: { tipo: 'opcoes', valores: [128, 256, 512, 1024, 2048] },
      k: { tipo: 'opcoes', valores: [1, 3, 5, 10, 20] },
      reranker: { tipo: 'opcoes', valores: ['nao', 'sim'] },
    },
    calcular(c, d) {
      const r1 = { 128: 0.42, 256: 0.55, 512: 0.6, 1024: 0.52, 2048: 0.4 }[c.pedaco];      // chance da evidência vir em 1º na busca
      const corta = { 128: 0.22, 256: 0.1, 512: 0.05, 1024: 0.03, 2048: 0.02 }[c.pedaco];  // evidência partida entre pedaços
      const ate = (r, m) => 1 - (1 - r) ** Math.pow(m, 0.85);                             // P(evidência entre as m primeiras)
      const rr = Math.min(0.95, r1 + 0.25);
      const naLista = c.reranker === 'sim' ? ate(r1, 50) : 1;                              // o reranker só vê os 50 candidatos
      const r = c.reranker === 'sim' ? rr : r1;
      const recall = (1 - corta) * naLista * ate(r, c.k);
      let mrr = 0;
      for (let j = 1; j <= c.k; j++) mrr += (ate(r, j) - ate(r, j - 1)) / j;
      mrr *= (1 - corta) * naLista;
      const tokens = c.pedaco * c.k + (d.prompt_tokens ?? 600);
      const lat = 180 + (c.reranker === 'sim' ? 140 : 0) + tokens * 0.09;
      return { recall: arred(recall, 3), mrr: arred(mrr, 3), tokens, latencia_ms: Math.round(lat),
        custo_mil_perguntas: arred(tokens * 1000 / 1e6 * (d.preco_milhao_tokens ?? 3), 2) };
    },
  },

  // Mundo 11: qual modelo atende. O roteador manda as fáceis para o pequeno (e erra parte das difíceis). Cache exato só pega a
  // pergunta igual; o semântico pega as parecidas, mas às vezes devolve a resposta de outra pergunta ("5 mg" contra "5 g").
  // Latência: cada modelo é uma distribuição; o p95 da mistura é calculado pela distribuição somada, não pela média dos p95.
  // Custo por token: entrada + saída gerada (o limite de saída só corta respostas longas, que viram respostas truncadas).
  // dados: pedidos_mes, repetidas (fração de perguntas parecidas com uma já respondida), dificeis (fração difícil), tokens_entrada, saida_media
  roteamento: {
    controles: {
      modelo: { tipo: 'opcoes', valores: ['pequeno', 'medio', 'grande', 'roteado'] },
      cache: { tipo: 'opcoes', valores: ['nao', 'exato', 'semantico'] },
      saida: { tipo: 'opcoes', valores: [256, 512, 1024] },
    },
    calcular(c, d) {
      const M = { pequeno: { qf: 0.93, qd: 0.52, ent: 0.6, sai: 2.4, med: 450, p95: 900 }, medio: { qf: 0.95, qd: 0.74, ent: 3, sai: 12, med: 900, p95: 1900 },
        grande: { qf: 0.97, qd: 0.9, ent: 15, sai: 60, med: 1700, p95: 3800 } }; // preços em R$ por milhão de tokens
      const dif = d.dificeis ?? 0.25, rep = d.repetidas ?? 0.3, ent = d.tokens_entrada ?? 1500, sm = d.saida_media ?? 380;
      const trunca = { 256: 0.18, 512: 0.04, 1024: 0.01 }[c.saida];              // respostas que precisavam de mais que o limite
      const saidaGerada = Math.min(c.saida, sm * 1.05);
      const mix = c.modelo === 'roteado' ? [[M.pequeno, 1 - dif + dif * 0.08, (1 - dif) * M.pequeno.qf + dif * 0.08 * M.pequeno.qd], [M.grande, dif * 0.92, dif * 0.92 * M.grande.qd]]
        : [[M[c.modelo], 1, (1 - dif) * M[c.modelo].qf + dif * M[c.modelo].qd]];
      let q = mix.reduce((a, x) => a + x[2], 0) * (1 - trunca);
      const acerto = c.cache === 'exato' ? rep * 0.45 : c.cache === 'semantico' ? rep * 0.9 : 0;
      const falsoCache = c.cache === 'semantico' ? acerto * 0.04 : 0;          // devolveu a resposta de outra pergunta
      q = q * (1 - falsoCache);
      const preco = mix.reduce((a, [m, w]) => a + w * (ent * m.ent + saidaGerada * m.sai) / 1e6, 0) + (c.modelo === 'roteado' ? 0.0002 : 0);
      const custo = d.pedidos_mes * (1 - acerto) * preco;
      const comps = mix.map(([m, w]) => ({ w: w * (1 - acerto), mediana: m.med * (saidaGerada / 380) ** 0.8 + (c.modelo === 'roteado' ? 60 : 0), p95: m.p95 * (saidaGerada / 380) ** 0.8 + (c.modelo === 'roteado' ? 60 : 0) }));
      if (acerto) comps.push({ w: acerto, mediana: 30, p95: 80 });
      return { qualidade: arred(q, 3), respostas_erradas_cache: Math.round(d.pedidos_mes * falsoCache), custo_mes: Math.round(custo),
        p95_ms: Math.round(percentilMistura(comps, 0.95)) };
    },
  },
};

export function calcular(modelo, cfg, dados) { const M = MODELOS[modelo]; return M.calcular({ ...(M.padrao || {}), ...cfg }, dados || {}); }

// meta = [{ m: 'recall', op: '>=', v: 0.8 }, ...]: todas precisam valer
export function cumpre(meta, r) {
  return meta.every(({ m, op, v }) => op === '>=' ? r[m] >= v : op === '<=' ? r[m] <= v : op === '==' ? r[m] === v : false);
}
export function falhas(meta, r) { return meta.filter(x => !cumpre([x], r)); }

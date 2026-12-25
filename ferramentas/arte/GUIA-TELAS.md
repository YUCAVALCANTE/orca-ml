# Orca.ml · guia das telas (para o desenvolvedor)

Material: placas de acrílico gravadas a laser, acesas pela borda, em bases de alumínio escovado, na sala de controle da Estação Pelágica. Só o que é gravado acende. A tela de referência é `ferramentas/arte/pergunta.py` (gera `amostra/pergunta-*.png`); este guia copia de lá o CSS exato.

## Cores

```css
:root{
  --fundo:#06182a;      /* petróleo escuro: fundo de tudo */
  --mar:#0b2a3f;        /* painéis, balões */
  --nucleo:#dff3ff;     /* gravação acesa: branco-gelo levemente azulado */
  --halo:#a9d8f0;       /* halo da gravação, filete de borda, foco */
  --ambar:#ffb36b;      /* SÓ alerta, dica e "pensando" */
  --certo:#7fe0c4;      /* SÓ "certo / concluído" (único verde-água) */
  --tinta:#e8f4ff;      /* texto corrido */
  --suave:#b9c9d8;      /* texto secundário (contraste 9,6:1 sobre --fundo) */
  --alu:#8b98a4;        /* alumínio */
}
```

Nada de verde-menta/ciano: o destaque é o gelo. Verde-água aparece só em acerto e mundo concluído; âmbar só em alerta, dica e erro.

## Fontes

Títulos: Chakra Petch 700. Texto: IBM Plex Sans 400/600. Códigos, rótulos de eixo e contadores: IBM Plex Mono 400/600. Arquivos em `fontes/`. Tamanhos mínimos: texto 16 px, rótulo de gráfico 12 px no celular e 13 px no computador, contador 14 px.

## Placa de texto (pergunta, explicação, cartões)

```css
.placa{position:relative;padding:22px 26px 18px;color:var(--nucleo);
  background:linear-gradient(0deg,#a9d8f024,#a9d8f00a 40%,#a9d8f005);
  clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%,0 10px);
  box-shadow:inset 0 2px 0 #dff3ffe6,inset 0 0 0 1px #dff3ff55}
.placa h1{margin:0 0 8px;font:700 26px/1.25 "Chakra Petch";color:#fff;text-shadow:0 0 10px #a9d8f088}
.kicker{margin:0 0 6px;font:600 13px "IBM Plex Mono";letter-spacing:.12em;text-transform:uppercase;color:var(--halo)}
.pe{height:16px;margin:0 -14px;border-radius:3px;background:linear-gradient(#b9c4cd,#7f8c97 18%,#55626d 55%,#2a343d);position:relative}
.pe::before{content:"";position:absolute;left:14px;right:14px;top:3px;height:3px;background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo)}
@media (max-width:600px){.placa{padding:14px 14px 12px}.placa h1{font-size:19px}}
```

HTML: `<section><div class="placa">…</div><div class="pe" aria-hidden="true"></div></section>` (o `.pe` é a base de alumínio com a fita de LED).

Variações de estado da placa (a borda inteira muda de cor, nunca só um pedaço):

```css
.placa.alerta{box-shadow:inset 0 2px 0 #fff1df,inset 0 0 0 1.5px #ffb36bcc;background:linear-gradient(0deg,#ffb36b24,#ffb36b08)}
.placa.certo{box-shadow:inset 0 2px 0 #e9fff7,inset 0 0 0 1.5px #7fe0c4cc;background:linear-gradient(0deg,#7fe0c424,#7fe0c408)}
```

## Etiquetas de opção (múltipla escolha)

```css
.opcoes{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
@media (max-width:900px){.opcoes{grid-template-columns:1fr;gap:10px}}
.etiqueta{display:flex;flex-direction:column;cursor:pointer}
.etiqueta .vidro{position:relative;display:flex;gap:12px;align-items:flex-start;padding:16px 16px 18px;color:#dbe9f3;
  background:linear-gradient(0deg,#a9d8f014,#a9d8f005);
  clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%,0 8px);
  box-shadow:inset 0 1.5px 0 #dff3ff99,inset 0 0 0 1px #dff3ff33;font-size:16px;line-height:1.4}
.letra{flex:none;display:grid;place-items:center;width:30px;height:30px;border:1.5px solid #dff3ffaa;border-radius:4px;
  font:600 14px "IBM Plex Mono";color:var(--nucleo)}
.etiqueta .base{height:12px;margin:0 -8px;border-radius:3px;background:linear-gradient(#b9c4cd,#55626d 55%,#2a343d);position:relative}
.etiqueta .base i{position:absolute;left:12px;right:12px;top:2px;height:3px;background:#0b141b}
/* escolhida: a fita de LED da base acende e a etiqueta clareia */
.etiqueta.escolhida .vidro,.etiqueta:has(input:checked) .vidro{color:#fff;
  background:linear-gradient(0deg,#a9d8f04d,#a9d8f014 60%,#a9d8f008);
  box-shadow:inset 0 2px 0 #fff,inset 0 0 0 1.5px #dff3ffcc,inset 0 -20px 30px -10px #a9d8f066}
.etiqueta.escolhida .letra{background:var(--nucleo);color:#06182a;box-shadow:0 0 12px var(--halo)}
.etiqueta.escolhida .base i{background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo),0 -6px 16px var(--halo)}
/* depois de verificar */
.etiqueta.certa .vidro{box-shadow:inset 0 2px 0 #e9fff7,inset 0 0 0 1.5px #7fe0c4}
.etiqueta.certa .base i{background:#e9fff7;box-shadow:0 0 8px 2px #7fe0c4}
.etiqueta.errada .vidro{box-shadow:inset 0 2px 0 #fff1df,inset 0 0 0 1.5px #ffb36b}
.etiqueta.errada .base i{background:#fff1df;box-shadow:0 0 8px 2px #ffb36b}
.etiqueta:focus-within .vidro{outline:2px solid var(--halo);outline-offset:3px}
@media (max-width:600px){.etiqueta .vidro{padding:9px 12px;font-size:15px}}
```

HTML: `<label class="etiqueta"><input type="radio" name="op" class="sr-only"><span class="vidro"><b class="letra">A</b><span>texto</span></span><span class="base" aria-hidden="true"><i></i></span></label>`.

## Trilho de progresso (com o contador à direita, fora do trilho)

```css
.progresso{display:flex;align-items:center;gap:12px;margin:10px 28px 0}
.trilho{flex:1;height:12px;border-radius:3px;background:linear-gradient(#b9c4cd,#55626d 55%,#2a343d);padding:3px 6px}
.trilho i{display:block;height:100%;width:var(--p,0%);border-radius:2px;background:var(--nucleo);
  box-shadow:0 0 8px 2px var(--halo),0 0 18px #a9d8f099;transition:width .4s}
.contador{flex:none;font:600 14px "IBM Plex Mono";color:var(--tinta);min-width:3.2em;text-align:right}
@media (max-width:600px){.progresso{margin:10px 14px 0}}
```

HTML: `<div class="progresso"><div class="trilho" role="progressbar" aria-valuenow="3" aria-valuemin="0" aria-valuemax="5" aria-label="Etapa 3 de 5"><i style="--p:60%"></i></div><span class="contador">3/5</span></div>`. A primeira placa abaixo do trilho fica a pelo menos 12 px dele.

## Botões

```css
.btn{font:600 17px "IBM Plex Sans";border-radius:10px;padding:14px 22px;border:0;cursor:pointer}
.btn:focus-visible{outline:2px solid var(--halo);outline-offset:3px}
/* secundário (Pista, Voltar) */
.btn.sec{background:none;color:var(--tinta);border:1px solid #e8f4ff55}
/* principal apagado: nenhuma opção escolhida (continua focável; aria-disabled="true") */
.btn.verificar{min-width:240px;color:#4b5863;background:linear-gradient(#5b6873,#3c4851);box-shadow:inset 0 -4px 0 #2a343d}
/* principal pronto: com uma opção escolhida acende no gelo, a cor de destaque */
.btn.verificar.pronto{color:#06182a;background:linear-gradient(#fff,#dff3ff 50%,#b6dcf2);
  box-shadow:inset 0 -4px 0 #a9d8f0,0 0 0 2px #dff3ff55,0 0 22px #a9d8f099}
/* depois de responder: Continuar acende na cor do resultado */
.btn.continuar.certo{color:#06182a;background:linear-gradient(#e9fff7,#7fe0c4);box-shadow:0 0 22px #7fe0c499}
.btn.continuar.errado{color:#06182a;background:linear-gradient(#fff1df,#ffb36b);box-shadow:0 0 22px #ffb36b99}
footer{position:fixed;inset:auto 0 0 0;display:flex;gap:12px;justify-content:flex-end;align-items:center;padding:18px 28px;
  background:linear-gradient(#05121f00,#05121f 30%)}
@media (max-width:600px){footer{padding:10px 14px calc(10px + env(safe-area-inset-bottom))}.btn{padding:12px 18px}.btn.verificar{flex:1;min-width:0}}
main{padding-bottom:150px}  /* celular: 104px. Nada fica embaixo do rodapé fixo */
```

## Balão da Orca (pista, fala)

A fala nunca vai gravada na placa da Orca: vai num balão de HTML ao lado (acima no computador, à direita no celular).

```css
.balao{position:relative;margin:0;padding:14px 18px;background:#0b2a3f;border:1.5px solid var(--ambar);border-radius:12px;
  font:600 17px/1.4 "IBM Plex Sans";color:#fff4e8}           /* contraste 13:1 */
.balao::after{content:"";position:absolute;left:40px;bottom:-10px;border-style:solid;border-width:10px 9px 0;border-color:var(--ambar) transparent}
.balao b{display:block;font:600 13px "IBM Plex Mono";letter-spacing:.1em;text-transform:uppercase;color:var(--ambar);margin-bottom:2px}
.balao.fala{border-color:var(--halo);color:var(--tinta)} .balao.fala::after{border-top-color:var(--halo)} .balao.fala b{color:var(--halo)}
@media (max-width:600px){.balao{padding:10px 12px;font-size:16px}
  .balao::after{left:-9px;top:50%;bottom:auto;margin-top:-8px;border-width:8px 9px 8px 0;border-color:transparent var(--ambar)}}
```

## Gráficos de contexto

Desenhe o gráfico na largura em que ele aparece (sem escalar o SVG para baixo), com rótulos de eixo de 13 px no computador e 12 px no celular, título do eixo com a unidade (ex.: "velocidade relatada (nós)", "% dos registros"). Treino = contorno tracejado; período novo = barras hachuradas. A legenda é HTML com amostras gráficas reais:

```html
<p class="legenda"><span><svg width="26" height="16"><path d="M2,15V2H24V15" fill="none" stroke="#e6f6ff" stroke-width="1.6" stroke-dasharray="4 2.5"/></svg>treino</span>
<span><svg width="26" height="16"><rect x="2" y="2" width="22" height="14" fill="#e6f6ff" opacity=".45"/><path d="M2,3h22M2,7h22M2,11h22M2,15h22" stroke="#e6f6ff" stroke-width=".8"/></svg>últimos 7 dias</span></p>
```
```css
.legenda{display:flex;flex-wrap:wrap;gap:6px 18px;margin:6px 0 0;font-size:15px;color:var(--tinta)}
.legenda span{display:inline-flex;align-items:center;gap:8px}
```

## Bichos e estados

`img/bichos/{orca,dani,ilha}-{normal,feliz,pensa}.webp` têm fundo transparente e a base na mesma linha nos três estados (troque o `src` sem mexer na posição). Use `-fundo.webp` sobre fundos claros. `img/bichos/medidas.json` dá largura, altura e a linha de base de cada um. Estados: feliz = corpo arqueado, brilho e LED verde-água; pensa = cabeça baixa, contorno âmbar, "?" gravado. Use feliz no acerto, pensa no erro e na pista.

## Cena e mapa

A abertura é `img/cena-fundo.webp` (computador) ou `img/cena-fundo-cel.webp` (até 860 px de largura) com os bichos por cima, nas posições de `img/cena-lugares.json` (`x`, `y` do topo, `largura`, `altura`, `base` em pixels da imagem de fundo; escale tudo pela razão largura-mostrada / `largura`). O mapa é `img/mapa-fundo.webp` / `img/mapa-fundo-cel.webp` e os botões das 13 paradas vão nos centros de `img/mapa-paradas.json` (anel gravado com raio 26 px; o 13º, o projeto final, raio 34 px). Os nomes e profundidades (superfície, 200 m, 1000 m, 3000 m) entram em HTML ao lado das réguas.

## Ícones

`img/icones/*.svg`: 24 × 24, traço 1,75, `currentColor`. Use em 20–24 px. alvo (objetivo), banco (dados), tabela (features), pacote (empacotar), raio (serviço/latência), foguete (deploy), pulso (monitoramento), engrenagens (pipeline), lupa (avaliação), chave (segredos/acesso), balanca (equidade/custo), farol (observabilidade/alerta), estrela (projeto final/conquista).

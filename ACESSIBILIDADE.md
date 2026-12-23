# Acessibilidade · Orca.ml

Meta de trabalho: WCAG 2.2 nível AA. Isto não é uma declaração de conformidade: os testes automáticos não substituem testes com pessoas e com tecnologias assistivas, que ainda precisam ser feitos.

## O que é conferido a cada mudança

`testes/acessibilidade.mjs` (roda no CI) passa o axe-core (WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas) em todas as telas do jogo, da ementa, das aulas e da página 404, no computador (1280 × 900), no iPhone 13 e em 320 px, em português e inglês, com e sem animação. Também confere: rolagem lateral, alvos de pelo menos 24 px, contorno de foco visível, o link "‹ Code Fauna" no topo, os links de privacidade e termos e o contador comum em todas as páginas.

## Como o jogo foi pensado

- Tudo funciona pelo teclado: opções são rádios e caixas nativos (as etiquetas de acrílico são só o visual), a ordem usa botões Subir e Descer, as simulações usam controles deslizantes nativos (com o valor escrito ao lado e em `aria-valuetext`) e grupos de rádio.
- Nenhuma informação depende só de cor: acerto, erro, metas da simulação e decisões do projeto trazem texto e ícone ("cumprida", "não cumprida", ✓, ✕).
- O histograma tem legenda com amostra hachurada (a segunda série não é só outra cor), unidade escrita, rótulos de 12 px ou mais e uma tabela escondida com os mesmos números para leitores de tela.
- O código tem números de linha e as linhas em destaque são anunciadas como "em destaque"; blocos largos rolam dentro da própria caixa.
- Retornos e falas da Orca vão para uma região viva (`aria-live`); o foco vai para o título de cada etapa.
- Ajustes: texto maior, mais contraste, animações (respeita "reduzir movimento" do sistema) e sons, guardados no aparelho.
- As placas da Orca, da Dani e da Comandante Ilha são decorativas (escondidas dos leitores de tela); a cena do início tem descrição em texto.

Encontrou uma barreira? Abra uma issue contando a tela, o aparelho e a tecnologia assistiva.

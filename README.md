# Orca.ml

**From models to production.** Curso de MLOps e LLMOps grátis, jogando.

Na Estação Pelágica, modelos de IA cuidam de baleias, navios, sensores e da enfermaria. Com a Orca, a aprendiz Dani e a Comandante Ilha, você coloca esses modelos no ar e os mantém de pé: contrato e linha de base, dados sem vazamento, experimentos comparados com honestidade, registro e promoção, serviço em lote e em tempo real, shadow, canário e rollback, drift e rótulos atrasados, consistência de atributos, RAG, agentes com permissões, avaliação de LLMs, custo e resposta a incidentes.

- Jogo: https://yucavalcante.com/orca-ml/
- Ementa: https://yucavalcante.com/orca-ml/ementa/
- Aulas em texto: https://yucavalcante.com/orca-ml/aulas/

12 mundos em 4 atos, 36 missões e uma extra, sobre OpenTelemetry, que não conta para o certificado (a terceira de cada mundo é um incidente), 15 simulações determinísticas (limiar e fila de revisão, vazamento de dados, sementes e comparação pareada, capacidade e lote, canário binomial, alarme de drift por PSI, recuperação de RAG, roteamento e cache de LLM), revisão espaçada, "Já sei um pouco" por ato e um projeto final com nota por dimensão. Português e inglês. Certificado com código de validação pela conta da Code Fauna (mínimo: 36 missões e o projeto final aprovado). Carga horária: 15 horas.

## Estrutura

- `ferramentas/ato1.py` a `ato4.py` e `ferramentas/projeto_final.py`: o conteúdo (PT e EN). `python3 ferramentas/gerar_conteudo.py` escreve `conteudo/jogo.json`.
- `js/jogo/`: o jogo (módulos ES, sem dependências). `simulador.js` tem os modelos das simulações; `exercicios.js`, os tipos de exercício e os contextos (tabela, código, histograma…).
- `css/jogo.css`: a identidade visual (placas de acrílico gravadas, alumínio, azul-petróleo). Fontes locais em `fontes/`.
- `img/`: arte do jogo; `img/cena-lugares.json` e `img/mapa-paradas.json` dizem onde ficam as placas na cena e as paradas na descida.
- `ferramentas/gerar_pagina.py` (o `index.html`), `ferramentas/gerar_aulas.py` (`aulas/`), `scripts/gerar.py` (a ementa em `ementa/`, a partir de `conteudo/site.json`). Não edite o HTML gerado à mão.
- `supabase/esquema.sql`: tabela `progresso_mlops`, RLS e o cadastro do certificado (sigla ORC). Pode rodar de novo.

## Testes

```
python3 ferramentas/gerar_conteudo.py --conferir
python3 ferramentas/conferir_respostas.py
python3 ferramentas/gerar_pagina.py --conferir
python3 ferramentas/gerar_aulas.py --conferir
python3 scripts/gerar.py --conferir
node testes/simulador.mjs
npm install --no-save playwright axe-core
mkdir -p code-fauna/js && touch code-fauna/js/medicao.js   # o contador comum, vazio nos testes
python3 -m http.server 8765 &
node testes/jogo.mjs http://localhost:8765/
node testes/conta.mjs http://localhost:8765/
node testes/acessibilidade.mjs http://localhost:8765/
```

O CI (`.github/workflows/testes.yml`, check `conteudo`) roda tudo isso em todo push e pull request.

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Fontes sob a SIL Open Font License (`fontes/OFL.txt`). Nome e logo seguem a política de marca da Code Fauna. A Estação Pelágica, seus modelos e casos são fictícios.

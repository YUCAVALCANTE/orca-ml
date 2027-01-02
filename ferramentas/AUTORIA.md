# Autoria do conteúdo

- Cada ato é um arquivo Python (`ato1.py` a `ato4.py`) que monta as missões com os ajudantes de `conteudo.py`; o projeto final fica em `projeto_final.py`. as missões extras, que entraram depois e não contam para o certificado, ficam em `extras.py`. `gerar_conteudo.py` junta tudo em `conteudo/jogo.json` e confere a estrutura (12 mundos, 3 missões por mundo, a terceira um incidente).
- Toda missão tem abertura, ideia, palavras do caso, etapas, um caso novo (transferência), a regra para o diário e perguntas de revisão, em PT e EN.
- Simulação (`tipo: 'sim'`): `modelo`, `controles`, `inicial`, `dados`, `meta` e `solucao`. `node testes/simulador.mjs` exige que a configuração inicial falhe e que a solução cumpra a meta; `--mostrar` imprime os números.
- `conferir_respostas.py` confere o equilíbrio das alternativas certas (posição e tamanho) para a resposta não se entregar pela forma.
- Personagens: `orca` (guia), `dani` (aprendiz), `ilha` (Comandante Ilha, mentora de campo).

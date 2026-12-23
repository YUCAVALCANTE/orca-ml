# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo em português e mande um pull request para a `main`.
3. Missões ficam em `ferramentas/ato*.py` e o projeto final em `ferramentas/projeto_final.py`. Depois de editar, rode `python3 ferramentas/gerar_conteudo.py`, `python3 ferramentas/conferir_respostas.py`, `node testes/simulador.mjs`, `python3 ferramentas/gerar_pagina.py` e `python3 ferramentas/gerar_aulas.py`. Nunca edite `conteudo/jogo.json`, `index.html`, `ementa/index.html` ou `aulas/` à mão.
4. Rode os testes do README com a página servida localmente. O check `conteudo` do CI precisa passar.

Regras de conteúdo: todo texto em português e inglês; casos realistas e fictícios (nenhuma empresa ou pessoa real); cada exercício com duas dicas e a explicação de cada alternativa; números que fecham (as simulações são conferidas por `testes/simulador.mjs`: a configuração inicial não cumpre a meta e a solução cumpre); cor nunca como único sinal. O nível é de quem já treinou um modelo e quer colocá-lo em produção: sem superficialidade. O currículo segue o GDD do Orca.ml no hub da Code Fauna: mudanças de currículo começam lá.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.

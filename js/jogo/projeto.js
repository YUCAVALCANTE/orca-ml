// Orca.ml: projeto final. O Rota v4 no ar, do contrato ao incidente, decisão por decisão, diante da Comandante Ilha.
// Nota de 0 a 100 dividida em dimensões (com peso); cada decisão essencial pede pelo menos metade dos pontos dela;
// uma escolha crítica (que põe a operação em risco grave) reprova sozinha. Dá para refazer; vale a melhor nota aprovada.
// Aprovado, entra em missoes['projeto-final'] = { concluida, nota } (o banco confere no certificado).
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { orcaViva } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const maxDe = d => Math.max(...d.opcoes.map(o => o.pontos));

// Avaliação pura (também usada pelos testes): nota por dimensão, essenciais, críticas e aprovação
export function avaliarProjeto(P, escolhas) {
  const dims = (P.dimensoes || []).map(dm => {
    const ds = P.decisoes.filter(d => d.dimensao === dm.id);
    const max = ds.reduce((s, d) => s + maxDe(d), 0);
    const tem = ds.reduce((s, d) => s + d.opcoes[escolhas[P.decisoes.indexOf(d)]].pontos, 0);
    return { ...dm, pontos: max ? Math.round(tem / max * dm.peso) : 0 };
  });
  const nota = dims.length ? dims.reduce((s, d) => s + d.pontos, 0) : P.decisoes.reduce((s, d, k) => s + d.opcoes[escolhas[k]].pontos, 0);
  const criticas = P.decisoes.filter((d, k) => d.opcoes[escolhas[k]].critica);
  const essFalhas = (P.essenciais || []).map(id => P.decisoes.find(d => d.id === id)).filter(Boolean)
    .filter(d => d.opcoes[escolhas[P.decisoes.indexOf(d)]].pontos * 2 < maxDe(d));
  return { nota, dims, criticas, essFalhas, aprovado: nota >= P.minimo && !criticas.length && !essFalhas.length };
}

export function telaProjeto(C, raiz) {
  const P = C.projeto;
  if (totalFeitas(C) < C.ordem.length) { location.hash = '#/'; return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const vivo = orcaViva({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'lado-base' }, balao, vivo.el));
  const dizer = txt => limpar(balao).append(typeof txt === 'string' ? h('p', {}, txt) : rico(txt));
  const escolhas = [];
  const antes = idsGanhas(C, E.estado());
  const dimNome = id => tx((P.dimensoes || []).find(d => d.id === id)?.nome) || id;
  let i = -1;
  const focar = () => { F.corpo.querySelector('h1')?.focus({ preventScroll: true }); scrollTo({ top: 0 }); };

  function abertura() {
    F.progresso(0); F.contar(0, P.decisoes.length);
    const melhor = E.estado().missoes[P.id]?.nota;
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
      fala('ilha', rico(P.cenario)),
      h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), rico(P.como),
        P.dimensoes ? h('ul', { class: 'dim-lista' }, P.dimensoes.map(d => h('li', {}, h('b', {}, tx(d.nome)), ` · ${d.peso} ${L('pontos', 'points')}`))) : null),
      melhor ? h('p', { class: 'small' }, L(`Sua melhor nota aprovada até agora: ${melhor}.`, `Your best passing score so far: ${melhor}.`)) : null);
    dizer(L(`${P.decisoes.length} decisões, sem dicas. Aqui é você quem decide; eu só observo.`, `${P.decisoes.length} decisions, no hints. You decide here; I just watch.`));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn primario', onclick: () => { i = 0; decisao(); } }, L('Começar o projeto', 'Start the project')));
    focar();
  }

  function decisao() {
    F.progresso((i + 1) / (P.decisoes.length + 1)); F.contar(i + 1, P.decisoes.length);
    const d = P.decisoes[i];
    const x = montarExercicio({ tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes });
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${L('decisão', 'decision')} ${i + 1}/${P.decisoes.length} · ${tx(d.tema)} · ${dimNome(d.dimensao)}`),
      h('h1', { tabindex: '-1' }, tx(d.enunciado)), (d.contexto || []).map(contexto), x.el, aviso);
    if (escolhas[i] != null) { const r = F.corpo.querySelectorAll('input[type=radio]')[escolhas[i]]; if (r) r.checked = true; }
    dizer(L('Pense no que a Comandante Ilha vai perguntar: com que evidência, e o que acontece se der errado?', 'Think about what Commander Ilha will ask: on what evidence, and what happens if it goes wrong?'));
    limpar(F.botoes).append(
      i > 0 ? h('button', { type: 'button', class: 'btn', onclick: () => { i--; decisao(); } }, L('Voltar', 'Back')) : null,
      h('button', { type: 'button', class: 'btn primario', onclick: () => {
        const marcada = [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(r => r.checked);
        if (marcada < 0) { aviso.hidden = false; aviso.textContent = t('escolhaUma'); anunciar(t('escolhaUma')); return; }
        escolhas[i] = marcada;
        i++; i < P.decisoes.length ? decisao() : parecer();
      } }, i === P.decisoes.length - 1 ? L('Entregar o projeto', 'Hand in the project') : L('Registrar a decisão', 'Record the decision')));
    focar();
  }

  function parecer() {
    F.progresso(1); F.contar(P.decisoes.length, P.decisoes.length);
    const A = avaliarProjeto(P, escolhas);
    ev('resposta', { licao: 'projeto-final', acertou: A.aprovado, detalhe: `nota ${A.nota}${A.criticas.length ? ' critica' : ''}${A.essFalhas.length ? ' essencial' : ''}` });
    if (A.aprovado) {
      const m = E.missao(P.id);
      m.nota = Math.max(m.nota || 0, A.nota);
      E.concluirMissao(P.id);
      E.registrarAtividade(); E.salvar();
      som.fim(); vivo.reagir('feliz');
    } else { E.registrarAtividade(); E.salvar(); vivo.reagir('pensa'); }
    const novas = novasDesde(C, E.estado(), antes);
    const motivos = [];
    if (A.nota < P.minimo) motivos.push(L(`A nota ficou abaixo de ${P.minimo}.`, `The score is below ${P.minimo}.`));
    A.criticas.forEach(d => motivos.push(L(`Escolha crítica em “${tx(d.tema)}”: ela põe a operação em risco grave e reprova sozinha.`, `Critical choice in “${tx(d.tema)}”: it puts the operation at serious risk and fails on its own.`)));
    A.essFalhas.forEach(d => motivos.push(L(`“${tx(d.tema)}” é essencial e ficou com menos da metade dos pontos.`, `“${tx(d.tema)}” is essential and got less than half its points.`)));
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')),
      h('h1', { tabindex: '-1' }, A.aprovado ? L('A Comandante Ilha aprovou o Rota v4', 'Commander Ilha approved Rota v4') : L('A Comandante Ilha pediu ajustes', 'Commander Ilha asked for changes')),
      h('div', { class: `nota-placa ${A.aprovado ? 'ok' : 'nao'}` },
        h('p', { class: 'nota-num' }, h('b', {}, String(A.nota)), h('span', {}, L(` de 100 · mínimo ${P.minimo}`, ` out of 100 · minimum ${P.minimo}`))),
        h('p', { class: 'nota-est' }, h('span', { 'aria-hidden': 'true' }, A.aprovado ? '✓ ' : '✕ '), A.aprovado ? L('Aprovado', 'Passed') : L('Ainda não aprovado', 'Not passed yet')),
        h('ul', { class: 'dims' }, A.dims.map(d => {
          const barra = h('i'); barra.style.width = `${d.peso ? Math.round(d.pontos / d.peso * 100) : 0}%`;
          return h('li', {}, h('span', { class: 'dim-n' }, tx(d.nome)), h('span', { class: 'dim-trilho', 'aria-hidden': 'true' }, barra), h('span', { class: 'dim-v' }, `${d.pontos}/${d.peso}`));
        }))),
      motivos.length ? h('div', { class: 'retorno nao' }, h('p', { class: 'retorno-tit' }, L('Por que não passou', 'Why it did not pass')), h('ul', {}, motivos.map(m => h('li', {}, m)))) : null,
      avisoNovas(novas),
      h('h2', {}, L('O porquê de cada escolha', 'The reason behind each choice')),
      h('ol', { class: 'parecer' }, P.decisoes.map((d, k) => {
        const o = d.opcoes[escolhas[k]], mx = maxDe(d);
        const cls = o.critica ? 'critica' : o.pontos === mx ? 'cheio' : 'parcial';
        return h('li', { class: cls },
          h('p', { class: 'par-tit' }, h('span', { 'aria-hidden': 'true' }, o.critica ? '✕ ' : o.pontos === mx ? '✓ ' : '◐ '), `${tx(d.tema)} · ${dimNome(d.dimensao)} · ${o.pontos}/${mx}`,
            (P.essenciais || []).includes(d.id) ? h('span', { class: 'tag' }, L('essencial', 'essential')) : null,
            o.critica ? h('span', { class: 'tag alerta' }, L('crítica', 'critical')) : null),
          rico(o.texto, 'p', { class: 'par-esc' }), rico(o.porque));
      })));
    dizer(A.aprovado ? L('Contrato, dados honestos, promoção com evidência, implantação gradual e um plano para o incidente. É isso que mantém um modelo no ar.', 'Contract, honest data, evidence-based promotion, gradual rollout and an incident plan. That is what keeps a model live.')
      : L('Leia o porquê de cada escolha e refaça. Vale a melhor tentativa.', 'Read the reason behind each choice and redo it. Your best attempt counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn', onclick: () => { escolhas.length = 0; abertura(); } }, L('Refazer o projeto', 'Redo the project')),
      E.estado().missoes[P.id]?.concluida ? h('a', { class: 'btn primario', href: '#/certificado' }, t('certificado')) : null);
    focar();
    anunciar(`${F.corpo.querySelector('h1').textContent}. ${A.nota}/100`);
  }
  abertura();
}

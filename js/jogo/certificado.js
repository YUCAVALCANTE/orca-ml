// Orca.ml: certificado do curso (todas as missões jogáveis), com código de validação e QR pela base comum do hub
// (docs/certificados.md da Code Fauna: sigla ORC, emissão só para quem entrou e concluiu, conferida no banco).
// Sem conta, o certificado aparece sem código, com o aviso de que só o emitido pela conta é validável.
import { nomeMundo } from './nomes.js';
import { t, tx, L, getLang } from './i18n.js';
import { h, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { usuario, nomeUsuario, abrirConta, emitirCertificado, carregarAjudanteCert } from './conta.js';
import { calcularConquistas, selo } from './conquistas.js';
import { assinaturaIlha } from './diagramas.js';
import { icone } from './icones.js';

// O curso fecha com todas as missões e, se o conteúdo tiver projeto final, com ele aprovado (missoes['projeto-final'])
export const cursoCompleto = C => C.ordem.every(id => E.estado().missoes[id]?.concluida) && (!C.projeto || !!E.estado().missoes[C.projeto.id]?.concluida);
const dataLonga = ms => new Intl.DateTimeFormat(getLang() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));

// 36 missões: uns 5 min de leitura por missão (180) + 3 min por exercício (177) + 10 min por simulação (15) + projeto final (30) ≈ 14,9 h
export const CARGA_LOCAL = 15;

const MOTIVOS = {
  precisa_entrar: () => L('Entre com a sua conta Code Fauna para emitir o certificado com código de validação.', 'Sign in with your Code Fauna account to issue the certificate with a verification code.'),
  curso_incompleto: e => { const n = Math.max(1, (e.minimo || 0) - (e.feitos || 0)); return L(`A conta ainda mostra ${n} ${n === 1 ? 'missão' : 'missões'} por concluir. Se você acabou de terminar, espere alguns segundos e tente de novo.`, `Your account still shows ${n} ${n === 1 ? 'mission' : 'missions'} left. If you just finished, wait a few seconds and try again.`); },
  nome_invalido: () => L('O nome precisa ter de 2 a 80 caracteres.', 'The name must be 2 to 80 characters long.'),
  rede: () => L('Não deu para emitir agora. Tente de novo em instantes.', 'Could not issue it right now. Try again in a moment.'),
};

// o brasão gravado de cada convés (img/insignias/mundo-NN.svg); sem a imagem, o ícone de traço
const brasao = m => {
  const ico = icone(m.icone), img = h('img', { src: `img/insignias/mundo-${String(m.numero).padStart(2, '0')}.svg`, alt: '', width: 40, height: 40, decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(ico));
  return img;
};

export function telaCertificado(C, raiz) {
  const st = E.estado();
  const total = C.ordem.length;
  const feitas = C.ordem.filter(id => st.missoes[id]?.concluida).length;
  const voltar = h('a', { class: 'voltar', href: '#/' }, '← ', t('voltarEstante'));
  const titulo = L('Certificado', 'Certificate');

  const projetoFalta = C.projeto && !st.missoes[C.projeto.id]?.concluida;
  if (feitas === total && projetoFalta) {
    limpar(raiz).append(h('article', { class: 'pagina-cert envelope' }, voltar,
      h('p', { class: 'sobre' }, 'Orca.ml'), h('h1', { tabindex: '-1' }, titulo),
      h('p', { class: 'lead' }, L(`Você concluiu as ${total} missões. Falta o projeto final, aprovado com ${C.projeto.minimo} de 100 pontos.`, `You've completed all ${total} missions. The final project is left, passed with ${C.projeto.minimo} out of 100 points.`)),
      h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/projeto' }, L('Fazer o projeto final', 'Do the final project')))));
    return;
  }
  if (feitas < total) {
    limpar(raiz).append(h('article', { class: 'pagina-cert envelope' }, voltar,
      h('p', { class: 'sobre' }, 'Orca.ml'), h('h1', { tabindex: '-1' }, titulo),
      h('p', { class: 'lead' }, L(`Você concluiu ${feitas} de ${total} missões. O certificado sai quando as ${total} estiverem concluídas${C.projeto ? ' e o projeto final for aprovado' : ''}.`, `You have completed ${feitas} of ${total} missions. The certificate is available once all ${total} are complete${C.projeto ? ' and the final project is passed' : ''}.`)),
      h('p', { class: 'small' }, L('Com a conta Code Fauna, ele vem com um código e um QR code que qualquer pessoa pode conferir.', 'With a Code Fauna account, it comes with a code and a QR code anyone can verify.')),
      h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/' }, L('Seguir a jornada', 'Continue the journey')))));
    return;
  }

  const quando = Math.max(...[...C.ordem, ...(C.projeto ? [C.projeto.id] : [])].map(id => st.missoes[id].concluidaEm || Date.now()));
  const notaProjeto = C.projeto ? st.missoes[C.projeto.id]?.nota : null;
  const nomeAtual = () => (st.certificado?.nome || st.ajustes.nome?.trim() || nomeUsuario() || '').slice(0, 80);
  // o nome é escrito na própria placa: um campo gravado na linha do nome (e impresso como texto)
  const campo = h('input', { id: 'cert-nome', class: 'cert-nome-campo', type: 'text', maxlength: '80', autocomplete: 'name', value: nomeAtual(), placeholder: L('Escreva seu nome aqui', 'Write your name here') });
  const nomeImpresso = h('span', { class: 'cert-nome-impresso', 'aria-hidden': 'true' });
  const pintarNome = () => { nomeImpresso.textContent = campo.value.trim() || L('(seu nome)', '(your name)'); };
  campo.addEventListener('input', () => { E.ajustar('nome', campo.value.slice(0, 80)); pintarNome(); });
  const validacao = h('div', { class: 'cert-validacao', hidden: true });
  const status = h('div', { class: 'cert-status', 'aria-live': 'polite' });
  const carga = h('p', { class: 'cert-carga', hidden: true });

  function mostrarCodigo(cert) {
    limpar(validacao);
    const qr = h('div', { class: 'cert-qr' });
    if (cert.qr) {
      const doc = new DOMParser().parseFromString(cert.qr, 'image/svg+xml');
      if (doc.documentElement?.nodeName === 'svg') qr.append(document.importNode(doc.documentElement, true));
    }
    const url = cert.url || `https://yucavalcante.com/code-fauna/validar/?c=${encodeURIComponent(cert.codigo)}`;
    validacao.append(qr, h('div', {},
      h('p', { class: 'cert-codigo-rot' }, L('Código de validação', 'Verification code')),
      h('p', { class: 'cert-codigo' }, cert.codigo),
      h('p', { class: 'cert-verifique' }, L('Confira a autenticidade em', 'Verify at'), ' ', h('a', { href: url }, 'yucavalcante.com/code-fauna/validar/'))));
    validacao.hidden = false;
  }

  const emitir = h('button', { class: 'btn primario', type: 'button', onclick: async () => {
    emitir.disabled = true;
    limpar(status).append(h('p', {}, L('Emitindo…', 'Issuing…')));
    try {
      const cert = await emitirCertificado(campo.value.trim() || nomeAtual());
      st.certificado = { codigo: cert.codigo, nome: cert.nome, url: cert.url, qr: cert.qr, em: cert.emitido_em };
      E.salvar();
      campo.value = cert.nome || campo.value; pintarNome();
      mostrarCodigo(st.certificado);
      const ok = L('Certificado emitido.', 'Certificate issued.');
      limpar(status).append(h('p', { class: 'ok' }, ok));
      anunciar(`${ok} ${cert.codigo}`);
    } catch (e) {
      limpar(status).append(h('p', { class: 'erro' }, e.texto || (MOTIVOS[e.motivo] || MOTIVOS.rede)(e)),
        e.motivo === 'precisa_entrar' ? h('button', { class: 'btn secundario', type: 'button', onclick: () => abrirConta() }, L('Entrar com a conta Code Fauna', 'Sign in with your Code Fauna account')) : null);
    } finally { emitir.disabled = false; }
  } }, st.certificado?.codigo ? L('Emitir de novo com este nome (o código continua o mesmo)', 'Issue again with this name (same code)') : L('Emitir com código de validação', 'Issue with verification code'));

  // a conta fica fora da placa: é ela que dá o código e o QR
  const blocoConta = h('section', { class: 'cert-conta', 'aria-labelledby': 'cert-conta-t' },
    h('h2', { id: 'cert-conta-t' }, L('Código de validação', 'Verification code')),
    usuario()
      ? [h('p', {}, L(`O banco confere no progresso salvo na sua conta as ${total} missões${C.projeto ? ' e o projeto final' : ''} e grava um código único, com QR code. Para corrigir o nome, edite na placa e emita de novo (até 2 vezes, nos 7 dias depois da emissão): o código continua o mesmo.`, `The database checks your saved progress for all ${total} missions${C.projeto ? ' and the final project' : ''} and records a unique code, with a QR code. To fix the name, edit it on the plate and issue again (up to 2 times, within 7 days of issue): the code stays the same.`)),
        h('div', { class: 'acoes esq' }, emitir), status]
      : [h('p', {}, L('Sem conta, a placa pode ser impressa, mas não tem código: só a emitida pela conta pode ser conferida por outra pessoa.', 'Without an account, the plate can be printed but has no code: only one issued by the account can be verified by someone else.')),
        h('div', { class: 'acoes esq' }, h('button', { class: 'btn secundario', type: 'button', onclick: () => abrirConta() }, L('Entrar com a conta Code Fauna', 'Sign in with your Code Fauna account')))]);

  const conquistas = calcularConquistas(C, st).filter(c => c.ganha);
  const certificado = h('section', { class: 'certificado', 'aria-labelledby': 'cert-h' },
    h('span', { class: 'cert-canto c1', 'aria-hidden': 'true' }), h('span', { class: 'cert-canto c2', 'aria-hidden': 'true' }), h('span', { class: 'cert-canto c3', 'aria-hidden': 'true' }), h('span', { class: 'cert-canto c4', 'aria-hidden': 'true' }),
    h('p', { class: 'cert-marca' }, h('span', { class: 'cm-a' }, L('Estação Pelágica', 'Pelagic Station')), h('span', { class: 'cm-sep', 'aria-hidden': 'true' }, ' · '), h('span', { class: 'cm-b' }, 'Code Fauna · Orca.ml')),
    h('h2', { id: 'cert-h' }, L('Certificado de conclusão', 'Certificate of completion')),
    h('p', { class: 'cert-certifica' }, L('A Estação Pelágica certifica que', 'Pelagic Station certifies that')),
    h('p', { class: 'cert-nome' }, h('label', { for: 'cert-nome', class: 'visualmente-oculto' }, L('Nome no certificado (pode editar)', 'Name on the certificate (editable)')), campo, nomeImpresso),
    h('p', { class: 'cert-texto' },
      L(`concluiu as ${total} missões dos ${C.mundos.length} conveses de Orca.ml · MLOps e LLMOps${notaProjeto != null ? `, com o projeto final aprovado com ${notaProjeto} de 100` : ''}.`,
        `completed all ${total} missions across the ${C.mundos.length} decks of Orca.ml · MLOps and LLMOps${notaProjeto != null ? `, with the final project passed at ${notaProjeto} out of 100` : ''}.`)),
    // os 12 conveses como marcas gravadas (o tema de cada um fica para o leitor de tela e para quem passa o mouse)
    h('ul', { class: 'cert-labs cert-marcas', 'aria-label': L('Os doze conveses', 'The twelve decks') }, C.mundos.map(m => h('li', { title: tx(m.tema) },
      h('span', { class: 'cm-medalha', 'aria-hidden': 'true' }, brasao(m)), h('b', {}, String(m.numero).padStart(2, '0')), h('span', { class: 'cm-nome' }, nomeMundo(m.nome)),
      h('span', { class: 'visualmente-oculto' }, `: ${tx(m.tema)}`)))),
    // as insígnias em dois grupos com título: os quatro atos e as demais conquistas (o projeto fecha a fileira)
    conquistas.length ? h('div', { class: 'cert-insignias' }, [
      [L('Atos', 'Acts'), conquistas.filter(c => c.id.startsWith('ato'))],
      [L('Conquistas', 'Achievements'), [...conquistas.filter(c => !c.id.startsWith('ato') && c.id !== 'projeto'), ...conquistas.filter(c => c.id === 'projeto')]],
    ].filter(([, cs]) => cs.length).map(([rot, cs]) => h('div', { class: 'cert-grupo' }, h('p', { class: 'rot-gravado cert-grupo-t' }, rot),
      h('ul', { class: 'cert-selos', 'aria-label': rot }, cs.map(c => h('li', { class: c.id === 'projeto' ? 'cert-selo-projeto' : null }, selo(c, true), h('small', {}, String(L(c.nome.pt, c.nome.en)).split(',')[0]))))))) : null,
    h('div', { class: 'cert-pe' },
      h('div', { class: 'cert-data-bloco' }, h('p', { class: 'cert-data' }, dataLonga(quando)), carga),
      h('div', { class: 'cert-selo-est' }, h('img', { class: 'selo-estacao', src: 'img/selo-orca.svg', alt: '', width: 120, height: 120 })),
      h('div', { class: 'cert-assina' }, h('span', { class: 'cert-ilha-placa', 'aria-hidden': 'true' }, h('img', { class: 'cert-ilha cert-ilha-gravada', src: 'img/bichos/ilha-gravada.webp', alt: '', width: 360, height: 141 })), h('div', { class: 'cert-assina-tx' }, assinaturaIlha(), h('p', {}, L('Comandante Ilha', 'Commander Ilha')), h('small', {}, L('chefe de operações', 'head of operations'))))),
    validacao,
    h('p', { class: 'cert-nota' }, L('Orca.ml é um jogo gratuito e open source da Code Fauna. Este certificado registra a conclusão das atividades; não é um diploma nem acreditação profissional.', 'Orca.ml is a free, open-source Code Fauna game. This certificate records completion of the activities; it is not a diploma or professional accreditation.')),
    h('span', { class: 'cert-base', 'aria-hidden': 'true' }));

  pintarNome();
  if (st.certificado?.codigo) mostrarCodigo(st.certificado);
  // carga horária: a mesma tabela de todos os jogos, no ajudante do hub (só aparece se ele responder)
  // (se o hub ainda não tiver o Orca na tabela, vale a estimativa do próprio jogo: 15 horas)
  const mostrarCarga = hrs => { carga.textContent = L(`Carga horária: ${hrs} ${hrs === 1 ? 'hora' : 'horas'}`, `Workload: ${hrs} ${hrs === 1 ? 'hour' : 'hours'}`); carga.hidden = false; };
  mostrarCarga(CARGA_LOCAL);
  carregarAjudanteCert().then(CF => { const hrs = CF?.cargaHoraria?.('mlops'); if (hrs) mostrarCarga(hrs); }).catch(() => {});

  limpar(raiz).append(h('article', { class: 'pagina-cert envelope' }, voltar,
    h('p', { class: 'sobre' }, 'Orca.ml'), h('h1', { tabindex: '-1' }, titulo),
    h('p', { class: 'sub' }, L('Toque no nome gravado na placa para escrever o seu.', 'Tap the name engraved on the plate to write yours.')),
    certificado,
    h('div', { class: 'acoes esq cert-imprimir' }, h('button', { class: 'btn secundario', type: 'button', onclick: () => print() }, L('Imprimir ou salvar em PDF', 'Print or save as PDF'))),
    blocoConta));
}

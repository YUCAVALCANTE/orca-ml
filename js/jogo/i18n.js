// Orca.ml: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
const CHAVE_IDIOMA = 'code-fauna-idioma';
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l, guardar = false) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  if (guardar) { try { localStorage.setItem(CHAVE_IDIOMA, lang); } catch { /* sem armazenamento */ } }
}
// Idioma: ?lang= na URL, depois o escolhido em qualquer jogo da Code Fauna, depois o do navegador.
export function idiomaInicial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'pt') return q;
  try { const g = localStorage.getItem(CHAVE_IDIOMA); if (g === 'en' || g === 'pt') return g; } catch { /* nada */ }
  return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
}
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Curso de MLOps e LLMOps grátis · Orca.ml',
    voltarCf: 'Voltar para a Code Fauna', ajustes: 'Ajustes', fechar: 'Fechar', idioma: 'Idioma', inicio: 'Início',
    lead: 'Na Estação Pelágica, modelos de IA cuidam de baleias, navios, sensores e da enfermaria. Com a Orca, você coloca esses modelos no ar e os mantém de pé: contratos, dados, experimentos, registro, implantação gradual, monitoramento, RAG, agentes, avaliação de LLMs e incidentes, com simulações de verdade.',
    comecar: 'Começar a descida', continuar: 'Continuar', continuarMissao: 'Continuar: {m}', proximaMissao: 'Próxima missão:', primeiraVez: 'A primeira missão leva uns cinco minutos.',
    xp: 'XP', nivel: 'Nível', sequencia: 'Dias de estudo', meta: 'Meta da semana', metaDias: '{a} de {b} dias', semMeta: 'Definir meta',
    estante: 'A descida da estação', estanteTx: 'Doze conveses, do raso ao fundo, em quatro atos. Cada convés tem três missões; a terceira é um incidente. Ao concluir, a parada acende.',
    ato: 'Ato {n}', mundo: 'Convés {n}', missoesDe: '{a} de {b} missões', travado: 'Conclua o convés {n} para abrir', aberto: 'Aberto', completo: 'Completo',
    gavetas: 'Painel da estação', revisao: 'Revisão', revisaoTx: '{n} cartões para hoje', revisaoNada: 'Nada para hoje', diario: 'Diário de bordo', diarioTx: '{n}/{b} regras',
    conquistas: 'Conquistas', conquistasTx: '{a} de {b} insígnias', certificado: 'Certificado', certificadoTx: '{a} de {b} missões', jaSei: 'Já sei um pouco', jaSeiTx: 'Teste rápido por ato',
    projeto: 'Projeto final', projetoTx: 'Rota v4 do começo ao fim',
    sumario: 'Sumário', vaiSaber: 'Ao fim deste convés você sabe', desafioAto: 'Incidente', nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', pulada: 'Liberada pelo teste',
    jogar: 'Jogar', jogarDeNovo: 'Jogar de novo', retomar: 'Retomar', voltarEstante: 'Voltar à descida',
    passo: 'Passo {a} de {b}', verificar: 'Verificar', seguir: 'Seguir', pedirDica: 'Pedir dica', dicaN: 'Dica {a} de {b}', exemplo: 'Ver o raciocínio', comecarMissao: 'Começar a missão',
    certo: 'Isso!', quase: 'Quase', ainda: 'Ainda não', escolhaUma: 'Escolha uma opção antes de verificar.', escolhaAlgo: 'Marque pelo menos uma opção.', classifiqueTodos: 'Escolha um grupo para cada item.', preenchaTudo: 'Preencha todas as células.', digiteNumero: 'Escreva um número, como 12 ou 12,5.',
    certeza: 'Antes de verificar: quanta certeza você tem?', certeza1: 'Chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    calibrou: 'Você tinha certeza e acertou: confiança bem calibrada.', surpresa: 'Você tinha certeza e não era isso. Ótimo: é a surpresa que mais ensina.',
    casoNovo: 'Caso novo', casoNovoTx: 'Outro sistema, a mesma ideia. Tente sem ver o raciocínio.', regraDiario: 'Para o diário de bordo', ideia: 'A ideia', termos: 'Palavras do caso',
    fimTitulo: 'Missão concluída', fimXp: '+{n} XP', fimNivel: 'Domínio: {n}', nivel1: 'Reconhecer', nivel2: 'Aplicar', nivel3: 'Transferir',
    nivelExp1: 'Você usou o raciocínio pronto em alguma etapa. Volte depois e resolva sem ele para subir de domínio.', nivelExp2: 'Você resolveu as etapas sem ajuda. Jogue de novo errando no máximo uma pergunta e acerte o caso novo sem dica para chegar a Transferir.', nivelExp3: 'Você resolveu tudo e ainda levou a ideia para um caso novo.',
    proxima: 'Próxima missão', paraEstante: 'Voltar à descida', retomando: 'Você parou aqui da última vez.',
    ordemCima: 'Subir', ordemBaixo: 'Descer', posicao: 'posição {a} de {b}',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons', metricas: 'Métricas anônimas', metricasTx: 'Ajudam a descobrir onde as pessoas travam. Nada que você digita sai do aparelho.',
    apagar: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.', sim: 'Ligado', nao: 'Desligado', auto: 'Seguir o sistema',
    quemOrca: 'Orca, guia da estação', quemDani: 'Dani, aprendiz', quemIlha: 'Comandante Ilha, chefe de operações',
    rodape: 'Orca.ml faz parte da Code Fauna. Gratuito e open source.', privacidade: 'Privacidade', termosUso: 'Termos de uso', ementa: 'Ementa', codigo: 'Código no GitHub',
    erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.', semArmazenamento: 'Este navegador não deixa guardar o progresso. Dá para jogar, mas ele some ao fechar.',
    nivelNome1: 'Recruta da superfície', nivelNome2: 'Operador de convés', nivelNome3: 'Guardião dos dados', nivelNome4: 'Piloto de implantação', nivelNome5: 'Vigia do monitor', nivelNome6: 'Engenheiro de plataforma', nivelNome7: 'Comando da Pelágica', nivelNome8: 'Navegante do canário', nivelNome9: 'Guardião dos conveses', nivelNome10: 'Lenda da Pelágica',
  },
  en: {
    titulo: 'Free MLOps and LLMOps course · Orca.ml',
    voltarCf: 'Back to Code Fauna', ajustes: 'Settings', fechar: 'Close', idioma: 'Language', inicio: 'Home',
    lead: 'At Pelagic Station, AI models look after whales, ships, sensors and the infirmary. With Orca, you put those models into production and keep them standing: contracts, data, experiments, registry, gradual rollout, monitoring, RAG, agents, LLM evaluation and incidents, with real simulations.',
    comecar: 'Start the descent', continuar: 'Continue', continuarMissao: 'Continue: {m}', proximaMissao: 'Next mission:', primeiraVez: 'The first mission takes about five minutes.',
    xp: 'XP', nivel: 'Level', sequencia: 'Study days', meta: 'Weekly goal', metaDias: '{a} of {b} days', semMeta: 'Set a goal',
    estante: 'The station descent', estanteTx: 'Twelve decks, from shallow to deep, in four acts. Each deck has three missions; the third is an incident. When you finish, the stop lights up.',
    ato: 'Act {n}', mundo: 'Deck {n}', missoesDe: '{a} of {b} missions', travado: 'Finish deck {n} to open', aberto: 'Open', completo: 'Complete',
    gavetas: 'Station panel', revisao: 'Review', revisaoTx: '{n} cards for today', revisaoNada: 'Nothing for today', diario: 'Logbook', diarioTx: '{n}/{b} rules',
    conquistas: 'Achievements', conquistasTx: '{a} of {b} insignia', certificado: 'Certificate', certificadoTx: '{a} of {b} missions', jaSei: 'I know a bit', jaSeiTx: 'Quick test per act',
    projeto: 'Final project', projetoTx: 'Rota v4 from start to finish',
    sumario: 'Contents', vaiSaber: 'By the end of this deck you can', desafioAto: 'Incident', nova: 'New', emAndamento: 'In progress', concluida: 'Completed', pulada: 'Unlocked by the test',
    jogar: 'Play', jogarDeNovo: 'Play again', retomar: 'Resume', voltarEstante: 'Back to the descent',
    passo: 'Step {a} of {b}', verificar: 'Check', seguir: 'Continue', pedirDica: 'Get a hint', dicaN: 'Hint {a} of {b}', exemplo: 'See the reasoning', comecarMissao: 'Start the mission',
    certo: 'That\'s it!', quase: 'Almost', ainda: 'Not yet', escolhaUma: 'Pick an option before checking.', escolhaAlgo: 'Mark at least one option.', classifiqueTodos: 'Pick a group for each item.', preenchaTudo: 'Fill in every cell.', digiteNumero: 'Type a number, such as 12 or 12.5.',
    certeza: 'Before checking: how sure are you?', certeza1: 'Guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    calibrou: 'You were sure and you were right: well-calibrated confidence.', surpresa: 'You were sure and it wasn\'t that. Great: this is the surprise that teaches most.',
    casoNovo: 'New case', casoNovoTx: 'Another system, the same idea. Try without seeing the reasoning.', regraDiario: 'For the logbook', ideia: 'The idea', termos: 'Words in this case',
    fimTitulo: 'Mission complete', fimXp: '+{n} XP', fimNivel: 'Mastery: {n}', nivel1: 'Recognise', nivel2: 'Apply', nivel3: 'Transfer',
    nivelExp1: 'You used the ready-made reasoning in some step. Come back later and solve it without it to level up.', nivelExp2: 'You solved the steps without help. Play again with one wrong answer at most, and get the new case right without a hint to reach Transfer.', nivelExp3: 'You solved everything and carried the idea into a new case.',
    proxima: 'Next mission', paraEstante: 'Back to the descent', retomando: 'You stopped here last time.',
    ordemCima: 'Move up', ordemBaixo: 'Move down', posicao: 'position {a} of {b}',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: 'Sounds', metricas: 'Anonymous metrics', metricasTx: 'They help find where people get stuck. Nothing you type leaves your device.',
    apagar: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.', sim: 'On', nao: 'Off', auto: 'Follow the system',
    quemOrca: 'Orca, station guide', quemDani: 'Dani, apprentice', quemIlha: 'Commander Ilha, head of operations',
    rodape: 'Orca.ml is part of Code Fauna. Free and open source.', privacidade: 'Privacy', termosUso: 'Terms of use', ementa: 'Syllabus', codigo: 'Code on GitHub',
    erroCarregar: 'Could not open the game. Try reloading the page.', semArmazenamento: 'This browser won\'t let us save progress. You can play, but it is lost when you close it.',
    nivelNome1: 'Surface recruit', nivelNome2: 'Deck operator', nivelNome3: 'Data keeper', nivelNome4: 'Rollout pilot', nivelNome5: 'Monitor watch', nivelNome6: 'Platform engineer', nivelNome7: 'Pelagic command', nivelNome8: 'Canary navigator', nivelNome9: 'Keeper of the decks', nivelNome10: 'Pelagic legend',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, chave === 'mundo' && k === 'n' ? String(v).padStart(2, '0') : v);
  return s;
}

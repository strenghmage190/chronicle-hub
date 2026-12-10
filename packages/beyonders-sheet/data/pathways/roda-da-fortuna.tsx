import type { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const rodaDaFortunaData: PathwayData = {
    category: "Key of Light",
    pathway: "CAMINHO DA RODA DA FORTUNA",
    keyAttributes: "Inteligência e Destreza",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 10,
    pePorAvanço: 4,
    vontadeBonus: 1,
    sanidade: 6,
    description: "Em um universo regido por leis de causa e efeito, o Beyonder da Roda da Fortuna é aquele que encontra as rachaduras na lógica. Eles não invocam elementos; eles manipulam a própria probabilidade de um evento acontecer. Para um Monstro ou um Sortudo, a realidade é um cassino onde a casa nem sempre ganha. Eles são mestres do acaso, do infortúnio e da sincronicidade, capazes de transformar um tropeço em uma vitória improvável ou um sucesso inimigo em uma catástrofe absoluta.",
    domain: {
        description: "A magia da Sorte, do Tempo e da Causalidade. A Roda da Fortuna manipula as leis invisíveis que decidem o que acontece.",
        particulas: [
            { name: "Fatum", translation: "Destino", type: "Característica/Objeto", conceito: "A essência da causalidade pura.", exemplo: "Lex Fatum (Lei do Destino)." },
            { name: "Palin", translation: "Recomeçar", type: "Função", conceito: "O poder de forçar a repetição de um evento.", exemplo: "An Palin (Restaurar Reiniciando)." },
            { name: "Kairós", translation: "Momento Oportuno", type: "Função", conceito: "O tempo sagrado onde o improvável acontece.", exemplo: "Il Locus Kairós (Locus do Momento Oportuno)." }
        ]
    },
    mecanicaUnica: {
        titulo: "A MÃO DO DESTINO",
        recurso: {
            nome: "Mão Pré-Rolada",
            descricao: "Máximo: Rating de Sorte. Use 1 Sorte para substituir qualquer dado da mesa por um valor da sua mão.",
            calculoMaximo: "sorte"
        },
        habilidades: [
            {
                titulo: "Rating de Sorte",
                items: [
                    { nome: "Rating Padrão", desc: "1 (Seq 9), 2 (Seq 7), 3 (Seq 5), 4 (Seq 3), 5 (Seq 1)." },
                    { nome: "Tecer uma Coincidência", custo: "1 Sorte", desc: "Introduz um evento improvável mas plausível na cena (Ex: 'Encontrei a chave no chão')." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Monstro", bonus: "Vibração da Probabilidade. Sente o azar iminente; o Mestre avisa se uma ação específica trará desgraça antes de você agir.", burden: "Fome pela Aleatoriedade. Compulsão por riscos e jogos de azar. Se evitar situações de risco, sofre penalidades in concentração." },
        { seq: "8", nome: "Robô", bonus: "Processamento Estatístico. Vê as engrenagens da probabilidade em eventos mundanos; sabe o desfecho lógico sem rolar dados.", burden: "Perda da Espontaneidade. Em situações de caos/combate, perde a ação no primeiro turno para terminar de 'processar os dados'." },
        { seq: "7", nome: "Sortudo", bonus: "Reescrita Causal. Uma vez por cena, gaste 1 Sorte para trocar o resultado de qualquer rolagem (sua ou de aliado).", burden: "Dívida Cósmica. Manipular a sorte tem preço; o Mestre impõe um infortúnio narrativo logo após você beneficiar alguém." },
        { seq: "6", nome: "Sacerdote da Calamidade", bonus: "Zona de Calamidade. Em 10m, inimigos sofrem infortúnios automáticos; o erro é decretado como único resultado possível.", burden: "Farol do Infortúnio. Ímã de acidentes; objetos caem e pessoas tropeçam perto de você." },
        { seq: "5", nome: "Vencedor (Semideus)", bonus: "Checkpoint Causal. Uma vez por sessão, pode 'rebobinar' a cena para antes de uma falha e realizar um segundo take.", burden: "Ressonância do Karma. Toda reescrita gera uma 'dívida' que o Mestre cobrará mais tarde como evento inevitável." },
        { seq: "4", nome: "Mago do Infortúnio", bonus: "Golpe Predestinado. Seu próximo ataque ignora defesas/armaduras e acerta automaticamente.", burden: "Paranoia da Probabilidade. Vê padrões em tudo; suspeita que cada folha caindo é um ataque contra sua vida." },
        { seq: "3", nome: "Andarilho do Caos", bonus: "Vazio de Probabilidade. Em 10m, nenhuma rolagem é permitida; ações tornam-se Sucessos Moderados automáticos.", burden: "Corrosão da Intenção. Sua aura de anti-sorte distorce suas ações; cura pode virar dano 'decidido' pelo destino." },
        { seq: "2", nome: "Adivinho (Anjo)", bonus: "Redirecionamento de Azar. Se atingido por ataque letal, pode redirecionar o golpe de volta para o agressor.", burden: "Prisão do Oráculo. Vê todos os futuros possíveis e fica paralisado pela análise tática impossível." },
        { seq: "1", nome: "Cobra de Mercúrio", bonus: "Elo da Fatalidade. Uma vez por crônica, condena um alvo a um fim predestinado inevitável.", burden: "Devorador de Vontade. Suas decisões são apenas 'o resultado mais provável' exigido pelo fluxo do destino." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    sequences: {},
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-monstro",
  seqNum: 9,
  label: "O Monstro",
  focus: "Variáveis e Probabilidade",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "wf_core_9", label: "O Monstro", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Vibração da Probabilidade. Sente o azar iminente; o Mestre avisa se uma ação específica trará desgraça antes de você agir. Fardo: Fome pela Aleatoriedade. Compulsão por riscos e jogos de azar. Se evitar situações de risco, sofre penalidades em concentração.", dx: 0, dy: 0 },
    // RAMO 1: JOGADOR COMPULSIVO (NW)
    { id: "wf9-r1-1", label: "Aposta Alta", tier: "base", cost: 15, requires: ["wf_core_9"], description: "Dobra efeito da ação ou causa Estouro de Corrupção. Custo: 1 Ponto Sorte.", dx: -220, dy: -150 },
    { id: "wf9-r1-1a", label: "Rede Segurança", tier: "support", cost: 10, requires: ["wf9-r1-1"], description: "Não sofre danos físicos/mentais se a Aposta Alta falhar.", dx: -85, dy: -55 },
    { id: "wf9-r1-1b", label: "Sorte de Iniciante", tier: "support", cost: 10, requires: ["wf9-r1-1"], description: "Recupera Ponto de Sorte se vencer com múltiplos [S] orgânicos.", dx: 0, dy: -95 },
    { id: "wf9-r1-2", label: "Dado Viciado", tier: "base", cost: 15, requires: ["wf_core_9"], description: "Objeto ignora Estouro de Corrupção por uma cena. Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "wf9-r1-2a", label: "Foco no Acerto", tier: "support", cost: 10, requires: ["wf9-r1-2"], description: "Melhora resultados de [S]+[A]+[C] para [S]+[S]+[C].", dx: -85, dy: -55 },
    { id: "wf9-r1-2b", label: "Passar a Perna", tier: "support", cost: 10, requires: ["wf9-r1-2"], description: "Degrada críticos de arma inimiga para sucessos normais. Custo: 2 PE.", dx: 0, dy: -95 },

    // RAMO 2: SOBREVIVENTE (N)
    { id: "wf9-r2-1", label: "Passo de Chaplin", tier: "base", cost: 15, requires: ["wf_core_9"], description: "Inimigo sofre -2 dados no ataque via 'tropeço'. Custo: 1 PE.", dx: -10, dy: -225 },
    { id: "wf9-r2-1a", label: "Efeito Borboleta", tier: "support", cost: 10, requires: ["wf9-r2-1"], description: "Inimigo que erra deve testar Instinto ou fica Caído.", dx: -85, dy: -55 },
    { id: "wf9-r2-1b", label: "Sorte Contagiosa", tier: "support", cost: 10, requires: ["wf9-r2-1"], description: "Próximo aliado atacado também impõe -2 dados no inimigo.", dx: 0, dy: -95 },
    { id: "wf9-r2-2", label: "Cobert. Improvável", tier: "base", cost: 15, requires: ["wf_core_9"], description: "Ganha Cobertura Total em locais absurdos. Custo: 1 PE.", dx: 120, dy: -210 },
    { id: "wf9-r2-2a", label: "Posição Privileg.", tier: "support", cost: 10, requires: ["wf9-r2-2"], description: "Primeiro ataque de trás da cobertura ganha +2 Dados.", dx: -85, dy: -55 },
    { id: "wf9-r2-2b", label: "Troca Oportunid.", tier: "support", cost: 10, requires: ["wf9-r2-2"], description: "Move-se instantaneamente 5m ao sair da cobertura. Custo: 1 Sorte.", dx: 0, dy: -95 },

    // RAMO 3: LEITOR DO DESTINO (NE)
    { id: "wf9-r3-1", label: "Instinto Tesouro", tier: "base", cost: 15, requires: ["wf_core_9"], description: "Guia p/ caminho seguro e objeto de valor em 100m. Custo: 2 PE.", dx: 220, dy: -145 },
    { id: "wf9-r3-1a", label: "Brecha na Sorte", tier: "support", cost: 10, requires: ["wf9-r3-1"], description: "Abre fechaduras/portas secretas s/ rolos via 'Sorte'.", dx: -85, dy: -55 },
    { id: "wf9-r3-1b", label: "Valor Oculto", tier: "support", cost: 10, requires: ["wf9-r3-1"], description: "Artefato achado gera [S], [A] ou [C] p/ sua Mão.", dx: 0, dy: -95 },
    { id: "wf9-r3-2", label: "Sincronic. Tática", tier: "base", cost: 15, requires: ["wf_core_9"], description: "Sincroniza ações c/ aliado: +2 Dados e ignora 1 AR. Custo: 1 Sorte.", dx: 230, dy: 20 },
    { id: "wf9-r3-2a", label: "Eco da Vitória", tier: "support", cost: 10, requires: ["wf9-r3-2"], description: "Sucesso compartilhado recupera 2 PE p/ ambos.", dx: -85, dy: -55 },
    { id: "wf9-r3-2b", label: "Desastre Compart.", tier: "support", cost: 10, requires: ["wf9-r3-2"], description: "Falha de um inimigo impõe -2 dados no próximo inimigo. Custo: 2 PE.", dx: 0, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-robo",
  seqNum: 8,
  label: "O Robô",
  focus: "Cálculo e Precisão",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "wf_core_8", label: "O Robô", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Processamento Estatístico. Vê as engrenagens da probabilidade em eventos mundanos; sabe o desfecho lógico sem rolar dados. Fardo: Perda da Espontaneidade. Em situações de caos/combate, perde a ação no primeiro turno para terminar de 'processar os dados'.", dx: 0, dy: 0 },
    // RAMO 1: ALGORITMO LETAL (NW)
    { id: "wf8-r1-1", label: "Tiro Determinado", tier: "base", cost: 15, requires: ["wf_core_8"], description: "Usa Inteligência p/ ataque; ignora cobertura parcial. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "wf8-r1-1a", label: "Frequência Crític", tier: "support", cost: 10, requires: ["wf8-r1-1"], description: "Transforma [S] em [S]+[S] via cálculo. Custo: 1 Sorte.", dx: -85, dy: -55 },
    { id: "wf8-r1-1b", label: "Ricochete Geom.", tier: "support", cost: 10, requires: ["wf8-r1-1"], description: "Hit in ricochete ignora Cobertura Total; chance Atordoar.", dx: 0, dy: -95 },
    { id: "wf8-r1-2", label: "Intercept. Ciné.", tier: "base", cost: 15, requires: ["wf_core_8"], description: "Reação p/ cancelar mov/ataque inimigo (3m). Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "wf8-r1-2a", label: "Desarme Frio", tier: "support", cost: 10, requires: ["wf8-r1-2"], description: "Se houver [A], opta por desarmar em vez de dano total.", dx: -85, dy: -55 },
    { id: "wf8-r1-2b", label: "Passo do Autômato", tier: "support", cost: 10, requires: ["wf8-r1-2"], description: "Passo tático (1,5m) após interceptação s/ reações.", dx: 0, dy: -95 },

    // RAMO 2: TELA PRETA (N)
    { id: "wf8-r2-1", label: "Código Cripto.", tier: "base", cost: 15, requires: ["wf_core_8"], description: "Adversários sofrem -2 Dados p/ ler sua mente/aura.", dx: -10, dy: -225 },
    { id: "wf8-r2-1a", label: "Firewall Psíquico", tier: "support", cost: 10, requires: ["wf8-r2-1"], description: "Adiciona [S]+[S] da Mão à resistência mental. Custo: 1 Sorte.", dx: -85, dy: -55 },
    { id: "wf8-r2-1b", label: "Feedback de Ruído", tier: "support", cost: 10, requires: ["wf8-r2-1"], description: "Estouro de Corrupção do invasor mental causa 1d6 dano.", dx: 0, dy: -95 },
    { id: "wf8-r2-2", label: "Falsa Previsib.", tier: "base", cost: 15, requires: ["wf_core_8"], description: "Atrai ataque inimigo; erro dele gera 2 Pontos Sorte. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "wf8-r2-2a", label: "Fraqueza Armad.", tier: "support", cost: 10, requires: ["wf8-r2-2"], description: "Inimigo que erra perde Ação de Mov no próximo turno.", dx: -85, dy: -55 },
    { id: "wf8-r2-2b", label: "Calibragem Azar", tier: "support", cost: 10, requires: ["wf8-r2-2"], description: "Estouro do inimigo contra 'fraqueza' faz arma quebrar.", dx: 0, dy: -95 },

    // RAMO 3: CONSTRUTOR PARADOX (NE)
    { id: "wf8-r3-1", label: "Análise Sincron.", tier: "base", cost: 15, requires: ["wf_core_8"], description: "Dano no Alvo A causa 50% de dano no Alvo B (Mágico). Custo: 1 Sorte.", dx: 220, dy: -145 },
    { id: "wf8-r3-1a", label: "Sincron. Curativa", tier: "support", cost: 10, requires: ["wf8-r3-1"], description: "Cura no Alvo A regenera 50% no Alvo B.", dx: -85, dy: -55 },
    { id: "wf8-r3-1b", label: "Dissonância Azar", tier: "support", cost: 10, requires: ["wf8-r3-1"], description: "Estouro de Corrupção em um alvo propaga p/ o outro.", dx: 0, dy: -95 },
    { id: "wf8-r3-2", label: "Variável Oculta", tier: "base", cost: 15, requires: ["wf_core_8"], description: "Injeta [S] da Mão p/ consertar falha de aliado. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "wf8-r3-2a", label: "Variável Crítica", tier: "support", cost: 10, requires: ["wf8-r3-2"], description: "Usa [S]+[S] da Mão p/ transformar falha em Crítico.", dx: -85, dy: -55 },
    { id: "wf8-r3-2b", label: "Azar do Outro", tier: "support", cost: 10, requires: ["wf8-r3-2"], description: "Usa [C] da Mão p/ rebaixar Crítico inimigo p/ Sucesso.", dx: 0, dy: -95 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-sortudo",
  seqNum: 7,
  label: "O Sortudo",
  focus: "Milagres e Inversão",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "wf_core_7", label: "O Sortudo", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Reescrita Causal. Uma vez por cena, gaste 1 Sorte para trocar o resultado de qualquer rolagem (sua ou de aliado). Fardo: Dívida Cósmica. Manipular a sorte tem preço; o Mestre impõe um infortúnio logo após você beneficiar alguém.", dx: 0, dy: 0 },
    // RAMO 1: EFEITO BORBOLETA (NW)
    { id: "wf7-r1-1", label: "Cadarço Solto", tier: "base", cost: 15, requires: ["wf_core_7"], description: "Zera deslocamento inimigo se falhar Instinto DT4. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "wf7-r1-1a", label: "Foco Desastrado", tier: "support", cost: 10, requires: ["wf7-r1-1"], description: "Tropeço quebra concentração de feitiço/postura.", dx: -85, dy: -55 },
    { id: "wf7-r1-1b", label: "Escorregão Prop.", tier: "support", cost: 10, requires: ["wf7-r1-1"], description: "Recua 3m grátis se o inimigo tropeçar.", dx: 0, dy: -95 },
    { id: "wf7-r1-2", label: "Transferência Azar", tier: "base", cost: 15, requires: ["wf_core_7"], description: "Inverte Falha Crítica de aliado p/ Inimigo. Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "wf7-r1-2a", label: "Devolver Remet.", tier: "support", cost: 10, requires: ["wf7-r1-2"], description: "Dano reflexivo da falha no inimigo é Maximizado.", dx: -85, dy: -55 },
    { id: "wf7-r1-2b", label: "Apotando Alto", tier: "support", cost: 10, requires: ["wf7-r1-2"], description: "Reembolsa 1 Sorte se falha virar desastre catastrófico.", dx: 0, dy: -95 },

    // RAMO 2: BALÍSTICA ACASO (N)
    { id: "wf7-r2-1", label: "Tiro Cego", tier: "base", cost: 15, requires: ["wf_core_7"], description: "Ignora invisibilidade/cobertura via Espirit. Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "wf7-r2-1a", label: "Ricochete Múltipl", tier: "support", cost: 10, requires: ["wf7-r2-1"], description: "Bala atinge até +2 inimigos próximos do inicial.", dx: -85, dy: -55 },
    { id: "wf7-r2-1b", label: "Bala Perdida", tier: "support", cost: 10, requires: ["wf7-r2-1"], description: "Crítico recupera munição e gera 1 Ponto de Sorte.", dx: 0, dy: -95 },
    { id: "wf7-r2-2", label: "Furtiv. Descarada", tier: "base", cost: 15, requires: ["wf_core_7"], description: "Inimigos devem testar Vontade p/ te ver. Custo: 1 PE.", dx: 120, dy: -210 },
    { id: "wf7-r2-2a", label: "Passeio no Parque", tier: "support", cost: 10, requires: ["wf7-r2-2"], description: "Ignora terreno difícil e perigos (lava/espinhos).", dx: -85, dy: -55 },
    { id: "wf7-r2-2b", label: "Susto do Bobo", tier: "support", cost: 10, requires: ["wf7-r2-2"], description: "Acerto contra inimigo cego vira Ataque Surpresa (+3D).", dx: 0, dy: -95 },

    // RAMO 3: MILAGREIRO BOLSO (NE)
    { id: "wf7-r3-1", label: "Achados e Perdidos", tier: "base", cost: 15, requires: ["wf_core_7"], description: "Encontra item milagroso no bolso p/ situação. Custo: 1 Sorte.", dx: 220, dy: -145 },
    { id: "wf7-r3-1a", label: "Moeda da Vida", tier: "support", cost: 10, requires: ["wf7-r3-1"], description: "Estanca morte de aliado caído (4+ d6).", dx: -85, dy: -55 },
    { id: "wf7-r3-1b", label: "Suborno Destino", tier: "support", cost: 10, requires: ["wf7-r3-1"], description: "Vence desafio social mundano via 'achado VIP'.", dx: 0, dy: -95 },
    { id: "wf7-r3-2", label: "Palpite de Gênio", tier: "base", cost: 15, requires: ["wf_core_7"], description: "Chuta resposta técnica correta s/ rolo. Custo: 1 Sorte.", dx: 230, dy: 20 },
    { id: "wf7-r3-2a", label: "Blefe Especialista", tier: "support", cost: 10, requires: ["wf7-r3-2"], description: "Parece expert p/ qualquer um s/ ser do Paragon.", dx: -85, dy: -55 },
    { id: "wf7-r3-2b", label: "Intuição Desarme", tier: "support", cost: 10, requires: ["wf7-r3-2"], description: "Chuta botão/fio correto p/ desarmar Artefatos.", dx: 0, dy: -95 }
  ]
};

const SEQ6: Sequence = {
  id: "s6-sacerdote-calamidade",
  seqNum: 6,
  label: "Sacerdote da Calamidade",
  focus: "Epicentro da Tragédia",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "wf_core_6", label: "Sacerdote da Calamidade", tier: "core", cost: 0, requires: [], description: "Poder Inato: A Síndrome do Caos. Atrai acidentes leves ao redor, mas possui premonição inata que concede Vantagem Absoluta (+2 dados) para desviar de perigos ambientais.", dx: 0, dy: 0 },

    // RAMO 1: O EPICENTRO DA TRAGÉDIA
    { id: "wf6-r1-1", label: "Atração Ativa", tier: "base", cost: 15, requires: ["wf_core_6"], description: "Ação Principal | Custo: 3 PE. Eleva probabilidade de desastre em sua coordenada a 100%. Catástrofe (5x5m) atinge área; você faz Esquiva Automática para as bordas. Inimigos na área testam Destreza/Acrobacia (DT 3) ou sofrem 3d10 Dano Físico/Elemental e caem.", dx: -220, dy: -140 },
    { id: "wf6-r1-1a", label: "Desastre Móvel", tier: "support", cost: 10, requires: ["wf6-r1-1"], description: "Modificador | Custo: +2 PE. Desloca a catástrofe para ocorrer diretamente sobre um alvo a até 15 metros.", dx: -80, dy: -55 },
    { id: "wf6-r1-1b", label: "Chão Amaldiçoado", tier: "support", cost: 10, requires: ["wf6-r1-1"], description: "Modificador | Custo: +1 Ponto de Sorte. Transmuta a área afetada em Terreno Perigoso contínuo pelo resto do combate.", dx: -70, dy: 70 },
    { id: "wf6-r1-2", label: "Para-Raios Kármico", tier: "base", cost: 15, requires: ["wf_core_6"], description: "Reação Especial | Custo: 2 PE. Redireciona revés ambiental (queda de teto, falha de arma) contra um inimigo próximo.", dx: -130, dy: -230 },
    { id: "wf6-r1-2a", label: "Infortúnio Magnificado", tier: "support", cost: 10, requires: ["wf6-r1-2"], description: "Modificador | Custo: Descarte 1 [S] da Mão. O dano do revés ambiental redirecionado é Dobrado e reduz a Absorção (Armadura) do inimigo a zero por 1 rodada.", dx: -20, dy: -95 },
    { id: "wf6-r1-2b", label: "Ricochete do Azar", tier: "support", cost: 10, requires: ["wf6-r1-2"], description: "Modificador | Custo: +3 PE. O acidente redirecionado ricocheteia para atingir um segundo inimigo a até 3 metros.", dx: -90, dy: -20 },

    // RAMO 2: O FURACÃO MENTAL
    { id: "wf6-r2-1", label: "Tempestade Psíquica", tier: "base", cost: 15, requires: ["wf_core_6"], description: "Ação Principal | Custo: 4 PE. Pulso de energia espiritual em área de 10m de raio. Inimigos testam Vontade (DT 2) ou sofrem 1d8 Dano Psíquico (Sanidade) e Desorientado por 2 rodadas.", dx: -10, dy: -225 },
    { id: "wf6-r2-1a", label: "Vertigem Contagiosa", tier: "support", cost: 10, requires: ["wf6-r2-1"], description: "Modificador | Custo: +3 PE. Inimigos desorientados atacam aliados mais próximos com Ataques de Oportunidade se cruzarem seus flancos.", dx: 0, dy: -90 },
    { id: "wf6-r2-1b", label: "Dreno da Tempestade", tier: "support", cost: 10, requires: ["wf6-r2-1"], description: "Modificador | Custo: +1 Ponto de Sorte. Recupera 1 PE por inimigo desorientado no início do seu próximo turno.", dx: -80, dy: -35 },
    { id: "wf6-r2-2", label: "Efeito Bola de Neve", tier: "base", cost: 15, requires: ["wf_core_6"], description: "Passiva | Custo: 0 PE. Inimigo desorientado ou na Zona de Calamidade sofre 1d6 Dano de Contusão se falhar em ataque/magia.", dx: 120, dy: -210 },
    { id: "wf6-r2-2a", label: "Avalanche Letal", tier: "support", cost: 10, requires: ["wf6-r2-2"], description: "Modificador | Custo: +1 PE por ativação. O dano acumula a cada falha no mesmo combate: 1d6 na primeira, 2d6 na segunda, 3d6 na terceira.", dx: 85, dy: -45 },
    { id: "wf6-r2-2b", label: "Desespero Induzido", tier: "support", cost: 10, requires: ["wf6-r2-2"], description: "Modificador. Ao sofrer o dano da tropeçada, inimigo testa Vontade ou ganha a condição Amedrontado.", dx: 20, dy: -92 },

    // RAMO 3: O MAESTRO DAS PROBABILIDADES
    { id: "wf6-r3-1", label: "Profecia do Acidente", tier: "base", cost: 15, requires: ["wf_core_6"], description: "Ação Bônus | Custo: 2 PE + 1 Ponto de Sorte. Marca área invisível de 3x3m. Na rodada seguinte, causa 3d10 Dano Crítico de Cenário inesquivável a quem estiver nela.", dx: 230, dy: 20 },
    { id: "wf6-r3-1a", label: "Atraso do Carrasco", tier: "support", cost: 10, requires: ["wf6-r3-1"], description: "Modificador. Pode adiar a ativação do ponto por até 3 rodadas, detonando como Reação quando alguém pisar.", dx: 85, dy: -30 },
    { id: "wf6-r3-1b", label: "Ponto Cego Magnético", tier: "support", cost: 10, requires: ["wf6-r3-1"], description: "Modificador | Custo: Descarte 1 [A] da Mão. Inimigo sente atração pelo ponto marcado, considerando-o o abrigo mais seguro.", dx: 65, dy: -80 },
    { id: "wf6-r3-2", label: "Curto-Circuito Kármico", tier: "base", cost: 15, requires: ["wf_core_6"], description: "Ação Principal | Custo: 3 PE. Sabota arma ou foco inimigo (15m), aplicando Enguiçado por 1d3 rodadas. Ataques/magias usando o item falham automaticamente.", dx: 170, dy: 140 },
    { id: "wf6-r3-2a", label: "Detonação de Foco", tier: "support", cost: 10, requires: ["wf6-r3-2"], description: "Modificador | Custo: +3 PE. Foco explode, desarmando o inimigo e causando 2d8 Dano Mágico.", dx: 80, dy: -45 },
    { id: "wf6-r3-2b", label: "Contágio de Engrenagens", tier: "support", cost: 10, requires: ["wf6-r3-2"], description: "Modificador | Custo: +1 Ponto de Sorte. Se o portador interagir com escudo de aliado ou fugir, o enguiço se propaga pela retaguarda.", dx: 15, dy: -95 }
  ]
};

const SEQ5: Sequence = {
  id: "s5-vencedor",
  seqNum: 5,
  label: "O Vencedor",
  focus: "Poupança do Destino",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "wf_core_5", label: "O Vencedor", tier: "core", cost: 0, requires: [], description: "Poder Inato: A Roda Gira. A sua ascensão divina expande o limite do karma. O seu Traço Especial de Sorte aumenta permanentemente em +2, elevando a capacidade máxima da sua reserva de Pontos de Sorte.", dx: 0, dy: 0 },

    // RAMO 1: A POUPANÇA DO DESTINO
    { id: "wf5-r1-1", label: "Sacrifício Calculado", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Reação de Combate | Custo: 0 PE. Abaixa a guarda voluntariamente contra um ataque; ao receber o dano, adquire 1 Ponto de Sorte e saca face [S]+[S] na Mão do Destino.", dx: -220, dy: -140 },
    { id: "wf5-r1-1a", label: "Mitigação Cinematográfica", tier: "support", cost: 20, requires: ["wf5-r1-1"], description: "Modificador. O dano da agressão que você escolheu absorver é reduced pela metade.", dx: -80, dy: -55 },
    { id: "wf5-r1-1b", label: "Compartilhar o Azar", tier: "support", cost: 20, requires: ["wf5-r1-1"], description: "Modificador. Se um aliado sofrer dano leve, converte em Ponto de Sorte para você.", dx: -70, dy: 70 },
    { id: "wf5-r1-2", label: "Tropeço da Salvação", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Reação Especial | Custo: 3 PE + 1 Ponto de Sorte. Tropeço anula controle mental ou feitiço letal inimigo, quebrando a linha de visão.", dx: -130, dy: -230 },
    { id: "wf5-r1-2a", label: "Contra-Ataque do Chão", tier: "support", cost: 20, requires: ["wf5-r1-2"], description: "Modificador | Custo: Descarte 1 [S]. Ataque do chão com Vantagem Absoluta (+2 dados).", dx: -20, dy: -95 },
    { id: "wf5-r1-2b", label: "Reflexo Subconsciente", tier: "support", cost: 20, requires: ["wf5-r1-2"], description: "Modificador. Imunidade total a magias visuais inimigas (ex: petrificação ou ilusões ópticas).", dx: -90, dy: -20 },
    { id: "wf5-r1-3", label: "Ponto Cego do Universo", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Passiva/Bônus | Custo: 4 PE. Inimigos distantes ignoram você como alvo secundário irrelevante, permitindo mover-se ileso.", dx: -240, dy: -10 },
    { id: "wf5-r1-3a", label: "Erros de Julgamento", tier: "support", cost: 20, requires: ["wf5-r1-3"], description: "Modificador | Custo: +2 Pontos de Sorte. Bombardeios de área do Boss erram você e atingem zonas vazias.", dx: -85, dy: -50 },
    { id: "wf5-r1-3b", label: "Herdeiro Acidental", tier: "support", cost: 20, requires: ["wf5-r1-3"], description: "Modificador. Itens derrubados por mortos voam para seu bolso por coincidência geométrica.", dx: -60, dy: 80 },
    { id: "wf5-r1-4", label: "Charme do Fracasso", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Reação Especial | Custo: 3 PE. Falha ridícula faz inimigo perder ação da próxima rodada por choque cômico ou desdém.", dx: -50, dy: -180 },
    { id: "wf5-r1-4a", label: "Diplomacia do Idiota", tier: "support", cost: 20, requires: ["wf5-r1-4"], description: "Modificador | Custo: +2 PE. Fora de combate, gafe imperdoável vira Acerto Crítico de Diplomacia.", dx: -30, dy: -70 },
    { id: "wf5-r1-4b", label: "Queda Armadilha", tier: "support", cost: 20, requires: ["wf5-r1-4"], description: "Modificador | Custo: +1 Ponto de Sorte. Ataque do chão inflige Dano Furtivo Máximo no pescoço do inimigo.", dx: 40, dy: -60 },

    // RAMO 2: O PROFETA INTOCÁVEL
    { id: "wf5-r2-1", label: "Previsão Tática", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Livre (Início da Rodada) | Custo: 3 PE. Revela intenção do Chefe. Se ele mudar o alvo, sofre -3 dados na rolagem de acerto.", dx: -10, dy: -225 },
    { id: "wf5-r2-1a", label: "Desvio Precognitivo", tier: "support", cost: 20, requires: ["wf5-r2-1"], description: "Modificador. Esquiva aliada com Vantagem Absoluta (+2 dados) contra o ataque previsto.", dx: 0, dy: -90 },
    { id: "wf5-r2-1b", label: "Golpe Antecipado", tier: "support", cost: 20, requires: ["wf5-r2-1"], description: "Modificador | Custo: +2 Pontos de Sorte. Ataque físico com Dano Duplicado no Boss.", dx: -80, dy: -35 },
    { id: "wf5-r2-2", label: "Blefe da Intuição", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Ação Bônus | Custo: 4 PE. Inimigo desorientado sofre falha em sinapses e elege a pior decisão analítica.", dx: 120, dy: -210 },
    { id: "wf5-r2-2a", label: "Fuga para a Morte", tier: "support", cost: 20, requires: ["wf5-r2-2"], description: "Modificador | Custo: +1 Ponto de Sorte. Inimigo em fuga corre para beco sem saída ou parede de chamas.", dx: 85, dy: -45 },
    { id: "wf5-r2-2b", label: "Auto-Sabotagem Crítica", tier: "support", cost: 20, requires: ["wf5-r2-2"], description: "Modificador | Custo: +3 PE. Relíquias do inimigo explodem causando 2d8 dano kármico.", dx: 20, dy: -92 },
    { id: "wf5-r2-3", label: "Relógio do Caos", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Ação Completa | Custo: 6 PE. Evasão Absoluta DT 5. Se sustentar por 3 rds, reforços ou monstro neutro invadem a arena.", dx: 220, dy: -120 },
    { id: "wf5-r2-3a", label: "Finta Irritante", tier: "support", cost: 20, requires: ["wf5-r2-3"], description: "Modificador. Inimigos que erram seguidamente entram em Frenesi e perdem formação tática.", dx: 60, dy: -70 },
    { id: "wf5-r2-3b", label: "Ativação Acelerada", tier: "support", cost: 20, requires: ["wf5-r2-3"], description: "Modificador | Custo: +3 Pontos de Sorte. Reforços surgem na primeira rodada.", dx: 80, dy: -30 },
    { id: "wf5-r2-4", label: "Muralha Antiprofética", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Passiva/Reação | Custo: 4 PE. Tenta ler mente/fios do grupo e a magia implode em neblina de engrenagens.", dx: 60, dy: -180 },
    { id: "wf5-r2-4a", label: "Córneas Cegadas", tier: "support", cost: 20, requires: ["wf5-r2-4"], description: "Modificador | Custo: +1 Ponto de Sorte. Inimigo oráculo fica Cego e Desorientado por 2 rds.", dx: -20, dy: -70 },
    { id: "wf5-r2-4b", label: "Engodo Astrológico", tier: "support", cost: 20, requires: ["wf5-r2-4"], description: "Modificador. Inimigo crê em alvo fácil e zera sua Armadura/Aparo, avançando cego.", dx: 50, dy: -80 },

    // RAMO 3: O ARQUITETO DO LETARGO
    { id: "wf5-r3-1", label: "Herança da Calamidade", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Reação | Custo: 5 PE + 1 Ponto de Sorte. Itens derrubados por mortos voam para sua mão a até 30m sem gastar ações.", dx: 230, dy: 20 },
    { id: "wf5-r3-1a", label: "Testamento Kármico", tier: "support", cost: 20, requires: ["wf5-r3-1"], description: "Modificador | Custo: Descarte 1 [S] da Mão. Absorve Buff de morto ou cura 1d10 PV.", dx: 85, dy: -30 },
    { id: "wf5-r3-1b", label: "Ricochete do Saqueador", tier: "support", cost: 20, requires: ["wf5-r3-1"], description: "Modificador | Custo: +3 PE. Item arremessado atinge e perfura um inimigo no caminho.", dx: 65, dy: -80 },
    { id: "wf5-r3-2", label: "Maldição do Infortúnio", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Ação Principal | Custo: 5 PE + 1 Ponto de Sorte. Inimigo rola tudo com Desvantagem Absoluta por 3 rodadas.", dx: 170, dy: 140 },
    { id: "wf5-r3-2a", label: "Perigo Inerente", tier: "support", cost: 20, requires: ["wf5-r3-2"], description: "Modificador | Custo: +2 PE. Se errar sob efeito da maldição, sofre 2d8 Dano de Retaliação.", dx: 80, dy: -45 },
    { id: "wf5-r3-2b", label: "Sifão de Vantagem", tier: "support", cost: 20, requires: ["wf5-r3-2"], description: "Modificador | Custo: +1 Ponto de Sorte. Ganha 1 Sorte quando ele falha.", dx: 15, dy: -95 },
    { id: "wf5-r3-3", label: "Tempestade Psíquica: Letargo", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Ação Completa | Custo: 8 PE. Dano de 2d8 Psíquico e teste de Vigor DT 3 ou cai em Sono por 1d3 rodadas.", dx: 40, dy: 220 },
    { id: "wf5-r3-3a", label: "Calamidade Incubada", tier: "support", cost: 20, requires: ["wf5-r3-3"], description: "Modificador | Custo: +3 PE. Ataque que acordar o inimigo causa Dano Triplicado.", dx: -85, dy: -40 },
    { id: "wf5-r3-3b", label: "Vento Frio do Karma", tier: "support", cost: 20, requires: ["wf5-r3-3"], description: "Passiva. Aliados na área limpam pânico e recuperam 1 nível de Sanidade.", dx: 0, dy: -95 },
    { id: "wf5-r3-4", label: "Singularidade do Paradoxo", tier: "base", cost: 30, requires: ["wf_core_5"], description: "Reação Especial | Custo: 4 PE. Converte veneno/cegueira sofridos em cura 2d8 ou bônus de acerto.", dx: 130, dy: 220 },
    { id: "wf5-r3-4a", label: "Amplificação Kármica", tier: "support", cost: 20, requires: ["wf5-r3-4"], description: "Modificador | Custo: +2 Pontos de Sorte. Reflete debuff idêntico para o conjurador.", dx: 60, dy: -70 },
    { id: "wf5-r3-4b", label: "Projeção de Inversão", tier: "support", cost: 20, requires: ["wf5-r3-4"], description: "Modificador. Aplica a Singularidade para curar/proteger um aliado a até 5m.", dx: 80, dy: -30 }
  ]
};

const SEQ4: Sequence = {
  id: "s4-mago-infortuno",
  seqNum: 4,
  label: "Mago do Infortúnio",
  focus: "Epicentro do Apocalipse",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "wf_core_4", label: "O Mago do Infortúnio", tier: "core", cost: 0, requires: [], description: "Poder Inato: Golpe Predestinado. Seu próximo ataque ignora defesas/armaduras e acerta automaticamente. Fardo: Paranoia da Probabilidade. Vê padrões em tudo; suspeita que cada folha caindo é um ataque contra sua vida.", dx: 0, dy: 0 },

    // RAMO 1: O EPICENTRO DO APOCALIPSE
    { id: "wf4-r1-1", label: "Maldição do Infortúnio Letal", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Principal | Custo: 8 PE + 1 Ponto de Sorte. Marca Chefe (DT 3); arma dele tem 50% chance de estilhaçar contra si e magias são desviadas para os aliados dele.", dx: -220, dy: -140 },
    { id: "wf4-r1-1a", label: "Falha de Terreno", tier: "support", cost: 20, requires: ["wf4-r1-1"], description: "Modificador | Custo: +4 PE. Se o alvo se mover, sofre 3d10 Dano de Queda/Esmagamento.", dx: -80, dy: -55 },
    { id: "wf4-r1-1b", label: "Colapso das Mutações", tier: "support", cost: 20, requires: ["wf4-r1-1"], description: "Modificador. Curas viram ácido; invocações dele se rebelam e atacam o próprio Chefe.", dx: -70, dy: 70 },
    { id: "wf4-r1-2", label: "Campo de Infortúnio", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Completa | Custo: 10 PE + 2 Pontos de Sorte. Aura de 100-300m desativa críticos inimigos e eleva Falha Crítica de 1 a 3 no d10.", dx: -130, dy: -230 },
    { id: "wf4-r1-2a", label: "Isenção de Probabilidade", tier: "support", cost: 20, requires: ["wf4-r1-2"], description: "Modificador | Custo: Descarte 1 [S] da Mão. Aliados ganham imunidade à Aura e usam destroços como escudo.", dx: -20, dy: -95 },
    { id: "wf4-r1-2b", label: "Azar Amplificado", tier: "support", cost: 20, requires: ["wf4-r1-2"], description: "Modificador. Redireciona todo o azar da área exclusivamente para o Chefe.", dx: -90, dy: -20 },
    { id: "wf4-r1-3", label: "Atração de Calamidades", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ritual Rápido | Custo: 12 PE + 1 Ponto de Sorte. Atrai dragão, gigante ou aberração local para atacar o Chefe.", dx: -240, dy: -10 },
    { id: "wf4-r1-3a", label: "Desastre Meteorológico", tier: "support", cost: 20, requires: ["wf4-r1-3"], description: "Modificador | Custo: +4 PE. Tsunami, tempestade ou avalanche varre a região, destruindo vantagem geográfica.", dx: -85, dy: -50 },
    { id: "wf4-r1-3b", label: "Foco Cego", tier: "support", cost: 20, requires: ["wf4-r1-3"], description: "Modificador. Besta ou desastre foca inteiramente no Chefe, ignorando o seu grupo.", dx: -60, dy: 80 },
    { id: "wf4-r1-4", label: "Vício Causal", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Passiva/Reação | Custo: 3 PE. Ao sofrer acidente/maldição, inimigo perde Movimento ou Reação por 2 rodadas.", dx: -50, dy: -180 },
    { id: "wf4-r1-4a", label: "Espiral da Morte", tier: "support", cost: 20, requires: ["wf4-r1-4"], description: "Modificador | Custo: +2 Pontos de Sorte. Cada rodada sob perda de ação causa 1d8 Dano Contundente.", dx: -30, dy: -70 },
    { id: "wf4-r1-4b", label: "Roubar o Saldo", tier: "support", cost: 20, requires: ["wf4-r1-4"], description: "Passiva. Ganha 1 Ponto de Sorte para a reserva quando o alvo perde ação.", dx: 40, dy: -60 },
    { id: "wf4-r1-5", label: "Ressonância Residual", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Principal | Custo: 6 PE + 2 Pontos de Sorte. Desperta auras residuais que causam mutações nas armas ou criam tentáculos do chão.", dx: -180, dy: -100 },
    { id: "wf4-r1-5a", label: "Anomalia Direcionada", tier: "support", cost: 20, requires: ["wf4-r1-5"], description: "Modificador | Custo: Descarte 1 [S]. A relíquia do Chefe se aperta contra ele, reduzindo Agilidade a 0 e causando esmagamento.", dx: -90, dy: -40 },
    { id: "wf4-r1-5b", label: "Despertar do Abismo", tier: "support", cost: 20, requires: ["wf4-r1-5"], description: "Modificador | Custo: +4 PE. Tentáculo ou estátua divide a arena, agindo como Terreno Letal para inimigos.", dx: -100, dy: 20 },

    // RAMO 2: O BANCO DA PROVIDÊNCIA
    { id: "wf4-r2-1", label: "Bênção do Futuro", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Principal | Custo: 8 PE. Aliado ou si mesmo ganha Acertos Automáticos por 3 turnos. Ao fim, sofre Falhas Críticas por 10 min.", dx: -10, dy: -225 },
    { id: "wf4-r2-1a", label: "Agiota Cósmico", tier: "support", cost: 20, requires: ["wf4-r2-1"], description: "Modificador | Custo: +3 PE. Lança no Chefe: 1 turno de sorte (que você evade), seguido de 3 turnos de azar total.", dx: 0, dy: -90 },
    { id: "wf4-r2-1b", label: "Pagamento com Sangue", tier: "support", cost: 20, requires: ["wf4-r2-1"], description: "Modificador. Aliado pode pagar 30% da vida máxima para quitar a dívida kármica e anular o azar.", dx: -80, dy: -35 },
    { id: "wf4-r2-2", label: "Milagre Coletivo", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Completa | Custo: 10 PE + Sacrifício de 3 Sorte. Remove e purifica maldições, doenças e venenos de aliados em 50m.", dx: 120, dy: -210 },
    { id: "wf4-r2-2a", label: "Fenda da Cura", tier: "support", cost: 20, requires: ["wf4-r2-2"], description: "Modificador | Custo: +4 PE. Todos os aliados afetados recuperam metade do PV máximo.", dx: 85, dy: -45 },
    { id: "wf4-r2-2b", label: "Benção Seletiva", tier: "support", cost: 20, requires: ["wf4-r2-2"], description: "Modificador. Exclui o Chefe do milagre, mantendo-o doente e amaldiçoado.", dx: 20, dy: -92 },
    { id: "wf4-r2-3", label: "Toque de Ricciardo", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Livre/Ritual | Custo: 1 Ponto de Sorte. Declara objetivo hiper-específico que ocorre por coincidência física inexplicável.", dx: 220, dy: -120 },
    { id: "wf4-r2-3a", label: "Gatilho Preciso", tier: "support", cost: 20, requires: ["wf4-r2-3"], description: "Modificador. Ataque de aliado ignora 100% de armadura ou escudos divinos.", dx: 60, dy: -70 },
    { id: "wf4-r2-3b", label: "Pagamento Milagroso", tier: "support", cost: 20, requires: ["wf4-r2-3"], description: "Modificador | Custo: Descarte 1 [S]+[C]. Próximo golpe faz Boss cuspir item essencial engolido.", dx: 80, dy: -30 },
    { id: "wf4-r2-4", label: "Reembolso de Erro", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Reação Especial | Custo: 3 PE. Quando alguém falha sem sofrer dano letal, absorve probabilidade e ganha 1 Sorte.", dx: 60, dy: -180 },
    { id: "wf4-r2-4a", label: "Desperdício Sincro", tier: "support", cost: 20, requires: ["wf4-r2-4"], description: "Modificador | Custo: +2 PE. Inimigo que falhou perde a habilidade correspondente por 1d3 rodadas.", dx: -20, dy: -70 },
    { id: "wf4-r2-4b", label: "Saqueador de Milagres", tier: "support", cost: 20, requires: ["wf4-r2-4"], description: "Modificador | Custo: 2 Pontos de Sorte. Anula crítico do Boss e garante crítico ao aliado.", dx: 50, dy: -80 },
    { id: "wf4-r2-5", label: "Contrapeso do Destino", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Reação Especial | Custo: 5 PE + 1 Ponto de Sorte. Anula maldição de Semideus ou magia de morte súbita no ar.", dx: 180, dy: -120 },
    { id: "wf4-r2-5a", label: "Purificação em Área", tier: "support", cost: 20, requires: ["wf4-r2-5"], description: "Modificador | Custo: +3 Pontos de Sorte. Expande o contrapeso para a party inteira em 30m de raio.", dx: 80, dy: -40 },
    { id: "wf4-r2-5b", label: "Roubo Kármico", tier: "support", cost: 20, requires: ["wf4-r2-5"], description: "Modificador | Custo: +2 PE. Próxima magia do Chefe custa o dobro de PE, secando energia.", dx: 90, dy: 10 },

    // RAMO 3: O CORPO DE MERCÚRIO E A TEMPESTADE DE LOUCURA
    { id: "wf4-r3-1", label: "Tempestade da Loucura", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Principal | Custo: 8 PE + 1 Ponto de Sorte. Pulso 30m. Falha em Vontade DT 4 causa Frenesi e 2d10 dano psíquico.", dx: 230, dy: 20 },
    { id: "wf4-r3-1a", label: "Nevasca Paranoia", tier: "support", cost: 20, requires: ["wf4-r3-1"], description: "Modificador | Custo: +4 PE. Inimigos enlouquecidos atacam os próprios aliados com Dano Máximo por 1 rodada.", dx: 85, dy: -30 },
    { id: "wf4-r3-1b", label: "Destilação Calami.", tier: "support", cost: 20, requires: ["wf4-r3-1"], description: "Passiva. Caos inimigo permite alterar uma face de dado na Mão Pré-Rolada de graça.", dx: 65, dy: -80 },
    { id: "wf4-r3-2", label: "Estilo de Mercúrio", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Bônus | Custo: 5 PE. Vira metal líquido por 3 rds; imune a rastreamento/profecia, golpes ignoram 50% Absorção.", dx: 170, dy: 140 },
    { id: "wf4-r3-2a", label: "Dispersão Líquida", tier: "support", cost: 20, requires: ["wf4-r3-2"], description: "Reação | Custo: +3 PE. Diante de explosão letal, dissolve e remonta ileso a 5m de distância.", dx: 80, dy: -45 },
    { id: "wf4-r3-2b", label: "Mercúrio Envenenado", tier: "support", cost: 20, requires: ["wf4-r3-2"], description: "Passiva. Ataques desarmados ou toque causam envenenamento que reduz Força e Deslocamento.", dx: 15, dy: -95 },
    { id: "wf4-r3-3", label: "Venda do Destino", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Livre | Custo: 2 PE. Usa venda nos olhos; vê linhas de probabilidade. Imune a ilusões ópticas e petrificação.", dx: 40, dy: 220 },
    { id: "wf4-r3-3a", label: "Intuição de Golpe", tier: "support", cost: 20, requires: ["wf4-r3-3"], description: "Modificador | Custo: +1 Ponto de Sorte. Golpe Predestinado aplica-se a armas de fogo e magias longas.", dx: -85, dy: -40 },
    { id: "wf4-r3-3b", label: "Sensor de Fio", tier: "support", cost: 20, requires: ["wf4-r3-3"], description: "Reação. Ao detectar Chefe conjurando cura ou portal, corta fio no éter anulando a magia.", dx: 0, dy: -95 },
    { id: "wf4-r3-4", label: "Deslocamento Quânt.", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Reação Especial | Custo: 6 PE. Arma de ataque letal colapsa e estilhaça no vácuo por bug espacial.", dx: 130, dy: 220 },
    { id: "wf4-r3-4a", label: "Eco de Mercúrio", tier: "support", cost: 20, requires: ["wf4-r3-4"], description: "Modificador. Deixa miragem que faz Chefe perder ação do próximo turno esmurrando o nada.", dx: 60, dy: -70 },
    { id: "wf4-r3-4b", label: "Sifão de Movimento", tier: "support", cost: 20, requires: ["wf4-r3-4"], description: "Modificador | Custo: +2 Pontos de Sorte. Trava movimento inimigo e dá +1 Ação Bônus imediata.", dx: 80, dy: -30 },
    { id: "wf4-r3-5", label: "Serpente do Infinito", tier: "base", cost: 30, requires: ["wf_core_4"], description: "Ação Completa | Custo: 10 PE + 2 Sorte. Forma mítica loop fechado; imune a destino/mente/espaço, regenera PV.", dx: 100, dy: 180 },
    { id: "wf4-r3-5a", label: "Colapso das Eras", tier: "support", cost: 20, requires: ["wf4-r3-5"], description: "Modificador | Custo: +6 PE. Chuva de vidro cósmico e tentáculos de gravidade causam 8d6 Dano em 15m.", dx: 10, dy: -90 },
    { id: "wf4-r3-5b", label: "Girar a Roda", tier: "support", cost: 20, requires: ["wf4-r3-5"], description: "Reação | Custo: +3 PE. Re-rola teste de combate adicionando valor de Sorte atual nos dados.", dx: 70, dy: -40 }
  ]
};

const SEQ3: Sequence = {
  id: "s3-andarilho-caos",
  seqNum: 3,
  label: "O Andarilho do Caos",
  focus: "Guardião do Código",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "wf_core_3", label: "O Andarilho do Caos", tier: "core", cost: 0, requires: [], description: "Poder Inato: Vazio de Probabilidade. Em 10m, nenhuma rolagem é permitida; ações tornam-se Sucessos Moderados automáticos. Fardo: Corrosão da Intenção. Sua aura de anti-sorte distorce suas ações; cura pode virar dano.", dx: 0, dy: 0 },

    // RAMO 1: O GUARDIÃO DO CÓDIGO
    { id: "wf3-r1-1", label: "Quebra de Predestinação", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Reação Especial | Custo: 8 PE + 2 Pontos de Sorte. Ataque inimigo com Acerto Garantido ou Morte Inevitável perde acerto e rola com Desvantagem.", dx: -220, dy: -140 },
    { id: "wf3-r1-1a", label: "Desvio Absurdo", tier: "support", cost: 20, requires: ["wf3-r1-1"], description: "Modificador | Custo: +4 PE. Gira a magia em 180 graus; ela volta e atinge o próprio conjurador com dano total.", dx: -80, dy: -55 },
    { id: "wf3-r1-1b", label: "Bug do Destino", tier: "support", cost: 20, requires: ["wf3-r1-1"], description: "Modificador. Se a magia falhar, inimigo fica Atordoado por 1 rodada ao ver regra quebrada.", dx: -70, dy: 70 },
    { id: "wf3-r1-2", label: "Selar o Fio Louco", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Principal | Custo: 6 PE + 1 Símbolo. Sela passiva de ressurreição, aura ou dano mítico do Chefe pelas próximas rodadas.", dx: -130, dy: -230 },
    { id: "wf3-r1-2a", label: "Expurgo Kármico", tier: "support", cost: 20, requires: ["wf3-r1-2"], description: "Modificador | Custo: +1 Ponto de Sorte. Condensa a mecânica num cristal, podendo arremessá-la como granada depois.", dx: -20, dy: -95 },
    { id: "wf3-r1-2b", label: "Blindagem Proativa", tier: "support", cost: 20, requires: ["wf3-r1-2"], description: "Modificador. Sela evento trágico no destino do Tanque aliado, dando-lhe imunidade total ao elemento letal.", dx: -90, dy: -20 },
    { id: "wf3-r1-3", label: "Vazio de Probabilidade Móvel", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Bônus | Custo: 5 PE. Aura de 10m. Zera críticos e reduz todo dano inimigo ao mínimo matemático (ex: 3d10 vira 3 de dano).", dx: -240, dy: -10 },
    { id: "wf3-r1-3a", label: "Imunidade à Desordem", tier: "support", cost: 20, requires: ["wf3-r1-3"], description: "Modificador | Custo: +2 Pontos de Sorte. A aura não afeta aliados, permitindo-lhes rolar críticos normalmente.", dx: -85, dy: -50 },
    { id: "wf3-r1-3b", label: "Buraco Negro Estatístico", tier: "support", cost: 20, requires: ["wf3-r1-3"], description: "Modificador. Magias de alteração de sorte inimigas dentro da aura são engolidas, restaurando seu PE.", dx: -60, dy: 80 },
    { id: "wf3-r1-4", label: "Emaranhado de Destinos", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Principal | Custo: 8 PE. Interliga destinos de até 3 inimigos. Ações se confundem (curas e ataques desviam para alvos errados).", dx: -50, dy: -180 },
    { id: "wf3-r1-4a", label: "Simbiose Caótica", tier: "support", cost: 20, requires: ["wf3-r1-4"], description: "Modificador | Custo: +4 PE. Todo Dano Letal que um alvo sofrer é replicado como 50% de dano nos outros dois.", dx: -30, dy: -70 },
    { id: "wf3-r1-4b", label: "Desfazer Nó", tier: "support", cost: 20, requires: ["wf3-r1-4"], description: "Modificador. Se oráculos quebrarem a teia, elásticos cósmicos estouram causando 2d8 dano a eles.", dx: 40, dy: -60 },
    { id: "wf3-r1-5", label: "Evasão da Trama", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Reação Especial | Custo: 6 PE. Sai da realidade por 1 rodada diante de calamidade ou mutação inevitável da arena.", dx: -180, dy: 80 },
    { id: "wf3-r1-5a", label: "Deslizamento Kármico", tier: "support", cost: 20, requires: ["wf3-r1-5"], description: "Modificador | Custo: +2 Pontos de Sorte. O ataque evadido escorrega e atinge em cheio um lacaio de elite no seu lugar.", dx: -80, dy: 30 },
    { id: "wf3-r1-5b", label: "Resgate da Trama", tier: "support", cost: 20, requires: ["wf3-r1-5"], description: "Modificador. Puxa aliado adjacente junto para fora da realidade por 1 turno, salvando-o.", dx: -10, dy: 90 },

    // RAMO 2: O BATIZADOR DO ÉTER
    { id: "wf3-r2-1", label: "Batismo Espiritual", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Principal | Custo: 10 PE + 1 Ponto de Sorte. Toque dá reset na alma de aliado, limpando controle mental, loucura e sanidade a 100%.", dx: -10, dy: -225 },
    { id: "wf3-r2-1a", label: "Batismo Abissal", tier: "support", cost: 20, requires: ["wf3-r2-1"], description: "Modificador | Custo: +6 PE. Usado em demônios/mortos-vivos (DT 4 Vontade) causa 4d10 Dano Sagrado Indefensável.", dx: 0, dy: -90 },
    { id: "wf3-r2-1b", label: "Escudo Batismal", tier: "support", cost: 20, requires: ["wf3-r2-1"], description: "Passiva. Por 1 rodada, o alvo purificado fica imune a novas tentativas de controle mental ou mutação.", dx: -80, dy: -35 },
    { id: "wf3-r2-2", label: "Reboot Corporal", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Bônus | Custo: 5 PE. Zera condições físicas (veneno, petrificação, debuffs de atributos) em aliado. Não cura PV.", dx: 120, dy: -210 },
    { id: "wf3-r2-2a", label: "Reversão Contagiosa", tier: "support", cost: 20, requires: ["wf3-r2-2"], description: "Reação | Custo: +1 Ponto de Sorte. Expele a toxina de volta contra o Chefe que a conjurou.", dx: 85, dy: -45 },
    { id: "wf3-r2-2b", label: "Vigor Intacto", tier: "support", cost: 20, requires: ["wf3-r2-2"], description: "Modificador. Barra de fadiga/exaustão do aliado é zerada, permitindo lutar sem fadiga.", dx: 20, dy: -92 },
    { id: "wf3-r2-3", label: "Oração Atendida", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Livre | Custo: 8 PE. Atua via cordão da fé quando aliado ora seu nome, purificando-o a quilômetros de distância.", dx: 220, dy: -120 },
    { id: "wf3-r2-3a", label: "Desordem da Fé", tier: "support", cost: 20, requires: ["wf3-r2-3"], description: "Modificador | Custo: +2 Pontos de Sorte. Intercepta prece inimiga, causando dano psíquico no Chefe por feedback.", dx: 60, dy: -70 },
    { id: "wf3-r2-3b", label: "Salvação Milagrosa", tier: "support", cost: 20, requires: ["wf3-r2-3"], description: "Modificador. Envia erro místico: golpe letal que decapitaria aliado erra de forma cômica.", dx: 80, dy: -30 },
    { id: "wf3-r2-4", label: "Reverter o Cântico", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Reação Especial | Custo: 6 PE. Batiza feitiço de área/portal inimigo, forçando-o a retornar ao estado pré-conjurado.", dx: 60, dy: -180 },
    { id: "wf3-r2-4a", label: "Dissonância Memória", tier: "support", cost: 20, requires: ["wf3-r2-4"], description: "Modificador | Custo: +4 PE. Conjurador sofre amnésia seletiva e perde a magia por 1d3 rodadas.", dx: -20, dy: -70 },
    { id: "wf3-r2-4b", label: "Bug de Sobrecarga", tier: "support", cost: 20, requires: ["wf3-r2-4"], description: "Modificador. A magia implodida causa curto-circuito e explode na varinha do conjurador.", dx: 50, dy: -80 },
    { id: "wf3-r2-5", label: "Regressão à Origem", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Completa | Custo: 12 PE + Descarte 1 [S]+[C]. Reseta ficha do Chefe (fases, auras, escudos) para a forma do Turno 1.", dx: 180, dy: -120 },
    { id: "wf3-r2-5a", label: "Amnésia Combate", tier: "support", cost: 20, requires: ["wf3-r2-5"], description: "Modificador | Custo: +4 PE. Chefe esquece táticas e é forçado a repetir o exato ataque que fez no Turno 1.", dx: 80, dy: -40 },
    { id: "wf3-r2-5b", label: "Custo da Pureza", tier: "support", cost: 20, requires: ["wf3-r2-5"], description: "Modificador. Cada buff ou escudo extirpado pelo reset causa 2d8 Dano de Força Divina no alvo.", dx: 90, dy: 10 },

    // RAMO 3: A INCORPORAÇÃO DA LOUCURA
    { id: "wf3-r3-1", label: "Injeção de Desordem", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Principal | Custo: 8 PE + 1 Ponto de Sorte. Injeta desordem (DT 3 Vontade); Chefe sofre 3d10 Dano Psíquico e ataca aliado mais próximo.", dx: 230, dy: 20 },
    { id: "wf3-r3-1a", label: "Mutação Carnal", tier: "support", cost: 20, requires: ["wf3-r3-1"], description: "Modificador | Custo: +5 PE. Carne do Chefe deforma em olhos inúteis, zerando Armadura e dando Desvantagem nos ataques.", dx: 85, dy: -30 },
    { id: "wf3-r3-1b", label: "Contágio Caótico", tier: "support", cost: 20, requires: ["wf3-r3-1"], description: "Modificador | Custo: +2 Pontos de Sorte. Insanidade exala; lacaios a 5m são infectados pela fúria cega.", dx: 65, dy: -80 },
    { id: "wf3-r3-2", label: "Colapso Lógico", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Reação | Custo: 6 PE. Inverte efeito de cura/buff do Chefe: cura vira dano e buff de força vira Fraqueza Absoluta.", dx: 170, dy: 140 },
    { id: "wf3-r3-2a", label: "Curandeiro Assustado", tier: "support", cost: 20, requires: ["wf3-r3-2"], description: "Modificador. Clérigo inimigo que conjurou entra em pânico e zera ações no próximo turno.", dx: 80, dy: -45 },
    { id: "wf3-r3-2b", label: "Espelho do Caos", tier: "support", cost: 20, requires: ["wf3-r3-2"], description: "Modificador | Custo: +4 PE. Transfere o buff roubado do Chefe diretamente para o seu guerreiro aliado.", dx: 15, dy: -95 },
    { id: "wf3-r3-3", label: "Passos do Caos", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação de Movimento | Custo: 2 PE. Deslocamento vibra; ignora terreno/armadilhas e anula ataques de oportunidade inimigos.", dx: 40, dy: 220 },
    { id: "wf3-r3-3a", label: "Rastro Desorientador", tier: "support", cost: 20, requires: ["wf3-r3-3"], description: "Passiva. Inimigos que seguirem sua rota testam Vontade ou caem com vertigem espacial.", dx: -85, dy: -40 },
    { id: "wf3-r3-3b", label: "Investida Paradoxal", tier: "support", cost: 20, requires: ["wf3-r3-3"], description: "Modificador | Custo: +1 Ponto de Sorte. Ataque corporal após movimento vira Ataque Furtivo Impossível.", dx: 0, dy: -95 },
    { id: "wf3-r3-4", label: "Eco do Caos", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Passiva | Custo: 0 PE. Re-rolls inimigos viram Falhas Críticas e premonições causam 1d6 Dano Psíquico neles.", dx: 130, dy: 220 },
    { id: "wf3-r3-4a", label: "Dissonância de Mana", tier: "support", cost: 20, requires: ["wf3-r3-4"], description: "Modificador. Descarta feitiço divinatório que o inimigo tentou usar, bloqueando o slot de magia.", dx: 60, dy: -70 },
    { id: "wf3-r3-4b", label: "Roubo Possibilidade", tier: "support", cost: 20, requires: ["wf3-r3-4"], description: "Modificador. Copia a face positiva do dado do re-roll inimigo para sua Mão Pré-Rolada.", dx: 80, dy: -30 },
    { id: "wf3-r3-5", label: "Bifurcação do Destino", tier: "base", cost: 30, requires: ["wf_core_3"], description: "Ação Principal | Custo: 10 PE + 2 Pontos de Sorte. Chefe rola 1d4 para definir loucura: chorar, atacar sombra, bater em si ou atirar itens.", dx: 100, dy: 180 },
    { id: "wf3-r3-5a", label: "Travar na Loucura", tier: "support", cost: 20, requires: ["wf3-r3-5"], description: "Modificador | Custo: +3 PE. Se Chefe gastar resistência lendária, perde permanentemente magia principal.", dx: 10, dy: -90 },
    { id: "wf3-r3-5b", label: "Contágio de Prob.", tier: "support", cost: 20, requires: ["wf3-r3-5"], description: "Modificador. Aliados que curarem o Chefe Bifurcado rolam dados com Desvantagem Absoluta.", dx: 70, dy: -40 }
  ]
};

const SEQ2: Sequence = {
  id: "s2-adivinho",
  seqNum: 2,
  label: "O Adivinho",
  focus: "Voz da Providência",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "wf_core_2", label: "O Adivinho", tier: "core", cost: 0, requires: [], description: "Poder Inato: Redirecionamento de Azar. Se atingido por ataque letal, pode redirecionar o golpe de volta para o agressor. Maestria Arcana: PE pela metade.", dx: 0, dy: 0 },

    // RAMO 1: A VOZ DA PROVIDÊNCIA
    { id: "wf2-r1-1", label: "Profecia Concretizada", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Principal | Custo: 5 PE + 1 Ponto de Sorte. Dita regra (DT 4 Vontade): aplica Vulnerável por 2 rds ou Fraqueza por 3 rds.", dx: -220, dy: -140 },
    { id: "wf2-r1-1a", label: "Backlash Artefatos", tier: "support", cost: 20, requires: ["wf2-r1-1"], description: "Modificador | Custo: +3 PE. Alvo sofre 3d10 Dano Espiritual e fica Desarmado.", dx: -80, dy: -55 },
    { id: "wf2-r1-1b", label: "Falsa Profecia", tier: "support", cost: 20, requires: ["wf2-r1-1"], description: "Modificador | Custo: +1 Ponto de Sorte. Evitar a profecia causa 4d8 Dano Psíquico e Atordoado.", dx: -70, dy: 70 },
    { id: "wf2-r1-2", label: "Palavras do Infortúnio", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Principal | Custo: 6 PE + 2 Pontos de Sorte. Raio 100m: Seq 5- sofrem Morte Súbita; Chefes testam Vigor ou sofrem 6d10 Necrótico e zera Armadura.", dx: -130, dy: -230 },
    { id: "wf2-r1-2a", label: "Palavras da Fortuna", tier: "support", cost: 20, requires: ["wf2-r1-2"], description: "Modificador | Custo: +2 Pontos de Sorte. Em vez de dano, cura 4d10 PV de aliados e recupera 1 Sanidade.", dx: -20, dy: -95 },
    { id: "wf2-r1-2b", label: "Infortúnio Específico", tier: "support", cost: 20, requires: ["wf2-r1-2"], description: "Modificador | Custo: +2 PE. Concentra em alvo único: dano sobe para 8d10 Irredutível e Sangramento Mítico.", dx: -90, dy: -20 },
    { id: "wf2-r1-3", label: "Revelação do Rio", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Livre | Custo: 3 PE. Próximo ataque/magia de aliado ganha Acerto Automático e rola dano duas vezes, pegando melhor.", dx: -240, dy: -10 },
    { id: "wf2-r1-3a", label: "Interpretação Punitiva", tier: "support", cost: 20, requires: ["wf2-r1-3"], description: "Reação | Custo: +2 PE. Anula divinação/oráculo inimigo e causa 3d8 Dano Psíquico nele.", dx: -85, dy: -50 },
    { id: "wf2-r1-3b", label: "Rota Segura", tier: "support", cost: 20, requires: ["wf2-r1-3"], description: "Modificador. Aliado ignora terrenos letais, auras de fogo e ataques de oportunidade durante movimento.", dx: -60, dy: 80 },
    { id: "wf2-r1-4", label: "Injeção Astral", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Completa | Custo: 5 PE. Alcance 10km, ignora paredes. Alvo testa Inteligência ou sofre 4d10 Dano Psíquico e zera ação principal.", dx: -50, dy: -180 },
    { id: "wf2-r1-4a", label: "Paralisia Paranoica", tier: "support", cost: 20, requires: ["wf2-r1-4"], description: "Modificador | Custo: +1 Ponto de Sorte. Alvo recusa curas ou suporte do clérigo aliado por paranoia.", dx: -30, dy: -70 },
    { id: "wf2-r1-4b", label: "Hemorragia Interna", tier: "support", cost: 20, requires: ["wf2-r1-4"], description: "Modificador | Custo: +3 PE. Causa 3d10 Dano Perfurante extra e reduz permanentemente o Vigor em 1.", dx: 40, dy: -60 },

    // RAMO 2: O CORPO DE MERCÚRIO
    { id: "wf2-r2-1", label: "Imunidade de Mercúrio", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Reação Automática | Custo: 4 PE + 2 Pontos de Sorte. Ao receber dano letal, corpo vira mercúrio por 3 rodadas; 100% imune a todos os danos.", dx: -10, dy: -225 },
    { id: "wf2-r2-1a", label: "Absorção Frequência", tier: "support", cost: 20, requires: ["wf2-r2-1"], description: "Modificador. Ataques inimigos contra você falham e curam 1d8 PVs.", dx: 0, dy: -90 },
    { id: "wf2-r2-1b", label: "Expulsão Tóxica", tier: "support", cost: 20, requires: ["wf2-r2-1"], description: "Modificador | Custo: +3 PE. Fim da imunidade explode mercúrio causando 4d6 Dano de Ácido em 5m.", dx: -80, dy: -35 },
    { id: "wf2-r2-2", label: "Passo Ouroboros", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Bônus | Custo: 2 PE. Deslocamento dobrado (+10m), atravessa muros e inimigos. Alvos tocados sofrem 2d8 Dano Gelo e Lento.", dx: 120, dy: -210 },
    { id: "wf2-r2-2a", label: "Rastro Escorregadio", tier: "support", cost: 20, requires: ["wf2-r2-2"], description: "Passiva | Custo: +2 PE. Rastro de mercúrio faz inimigos escorregarem, ficando Caídos e sem movimento.", dx: 85, dy: -45 },
    { id: "wf2-r2-2b", label: "Evasão Perfeita", tier: "support", cost: 20, requires: ["wf2-r2-2"], description: "Reação. Ao ser cercado, teletransporta-se de volta para a posição inicial do turno.", dx: 20, dy: -92 },
    { id: "wf2-r2-3", label: "Rejeição da Corrupção", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Passiva Absoluta | Custo: 0 PE. Imunidade permanente a controle mental, charme, hipnose, paralisia e mutações.", dx: 220, dy: -120 },
    { id: "wf2-r2-3a", label: "Rebote Purificador", tier: "support", cost: 20, requires: ["wf2-r2-3"], description: "Modificador | Custo: +1 Ponto de Sorte. Reflete feitiço de controle mental diretamente para o conjurador.", dx: 60, dy: -70 },
    { id: "wf2-r2-3b", label: "Purificar em Área", tier: "support", cost: 20, requires: ["wf2-r2-3"], description: "Ação Principal | Custo: +4 PE. Dissipa fumaça, venenos e silêncio em raio de 10m de aliados.", dx: 80, dy: -30 },
    { id: "wf2-r2-4", label: "Desvio da Enchente", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Reação | Custo: 5 PE + 1 Ponto de Sorte. Ao disparar magia suprema em área do Chefe, teleporta a party para fora do raio.", dx: 60, dy: -180 },
    { id: "wf2-r2-4a", label: "Afogamento Inimigo", tier: "support", cost: 20, requires: ["wf2-r2-4"], description: "Modificador | Custo: Descarte 1 [S]. Teleporta generais inimigos para o epicentro da explosão do próprio Chefe.", dx: -20, dy: -70 },
    { id: "wf2-r2-4b", label: "Pouso Preparado", tier: "support", cost: 20, requires: ["wf2-r2-4"], description: "Modificador. Aliados teleportados ganham 1 Ataque Corpo-a-Corpo livre e imediato contra o Chefe.", dx: 50, dy: -80 },

    // RAMO 3: O LABIRINTO DE DECISÕES
    { id: "wf2-r3-1", label: "Encruzilhada Kármica", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Principal | Custo: 6 PE. Impõe dilema (DT 4 Vontade): Chefe escolhe sofrer 4d10 Dano Físico ou perder a Ação Principal.", dx: 230, dy: 20 },
    { id: "wf2-r3-1a", label: "Preço do Dano", tier: "support", cost: 20, requires: ["wf2-r3-1"], description: "Modificador. Se o Mestre escolher pular turno, você recupera 2 Pontos de Sorte na reserva.", dx: 85, dy: -30 },
    { id: "wf2-r3-1b", label: "Ilusão da Escolha", tier: "support", cost: 20, requires: ["wf2-r3-1"], description: "Modificador | Custo: +4 PE. Ambas as escolhas aplicam adicionalmente a condição Silenciado.", dx: 65, dy: -80 },
    { id: "wf2-r3-2", label: "Bug da Causalidade", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Bônus | Custo: 3 PE + 1 Ponto de Sorte. Trava buff ativo no inimigo (regeneração, voo, escudo) por 3 rodadas.", dx: 170, dy: 140 },
    { id: "wf2-r3-2a", label: "Loophole Doloroso", tier: "support", cost: 20, requires: ["wf2-r3-2"], description: "Modificador | Custo: +2 PE. Se inimigo tentar usar a habilidade bugada, sofre 2d10 Dano Espiritual.", dx: 80, dy: -45 },
    { id: "wf2-r3-2b", label: "Cópia da Lei", tier: "support", cost: 20, requires: ["wf2-r3-2"], description: "Modificador. Usurpa a lei: você ganha a regeneração, voo ou escudo desativados no inimigo.", dx: 15, dy: -95 },
    { id: "wf2-r3-3", label: "Roubo da Providência", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Principal | Custo: 6 PE. Extrai a sorte do Chefe (DT 4 Vontade); ele perde buffs e rola c/ Desvantagem; aliado ganha +3 dados e +4 AR.", dx: 40, dy: 220 },
    { id: "wf2-r3-3a", label: "Agonia do Azar", tier: "support", cost: 20, requires: ["wf2-r3-3"], description: "Modificador | Custo: +4 PE. Arrancar sorte causa 3d8 Dano Necrótico Cármico instantâneo na alma do alvo.", dx: -85, dy: -40 },
    { id: "wf2-r3-3b", label: "Pagamento Juros", tier: "support", cost: 20, requires: ["wf2-r3-3"], description: "Modificador | Custo: Descarte 1 [S]+[C]. Se aliado bufrado der crítico, dano dobra e você recupera 1 Sorte.", dx: 0, dy: -95 },
    { id: "wf2-r3-4", label: "Revelação Enlouquecedora", tier: "base", cost: 30, requires: ["wf_core_2"], description: "Ação Principal | Custo: 8 PE + 1 Ponto de Sorte. Injeta Verdade Cósmica (DT 4 Inteligência); causa 5d10 Dano Psíquico e Confuso por 1d3 rds.", dx: 130, dy: 220 },
    { id: "wf2-r3-4a", label: "Sobrecarga Lobotomia", tier: "support", cost: 20, requires: ["wf2-r3-4"], description: "Modificador | Custo: +4 PE. Se o inimigo falhar crítico, fica Silenciado e Amedrontado permanentemente.", dx: 60, dy: -70 },
    { id: "wf2-r3-4b", label: "Fragmentação Epifania", tier: "support", cost: 20, requires: ["wf2-r3-4"], description: "Modificador | Custo: +2 Pontos de Sorte. Lacaios a até 5m do alvo sofrem 2d10 Dano Psíquico e pushback 3m.", dx: 80, dy: -30 }
  ]
};

const SEQ1: Sequence = {
  id: "s1-cobra-mercurio",
  seqNum: 1,
  label: "O Cobra de Mercúrio",
  focus: "Administrador do Tempo",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "h_core_1", label: "A Cobra de Mercúrio", tier: "core", cost: 0, requires: [], description: "Poder Inato: O Embrião de Ouroboros. Ao sofrer morte inevitável, regride a embrião indestrutível; PV/Sanidade resetados a 100%. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O ADMINISTRADOR DO TEMPO
    { id: "wf1-r1-1", label: "Autoridade de Salvar", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Livre | Custo: 10 PE + 2 Pontos de Sorte. Cria Save State de vida, recursos e posições de aliados. Dura 30 rodadas.", dx: -220, dy: -140 },
    { id: "wf1-r1-1a", label: "Salvar Inimigo", tier: "support", cost: 35, requires: ["wf1-r1-1"], description: "Modificador | Custo: +4 PE. Salva o pior estado do Chefe (envenenado, cego) para carregar posteriormente no combate.", dx: -80, dy: -55 },
    { id: "wf1-r1-1b", label: "Memória do Save", tier: "support", cost: 35, requires: ["wf1-r1-1"], description: "Passiva. Aliados retêm memória do massacre futuro, ganhando Vantagem Absoluta contra a armadilha do Mestre.", dx: -70, dy: 70 },
    { id: "wf1-r1-2", label: "Reboot do Destino", tier: "base", cost: 50, requires: ["h_core_1"], description: "Reação Especial | Custo: 12 PE + 4 Pontos de Sorte. Carrega Save State anterior, ressuscitando aliados e emendando cenário.", dx: -130, dy: -230 },
    { id: "wf1-r1-2a", label: "Reboot Ofensivo", tier: "support", cost: 35, requires: ["wf1-r1-2"], description: "Modificador | Custo: +5 PE. Retrocede inimigo para o estágio de 'ainda não invocado' ou 'não transformado' (DT 5).", dx: -20, dy: -95 },
    { id: "wf1-r1-2b", label: "Preservar Sorte", tier: "support", cost: 35, requires: ["wf1-r1-2"], description: "Passiva. Pontos de Sorte e dados coletados no futuro apagado são mantidos nos depósitos da sua ficha.", dx: -90, dy: -20 },
    { id: "wf1-r1-3", label: "Autoridade Selecionar", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Principal | Custo: 8 PE + Descarte 1 [S]+[C]. Lenta afluentes do Rio do Destino; obriga Mestre a usar a pior ação da ficha.", dx: -240, dy: -10 },
    { id: "wf1-r1-3a", label: "Caminho de Ouro", tier: "support", cost: 35, requires: ["wf1-r1-3"], description: "Modificador | Custo: +2 Pontos de Sorte. O próximo ataque de aliado vira Sucesso Crítico Inevitável.", dx: -85, dy: -50 },
    { id: "wf1-r1-3b", label: "Selecionar Calamidade", tier: "support", cost: 35, requires: ["wf1-r1-3"], description: "Modificador. Força anomalia cerebral ou infarto no Chefe, aplicando 4d10 Dano Necrótico de cenário.", dx: -60, dy: 80 },
    { id: "wf1-r1-4", label: "Conexão Predestinada", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Livre/Ritual | Custo: 6 PE. Enlaça habilidades (reboots, curas) em itens mundanos; ativado quando aliado consumir a milhas de você.", dx: -50, dy: -180 },
    { id: "wf1-r1-4a", label: "Fio Kármico Perpétuo", tier: "support", cost: 35, requires: ["wf1-r1-4"], description: "Modificador | Custo: +3 PE. Item lançado acopla no Boss, abrindo canal livre para assentar debuffs à distância.", dx: -30, dy: -70 },
    { id: "wf1-r1-4b", label: "Puxar do Passado", tier: "support", cost: 35, requires: ["wf1-r1-4"], description: "Reação. Pinça o relógio e materializa a relíquia no passado que foi esquecida, salvando a party.", dx: 40, dy: -60 },

    // RAMO 2: O ARQUITETO DOS LOOPS E PROBABILIDADES
    { id: "wf1-r2-1", label: "Ciclo do Destino", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Completa | Custo: 15 PE + 4 Pontos de Sorte. Tranca inimigos em área no loop, forçando-os a repetir as ações das últimas duas rodadas.", dx: -10, dy: -225 },
    { id: "wf1-r2-1a", label: "Mural de Ouroboros", tier: "support", cost: 35, requires: ["wf1-r2-1"], description: "Ritual Rápido | Custo: 10 PE + 2 Pontos de Sorte. Entalha insígnia na parede cênica para ancorar o loop indefinidamente.", dx: 0, dy: -90 },
    { id: "wf1-r2-1b", label: "Despertar Danoso", tier: "support", cost: 35, requires: ["wf1-r2-1"], description: "Modificador | Custo: +5 PE. Ao quebrar o loop, alvos sofrem 6d10 Dano Espiritual/Paradoxal acumulado das rodadas.", dx: -80, dy: -35 },
    { id: "wf1-r2-2", label: "Convergência Desastres", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Principal | Custo: 10 PE + 2 Pontos de Sorte. Sinfonia de Danos Múltiplos (Físico + Elemental + Psíquico) acumulada sobre o Chefe.", dx: 120, dy: -210 },
    { id: "wf1-r2-2a", label: "Falha Lógica", tier: "support", cost: 35, requires: ["wf1-r2-2"], description: "Modificador. Desorienta inimigos, forçando o Chefe a atacar e degolar os próprios generais e curadores por paranoia.", dx: 85, dy: -45 },
    { id: "wf1-r2-2b", label: "Escala Probabilidade", tier: "support", cost: 35, requires: ["wf1-r2-2"], description: "Modificador | Custo: Descarte total da Mão. Clama cataclismo regional que desmorona a arena e invoca bestas colossais.", dx: 20, dy: -92 },
    { id: "wf1-r2-3", label: "Dado da Probabilidade", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Bônus | Custo: 6 PE + 1 Ponto de Sorte. Materializa 1d6 Místico em área de 50m. Face 1: Vulnerável. Face 2: 5d10 Relâmpago. Face 3-6: Atributos base viram d6.", dx: 220, dy: -120 },
    { id: "wf1-r2-3a", label: "Dado Viciado", tier: "support", cost: 35, requires: ["wf1-r2-3"], description: "Modificador | Custo: Descarte 1 [S] da Mão. Seleciona manualmente a Face que cairá para liquidar o inimigo.", dx: 60, dy: -70 },
    { id: "wf1-r2-3b", label: "Disseminação Prob.", tier: "support", cost: 35, requires: ["wf1-r2-3"], description: "Modificador | Custo: +5 PE. O dado explode em 30m, infectando tropas com enxaqueca e a lei da Face 1.", dx: 80, dy: -30 },

    // RAMO 3: A VONTADE DA PROBABILIDADE
    { id: "wf1-r3-1", label: "Efeito Túnel", tier: "base", cost: 50, requires: ["h_core_1"], description: "Reação Especial | Custo: 5 PE + 3 Pontos de Sorte. Alinha prótons e nêutrons; 100% intangibilidade quântica, anulando o ataque inimigo.", dx: 230, dy: 20 },
    { id: "wf1-r3-1a", label: "Contra-Ataque Túnel", tier: "support", cost: 35, requires: ["wf1-r3-1"], description: "Modificador | Custo: +4 PE. Atravessa a mão pela armadura divina do Chefe e materializa adaga dentro do coração.", dx: 85, dy: -30 },
    { id: "wf1-r3-1b", label: "Blindagem de Aliado", tier: "support", cost: 35, requires: ["wf1-r3-1"], description: "Modificador | Custo: +2 Pontos de Sorte. Projeta intangibilidade para aliado passar por barreiras de fogo ativas.", dx: 65, dy: -80 },
    { id: "wf1-r3-2", label: "Cone de Luz", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Completa | Custo: Todos PE e Sorte. Grade de dados cobre 50x50m. Você joga os dados das ações inimigas, controlando-os.", dx: 170, dy: 140 },
    { id: "wf1-r3-2a", label: "Vício do Cassino", tier: "support", cost: 35, requires: ["wf1-r3-2"], description: "Passiva. Erros nos dados causam mutações no alvo, retirando Sanidade gradativamente.", dx: 80, dy: -45 },
    { id: "wf1-r3-2b", label: "Jackpot Cósmico", tier: "support", cost: 35, requires: ["wf1-r3-2"], description: "Passiva. Aliados tiram valor máximo nos dados (curas dobram, defesas perfeitas, críticos automáticos).", dx: 15, dy: -95 },
    { id: "wf1-r3-3", label: "Regressão Embrionária", tier: "base", cost: 50, requires: ["h_core_1"], description: "Reação Especial | Custo: Todos PE e Sorte. Regride a serpente bebê; PV/Sanidade curados a 100% e bolha de probabilidade impede toque.", dx: 40, dy: 220 },
    { id: "wf1-r3-3a", label: "Crescimento Acel.", tier: "support", cost: 35, requires: ["wf1-r3-3"], description: "Ação Principal. Na rodada seguinte, cresce instantaneamente de volta ao tamanho adulto mantendo buffs.", dx: -85, dy: -40 },
    { id: "wf1-r3-3b", label: "Reboot Misto", tier: "support", cost: 35, requires: ["wf1-r3-3"], description: "Modificador. Reboota estado celular de aliado para 3 minutos atrás, curando-o de vírus zumbi ou morte.", dx: 0, dy: -95 },
    { id: "wf1-r3-4", label: "Caos Primordial", tier: "base", cost: 50, requires: ["h_core_1"], description: "Ação Principal | Custo: 10 PE + 2 Pontos de Sorte. Injeta loucura (DT 5 Vontade) em anjo inimigo; causa 5d10 Dano Psíquico e inverte defesas.", dx: 130, dy: 220 },
    { id: "wf1-r3-4a", label: "Ordem na Loucura", tier: "support", cost: 35, requires: ["wf1-r3-4"], description: "Modificador | Custo: +1 Ponto de Sorte. Torna-se imune a dano psíquico ou mental pela duração da campanha.", dx: 60, dy: -70 },
    { id: "wf1-r3-4b", label: "Colheita do Caos", tier: "support", cost: 35, requires: ["wf1-r3-4"], description: "Passiva. A cada rodada que alvo fica sob loucura, rola 1d10 e ganha face [S], [A] ou [C] de graça.", dx: 80, dy: -30 }
  ]
};

export const RODA_DA_FORTUNA_PATH: Path = {
  id: "roda-da-fortuna",
  label: "Caminho da Roda da Fortuna",
  god: "Key of Light",
  color: "#ffd700",
  dimColor: "rgba(255, 215, 0, 0.2)",
  description: "O caminho da sorte, do tempo e da manipulação causal.",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    { id: "kwf-key1", label: "GLITCH CAUSALIDADE", cost: 20,
      requires: ["wf9-r2-1"],
      description: "Descartar [S] da Mão apaga ação inimiga; ele perde a ação base." },
    { id: "kwf-key2", label: "ROLETA RUSSA", cost: 20,
      requires: ["wf9-r1-1", "wf9-r3-2"],
      description: "Ação Completa: Jackpot causa 5d10 dano força e atordoa (piano cai!)." },
    { id: "kwf-key3", label: "DIRETOR DO ACASO", cost: 20,
      requires: ["wf9-r2-2", "wf9-r3-1"],
      description: "Evento de sorte favorável banie Falhas Críticas do grupo pelo combate." },

    { id: "kwf-key4", label: "AIMBOT", cost: 20,
      requires: ["wf8-r1-1", "wf9-r1-1"],
      description: "Hit Automático com [S]+[S]+[S] que ignora tudo. Custo: 2 Sorte." },
    { id: "kwf-key5", label: "A MATRIZ", cost: 20,
      requires: ["wf8-r2-2", "wf9-r2-1"],
      description: "Reação Suprema: Sai da área de efeito antes da detonação c/ tempo pausado." },
    { id: "kwf-key6", label: "CÓDIGO DA MORTE", cost: 20,
      requires: ["wf8-r1-2", "wf8-r3-1"],
      description: "Sentencia alvo ferido à morte: drena PVs irredutivelmente por 3 turnos." },

    { id: "kwf-key7", label: "PLOT ARMOR", cost: 20,
      requires: ["wf7-r2-2", "wf9-r2-1"],
      description: "1x/Sessão: Sobrevive a golpe letal via coincidência impossível narrada." },
    { id: "kwf-key8", label: "ÚNICO CAMINHO", cost: 20,
      requires: ["wf7-r3-2", "wf7-r2-1"],
      description: "Declara evento futuro; aliados ganham +3D e inimigos -2D p/ que ocorra." },
    { id: "kwf-key9", label: "TEORIA DO CAOS", cost: 20,
      requires: ["wf9-r3-2"],
      description: "Ação Completa: Reação catastrófica em 10m causa 3d8 dano e atordoa geral." },
    { id: "kwf-key10", label: "RICOCHETE MALDIÇÃO", cost: 20,
      requires: ["wf7-r1-1", "wf9-r2-1"],
      description: "Reação: Dobra potência/duração de falha crítica ou debuff sofrido pelo inimigo." },

    // SEQ 6: SACERDOTE DA CALAMIDADE
    { id: "kwf-key11", label: "O CICLONE DA INEVITABILIDADE", cost: 20,
      requires: ["wf6-r2-1", "wf6-r1-1"],
      description: "Tempestade Psíquica + Epicentro: alvos desorientados falham automaticamente na esquiva contra a catástrofe de cenário, sorvendo 3d10 dano." },
    { id: "kwf-key12", label: "A PREMONIÇÃO DE CHAPLIN", cost: 20,
      requires: ["wf6-r3-1", "wf9-r2-1"],
      description: "Reação (3 PE + Descarte 1 [S]): Tropeço de Chaplin esquiva de magia em área e colapso de cenário cai exclusivamente sobre os inimigos." },
    { id: "kwf-key13", label: "O DESTINO DE BOLA DE NEVE", cost: 20,
      requires: ["wf6-r2-2", "wf9-r1-1", "wf9-r3-2"],
      description: "Gaste 1 Sorte. Sincronicidade na Zona de Calamidade: erro do inimigo gera Vantagem de Acerto Absoluta no próximo ataque de aliado." },

    // SEQ 5: O VENCEDOR
    { id: "kwf-key14", label: "O REWIND ABSOLUTO", cost: 40,
      requires: ["wf5-r1-1", "wf9-r1-1"],
      description: "1x/Crônica (10 Sorte + Metade Sanidade): Volta tempo em 10 minutos de RPG (TPK Reset) mantendo memórias. Gera Dívida de Destino com o Mestre." },
    { id: "kwf-key15", label: "A TEMPESTADE DO AZAR CÓSMICO", cost: 40,
      requires: ["wf5-r3-3", "wf_core_6"],
      description: "Custo: 12 PE + 4 Sorte. Zona de Calamidade funde com Letargo: inimigos adormecidos atraem catástrofes sofridas como Críticos de Cenário." },
    { id: "kwf-key16", label: "O MESTRE DA MARIONETE QUEBRADA", cost: 40,
      requires: ["wf5-r1-2", "wf8-r2-2", "wf8-r1-2"],
      description: "Custo: 5 PE + 3 Sorte. Reação a possessão ou telepatia inimiga ricocheteia e paralisa/confunde a alma do conjurador por 2 rodadas." },
    { id: "kwf-key17", label: "A CASCATA DE ROUBO DE MARIONETES", cost: 40,
      requires: ["wf5-r1-2", "wf5-r3-3"],
      description: "Custo: 10 PE + 2 Sorte. Liberação de algema psíquica causa 2d10 dano neural e sono profundo no conjurador, desligando lacaios dele." },
    { id: "kwf-key18", label: "O VENCEDOR LEVA TUDO", cost: 40,
      requires: ["wf5-r3-2", "wf9-r3-2"],
      description: "Custo: 10 PE + 5 Sorte + Descarte 2 [S]+[C]. Maldição no Boss faz cada erro dele conferir Sucesso Crítico Automático na sua retaliação." },
    { id: "kwf-key19", label: "A TEIA DE COINCIDÊNCIAS DIVINAS", cost: 40,
      requires: ["wf5-r3-1", "wf5-r2-2", "wf7-r3-1"],
      description: "1x/Sessão (15 PE + 4 Sorte). Valsa do absurdo faz 5 acidentes de cenário culminarem em 5d10 Dano Massivo sem esquiva no Boss." },

    // SEQ 4: MAGO DO INFORTÚNIO
    { id: "kwf-key20", label: "O SCRIPT DE CASSANDRA", cost: 40,
      requires: ["wf2-r1-1", "wf2-r3-1"],
      description: "Custo: 10 PE + 3 Sorte. Profecia: armadura do Chefe o esmaga por dentro causando 10d10 Dano Perfurante Irredutível." },
    { id: "kwf-key21", label: "O BATISMO DO RIO DE PRATA", cost: 40,
      requires: ["wf2-r1-3", "wf2-r2-3"],
      description: "Custo: 12 PE + Toda a Sorte. Cura total de PVs de aliados e limpa condições (sangrando, cego, louco) a custo de 2 Fadiga por 24h." },
    { id: "kwf-key22", label: "O ALGORITMO DA RUÍNA", cost: 40,
      requires: ["wf2-r3-2", "wf2-r1-4"],
      description: "Custo: 8 PE + 4 Sorte. Trava e isola Ultimate do Chefe por 3 rodadas; se tentar usar, sofre 6d10 Dano e fica Atordoado." },
    { id: "kwf-key23", label: "A MÁQUINA DE DADOS VICIANTE", cost: 40,
      requires: ["wf2-r2-1"],
      description: "Passiva. Sempre que aliado conseguir Sucesso Crítico nos dados, você recupera 1 Ponto de Sorte e 2 PE." },
    { id: "kwf-key24", label: "A TEIA DA FATALIDADE", cost: 40,
      requires: ["wf2-r3-1", "wf2-r1-2"],
      description: "Custo: 12 PE + 4 Sorte. Interliga destino de 3 alvos: todo dano/debuff sofrido por um é duplicado e aplicado aos outros por 3 rodadas." },
    { id: "kwf-key25", label: "A REFRAÇÃO DA INEVITABILIDADE", cost: 40,
      requires: ["wf2-r2-1", "wf2-r3-2"],
      description: "Custo: 15 PE + 5 Sorte + 1 Vontade. Reação a Ultimate inesquivável inimiga gira o feitiço 180° e evapora o próprio Chefe." },

    // SEQ 3: ANDARILHO DO CAOS
    { id: "kwf-key26", label: "O GENESIS DA LOUCURA", cost: 40,
      requires: ["wf3-r2-1", "wf4-r2-2"],
      description: "Custo: 15 PE + 5 Sorte. Batismo Espiritual em 50m: restaura aliados ao Turno 1 (PV/Sanidade a 100%, remove maldições e reconstrói membros)." },
    { id: "kwf-key27", label: "A PANDEMIA DO PARADOXO", cost: 40,
      requires: ["wf3-r3-2", "wf3-r3-1", "wf4-r1-2"],
      description: "Custo: 12 PE + 4 Sorte. Auras de proteção e cura inimigas queimam e causam Dano Mítico Invertido nas tropas deles por 3 rodadas." },
    { id: "kwf-key28", label: "A DANÇA DOS MORTAIS", cost: 40,
      requires: ["wf3-r1-1", "wf9-r2-1", "wf8-r1-1"],
      description: "Custo: Todos PE e Sorte. Trava feitiço de morte inevitável no ar e rebate com Golpe Predestinado de Dano Crítico Mítico." },
    { id: "kwf-key29", label: "A CASSAÇÃO DE MAGIA E FÉ", cost: 40,
      requires: ["wf3-r1-2", "wf3-r2-4", "wf9-r1-2"],
      description: "Custo: 15 PE + 3 Símbolos. Fecha conexão divina do Chefe por 3 rodadas, bloqueando-lhe a ficha de magias e habilidades." },
    { id: "kwf-key30", label: "A TÁBULA RASA", cost: 40,
      requires: ["wf3-r2-5", "wf4-r2-5"],
      description: "Custo: 20 PE + 5 Sorte + 1 Sanidade. Batismo em escala macro limpa metrópole inteira de zumbificação, radiação e pragas divinas." },
    { id: "kwf-key31", label: "O ROUBO DO ACASO", cost: 40,
      requires: ["wf3-r2-3", "wf8-r1-1"],
      description: "Custo: 15 PE + 4 Sorte. Intercepta prece/milagre inimigo e a converte em luz do Golpe Predestinado, fuzilando o peito dele." },

    // SEQ 2: ADIVINHO
    { id: "kwf-key32", label: "O REBOOT DA CAMPANHA", cost: 65,
      requires: ["wf1-r1-1", "wf1-r1-2", "wf1-r3-1"],
      description: "Custo: 20 PE + 10 Sorte + 1 Sanidade. No TPK, reboota a campanha inteira para o Save State do início da Sessão, mantendo walkthrough mental." },
    { id: "kwf-key33", label: "A PRISÃO DE OUROBOROS", cost: 65,
      requires: ["wf1-r2-1", "wf4-r3-5"],
      description: "Custo: 15 PE + 8 Sorte. Tranca Chefe in micro-loop de 5 segundos, forçando-o a repetir o dano do pior acerto crítico sofrido 15x na rodada." },
    { id: "kwf-key34", label: "A GRANDE PROFECIA DA ANIQUILAÇÃO", cost: 40,
      requires: ["wf2-r1-1", "wf2-r1-2"],
      description: "Custo: Toda a Sorte. Profecia proíbe ações ofensivas inimigas por 5 rodadas. Azar concentrado implode feitiços e desaba a arena." },
    { id: "kwf-key35", label: "A ANOMALIA DE PROBABILIDADE UM", cost: 65,
      requires: ["wf1-r2-2", "wf1-r2-3"],
      description: "Custo: 10 PE + 2 Sorte. Impõe Face 1: Chefe cai em asfixia paralisado; golpe consecutivo quebra sua cabeça (morte direta)." },
    { id: "kwf-key36", label: "A PROFECIA DA TRILHA DE OURO", cost: 65,
      requires: ["wf1-r1-3", "wf2-r1-1"],
      description: "Custo: 15 PE + 6 Sorte. Dita e sela 3 eventos absurdos na arena que ocorrem inevitavelmente nas próximas 2 rodadas." },
    { id: "kwf-key37", label: "A TÉCNICA DE REENCARNAÇÃO", cost: 65,
      requires: ["wf1-r3-3", "wf1-r2-1", "wf4-r2-5"],
      description: "Custo: 20 PE + 10 Sorte + 2 Sanidade. Joga a alma do inimigo na Roda da Reencarnação, apagando-o da existência (Morte Súbita Absoluta)." },

    // SEQ 1: COBRA DE MERCÚRIO
    { id: "kwf-key38", label: "O SACRIFÍCIO DO CONQUISTADOR", cost: 65,
      requires: ["wf1-r3-2", "wf1-r1-1"],
      description: "Ação Imediata. Sacrifica o próprio corpo de forma permanente para explodir e obliterar tudo em escala continental." },
    { id: "kwf-key39", label: "A LEGIÃO DO FOGO VIOLETA", cost: 65,
      requires: ["wf1-r2-1", "wf1-r2-2"],
      description: "No modo Serpente Mítica, chamas prateadas de mercúrio que tocam o solo geram Soldados Conquistadores passivos (1d4/rodada)." },
    { id: "kwf-key40", label: "O TRONO DA GUERRA", cost: 65,
      requires: ["wf1-r3-1", "wf1-r2-1"],
      description: "Ergue Trono de Mercúrio. Sentar ativa a Névoa do Tempo e duplica PE inimigo em 50km; ataques contra você sofrem retaliação." }
  ]
};

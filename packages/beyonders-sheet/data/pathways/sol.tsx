import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const solData: PathwayData = {
    category: "Calamity of Destruction",
    pathway: "CAMINHO DO SOL",
    keyAttributes: "Carisma e Vigor",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 2,
    sanidade: 8,
    description: "Em um mundo repleto de sombras, alguns escolhem ser a chama. O Caminho do Sol é a trilha dos campeões da luz, guerreiros imbuídos com o poder purificador e a fúria radiante do sol.",
    mecanicaUnica: {
        titulo: "A FÉ QUE INCINERA",
        recurso: {
            nome: "Brasas Sagradas",
            descricao: "Recurso que representa a intensidade de sua fé. Reserva Máxima: Carisma + Vigor. Ganhe 1 Brasa por: Verdade Revelada (detectar mentira/purificar), Aliado Inspirado (crit de aliado sob bônus), ou Trevas Abrasadas (dano em mortos-vivos).",
            calculoMaximo: "Carisma + Vigor"
        },
        habilidades: [
            {
                titulo: "Hinos do Sol (Gastando Brasas)",
                items: [
                    { nome: "Hino da Purificação (2 Brasas)", desc: "Ação: Marca alvo por 3 turnos. Ele ganha Vulnerabilidade à Luz/Fogo, perde regeneração e sofre dano de fogo constante." },
                    { nome: "Hino da Inspiração (1-3 Brasas)", desc: "Movimento: Aura 10m. Aliados ganham Imunidade a Medo, Armadura e Dano Agravado contra escuridão conforme Brasas gastas." },
                    { nome: "Hino do Julgamento (3 Brasas)", desc: "Reação: Declara Édito Solar. 'Que seja eficaz!' (Bônus +2 Sucessos p/ aliado) ou 'Que seja nulo!' (Anula habilidade sombria inimiga)." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Bardo", bonus: "Coragem Irradiante. Imunidade a medo mundano (raio 5m) para você e aliados.", burden: "Alma Cantante. Sempre que fala, entidades espirituais sentem sua localização no Mundo Espiritual." },
        { seq: "8", nome: "Suplicante da Luz", bonus: "Olhos de Ouro. Enxerga perfeitamente no breu total, neblina ou água turva.", burden: "Brilho Eterno. Olhos brilham dourado perpétuo; falha automática em se passar por civil normal." },
        { seq: "7", nome: "Sumo Sacerdote Solar", bonus: "O Templo Vivo. Imunidade absoluta a doenças e venenos mundanos; pele queima mortos-vivos inferiores.", burden: "Compulsão de Pureza. Forçado a purificar necromancia presenciada (Vontade DT 3 para resistir)." },
        { seq: "6", nome: "Notário", bonus: "Pacto Verbal. Uma vez/dia, sela juramento verbal; quebra causa Dano Agravado mental automático no culpado.", burden: "Incapacidade de Traição. Incapaz de quebrar a própria palavra; tentar causa dano de Sanidade a si mesmo." },
        { seq: "5", nome: "Sacerdote da Luz", bonus: "Aura Higienizadora. Purifica água e detritos em 3m passivamente.", burden: "Alarme do Mal. Beyonders sombrios (Seq 6+) sentem queimação na pele se você entrar no mesmo quarteirão." },
        { seq: "4", nome: "Sem Sombra", bonus: "Abolição do Escuro. Você e objetos em 5m não projetam janelas; anula invisibilidade de Seq 5 ou inferior.", burden: "Aura de Terror. Visão de mundo sem sombras causa vertigem em civis; impossível usar Diplomacia/Sedução." },
        { seq: "3", nome: "Mentor da Justiça", bonus: "Édito de Justiça. Primeira ação inimiga que tente quebrar seu dogma principal no combate falha automaticamente.", burden: "Dogma Atrelado. Se você quebrar sua regra, forma mítica colapsa e sofre Sanidade dobrada." },
        { seq: "2", nome: "Buscador da Luz", bonus: "Fisiologia de Fótons. Imune a dano físico mundano (corte/impacto); armas atravessam como miragem.", burden: "Anátema do Vazio. Natureza de luz pura odeia o vazio; sofre Dano Agravado por teletransporte ou Mundo Espiritual." },
        { seq: "1", nome: "Anjo Branco", bonus: "Dia Perpétuo. Ação Completa: Torna-se meio-dia em 50km, dissipando domínios sombrios de Seq 2 ou inferior.", burden: "Loop de Fraqueza. Incapaz de dormir/regenerar Vontade por uma semana após usar poder; atrai caçadores inimigos." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Fênix da Purificação",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Seu corpo se transfigura em uma fênix colossal de penas douradas e plumas flamejantes.",
        bonus: "Vigor e Presença (Fé) aumentam em +2.",
        poderes: [
            { tipo: "Passivo", nome: "Labareda da Fé (Seq. 4)", desc: "Seus ataques de fogo ignoram resistências elementais mundanas." },
            { tipo: "Ação", nome: "Explosão Solar (Seq. 3 Requisito)", desc: "Gaste 8 PE. Causa dano de luz massivo em área centralizada em você." },
            { tipo: "Reação", nome: "Arrebatamento (Seq. 2)", desc: "Gaste 5 PE. Quando um aliado for morrer, você pode teleportá-lo para sua aura e curá-lo parcialmente." }
        ]
    },
    mythicalForm: { incomplete: { tempHpBonus: 30, attributeBoosts: { vigor: 2, carisma: 1 }, abilities: [] }, complete: { tempHpBonus: 60, attributeBoosts: { vigor: 4, carisma: 2 }, abilities: [] } },
    domain: {
      description: "A magia da Glória, da Luz Inquestionável e da Purificação pelo Fogo Sagrado.",
      particulas: [
        { name: "Helios", translation: "Sol", type: "Objeto/Característica", conceito: "A essência da luz solar pura e da energia radiante que purifica o profano.", exemplo: "Im Pneuma Helios (Atacar Espírito com Sol) — Raio de luz que causa dano agravado em espíritos e mortos-vivos.", uso: "An Azi Helios (Restaurar Informação com Sol) — Queima falsidades e revela a verdade sob ilusões e fraudes." },
        { name: "Kydos", translation: "Glória", type: "Função/Característica", conceito: "A manifestação da autoridade divina e da presença inspiradora.", exemplo: "Ev Ala Kydos (Invocar Abstrato como Glória) — Aura dourada que inspira aliados e impõe pavor sagrado em inimigos.", uso: "Am [Ação] Kydos (Proteger Ação com Glória) — Imbui ação aliada com poder sagrado e efeito de autoridade." },
        { name: "Lysis", translation: "Libertação", type: "Função", conceito: "Quebra amarras, aprisionamentos e maldições ligadas à escuridão.", exemplo: "Lysis Ivi (Libertação da Pessoa) — Remove paralisia, aprisionamento ou maldição de menor nível.", uso: "Lysis Umbra (Libertação da Sombra) — Liberta uma sombra e a converte em clarão purificador que queima o inimigo." }
      ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Sol) ─────────────────────────────────────────────────────────

const SEQ3: Sequence = {
  id: "sol_3",
  seqNum: 3,
  label: "O Mentor da Justiça",
  focus: "Tribunal da Ordem",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "sol_3_core", label: "O Mentor da Justiça", tier: "core", cost: 0, requires: [], description: "Poder Inato: Édito de Justiça. Primeira ação inimiga que tente quebrar seu dogma principal no combate falha automaticamente. Dogma Atrelado: Se você quebrar sua regra, forma mítica colapsa e sofre Sanidade dobrada.", dx: 0, dy: 0 },

    // RAMO 1: O TRIBUNAL DA ORDEM
    { id: "sol_3_b1", label: "Julgamento da Justiça", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 6 PE + 2 Brasas. Designa habilidade/tática inimiga. Sempre que ele a usar, rola com Desvantagem Absoluta e perde 2 sucessos.", dx: -220, dy: -150, branchId: "tribunal" },
    { id: "sol_3_s1", label: "Condenação Carnal", tier: "support", cost: 20, requires: ["sol_3_b1"], description: "Modificador. Se a habilidade julgada falhar, alvo sofre 5d10 Dano de Fogo Sagrado Irredutível.", dx: -85, dy: -55, branchId: "tribunal" },
    { id: "sol_3_s2", label: "Silêncio Inegável", tier: "support", cost: 20, requires: ["sol_3_b1"], description: "Modificador. Se alvo for Seq 4 ou inferior, a habilidade é sumariamente bloqueada e ele fica Silenciado para ela.", dx: 0, dy: -95, branchId: "tribunal" },

    { id: "sol_3_b2", label: "Égide do Padrão", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Bônus | Custo: 4 PE. Decreta ação como 'Vontade da Luz'. Aliados que cumprirem ganham +2 sucessos e ignoram 5 de Armadura.", dx: -130, dy: -230, branchId: "tribunal" },
    { id: "sol_3_s3", label: "Redenção de Artefatos", tier: "support", cost: 20, requires: ["sol_3_b2"], description: "Passiva. Se usar artefato com fardos malignos para cumprir a ordem, a maldição do item é desativada temporariamente.", dx: -85, dy: -55, branchId: "tribunal" },
    { id: "sol_3_s4", label: "Elogio do Sol", tier: "support", cost: 20, requires: ["sol_3_b2"], description: "Passiva. Quando aliado cumpre a ação justa e obtém crítico, você gera 1 Brasa Sagrada imediatamente.", dx: 0, dy: -95, branchId: "tribunal" },

    { id: "sol_3_b3", label: "Lei da Atração/Repulsa", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 5 PE. Decreta regra física (Ex: 'Culpados não podem fugir'). Inimigos operam sob as restrições por 3 turnos.", dx: -10, dy: -225, branchId: "tribunal" },
    { id: "sol_3_s5", label: "Correntes de Ouro", tier: "support", cost: 20, requires: ["sol_3_b3"], description: "Modificador | Custo: +2 PE. Inimigos que tentarem violar a regra espacial ficam Imobilizados instantaneamente.", dx: -85, dy: -55, branchId: "tribunal" },
    { id: "sol_3_s6", label: "Fúria da Exceção", tier: "support", cost: 20, requires: ["sol_3_b3"], description: "Reação | Custo: +1 Brasa. Tentativa de burlar barreira via teleporte causa 4d12 Dano Fogo Sagrado e anula a fuga.", dx: 0, dy: -95, branchId: "tribunal" },

    { id: "sol_3_b4", label: "Veto Ampliado", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Reação Mítica | Custo: 6 PE + 1 Brasa. Veta magia colossal do Boss. Ninguém poderá usá-la nas próximas 10 rodadas.", dx: -170, dy: -80, branchId: "tribunal" },
    { id: "sol_3_s7", label: "Expurgo da Patologia", tier: "support", cost: 20, requires: ["sol_3_b4"], description: "Ação Livre. Dissipa nuvens de vírus, venenos ou doenças divinas em área sem necessidade de testes de salvamento.", dx: -85, dy: -55, branchId: "tribunal" },
    { id: "sol_3_s8", label: "Reação Cega", tier: "support", cost: 20, requires: ["sol_3_b4"], description: "Passiva. Pode conjurar a Reação de Veto Ampliado mesmo sob efeito de Cego, Surdo, Atordoado ou Surpreso.", dx: 0, dy: -95, branchId: "tribunal" },

    // RAMO 2: O CONSELHO ESTELAR (O ARQUITETO DOS CONTRATOS)
    { id: "sol_3_b5", label: "Contrato Sagrado", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 8 PE + 3 Brasas. Força acordo (DT Vontade). Quebrar invoca 'Raio de Extermínio' causando 8d12 Dano e bloqueia Ultimate.", dx: 120, dy: -210, branchId: "conselho" },
    { id: "sol_3_s9", label: "Corrente de Anjos", tier: "support", cost: 20, requires: ["sol_3_b5"], description: "Passiva. O selo ignora imunidades de Semideuses e Anjos; eles não podem purificar ou distorcer as letras de fogo.", dx: -85, dy: -55, branchId: "conselho" },
    { id: "sol_3_s10", label: "Vantagem do Redator", tier: "support", cost: 20, requires: ["sol_3_b5"], description: "Modificador. Se inimigo sofrer o Extermínio, você cura 4d10 PV e regenera sanidade enquanto ele queima.", dx: 0, dy: -95, branchId: "conselho" },

    { id: "sol_3_b6", label: "Vínculo de Sangue/Ouro", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Bônus | Custo: 4 PE. Une mente a um aliado por 5 rds. Permite conjurar magias de toque usando o aliado como origem.", dx: 220, dy: -145, branchId: "conselho" },
    { id: "sol_3_s11", label: "Cláusula do Mártir", tier: "support", cost: 20, requires: ["sol_3_b6"], description: "Reação | Custo: +3 PE + 1 Brasa. Aliado sobrevive a golpe letal com 1 PV, refletindo 50% do dano ao Boss como Sagrado.", dx: -85, dy: -55, branchId: "conselho" },
    { id: "sol_3_s12", label: "Bateria de Ouro", tier: "support", cost: 20, requires: ["sol_3_b6"], description: "Passiva. Sempre que o parceiro vinculado derrotar inimigo ou der crítico, você gera 1 Brasa Sagrada.", dx: 0, dy: -95, branchId: "conselho" },

    { id: "sol_3_b7", label: "Peso do Pecado", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 5 PE. Exige confissão (DT 5 Vontade). Falha força Boss de joelhos e reduz atributo físico à metade.", dx: 230, dy: 20, branchId: "conselho" },
    { id: "sol_3_s13", label: "Culpa Tóxica", tier: "support", cost: 20, requires: ["sol_3_b7"], description: "Passiva. O inimigo ajoelhado sofre 3d8 Dano Psíquico sempre que tentar qualquer ação agressiva contra a party.", dx: -85, dy: -55, branchId: "conselho" },
    { id: "sol_3_s14", label: "Confissão Compulsória", tier: "support", cost: 20, requires: ["sol_3_b7"], description: "Modificador | Custo: +2 PE. Força o alvo a confessar 1 Pergunta Fundamental com verdade absoluta.", dx: 0, dy: -95, branchId: "conselho" },

    { id: "sol_3_b8", label: "Decreto de Exílio", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 6 PE. Anula privilégios biológicos, voo, auras ou vantagens de terreno do Boss por toda a cena.", dx: 180, dy: -100, branchId: "conselho" },
    { id: "sol_3_s15", label: "Fronteira Intocável", tier: "support", cost: 20, requires: ["sol_3_b8"], description: "Passiva. Exilado não pode se aproximar a menos de 10m de você ou de aliados com bênçãos do Mentor.", dx: -85, dy: -55, branchId: "conselho" },
    { id: "sol_3_s16", label: "Atmosfera Ardente", tier: "support", cost: 20, requires: ["sol_3_b8"], description: "Reação | Custo: +4 PE. Se exilado tentar teletransporte, sofre 4d10 Dano de Fogo Sagrado e anula a fuga.", dx: 0, dy: -95, branchId: "conselho" },

    // RAMO 3: O BASTIÃO INCORRUPTÍVEL
    { id: "sol_3_b9", label: "Domínio Incorruptível", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 8 PE. Esfera 50m. Dissipa patógenos e venenos. Trevas na borda sofrem 4d10 Dano e são repelidas.", dx: 170, dy: 145, branchId: "bastiao" },
    { id: "sol_3_s17", label: "Oxigênio Divino", tier: "support", cost: 20, requires: ["sol_3_b9"], description: "Passiva. Aliados no Domínio ganham Imunidade Absoluta contra venenos, doenças e dano de ácido.", dx: -85, dy: -55, branchId: "bastiao" },
    { id: "sol_3_s18", label: "Oásis de Ouro", tier: "support", cost: 20, requires: ["sol_3_b9"], description: "Passiva. Aliados que iniciarem o turno no Domínio recuperam 2d8 PV de forma automática.", dx: 0, dy: -95, branchId: "bastiao" },

    { id: "sol_3_b10", label: "Forja Angelical", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Bônus | Custo: 6 PE. Aliado a 100m ganha armadura de luz (RD 8) e +2d8 Dano Sagrado nos ataques por 3 turnos.", dx: 45, dy: 220, branchId: "bastiao" },
    { id: "sol_3_s19", label: "Falange Conectada", tier: "support", cost: 20, requires: ["sol_3_b10"], description: "Modificador | Custo: +3 PE. Aplica a Armadura Sagrada em dois aliados simultaneamente em uma única ação.", dx: -85, dy: -55, branchId: "bastiao" },
    { id: "sol_3_s20", label: "Ressonância da Fé", tier: "support", cost: 20, requires: ["sol_3_b10"], description: "Passiva. Aliado com armadura que derrotar inimigo ou proteger inocente gera 1 Brasa Sagrada para você.", dx: 0, dy: -95, branchId: "bastiao" },

    { id: "sol_3_b11", label: "O Ouvinte de Preces", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Reação | Custo: 6 PE. Se aliado orar a qualquer distância, remove debuffs dele e concede escudo de 40 PV.", dx: 110, dy: 300, branchId: "bastiao" },
    { id: "sol_3_s21", label: "Anjo em Queda Livre", tier: "support", cost: 20, requires: ["sol_3_b11"], description: "Modificador | Custo: +4 PE. Teleporta-se ao lado do aliado, causando 5d12 Dano em 5m no pouso.", dx: -85, dy: -55, branchId: "bastiao" },
    { id: "sol_3_s22", label: "Transmissão da Lei", tier: "support", cost: 20, requires: ["sol_3_b11"], description: "Modificador | Custo: +1 Brasa. Aliado vira epicentro do seu Halo da Justiça por 1 rodada.", dx: 0, dy: -95, branchId: "bastiao" },

    { id: "sol_3_b12", label: "Édito de Retribuição", tier: "base", cost: 30, requires: ["sol_3_core"], description: "Ação Principal | Custo: 8 PE. Boss sofre 4d10 Dano Fogo Sagrado de retaliação sempre que causar dano a um aliado.", dx: 100, dy: 80, branchId: "bastiao" },
    { id: "sol_3_s23", label: "Cegueira do Carrasco", tier: "support", cost: 20, requires: ["sol_3_b12"], description: "Modificador | Custo: +2 PE. Retaliação cega o Boss, aplicando -3 Dados de Acerto no próximo golpe.", dx: -85, dy: -55, branchId: "bastiao" },
    { id: "sol_3_s24", label: "O Fim do Ciclo", tier: "support", cost: 20, requires: ["sol_3_b12"], description: "Passiva. Se Boss morrer sob o Édito, sua alma é incinerada, impedindo ressurreição ou necro-animação.", dx: 0, dy: -95, branchId: "bastiao" }
  ]
};

const SEQ2: Sequence = {
  id: "sol_2",
  seqNum: 2,
  label: "O Buscador da Luz",
  focus: "Buscador da Luz",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "sol_2_core", label: "O Buscador da Luz", tier: "core", cost: 0, requires: [], description: "Poder Inato: Fisiologia de Fótons. Imune a dano físico mundano (corte/impacto); armas atravessam como miragem. Anátema do Vazio: sofre Dano Agravado por teletransporte.", dx: 0, dy: 0 },

    // RAMO 1: A EXECUÇÃO E O BLOQUEIO ESPACIAL
    { id: "sol_2_b1", label: "Lança Luz Angelical", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Principal | Custo: 6 PE. Lança teleguiada com Acerto Perfeito causa 6d12 Dano Sagrado e cria Selo Espacial in 30m.", dx: -220, dy: -150, branchId: "bloqueio" },
    { id: "sol_2_s1", label: "Prisão de Penas", tier: "support", cost: 20, requires: ["sol_2_b1"], description: "Passiva. Teleportes no selo causam 4d10 Dano e aplicam Enraizado ao alvo.", dx: -85, dy: -55, branchId: "bloqueio" },
    { id: "sol_2_s2", label: "Recuperação Fotônica", tier: "support", cost: 20, requires: ["sol_2_b1"], description: "Modificador. Ao atingir, a lança refluirá como fótons purificados à sua mão, recuperando 3 PE.", dx: 0, dy: -95, branchId: "bloqueio" },

    { id: "sol_2_b2", label: "Justiça Suprema", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Principal | Custo: 10 PE + 4 Brasas. Causa 4d12 Dano Base. Multiplicador de Sentença de x3 a x5 com base na infração.", dx: -130, dy: -230, branchId: "bloqueio" },
    { id: "sol_2_s3", label: "Testemunha Ocular", tier: "support", cost: 20, requires: ["sol_2_b2"], description: "Modificador. Se você flagrou a heresia do Boss na cena, o ataque ignora 100% de armadura e escudos divinos.", dx: -85, dy: -55, branchId: "bloqueio" },
    { id: "sol_2_s4", label: "Veredito Inquisidor", tier: "support", cost: 20, requires: ["sol_2_b2"], description: "Passiva. Se matar Boss ou causar amputação com o Julgamento, recupera as 4 Brasas Sagradas gastas.", dx: 0, dy: -95, branchId: "bloqueio" },

    { id: "sol_2_b3", label: "Interceptação Veloc. Luz", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Reação Divina | Custo: 8 PE. Reaparece instantaneamente na frente de ataque/Ultimate do Boss, causando 5d10 Dano.", dx: -10, dy: -225, branchId: "bloqueio" },
    { id: "sol_2_s5", label: "Choque Cinético", tier: "support", cost: 20, requires: ["sol_2_b3"], description: "Modificador. Empurra o Boss 20 metros para trás e anula a conjuração, consumindo o turno dele.", dx: -85, dy: -55, branchId: "bloqueio" },
    { id: "sol_2_s6", label: "Rastro da Estrela", tier: "support", cost: 20, requires: ["sol_2_b3"], description: "Passiva. Deixa rastro de calor que concede Cobertura Total Absoluta a aliados contra projéteis por 1 rodada.", dx: 0, dy: -95, branchId: "bloqueio" },

    { id: "sol_2_b4", label: "Louvor ao Sol", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Completa | Custo: 12 PE. Onda de 100m. Dissipa debuffs/maldições e dá +3 Dados a aliados. Anula auras/buffs inimigos.", dx: -170, dy: -80, branchId: "bloqueio" },
    { id: "sol_2_s7", label: "Queimar a Fraude", tier: "support", cost: 20, requires: ["sol_2_b4"], description: "Passiva. Cada buff ou escudo removido do Boss pelo Louvor causa 2d8 Dano Sagrado de rejeição.", dx: -85, dy: -55, branchId: "bloqueio" },
    { id: "sol_2_s8", label: "Reconstrução Fotônica", tier: "support", cost: 20, requires: ["sol_2_b4"], description: "Modificador. Se aliado cair a 0 PV na rodada seguinte, ressurge a 5m com 30% da Vida Máxima.", dx: 0, dy: -95, branchId: "bloqueio" },

    // RAMO 2: A ESTRELA ENCARNADA (O EMISSÁRIO SOLAR)
    { id: "sol_2_b5", label: "Emissário Solar", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Principal | Custo: 10 PE + 2 Brasas. Vira anã branca (2km). Ferve venenos/terrenos, dá imunidade a fogo e 3d10 Dano em 10m.", dx: 120, dy: -210, branchId: "estrela" },
    { id: "sol_2_s9", label: "Apocalipse Constante", tier: "support", cost: 20, requires: ["sol_2_b5"], description: "Passiva. Reduz a Armadura e Absorção (RD) de todos os inimigos na cena em -2 pontos por rodada.", dx: -85, dy: -55, branchId: "estrela" },
    { id: "sol_2_s10", label: "Luz que Nutre", tier: "support", cost: 20, requires: ["sol_2_b5"], description: "Modificador. Aliados a até 50 metros da Estrela canalizam magias sustentadas a custo 0 de PE.", dx: 0, dy: -95, branchId: "estrela" },

    { id: "sol_2_b6", label: "Dissipação das Trevas", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Passiva Absoluta | Custo: 0 PE. Ganha Resistência Mítica (mitiga 70% dano) contra Abismo, Morte, Frio, Corrupção ou Necromancia.", dx: 220, dy: -145, branchId: "estrela" },
    { id: "sol_2_s11", label: "Refração Punitiva", tier: "support", cost: 20, requires: ["sol_2_b6"], description: "Modificador. Reflete ataque sombrio absorvido contra o agressor em forma de 4d8 Dano Sagrado.", dx: -85, dy: -55, branchId: "estrela" },
    { id: "sol_2_s12", label: "Fornalha de Corrupção", tier: "support", cost: 20, requires: ["sol_2_b6"], description: "Passiva. Mitigar magias de abismo ou necrose com sucesso gera 2 Brasas Sagradas para sua reserva.", dx: 0, dy: -95, branchId: "estrela" },

    // RAMO 3: O CAÇADOR INCANDESCENTE (A FÚRIA SOLAR)
    { id: "sol_2_b7", label: "Meteoro Fotônico", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Principal | Custo: 6 PE. Se move na velocidade da luz e colide com alvo a até 1km, causando 5d12 Dano (Acerto Perfeito).", dx: 230, dy: 20, branchId: "furia" },
    { id: "sol_2_s13", label: "Choque Estelar", tier: "support", cost: 20, requires: ["sol_2_b7"], description: "Modificador. Colisão gera estrondo sônico causando 3d10 Dano e derrubando inimigos in 10m.", dx: -85, dy: -55, branchId: "furia" },
    { id: "sol_2_s14", label: "Ruptura de Defesa", tier: "support", cost: 20, requires: ["sol_2_b7"], description: "Modificador. Destrói e vaporiza qualquer escudo físico, mágico ou barreira de RD do Boss na rodada.", dx: 0, dy: -95, branchId: "furia" },

    { id: "sol_2_b8", label: "Singularidade Solar", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Completa | Custo: 10 PE + 2 Brasas. Gravidade in 30m: zera movimento inimigo e causa 4d10 Dano por rodada.", dx: 180, dy: -100, branchId: "furia" },
    { id: "sol_2_s15", label: "Horizonte de Eventos", tier: "support", cost: 20, requires: ["sol_2_b8"], description: "Passiva. Tentativas de teletransporte para fora da singularidade falham e puxam o alvo de volta.", dx: -85, dy: -55, branchId: "furia" },
    { id: "sol_2_s16", label: "Fótons Curvados", tier: "support", cost: 20, requires: ["sol_2_b8"], description: "Passiva. Curva o espaço: qualquer projétil disparado de fora contra aliados na singularidade erra.", dx: 0, dy: -95, branchId: "furia" },

    { id: "sol_2_b9", label: "Lâmina Proeminência", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Ação Bônus | Custo: 5 PE. Lâmina de plasma por 10r (+10m alcance). Ignora armadura mundana e causa 4d8 Dano Sagrado.", dx: 170, dy: 145, branchId: "furia" },
    { id: "sol_2_s17", label: "Lâmina Extermínio", tier: "support", cost: 20, requires: ["sol_2_b9"], description: "Modificador. Inimigos derrotados por esta espada são apagados em nível subatômico, proibindo ressurreição.", dx: -85, dy: -55, branchId: "furia" },
    { id: "sol_2_s18", label: "Julgamento de Um Corte", tier: "support", cost: 20, requires: ["sol_2_b9"], description: "Modificador | Custo: +4 PE. Consome a espada para desferir golpe com Acerto Crítico Garantido e dano máximo.", dx: 0, dy: -95, branchId: "furia" },

    { id: "sol_2_b10", label: "Aura Aniquilação", tier: "base", cost: 30, requires: ["sol_2_core"], description: "Passiva | Custo: 4 PE (no movimento). Ataques corpo a corpo que você receber causam 3d12 Dano Fogo Sagrado de retaliação.", dx: 45, dy: 220, branchId: "furia" },
    { id: "sol_2_s19", label: "Evaporação Arma", tier: "support", cost: 20, requires: ["sol_2_b10"], description: "Modificador. Armas comuns (ou artefatos Grau 3-) derretem ao se aproximar, desarmando o atacante.", dx: -85, dy: -55, branchId: "furia" },
    { id: "sol_2_s20", label: "Clarão Cegante", tier: "support", cost: 20, requires: ["sol_2_b10"], description: "Modificador. O contato com a aura gera flash cegando o agressor até o fim do seu turno.", dx: 0, dy: -95, branchId: "furia" }
  ]
};

const SEQ1: Sequence = {
  id: "sol_1",
  seqNum: 1,
  label: "O Anjo Branco",
  focus: "Receptáculo de Brasas",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "sol_1_core", label: "O Anjo Branco", tier: "core", cost: 0, requires: [], description: "Poder Inato: Receptáculo de Brasas. O limite máximo de Brasas Sagradas armazenadas é extinto. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: A AUTORIDADE DA LUZ PURA E DO SOL
    { id: "sol_1_b1", label: "Luz Branca Pura", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Completa | Custo: 12 PE + 2 Brasas. Clarão de 100m desintegra tudo que não é solar. Causa 10d12 Dano Sagrado.", dx: -220, dy: -150, branchId: "luzpura" },
    { id: "sol_1_s1", label: "Purificar Existência", tier: "support", cost: 35, requires: ["sol_1_b1"], description: "Passiva. Inimigos mortos pela Luz Branca têm a alma desintegrada, impedindo qualquer retorno espiritual ou trapaça da morte.", dx: -85, dy: -55, branchId: "luzpura" },
    { id: "sol_1_s2", label: "Libertação do Fardo", tier: "support", cost: 35, requires: ["sol_1_b1"], description: "Modificador. Aliados na área são poupados do dano e têm todos os debuffs, maldições e toxinas removidos.", dx: 0, dy: -95, branchId: "luzpura" },

    { id: "sol_1_b2", label: "Sol Substituto", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Bônus | Custo: 10 PE. Vira astro-rei por toda a cena. Dissipa magias de luz/fogo/raio inimigas de Seq 3-.", dx: -130, dy: -230, branchId: "luzpura" },
    { id: "sol_1_s3", label: "Submissão Instintiva", tier: "support", cost: 35, requires: ["sol_1_b2"], description: "Passiva. Seres de Morte/Trevas/Abismo inferiores testam Vontade; falha os força Ajoelhados e Atordoados.", dx: -85, dy: -55, branchId: "luzpura" },
    { id: "sol_1_s4", label: "Vaporizar Fantasmas", tier: "support", cost: 35, requires: ["sol_1_b2"], description: "Passiva. Espectros, sombras e incorpóreos em 20 metros sofrem Morte Súbita se falharem no Vigor.", dx: 0, dy: -95, branchId: "luzpura" },

    { id: "sol_1_b3", label: "Gravidade Estelar", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Principal | Custo: 8 PE. Puxa todos os inimigos em 50m para perto, causando 6d10 Dano e Imobilizado.", dx: -10, dy: -225, branchId: "luzpura" },
    { id: "sol_1_s5", label: "Colapso do Herege", tier: "support", cost: 35, requires: ["sol_1_b3"], description: "Modificador | Custo: +2 PE. Prensa inimigos contra o chão, destruindo voo e removendo ação de movimento.", dx: -85, dy: -55, branchId: "luzpura" },
    { id: "sol_1_s6", label: "Bateria Gravitacional", tier: "support", cost: 35, requires: ["sol_1_b3"], description: "Passiva. Cada inimigo de elite que falhar contra o campo gera 1 Brasa Sagrada por rodada.", dx: 0, dy: -95, branchId: "luzpura" },

    { id: "sol_1_b4", label: "Eclipse Branco", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Reação Mítica | Custo: 12 PE. Ofusca Ultimate ou magia do Boss, mitigando 50% dano e gerando escudo com valor sugado.", dx: -170, dy: -80, branchId: "luzpura" },
    { id: "sol_1_s7", label: "Reflexão Cegante", tier: "support", cost: 35, requires: ["sol_1_b4"], description: "Modificador. Chefe que conjurou o feitiço eclipsado sofre Cegueira Divina por 2 turnos (Desvantagem).", dx: -85, dy: -55, branchId: "luzpura" },
    { id: "sol_1_s8", label: "Dissonância da Treva", tier: "support", cost: 35, requires: ["sol_1_b4"], description: "Modificador | Custo: +2 Brasas. Se feitiço for sombrio/necrótico, detona causando 5d12 Dano no Boss.", dx: 0, dy: -95, branchId: "luzpura" },

    // RAMO 2: A AUTORIDADE DA ORDEM E DA FÉ
    { id: "sol_1_b5", label: "O Reino Sagrado", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ritual 5min | Custo: 15 PE + 3 Brasas. Domínio sobre cidade (Km). Sufoca trevas, queima vampiros e impede necro-mortos.", dx: 120, dy: -210, branchId: "ordem" },
    { id: "sol_1_s9", label: "Pedágio da Fumaça", tier: "support", cost: 35, requires: ["sol_1_b5"], description: "Ritual | Custo: +4 PE. Concede imunidade ao Reino para aliados de vias sombrias/morte (ex: mortos-vivos).", dx: -85, dy: -55, branchId: "ordem" },
    { id: "sol_1_s10", label: "Onipresença no Reino", tier: "support", cost: 35, requires: ["sol_1_b5"], description: "Ação Movimento | Custo: +2 PE. Teleporta-se instantaneamente para qualquer coordenada dentro do Reino (Km).", dx: 0, dy: -95, branchId: "ordem" },

    { id: "sol_1_b6", label: "Servo da Fé", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Principal | Custo: 8 PE. Alvos na área (20m) testam mente (DT 5); falha os converte em servos devotos do Sol.", dx: 220, dy: -145, branchId: "ordem" },
    { id: "sol_1_s11", label: "Dízimo de Almas", tier: "support", cost: 35, requires: ["sol_1_b6"], description: "Passiva. Cada inimigo convertido em Crente gera 1 Brasa Sagrada imediatamente para a sua reserva.", dx: -85, dy: -55, branchId: "ordem" },
    { id: "sol_1_s12", label: "Propagação Viral", tier: "support", cost: 35, requires: ["sol_1_b6"], description: "Passiva. Crentes entoam hinos; inimigos próximos que escutarem testam Vontade ou são convertidos.", dx: 0, dy: -95, branchId: "ordem" },

    { id: "sol_1_b7", label: "Fervor Absoluto", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Bônus | Custo: 10 PE. Aliados em 30m ganham Imunidade a Trevas, Necrose, Frio e Venenos por toda a cena.", dx: 230, dy: 20, branchId: "ordem" },
    { id: "sol_1_s13", label: "Escudo de Fervor", tier: "support", cost: 35, requires: ["sol_1_b7"], description: "Passiva. Aliados sob Fervor mitigam 30% de todo Dano Físico, perfurante ou cortante recebido.", dx: -85, dy: -55, branchId: "ordem" },
    { id: "sol_1_s14", label: "Martírio Fanático", tier: "support", cost: 35, requires: ["sol_1_b7"], description: "Reação. Aliado com Fervor pode saltar em frente de ataque crítico direcionado a você, absorvendo 100% dano.", dx: 0, dy: -95, branchId: "ordem" },

    { id: "sol_1_b8", label: "Encarnação da Ordem", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Passiva | Custo: 0 PE. If combate estiver organizado, cura 1d10 PV no início de cada turno de forma passiva.", dx: 180, dy: -100, branchId: "ordem" },
    { id: "sol_1_s15", label: "Lucro Sagrado", tier: "support", cost: 35, requires: ["sol_1_b8"], description: "Ação Livre. Calcina ouro ou tesouros da party para curar 4d12 PVs do seu avatar de forma explosiva.", dx: -85, dy: -55, branchId: "ordem" },
    { id: "sol_1_s16", label: "Corpo Inalterável", tier: "support", cost: 35, requires: ["sol_1_b8"], description: "Passiva. Organismo imune a sangramentos, exaustão neuromuscular severa ou pragas necróticas.", dx: 0, dy: -95, branchId: "ordem" },

    // RAMO 3: O EMISSÁRIO SOLAR
    { id: "sol_1_b9", label: "Coroa da Subjugação", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Passiva | Custo: 0 PE. Aura 30m. Inimigos testam Vontade (DT 5) ou ficam Ajoelhados/Submissos (perdem movimento).", dx: 170, dy: 145, branchId: "emissario" },
    { id: "sol_1_s17", label: "Execução do Indigno", tier: "support", cost: 35, requires: ["sol_1_b9"], description: "Modificador. Herege ajoelhado que tentar atacar sofre 5d10 Dano Fogo Sagrado antes do golpe.", dx: -85, dy: -55, branchId: "emissario" },
    { id: "sol_1_s18", label: "Bateria de Adoração", tier: "support", cost: 35, requires: ["sol_1_b9"], description: "Passiva. Cada Semideus inimigo ajoelhado sob a aura gera 2 Brasas Sagradas por rodada.", dx: 0, dy: -95, branchId: "emissario" },

    { id: "sol_1_b10", label: "Derretimento Estrutural", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Reação Mítica | Custo: 10 PE. Ataque ou feitiço físico do Boss derrete contra você, causando 0 Dano.", dx: 45, dy: 220, branchId: "emissario" },
    { id: "sol_1_s19", label: "Destruição do Arsenal", tier: "support", cost: 35, requires: ["sol_1_b10"], description: "Modificador. If ataque usar arma física/artefato, funde e sela o objeto por 30 dias na campanha.", dx: -85, dy: -55, branchId: "emissario" },
    { id: "sol_1_s20", label: "Reação Cega Absoluta", tier: "support", cost: 35, requires: ["sol_1_b10"], description: "Passiva. Permite deflagrar o Derretimento mesmo se estiver Inconsciente, Aterrorizado ou controlado.", dx: 0, dy: -95, branchId: "emissario" },

    { id: "sol_1_b11", label: "Evaporação Espíritos", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Principal | Custo: 8 PE. Cone 20m. Espíritos, clones e mortos-vivos sofrem Morte Súbita se falharem no Vigor DT 4.", dx: 110, dy: 300, branchId: "emissario" },
    { id: "sol_1_s21", label: "Fim do Parasita", tier: "support", cost: 35, requires: ["sol_1_b11"], description: "Modificador. Causa 3d10 Dano Verdadeiro ao Mestre Ocultista para cada espírito expulso de seu corpo.", dx: -85, dy: -55, branchId: "emissario" },
    { id: "sol_1_s22", label: "Absorção de Essência", tier: "support", cost: 35, requires: ["sol_1_b11"], description: "Passiva. Destruir invocações ou espíritos regenera 1d10 PV e 4 PE na hora.", dx: 0, dy: -95, branchId: "emissario" },

    { id: "sol_1_b12", label: "Fornalha de Brasas", tier: "base", cost: 50, requires: ["sol_1_core"], description: "Ação Bônus | Custo: 6 PE. Por 3 rodadas, ganha 3 Brasas no início do turno; o limite máximo é removido.", dx: 100, dy: 80, branchId: "emissario" },
    { id: "sol_1_s23", label: "Sobrecarga Fotônica", tier: "support", cost: 35, requires: ["sol_1_b12"], description: "Modificador. Terminar o turno com excesso causa 4d8 Dano a inimigos em 5m, e cura igual a aliados.", dx: -85, dy: -55, branchId: "emissario" },
    { id: "sol_1_s24", label: "Sacrifício por Ação", tier: "support", cost: 35, requires: ["sol_1_b12"], description: "Ação Livre | Custo: 5 Brasas. Adquire 1 Ação Principal Adicional na mesma rodada.", dx: 0, dy: -95, branchId: "emissario" }
  ]
};

export const sunSequences: Sequence[] = [
  // ── SEQ 9: O BARDO ──────────────────────────────────────────────────────────────────
  {
    id: "sol_9", seqNum: 9,
    label: "O Bardo",
    focus: "Coro de Guerra · Arauto da Alvorada · Julgamento",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"sol_9_core", label:"O Sino de Bronze", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Sua voz faz o sangue ferver. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Coro de Guerra
      { id:"sol_9_b1", label:"Canto do Sangue", tier:"base", cost: 15, requires:["sol_9_core"],
        description:"Padrão (2 PE). Aliados (10m) recebem +2 dados em ataques corpo a corpo ou à distância até o fim do seu próximo turno.", dx: -220, dy: -150, branchId: "coro" },
      { id:"sol_9_s1", label:"Frequência da Fúria", tier:"support", cost: 10, requires:["sol_9_b1"],
        description:"O bônus do Canto do Sangue passa a se aplicar também às rolagens de Dano dos aliados.", dx: -85, dy: -55, branchId: "coro" },
      { id:"sol_9_s2", label:"Acorde Oportuno", tier:"support", cost: 10, requires:["sol_9_b1"],
        description:"Permite entoar o Canto como Ação Bônus. Duração reduzida para 1 turno, mas libera Ação Padrão.", dx: 0, dy: -95, branchId: "coro" },

      { id:"sol_9_b2", label:"Melodia da Firmeza", tier:"base", cost: 15, requires:["sol_9_core"],
        description:"Padrão (2 PE). Nota pura que acalma os nervos. +2 dados para aliados (10m) resistirem a Medo/Ilusão.", dx: -130, dy: -230, branchId: "coro" },
      { id:"sol_9_s3", label:"Refrão Purificador", tier:"support", cost: 10, requires:["sol_9_b2"],
        description:"Concede teste de resistência imediato e gratuito para aliados sob efeito de controle mental.", dx: -85, dy: -55, branchId: "coro" },
      { id:"sol_9_s4", label:"Harmonia Defensiva", tier:"support", cost: 10, requires:["sol_9_b2"],
        description:"Aliados afetados pela Melodia da Firmeza ganham +1 na Defesa (Esquiva/Bloqueio) durante a canção.", dx: 0, dy: -95, branchId: "coro" },

      // Ramo 2: O Arauto da Alvorada
      { id:"sol_9_b3", label:"Esfera do Dia", tier:"base", cost: 15, requires:["sol_9_core"],
        description:"Movimento (1 PE). Dissipa escuridão não-mágica (15m) por 1 hora. Luz quente e protetora.", dx: -10, dy: -225, branchId: "arauto" },
      { id:"sol_9_s5", label:"Flash do Meio-Dia", tier:"support", cost: 10, requires:["sol_9_b3"],
        description:"Explode a esfera como uma Ação. Cega inimigos no raio (DT 2 Vigor) por 1 turno.", dx: -85, dy: -55, branchId: "arauto" },
      { id:"sol_9_s6", label:"Luz da Verdade", tier:"support", cost: 10, requires:["sol_9_b3"],
        description:"Revela auras de ilusões e anula invisibilidade leve. Revelar algo gera 1 Brasa Sagrada.", dx: 0, dy: -95, branchId: "arauto" },

      { id:"sol_9_b4", label:"Olhar Inquisidor", tier:"base", cost: 15, requires:["sol_9_core"],
        description:"Livre (2 PE). Sabe instintivamente se a próxima frase do alvo é uma mentira. 1x por cena.", dx: 120, dy: -210, branchId: "arauto" },
      { id:"sol_9_s7", label:"Queimar a Língua", tier:"support", cost: 10, requires:["sol_9_b4"],
        description:"Se o alvo mentir, sofre 1 Dano Letal e tem dificuldade com feitiços verbais. Gera 1 Brasa.", dx: -85, dy: -55, branchId: "arauto" },
      { id:"sol_9_s8", label:"Sentir a Mácula", tier:"support", cost: 10, requires:["sol_9_b4"],
        description:"Detecta Artefatos amaldiçoados ou seres das Trevas/Morte disfarçados sob o seu olhar.", dx: 0, dy: -95, branchId: "arauto" },

      // Ramo 3: A Centelha do Julgamento
      { id:"sol_9_b5", label:"Golpe do Sol", tier:"base", cost: 15, requires:["sol_9_core"],
        description:"Ataque (1 PE). Imbui golpe com luz. Dano sagrado dobrado contra mortos-vivos e abissais.", dx: 220, dy: -145, branchId: "centelha" },
      { id:"sol_9_s9", label:"Fagulha Persistente", tier:"support", cost: 10, requires:["sol_9_b5"],
        description:"Incentiva Queimadura no alvo (1d4 dano de fogo p/ turno até apagar).", dx: -85, dy: -55, branchId: "centelha" },
      { id:"sol_9_s10", label:"Marca Radiante", tier:"support", cost: 10, requires:["sol_9_b5"],
        description:"Alvo brilha e não pode usar furtividade por 3 turnos. Aliados ignoram cobertura leve contra ele.", dx: 0, dy: -95, branchId: "centelha" },

      { id:"sol_9_b6", label:"Ritual de Água Solar", tier:"base", cost: 15, requires:["sol_9_core"],
        description:"Ritual 1min (2 PE). Cria Água Solar: cura 1d6 PV ou causa 1d6 Sagrado se arremessada.", dx: 230, dy: 20, branchId: "centelha" },
      { id:"sol_9_s11", label:"Água Fervente", tier:"support", cost: 10, requires:["sol_9_b6"],
        description:"Dano contra trevas sobe para 2d6. Purifica venenos mundanos se ingerida.", dx: -85, dy: -55, branchId: "centelha" },
      { id:"sol_9_s12", label:"Ungir Armamento", tier:"support", cost: 10, requires:["sol_9_b6"],
        description:"Derrama Água Solar na arma de aliado. Próximo ataque causa Dano Sagrado extra (gera Brasa).", dx: 0, dy: -95, branchId: "centelha" }
    ],
  },
  // ── SEQ 8: SUPLICANTE DA LUZ ────────────────────────────────────────────────────────
  {
    id: "sol_8", seqNum: 8,
    label: "Suplicante da Luz",
    focus: "Sol que Enxerga · Arauto do Meio-Dia · Oficiante",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"sol_8_core", label:"O Sol que Enxerga", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A fé é uma chama que consome o indigno. Olhos de Ouro: visão total no breu.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Arauto do Meio-Dia
      { id:"sol_8_b1", label:"O Falso Dia", tier:"base", cost: 15, requires:["sol_8_core"],
        description:"Padrão (3 PE). Conjura sol miniatura (10m). Dissipa qualquer escuridão mágica por 10min.", dx: -220, dy: -150, branchId: "meiodia" },
      { id:"sol_8_s1", label:"Fótons Cortantes", tier:"support", cost: 10, requires:["sol_8_b1"],
        description:"Criaturas malignas na área sofrem 1d4 Dano Sagrado; DT de magias de Trevas aumenta em +1.", dx: -85, dy: -55, branchId: "meiodia" },
      { id:"sol_8_s2", label:"Cegueira Purificadora", tier:"support", cost: 10, requires:["sol_8_b1"],
        description:"Explode esfera (Bônus). Inimigos na área testam Vigor (DT 2) ou ficam cegos.", dx: 0, dy: -95, branchId: "meiodia" },

      { id:"sol_8_b2", label:"Bênção do Amanhecer", tier:"base", cost: 15, requires:["sol_8_core"],
        description:"Padrão (3 PE). Abençoa 2 aliados (5m). +2 dados contra Medo, Frio, Escuridão e Necrótico.", dx: -130, dy: -230, branchId: "meiodia" },
      { id:"sol_8_s3", label:"Aço Consagrado", tier:"support", cost: 10, requires:["sol_8_b2"],
        description:"Armas de aliados abençoados ganham 'Sagrada' e +1 de Dano contra mortos-vivos/demônios.", dx: -85, dy: -55, branchId: "meiodia" },
      { id:"sol_8_s4", label:"O Despertar", tier:"support", cost: 10, requires:["sol_8_b2"],
        description:"Reação. Cancela instantaneamente efeitos de paralisia, lentidão ou sono mágico em aliado.", dx: 0, dy: -95, branchId: "meiodia" },

      // Ramo 2: O Fogo do Inquisidor
      { id:"sol_8_b3", label:"Sopro de Chamas", tier:"base", cost: 15, requires:["sol_8_core"],
        description:"Padrão (3 PE). Cone de fogo (5m). 2d6 Dano Fogo Sagrado. Falha em Destreza causa Queimadura.", dx: -10, dy: -225, branchId: "fogo" },
      { id:"sol_8_s5", label:"Incinerar Máculas", tier:"support", cost: 10, requires:["sol_8_b3"],
        description:"Dano sobe para 2d8. Gera +1 Brasa se incinerar criatura das Trevas ou item amaldiçoado.", dx: -85, dy: -55, branchId: "fogo" },
      { id:"sol_8_s6", label:"Barreira de Cinzas", tier:"support", cost: 10, requires:["sol_8_b3"],
        description:"Cria muralha de fogo (3m). Derrete projéteis não-mágicos e concede Defesa Total contra disparos.", dx: 0, dy: -95, branchId: "fogo" },

      { id:"sol_8_b4", label:"Vislumbre da Forma", tier:"base", cost: 15, requires:["sol_8_core"],
        description:"Movimento (2 PE). Vê através de TODAS as ilusões e metamorfoses num raio de 10m por 1 turno.", dx: 120, dy: -210, branchId: "fogo" },
      { id:"sol_8_s7", label:"Expor a Mentira", tier:"support", cost: 10, requires:["sol_8_b4"],
        description:"Ao revelar criatura oculta, ela fica abalada (-1 dado) por 1 turno. Gera 1 Brasa.", dx: -85, dy: -55, branchId: "fogo" },
      { id:"sol_8_s8", label:"Marcar o Herege", tier:"support", cost: 10, requires:["sol_8_b4"],
        description:"Alvo revelado brilha como tocha até o fim da cena. +1 Sucesso Automático em ataques aliados.", dx: 0, dy: -95, branchId: "fogo" },

      // Ramo 3: O Oficiante
      { id:"sol_8_b5", label:"Pilar de Fogo", tier:"base", cost: 15, requires:["sol_8_core"],
        description:"Ritual 10min (4 PE). Fúria celestial (30m). Causa 4d10 Dano Sagrado num raio de 3m.", dx: 220, dy: -145, branchId: "oficiante" },
      { id:"sol_8_s9", label:"Foco Condensado", tier:"support", cost: 10, requires:["sol_8_b5"],
        description:"Foca em alvo único. Dano sobe para 6d10 e ignora 5 pontos de Armadura.", dx: -85, dy: -55, branchId: "oficiante" },
      { id:"sol_8_s10", label:"Pilar Retardado", tier:"support", cost: 10, requires:["sol_8_b5"],
        description:"'Segura' o pilar no céu por 1h. Ativação via Ação Livre como armadilha mental.", dx: 0, dy: -95, branchId: "oficiante" },

      { id:"sol_8_b6", label:"Consagração de Água", tier:"base", cost: 15, requires:["sol_8_core"],
        description:"Ritual 5min (2 PE). Purifica barril. Água cura 2d6 PV ou causa 2d6 Sagrado.", dx: 230, dy: 20, branchId: "oficiante" },
      { id:"sol_8_s11", label:"Cura Sanidade", tier:"support", cost: 10, requires:["sol_8_b6"],
        description:"A água benta agora também cura 1 Nível de Degradação de Sanidade temporária.", dx: -85, dy: -55, branchId: "oficiante" },
      { id:"sol_8_s12", label:"Chuva Purificadora", tier:"support", cost: 10, requires:["sol_8_b6"],
        description:"Ação (1 PE). Espalha água em 5m. Purifica venenos e revela rastros espirituais invisíveis.", dx: 0, dy: -95, branchId: "oficiante" }
    ],
  },
  // ── SEQ 7: SUMO SACERDOTE SOLAR ─────────────────────────────────────────────────────
  {
    id: "sol_7", seqNum: 7,
    label: "Sumo Sacerdote Solar",
    focus: "Templo Vivo · Baluarte da Ordem · Conhecimento Sagrado",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"sol_7_core", label:"O Templo Vivo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Seu corpo é um santuário. Imunidade a doenças e venenos; pele queima o mal.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Fúria do Inquisidor
      { id:"sol_7_b1", label:"Luz Flamejante", tier:"base", cost: 15, requires:["sol_7_core"],
        description:"Padrão (4 PE). Pilar concentrado de 20m. Causa 3d10 Dano Sagrado/Luz sobre um alvo.", dx: -220, dy: -150, branchId: "furia" },
      { id:"sol_7_s1", label:"Fogo de Luz", tier:"support", cost: 10, requires:["sol_7_b1"],
        description:"Pilar explode em área (5m). Inimigos testam Reflexos para reduzir dano pela metade.", dx: -85, dy: -55, branchId: "furia" },
      { id:"sol_7_s2", label:"Marca da Cinza", tier:"support", cost: 10, requires:["sol_7_b1"],
        description:"Alvo marcado por cinza brilhante: próximo ataque aliado recebe +2 dados de bônus.", dx: 0, dy: -95, branchId: "furia" },

      { id:"sol_7_b2", label:"Clivagem Purificadora", tier:"base", cost: 15, requires:["sol_7_core"],
        description:"Bônus (2 PE). Imbui ataques físicos com ira do Sol. Próximos 3 ataques causam +1d6 Sagrado.", dx: -130, dy: -230, branchId: "furia" },
      { id:"sol_7_s3", label:"Gume Inextinguível", tier:"support", cost: 10, requires:["sol_7_b2"],
        description:"Matar criatura das trevas restaura carga da habilidade e gera 1 Brasa Sagrada.", dx: -85, dy: -55, branchId: "furia" },
      { id:"sol_7_s4", label:"Quebra-Maldições", tier:"support", cost: 10, requires:["sol_7_b2"],
        description:"Ignora Armadura ou Resistência vinda de magia de Corrupção ou Necromancia.", dx: 0, dy: -95, branchId: "furia" },

      // Ramo 2: O Baluarte da Ordem
      { id:"sol_7_b3", label:"Halo Solar", tier:"base", cost: 15, requires:["sol_7_core"],
        description:"Padrão (4 PE). Aura de 20m por uma cena. Imunidade ao Medo e +2 dados contra Trevas/Morte.", dx: -10, dy: -225, branchId: "baluarte" },
      { id:"sol_7_s5", label:"Santuário Portátil", tier:"support", cost: 10, requires:["sol_7_b3"],
        description:"Aura fisicamente defensiva: repele inimigos que falharem no teste de Vontade ao tentar entrar.", dx: -85, dy: -55, branchId: "baluarte" },
      { id:"sol_7_s6", label:"Oração Coletiva", tier:"support", cost: 10, requires:["sol_7_b3"],
        description:"Enquanto Halo ativo: a primeira cura de aliado na área tem efeito aumentado em 50%.", dx: 0, dy: -95, branchId: "baluarte" },

      { id:"sol_7_b4", label:"Juramento Sagrado", tier:"base", cost: 15, requires:["sol_7_core"],
        description:"Bônus (3 PE). Declara juramento. Força e Vigor do alvo (você ou aliado) aumentam em +1.", dx: 120, dy: -210, branchId: "baluarte" },
      { id:"sol_7_s7", label:"Juramento Vingança", tier:"support", cost: 10, requires:["sol_7_b4"],
        description:"Se alvo sofrer crítico, seu próximo ataque contra o agressor é Sucesso Crítico automático.", dx: -85, dy: -55, branchId: "baluarte" },
      { id:"sol_7_s8", label:"Juramento Resistência", tier:"support", cost: 10, requires:["sol_7_b4"],
        description:"Alvo do juramento ganha +2 de Armadura física permanente enquanto durar o efeito.", dx: 0, dy: -95, branchId: "baluarte" },

      // Ramo 3: O Conhecimento Sagrado
      { id:"sol_7_b5", label:"Água Benta S7", tier:"base", cost: 15, requires:["sol_7_core"],
        description:"Ritual 10min (3 PE). Cria 3 frascos. Causa 2d8 Sagrado em trevas e cura doenças mundanas.", dx: 220, dy: -145, branchId: "conhecimento" },
      { id:"sol_7_s9", label:"Fonte Abençoada", tier:"support", cost: 10, requires:["sol_7_b5"],
        description:"Consagra fonte inteira (24h). Bebedores curam doenças e ganham +1 Vontade.", dx: -85, dy: -55, branchId: "conhecimento" },
      { id:"sol_7_s10", label:"Armamento Sagrado", tier:"support", cost: 10, requires:["sol_7_b5"],
        description:"Usa frasco em arma de aliado. Causa Dano Sagrado por toda a cena (gera Brasas).", dx: 0, dy: -95, branchId: "conhecimento" },

      { id:"sol_7_b6", label:"Visão Solar", tier:"base", cost: 15, requires:["sol_7_core"],
        description:"Movimento (2 PE). Vê verdadeira forma de ilusão/invisibilidade (Seq 6-) por toda a cena.", dx: 230, dy: 20, branchId: "conhecimento" },
      { id:"sol_7_s11", label:"Expor Heresia", tier:"support", cost: 10, requires:["sol_7_b6"],
        description:"Desfaz instantaneamente a ilusão/invisibilidade do alvo para todos verem. Gera 1 Brasa.", dx: -85, dy: -55, branchId: "conhecimento" },
      { id:"sol_7_s12", label:"Detective de Mentiras", tier:"support", cost: 10, requires:["sol_7_b6"],
        description:"Sua Visão Solar agora também funciona como detector de mentiras infalível (Olhar Inquisidor).", dx: 0, dy: -95, branchId: "conhecimento" }
    ],
  },
  // ── SEQ 6: O NOTÁRIO ────────────────────────────────────────────────────────────────
  {
    id: "sol_6", seqNum: 6,
    label: "O Notário",
    focus: "Palavra de Ouro · Avalista Divino · Juiz dos Contratos",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"sol_6_core", label:"A Palavra de Ouro", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Regra de Custo: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Avalista Divino
      { id:"sol_6_b1", label:"Notarização de Amplificação", tier:"base", cost: 15, requires:["sol_6_core"],
        description:"Bônus (3 PE). Declara: 'Que seja eficaz!' ao aliado conjurar/atacar. Alvo adiciona +2 Dados no teste e ganha +1 Sucesso [S] absoluto final.", dx: -220, dy: -150, branchId: "avalista" },
      { id:"sol_6_s1", label:"Eco da Glória", tier:"support", cost: 10, requires:["sol_6_b1"],
        description:"Modificador (Nenhum). Se a habilidade amplificada resultar em Acerto Crítico, gera imediatamente 1 Brasa Sagrada para a sua reserva.", dx: -85, dy: -55, branchId: "avalista" },
      { id:"sol_6_s2", label:"Purificação Extrema", tier:"support", cost: 10, requires:["sol_6_b1"],
        description:"Modificador (Nenhum). Se a habilidade amplificada já causar Dano Sagrado ou de Fogo, o dano torna-se Totalmente Irredutível contra alvos sombrios/mutantes.", dx: 0, dy: -95, branchId: "avalista" },

      { id:"sol_6_b2", label:"Notarização de Anulação", tier:"base", cost: 15, requires:["sol_6_core"],
        description:"Reação (4 PE). Gatilho: Inimigo conjura Buff/Cura/Forma Mítica. Teste disputado Carisma + Ocultismo vs. Espiritualidade do alvo para anular a magia.", dx: -130, dy: -230, branchId: "avalista" },
      { id:"sol_6_s3", label:"Condenação da Heresia", tier:"support", cost: 10, requires:["sol_6_b2"],
        description:"Modificador (Nenhum). Anular magia de Caminho profano com sucesso causa 1d8 Dano de Fogo Sagrado de retaliação e gera 1 Brasa Sagrada.", dx: -85, dy: -55, branchId: "avalista" },
      { id:"sol_6_s4", label:"O Veto de Domínio", tier:"support", cost: 10, requires:["sol_6_b2"],
        description:"Modificador (Nenhum). Pode usar Veto como Ação Padrão para focar e dissipar magia contínua ou efeito de área ativo (10m).", dx: 0, dy: -95, branchId: "avalista" },

      { id:"sol_6_b3", label:"Notarização de Transferência", tier:"base", cost: 15, requires:["sol_6_core"],
        description:"Bônus (2 PE). Redireciona Buff/Cura de aliado para outro (10m). Para roubar Buff/Cura de inimigo, passa em teste disputado Razão+Ocultismo vs Vontade.", dx: -10, dy: -225, branchId: "avalista" },
      { id:"sol_6_s5", label:"Tributo do Notário", tier:"support", cost: 10, requires:["sol_6_b3"],
        description:"Modificador (Nenhum). Ao redirecionar feitiço inimigo com sucesso, você absorve resíduos mágicos recuperando 1d4 PE.", dx: -85, dy: -55, branchId: "avalista" },
      { id:"sol_6_s6", label:"Espelho da Providência", tier:"support", cost: 10, requires:["sol_6_b3"],
        description:"Modificador (+2 PE). Redirecionar magia de aliado duplica o efeito: afeta o alvo original e o novo alvo designado.", dx: 0, dy: -95, branchId: "avalista" },

      // Ramo 2: O Juiz dos Contratos
      { id:"sol_6_b4", label:"Contrato Inviolável", tier:"base", cost: 15, requires:["sol_6_core"],
        description:"Ritual 5min (3 PE). Sela acordo entre criaturas voluntárias. Parte que quebrar intencionalmente sofre 3d10 Dano Fogo Sagrado Irredutível/Agravado e Atordoado.", dx: 120, dy: -210, branchId: "juiz" },
      { id:"sol_6_s7", label:"Autenticação Absoluta", tier:"support", cost: 10, requires:["sol_6_b4"],
        description:"Modificador (Nenhum). Ação Movimento: Sabe sem rolar dados se documento, contrato, obra ou item é falso, ilusório, ou fardo de Artefato.", dx: -85, dy: -55, branchId: "juiz" },
      { id:"sol_6_s8", label:"Os Espólios da Fortuna", tier:"support", cost: 10, requires:["sol_6_b4"],
        description:"Modificador (Nenhum). Vantagem (+2 Dados) em comércio/negociação. Concede acesso aos benefícios de Recursos Nível 4 em áreas urbanas.", dx: 0, dy: -95, branchId: "juiz" },

      { id:"sol_6_b5", label:"Veredito Retardado", tier:"base", cost: 15, requires:["sol_6_core"],
        description:"Bônus (2 PE). Sentencia inimigo (15m) com Marca de Fogo (3r). Primeira vez/turno que ferir aliado, sofre 1d8 Dano Fogo Sagrado de retaliação automática.", dx: 220, dy: -145, branchId: "juiz" },
      { id:"sol_6_s9", label:"Chama Julgadora", tier:"support", cost: 10, requires:["sol_6_b5"],
        description:"Modificador (Nenhum). A marca detona e causa o dano de retaliação em todas as vezes que o alvo atacar com sucesso um aliado.", dx: -85, dy: -55, branchId: "juiz" },
      { id:"sol_6_s10", label:"Submissão Forçada", tier:"support", cost: 10, requires:["sol_6_b5"],
        description:"Modificador (Nenhum). Quando alvo sofre dano de retaliação do Veredito, seu deslocamento atual é reduzido à metade.", dx: 0, dy: -95, branchId: "juiz" },

      { id:"sol_6_b6", label:"Fiança Espiritual", tier:"base", cost: 15, requires:["sol_6_core"],
        description:"Reação (3 PE). Gatilho: Aliado a 10m cai a 0 PV ou falha em teste de Morte/Sanidade. Aliado é estabilizado com 1 PV. Você sofre 1d6 Dano Letal Irredutível.", dx: 230, dy: 20, branchId: "juiz" },
      { id:"sol_6_s11", label:"Testemunha de Defesa", tier:"support", cost: 10, requires:["sol_6_b6"],
        description:"Modificador (Nenhum). Aliado resgatado recebe proteção: próximo ataque contra ele rola com Desvantagem Absoluta (rola 3, pega pior).", dx: -85, dy: -55, branchId: "juiz" },
      { id:"sol_6_s12", label:"Dívida de Sangue", tier:"support", cost: 10, requires:["sol_6_b6"],
        description:"Modificador (Nenhum). Ao sofrer o dano irreduível da Fiança, gera 2 Brasas Sagradas imediatamente.", dx: 0, dy: -95, branchId: "juiz" }
    ]
  },
  // ── SEQ 5: O SACERDOTE DA LUZ ────────────────────────────────────────────────────────
  {
    id: "sol_5", seqNum: 5,
    label: "O Sacerdote da Luz",
    focus: "A Ira dos Céus · Bastião do Zênite · Exorcista Absoluto",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"sol_5_core", label:"A Presença do Sol", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Regra de Custo de Semideus: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência. Os demais custam 30 PA, e as Evoluções 15 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Ira dos Céus
      { id:"sol_5_b1", label:"Luz da Santidade", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Completa (6 PE). Pilar de luz branca incandescente (3m) a até 30m. Causa 5d10 Dano Fogo Sagrado. Mortos-vivos/abissais com PV < 30 vaporizam sob falha de Instinto (Reflexos) DT 5.", dx: -220, dy: -150, branchId: "ira" },
      { id:"sol_5_s1", label:"Olhos do Sol", tier:"support", cost: 20, requires:["sol_5_b1"],
        description:"Modificador (Nenhum). Ativação do pilar acende automaticamente a Visão Solar (S8) sem custo extra de PE por toda a cena.", dx: -85, dy: -55, branchId: "ira" },
      { id:"sol_5_s2", label:"Retenção de Cinzas", tier:"support", cost: 20, requires:["sol_5_b1"],
        description:"Modificador (Nenhum). Se destruir Artefato amaldiçoado Grau 3 ou lacaio, a maldição é suprimida ou essência cristalizada, permitindo recuperá-los com segurança.", dx: 0, dy: -95, branchId: "ira" },

      { id:"sol_5_b2", label:"Lança da Alvorada", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Principal (3 PE). Lança de luz sólida: ataque corpo a corpo ou arremesso causa 3d8 Dano Perfurante/Sagrado (+3 Dados vs Trevas/Morte). Brilha (5m) por 3 rodadas.", dx: -130, dy: -230, branchId: "ira" },
      { id:"sol_5_s3", label:"Fio Cauterizador", tier:"support", cost: 20, requires:["sol_5_b2"],
        description:"Modificador (Nenhum). Inimigos atingidos pela Lança são impedidos de regenerar ou receber qualquer cura por 2 rodadas.", dx: -85, dy: -55, branchId: "ira" },
      { id:"sol_5_s4", label:"Chama Guiada", tier:"support", cost: 20, requires:["sol_5_b2"],
        description:"Modificador (Nenhum). Ação Bônus nos turnos seguintes: explode a lança, causando 2d6 Dano de Fogo Sagrado automático em inimigos adjacentes.", dx: 0, dy: -95, branchId: "ira" },

      { id:"sol_5_b3", label:"Martelo da Purificação", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Principal (3 PE). Materializa martelo por 1min. Causa 3d8 Dano Sagrado/Contusão usando Instinto (Força) ou Carisma. Alvo testa Vigor DT 4 ou fica Atordoado.", dx: -10, dy: -225, branchId: "ira" },
      { id:"sol_5_s5", label:"Quebrar Altares Sombrios", tier:"support", cost: 20, requires:["sol_5_b3"],
        description:"Modificador (Nenhum). O dano base do martelo é dobrado contra objetos amaldiçoados, barreiras necromânticas, portas lacradas ou construtos.", dx: -85, dy: -55, branchId: "ira" },
      { id:"sol_5_s6", label:"Martelo do Sacrifício", tier:"support", cost: 20, requires:["sol_5_b3"],
        description:"Modificador (Nenhum). Se tiver 50% ou menos PV, ganha +1d8 de dano. Cada golpe com martelo tem 50% de chance de gerar 1 Brasa Sagrada.", dx: 0, dy: -95, branchId: "ira" },

      // Ramo 2: O Bastião do Zênite
      { id:"sol_5_b4", label:"Halo da Purificação", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Principal (5 PE). Cúpula dourada de 15m acompanha seus movimentos. Aliados imunes a medo/controle/frio e curam 1d6 PV/turno. Inimigos sofrem 2d4 Dano Sagrado/turno.", dx: 120, dy: -210, branchId: "bastiao" },
      { id:"sol_5_s7", label:"Muralha do Zênite", tier:"support", cost: 20, requires:["sol_5_b4"],
        description:"Modificador (1 Brasa Sagrada). Reação: condensa borda do Halo em barreira de vidro físico, concedendo +5 Dados na Defesa contra ataque letal iminente.", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"sol_5_s8", label:"Expurgar a Mentira", tier:"support", cost: 20, requires:["sol_5_b4"],
        description:"Modificador (Nenhum). Inimigo conjura ilusão/invisibilidade/furtividade no Halo com Desvantagem Absoluta. Se falhar, ganha Marca de Fogo e sofre dano do Halo dobrado.", dx: 0, dy: -95, branchId: "bastiao" },

      { id:"sol_5_b5", label:"Imunidade ao Horror", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Bônus (2 PE). Aliado a 10m perde medo/pânico/abalado e ganha Imunidade total a ataques psíquicos e Dano de Sanidade por 2 rodadas.", dx: 220, dy: -145, branchId: "bastiao" },
      { id:"sol_5_s9", label:"Compartilhar o Fardo", tier:"support", cost: 20, requires:["sol_5_b5"],
        description:"Modificador (Nenhum). Todo o Dano Físico sofrido pelo aliado é dividido igualmente (metade/metade) entre você e ele por 2 turnos.", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"sol_5_s10", label:"Coragem Contagiosa", tier:"support", cost: 20, requires:["sol_5_b5"],
        description:"Modificador (Nenhum). O aliado purificado ganha adrenalina: seu próximo ataque rola com +2 Dados e ganha qualidade Brutal.", dx: 0, dy: -95, branchId: "bastiao" },

      { id:"sol_5_b6", label:"Muralha de Luz Sólida", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Principal (4 PE). Ergue muralha física (10m x 3m) com PVs = Vigor x 5 e RD 5. Bloqueia visão/movimento; dissipa projéteis/magias profanas de nível baixo.", dx: 230, dy: 20, branchId: "bastiao" },
      { id:"sol_5_s11", label:"Muralha de Espelhos", tier:"support", cost: 20, requires:["sol_5_b6"],
        description:"Modificador (Nenhum). Primeira vez na cena que a muralha for alvo de feitiço letal de alvo único, reflete-o ao conjurador e se desfaz.", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"sol_5_s12", label:"Santuário Temporário", tier:"support", cost: 20, requires:["sol_5_b6"],
        description:"Modificador (Nenhum). Aliados em cobertura total atrás da muralha recuperam 1d4 PV passivamente por turno.", dx: 0, dy: -95, branchId: "bastiao" },

      // Ramo 3: O Exorcista Absoluto
      { id:"sol_5_b7", label:"Evaporação Mística", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Principal (4 PE). Teste Razão + Ocultismo DT 5. Dissolve efeito mágico persistente ou contínuo. Apaga animação necromântica de mortos-vivos (caem inertes).", dx: 170, dy: 145, branchId: "exorcista" },
      { id:"sol_5_s13", label:"Purificar a Alma Viva", tier:"support", cost: 20, requires:["sol_5_b7"],
        description:"Modificador (Nenhum). Exorcisa aliado sob possessão/parasitismo. Teste disputado contra Vontade do invasor; se vencer, causa 2d6 Dano Fogo Sagrado nele.", dx: -85, dy: -55, branchId: "exorcista" },
      { id:"sol_5_s14", label:"Recarga Purificadora", tier:"support", cost: 20, requires:["sol_5_b7"],
        description:"Modificador (Nenhum). Dissipar com sucesso magia ou summon de nível Semideus ou superior gera imediatamente 2 Brasas Sagradas.", dx: 0, dy: -95, branchId: "exorcista" },

      { id:"sol_5_b8", label:"Toque Purificador", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Principal (2 PE). Toca alvo; remove instantaneamente veneno comum, doença mundana letal ou maldição mágica de nível baixo.", dx: 45, dy: 220, branchId: "exorcista" },
      { id:"sol_5_s15", label:"Cauterização Sagrada", tier:"support", cost: 20, requires:["sol_5_b8"],
        description:"Modificador (Nenhum). O toque também cura 2d6 PV imediatos no alvo pela regeneração celular acelerada.", dx: -85, dy: -55, branchId: "exorcista" },
      { id:"sol_5_s16", label:"Expurgo Forçado", tier:"support", cost: 20, requires:["sol_5_b8"],
        description:"Modificador (Nenhum). Ataque corpo a corpo (toque) contra inimigo queima e destrói um buff místico ativo ou condição benéfica dele.", dx: 0, dy: -95, branchId: "exorcista" },

      { id:"sol_5_b9", label:"Combate Versátil", tier:"base", cost: 30, requires:["sol_5_core"],
        description:"Passivo (0 PE). Proficiente em todas as armas corpo a corpo. Usa Carisma no lugar de Instinto (Força/Destreza) para acerto/dano se a arma for Sagrada.", dx: -90, dy: 300, branchId: "exorcista" },
      { id:"sol_5_s17", label:"O Peso da Luz", tier:"support", cost: 20, requires:["sol_5_b9"],
        description:"Modificador (Nenhum). Golpes em alvos sombrios/abissais forçam teste de Instinto (Força) DT 3; falha empurra o alvo 2m para trás.", dx: -85, dy: -55, branchId: "exorcista" },
      { id:"sol_5_s18", label:"Reflexo Cego", tier:"support", cost: 20, requires:["sol_5_b9"],
        description:"Modificador (Nenhum). Reação: arma brilha, ofuscando atacante corpo a corpo iminente e aplicando -2 Dados na rolagem de acerto.", dx: 0, dy: -95, branchId: "exorcista" }
    ]
  },
  // ── SEQ 4: O SEM SOMBRA ──────────────────────────────────────────────────────────────
  {
    id: "sol_4", seqNum: 4,
    label: "O Sem Sombra",
    focus: "O Domínio do Sol Invicto · Armadura da Alvorada · Exorcista Absoluto",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"sol_4_core", label:"O Sol Corpóreo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Regra de Custo de Semideus: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Chama
      { id:"sol_4_b1", label:"Domínio do Sol Invicto", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Principal (6 PE). Área de 30m vira sol brilhante por toda a cena. Inimigos sofrem -2 Dados em furtividade e magias de Trevas/Morte. Armadilhas e segredos brilham.", dx: -220, dy: -150, branchId: "chama" },
      { id:"sol_4_s1", label:"Solo Sagrado", tier:"support", cost: 20, requires:["sol_4_b1"],
        description:"Modificador (Nenhum). Inimigos das Trevas/Morte/Mutantes/Abissais tratam a área como Terreno Difícil e são impedidos de usar Teleporte ou Phasing.", dx: -85, dy: -55, branchId: "chama" },
      { id:"sol_4_s2", label:"Purificação Contínua", tier:"support", cost: 20, requires:["sol_4_b1"],
        description:"Modificador (Nenhum). Inimigos no Domínio sofrem 2d6 Dano Sagrado automático no início de cada um de seus turnos.", dx: 0, dy: -95, branchId: "chama" },

      { id:"sol_4_b2", label:"Sol Ardente", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Principal (8 PE). Explosão de 10m in ponto a até 50m. Causa 6d8 Dano Fogo/Sagrado. Instinto (Reflexos) DT 5 reduz dano à metade. Fogo Amigo ativo.", dx: -130, dy: -230, branchId: "chama" },
      { id:"sol_4_s3", label:"Fogo Líquido", tier:"support", cost: 20, requires:["sol_4_b2"],
        description:"Modificador (Nenhum). Chão na área de explosão continua em chamas por 3 rodadas, causando 2d6 Dano de Fogo a quem entrar/começar turno ali.", dx: -85, dy: -55, branchId: "chama" },
      { id:"sol_4_s4", label:"Explosão Controlada", tier:"support", cost: 20, requires:["sol_4_b2"],
        description:"Modificador (+2 PE). Escolhe aliados (até Carisma) dentro da área para serem completamente imunes ao dano e efeitos da explosão.", dx: 0, dy: -95, branchId: "chama" },

      { id:"sol_4_b3", label:"Raio de Luz Pura", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Principal (5 PE). Linha reta de 15m: todos sofrem 4d10 Dano Sagrado (Instinto Reflexos DT 5 reduz metade). Derrete metais mundanos e quebra barreiras fracas.", dx: -10, dy: -225, branchId: "chama" },
      { id:"sol_4_s5", label:"Raio Penetrante", tier:"support", cost: 20, requires:["sol_4_b3"],
        description:"Modificador (Nenhum). Raio de luz ignora completamente qualquer Armadura de Absorção ou Resistência a Dano de alvos corrompidos/trevas/morte.", dx: -85, dy: -55, branchId: "chama" },
      { id:"sol_4_s6", label:"Varredura de Luz", tier:"support", cost: 20, requires:["sol_4_b3"],
        description:"Modificador (Ação Bônus). Arraste do raio cria cone de 5m à frente, aplicando os mesmos danos e testes a todos na área.", dx: 0, dy: -95, branchId: "chama" },

      // Ramo 2: A Armadura da Alvorada
      { id:"sol_4_b4", label:"Equipamento Sagrado", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Bônus (4 PE). Armadura de luz sólida por 1 cena. Ganha Armadura 6 (RD 6 extra). Seus ataques desarmados causam dano de manoplas pesadas mágicas.", dx: 120, dy: -210, branchId: "armadura" },
      { id:"sol_4_s7", label:"Arma da Vontade", tier:"support", cost: 20, requires:["sol_4_b4"],
        description:"Modificador (+2 PE). Materializa arma de duas mãos de pura luz (3d8 Dano Sagrado, Brutal/Atordoante no crítico).", dx: -85, dy: -55, branchId: "armadura" },
      { id:"sol_4_s8", label:"Baluarte Impenetrável", tier:"support", cost: 20, requires:["sol_4_b4"],
        description:"Modificador (Reação). Dobra o valor da Armadura (de RD 6 para RD 12) contra um único ataque letal ou magia física iminente.", dx: 0, dy: -95, branchId: "armadura" },

      { id:"sol_4_b5", label:"Lança do Sol", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Principal (4 PE). Arremessa lança de luz (60m). +3 Dados vs escuridão/abissais. Causa 4d8 Dano Sagrado/Perfurante e cega alvos a 3m por 1 rodada.", dx: 220, dy: -145, branchId: "armadura" },
      { id:"sol_4_s9", label:"Lança Teleguiada", tier:"support", cost: 20, requires:["sol_4_b5"],
        description:"Modificador (+2 PE). Lança contorna coberturas totais e ignora testes de Defesa/Esquiva do alvo, garantindo acerto.", dx: -85, dy: -55, branchId: "armadura" },
      { id:"sol_4_s10", label:"Miniatura de Sol", tier:"support", cost: 20, requires:["sol_4_b5"],
        description:"Modificador (Nenhum). A lança fincada no chão vira mini-sol (10m) que funciona como o Domínio do Sol Invicto por 3 rodadas.", dx: 0, dy: -95, branchId: "armadura" },

      { id:"sol_4_b6", label:"Juramento Solar", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Principal (5 PE). Aliado ganha +2 Dados em Atributo Físico por 1min e ataques mundanos causam Dano Sagrado adicional.", dx: 230, dy: 20, branchId: "armadura" },
      { id:"sol_4_s11", label:"Juramento de Vingança", tier:"support", cost: 20, requires:["sol_4_b6"],
        description:"Modificador (Nenhum). Se o aliado cair a 0 PV, o agressor sofre retaliação imediata de Luz da Santidade (5d10 dano) sem custos.", dx: -85, dy: -55, branchId: "armadura" },
      { id:"sol_4_s12", label:"Juramento Coletivo", tier:"support", cost: 20, requires:["sol_4_b6"],
        description:"Modificador (3 Brasas Sagradas). Aplica o Juramento Solar a todos os aliados em um raio de 10m com uma única conjuração.", dx: 0, dy: -95, branchId: "armadura" },

      // Ramo 3: O Exorcista Absoluto
      { id:"sol_4_b7", label:"Toque da Purificação", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Principal (5 PE). Toca alvo; destrói qualquer Maldição, Doença Mágica, Veneno Sobrenatural ou Corrupção de nível Semideus ou inferior.", dx: 170, dy: 145, branchId: "exorcista" },
      { id:"sol_4_s13", label:"Quebrar a Semente", tier:"support", cost: 20, requires:["sol_4_b7"],
        description:"Modificador (Nenhum). Desfaz transformações forçadas/possessões (Lobisomem, Mutante, Parasita, Espectro). Causa 3d6 Dano Fogo Sagrado se forçar reversão.", dx: -85, dy: -55, branchId: "exorcista" },
      { id:"sol_4_s14", label:"Purificar Artefato", tier:"support", cost: 20, requires:["sol_4_b7"],
        description:"Modificador (Nenhum). Ritual de 1 hora sela maldição de Artefato Grau 2/3 por 24 horas. Atrai auras sombrias de quilômetros ao redor.", dx: 0, dy: -95, branchId: "exorcista" },

      { id:"sol_4_b8", label:"O Olho Sagrado", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Bônus (3 PE). Olhos brilham por 1 cena. Ganha Visão da Verdade Absoluta: enxerga através de ilusões, furtividade, invisibilidade e disfarces.", dx: 45, dy: 220, branchId: "exorcista" },
      { id:"sol_4_s15", label:"Raio Ocular Purificador", tier:"support", cost: 20, requires:["sol_4_b8"],
        description:"Modificador (2 PE). Ação Padrão: dispara feixe dos olhos causando 3d6 Dano Sagrado a alvo a até 10m (Instinto Destreza + Ocultismo).", dx: -85, dy: -55, branchId: "exorcista" },
      { id:"sol_4_s16", label:"Visão Através do Sol", tier:"support", cost: 20, requires:["sol_4_b8"],
        description:"Modificador (Nenhum). Medita por 1min sob sol natural: reconstrói visualmente e ouve cenas ocorridas no local nas últimas 24h.", dx: 0, dy: -95, branchId: "exorcista" },

      { id:"sol_4_b9", label:"Decreto da Regressão", tier:"base", cost: 30, requires:["sol_4_core"],
        description:"Ritual 1h (10 PE + 1 Vontade Permanente). Rebaixa alvo permanentemente em 1 Nível de Sequência, removendo poderes e bônus.", dx: 110, dy: 300, branchId: "exorcista" },
      { id:"sol_4_s17", label:"Colheita da Essência", tier:"support", cost: 20, requires:["sol_4_b9"],
        description:"Modificador (Nenhum). Condensa a característica mística expelida do alvo em forma pura para craftar poções ou itens.", dx: -85, dy: -55, branchId: "exorcista" },
      { id:"sol_4_s18", label:"Cura da Loucura", tier:"support", cost: 20, requires:["sol_4_b9"],
        description:"Modificador (Nenhum). Em combate (3 rodadas), reverte Perda de Controle Mítico de aliado (torna-se humano 1 Seq abaixo; coma 1d6 dias).", dx: 0, dy: -95, branchId: "exorcista" }
    ]
  },
  SEQ3,
  SEQ2,
  SEQ1
];

// ── KEYSTONES SOL ───────────────────────────
export const sunKeystones: Keystone[] = [
  // SEQ 9
  { id: "sol_key1", label: "O Maestro da Fé", cost: 20,
    requires: ["sol_9_b1", "sol_9_b5"],
    description: "Sinergia de Fervor: Crítico de aliado buffado por você gera 2 Brasas. Pode gastar 1 Brasa para curar o aliado in 1d10." },
  { id: "sol_key2", label: "A Verdade que Cega", cost: 20,
    requires: ["sol_9_b4", "sol_9_s6"],
    description: "Punição Reveladora: Detetar mentira ou desfazer ilusão causa 1d6 Fogo Sagrado no alvo e retira 1 dado dele." },
  { id: "sol_key3", label: "Chama de Retribuição", cost: 20,
    requires: ["sol_9_b2", "sol_9_b6"],
    description: "Vingança Solar: Reação (1 Brasa) quando aliado sofre crítico. Inimigo sofre dano igual ao causado. Aliado ganha Vantagem." },

  // SEQ 8
  { id: "sol_key4", label: "O Sol que não se Põe", cost: 20,
    requires: ["sol_8_b1", "sol_9_b3"],
    description: "Altar Móvel: Gera 1 Brasa automaticamente por turno dentro do Falso Dia. Aliados na área imunes a medo (falha furtividade)." },
  { id: "sol_key5", label: "A Coragem do Inquisidor", cost: 20,
    requires: ["sol_8_b2", "sol_9_b1"],
    description: "Oração de Guerra: Ativar Bênção do Amanhecer permite ativar um Canto Inspirador como Ação Bônus gratuita no mesmo turno." },
  { id: "sol_key6", label: "Arauto da Chama Celestial", cost: 20,
    requires: ["sol_8_b3", "sol_8_b5"],
    description: "Mestre do Ritual: Sopro de Chamas sobe para 3d8. Contra Trevas/Morte, o dano tem Explosão (dados 8 rolam novamente)." },

  // SEQ 7 Superiores
  { id: "sol_key7", label: "O Avatar da Chama", cost: 20,
    requires: ["sol_7_b2", "sol_8_b3"],
    description: "Corpo Solar: Ativa Clivagem e Sopro simultaneamente. Imunidade a Fogo; quem te agarra sofre 1d4 Sagrado." },
  { id: "sol_key8", label: "A Catedral Ambulante", cost: 20,
    requires: ["sol_7_b3", "sol_9_b1"],
    description: "Buff Passivo: Aliados no Halo Solar recebem o efeito de ambos os seus Cantos Inspiradores sem custo de ações." },
  { id: "sol_key9", label: "O Julgamento da Contradição", cost: 20,
    requires: ["sol_7_b6", "sol_9_b4"],
    description: "Hacker da Verdade: Enxerga contradições na aura. Força teste de Vontade em grupo para evitar conflito.", isSecret: true },
  { id: "sol_key10", label: "A Dádiva do Mártir", cost: 20,
    requires: ["sol_7_b4", "sol_9_b2"],
    description: "Redirecionar Destino: Reação ao aliado sofrer dano; você toma o golpe. Gera 1 Brasa p/ cada 10 de dano absorvido." },

  // SEQ 6
  { id: "sol_key11", label: "A Bênção do Coro de Guerra", cost: 20,
    requires: ["sol_6_b1", "sol_9_b1"],
    description: "O Maestro Divino: Se usar Notarização de Amplificação em aliado sob Canto Inspirador, dobra os bônus do Canto no turno. Crítico cega inimigo por 1 rodada." },
  { id: "sol_key12", label: "O Tribunal da Luz Incandescente", cost: 20,
    requires: ["sol_6_b5", "sol_8_b3"],
    description: "A Sentença Final: Ataques de fogo/luz contra alvo com Veredito Retardado acertam automaticamente, ganham Brutal e causam +2d8 Dano Fogo Sagrado." },
  { id: "sol_key13", label: "O Silêncio do Herege", cost: 20,
    requires: ["sol_6_b2", "sol_7_b6"],
    description: "O Inquisidor Absoluto: Ao anular magia de alvo revelado por Visão Solar, a anulação é automática (sem teste) e silencia o alvo por 1 rodada." },
  { id: "sol_key14", label: "O Acordo de Invulnerabilidade", cost: 20,
    requires: ["sol_6_b4", "sol_9_core"],
    description: "A Defesa do Cartório: Gaste 3 Brasas. Dano sofrido pela party (10m) é somado e dividido igualmente por 3 rodadas. Dano Psíquico é reduzido a zero." },

  // SEQ 5
  { id: "sol_key15", label: "O Tribunal da Alvorada", cost: 40,
    requires: ["sol_5_b4", "sol_6_b1"],
    description: "O Domínio Absoluto: Gaste 3 Brasas. O Halo da Purificação amplifica automaticamente (Vantagem e +1 Sucesso) todos os ataques de aliados dentro da área." },
  { id: "sol_key16", label: "A Marca do Holocausto", cost: 40,
    requires: ["sol_5_b1", "sol_5_b2"],
    description: "A Bomba Sagrada: Ao conjurar Luz da Santidade usando a Lança da Alvorada cravada como alvo, o raio sobe para 15m, dano para 6d10 e dura 3r causando 2d10/turno." },
  { id: "sol_key17", label: "O Exorcismo do Código", cost: 40,
    requires: ["sol_5_b5", "sol_5_b7"],
    description: "A Defesa Contra o Caos: Reação. Se inimigo manipular causalidade, tempo ou espaço, cancela a ação e causa 1d8 Dano Psíquico (Sanidade) nele." },
  { id: "sol_key18", label: "O Banquete da Luz", cost: 40,
    requires: ["sol_5_b4", "sol_5_b1"],
    description: "A Aura Simbiótica: Causar dano com Luz da Santidade enquanto o Halo está ativo cura você e todos os aliados no Halo em 25% do dano causado." },
  { id: "sol_key19", label: "A Sentença do Mártir", cost: 40,
    requires: ["sol_5_b3", "sol_5_b6"],
    description: "O Duelo Divino: Uma vez/combate (3 Brasas): isola você e o alvo em cúpula de luz (3r) impenetrável. Vocês ganham Vantagem e você +2 Força/Vigor." },
  { id: "sol_key20", label: "A Forja Celestial", cost: 40,
    requires: ["sol_5_b3", "sol_7_b5"],
    description: "O Mestre de Armas: Ação Movimento (2 PE): consagra arma por 1min. Escolha: Lâmina de Fogo (+1d6 Dano), Lâmina da Verdade (revela invisível) ou Lâmina Pesada (alvo cai)." },
  { id: "sol_key21", label: "A Lei da Vida e Morte", cost: 40,
    requires: ["sol_5_b8", "sol_7_b5"],
    description: "O Juiz Absoluto: Uma vez/cena (1 Vontade): inverte polaridade da magia de Sol (cura vira Dano Sagrado irredutível contra mortos-vivos, ou feitiço de dano vira cura total no aliado)." },

  // SEQ 4
  { id: "sol_key22", label: "A Alma da Fênix", cost: 40,
    requires: ["sol_4_b4", "sol_5_b4"],
    description: "O Imortal Sagrado: Uma vez por sessão, se reduzido a 0 PV, explode na Forma Mítica Incompleta (Fênix), curando 5d10 PV. A explosão causa 3d10 Dano Sagrado/Fogo em 10m. Ganha Voo e Regeneração 1d6 PV por rodada na cena." },
  { id: "sol_key23", label: "O Julgamento do Meio-Dia", cost: 40,
    requires: ["sol_5_b1", "sol_9_b1"],
    description: "A Sentença Absoluta: Gaste 2 Brasas ao marcar alvo com Hino da Purificação para impor Decreto de Nulidade (PE max 5), Vulnerabilidade (RD 0) ou Isolamento (sem cura)." },
  { id: "sol_key24", label: "A Luz que Desfaz a Magia", cost: 40,
    requires: ["sol_5_b7", "sol_6_b2"],
    description: "O Contra-Feiticeiro Supremo: Reação (3 Brasas) de Notarização de Anulação anula automaticamente magia de Semideus ou inferior, inflige curto-circuito e bane o feitiço do alvo pelo combate." },
  { id: "sol_key25", label: "A Onipresença do Sol Invicto", cost: 40,
    requires: ["sol_4_b1", "sol_4_s10"],
    description: "O Domínio Supremo: O Domínio de 30m vira extensão do corpo. Permite usar magias de toque (Toque da Purificação) ou corpo a corpo à distância em qualquer alvo dentro do Domínio, e aliados ganham imunidade a controle de sombras." },
  { id: "sol_key26", label: "A Estaca da Alvorada", cost: 40,
    requires: ["sol_4_b5", "sol_4_b7"],
    description: "A Prisão Cósmica: Acertar Lança do Sol permite gastar 3 Brasas para cravar o alvo (Imobilizado por 3r). Alvo perde acesso à Habilidade de Maior Nível/Forma Mítica e sofre 2d10 Dano Sagrado/rodada." },
  { id: "sol_key27", label: "O Sangue Solar", cost: 40,
    requires: ["sol_4_b6", "sol_4_b8"],
    description: "A Imunidade do Rebanho: Juramento Solar concede imunidade a Dano de Veneno, Ácido e Doença/Corrupção. Inimigo invisível/disfarçado que atacar protegido tem forma revelada na hora." },

  // SEQ 3
  { id: "sol_key28", label: "A BÚSSOLA DE FOGO", cost: 40,
    requires: ["sol_3_b9", "sol_4_b1"],
    description: "Purificação em raio de 10 Quilômetros. Rituais necromânticos e mortos-vivos menores carbonizam instantaneamente." },
  { id: "sol_key29", label: "JÚRI, JUIZ E CARRASCO", cost: 40,
    requires: ["sol_3_b1", "sol_6_b5"],
    description: "Reação Extrema (5 Brasas): Quando o alvo usar habilidade proibida, sofre 8d12 Dano e Silêncio Sagrado." },
  { id: "sol_key30", label: "A REDE DE PRECES METROPOLITANA", cost: 40,
    requires: ["sol_3_b11", "sol_9_b1"],
    description: "Canção de suporte à distância global via elos de fé, protegendo aliados sem expor o corpo." },
  { id: "sol_key31", label: "O NOTÁRIO DO DESTINO", cost: 40,
    requires: ["sol_3_b4", "sol_6_b3"],
    description: "Reação Especial (15 PE + 4 Brasas): Ao anular magia suprema inimiga, rouba o feitiço para usar no próximo turno." },
  { id: "sol_key32", label: "A BALANÇA DE OURO", cost: 40,
    requires: ["sol_3_b2", "sol_4_b6"],
    description: "Ação Livre (6 Brasas): Todos os aliados ganham Acerto Perfeito e Dano Crítico Automático por 1 Rodada." },

  // SEQ 2
  { id: "sol_key33", label: "O MARTÍRIO DO SOL INVICTO", cost: 40,
    requires: ["sol_2_b4", "sol_7_b4", "sol_6_b6"],
    description: "Reação Especial (10 PE + 2 Brasas): Transmuta a party em fótons intangíveis para anular 100% de dano de Ultimate do Boss." },
  { id: "sol_key34", label: "A SUPERNOVA DO EMISSÁRIO", cost: 40,
    requires: ["sol_2_b5", "sol_4_b2", "sol_8_b3"],
    description: "Ação Completa (Todo PE + 4 Brasas): Transfigura o corpo em supernova (100m) causando 12d12 Dano Sagrado e cria vidro derretido." },
  { id: "sol_key35", label: "GAIOLA DO CÉU DE OURO", cost: 40,
    requires: ["sol_2_b1", "sol_3_b5", "sol_3_b8"],
    description: "Lança de Luz Angelical ergue quarentena em 30m, bloqueando curas, buffs e feitiços de aliados no Boss isolado." },
  { id: "sol_key36", label: "A JUSTIÇA DA VELOCIDADE DA LUZ", cost: 40,
    requires: ["sol_2_b2", "sol_2_b3", "sol_6_b5"],
    description: "Passivo: Executa Julgamento da Justiça Suprema como Reação com acerto irrevogável e 20d12 Dano quando inimigo comete crime." },
  { id: "sol_key37", label: "A PURIFICAÇÃO DO FIM DOS TEMPOS", cost: 40,
    requires: ["sol_2_b4", "sol_4_b9", "sol_5_b7"],
    description: "Modificador (6 Brasas): Louvor ao Sol reduz permanentemente em 1 Sequência o nível mitológico do Chefe que teve buffs dissipados." },
  { id: "sol_key38", label: "A COROA DA FÊNIX INVICTA", cost: 40,
    requires: ["sol_4_b1", "sol_7_b3"],
    description: "Ritual (1 Corrupção): Ativa Forma Mítica e orbita Domínio do Sol Invicto (30m) grátis. Penas caídas curam aliados em 1d10/turno." },

  // SEQ 1
  { id: "sol_key39", label: "O DECRETO DO \"FIAT LUX\"", cost: 65,
    requires: ["sol_1_b5", "sol_8_b1", "sol_4_b1"],
    description: "Ação Completa (20 PE + 6 Brasas): Dita amanhecer por 24 horas em 100km. Inimigos sombrios perdem Ultimates e têm -5 dados." },
  { id: "sol_key40", label: "A APOTEOSE DO BARDO", cost: 65,
    requires: ["sol_1_b6", "sol_9_b1", "sol_4_b6"],
    description: "Cântico de Guerra (15 PE): Arrasta populações e servos em 1km por Frenesi Fanático para defender o Arcanjo e triturar o Chefe." },
  { id: "sol_key41", label: "O CONTRATO DA NÃO-AGRESSÃO DIVINA", cost: 65,
    requires: ["sol_1_b8", "sol_3_b5", "sol_6_b2"],
    description: "Ação Livre (10 Brasas): Sela trégua de 1 rodada. Inimigo que infligir dano sofre 15d12 de Dano Verdadeiro na alma." },
  { id: "sol_key42", label: "A SUPERNOVA DA ALMA", cost: 65,
    requires: ["sol_1_b1", "sol_5_b4", "sol_5_b7"],
    description: "Reação de Morte: Ao cair a 0 PV, explode em supernova (1km) causando 30d12 Dano Sagrado em inimigos e cura total em aliados." },
  { id: "sol_key43", label: "A CORTE DO SOL INVICTO", cost: 65,
    requires: ["sol_1_b2", "sol_2_b2", "sol_7_b6"],
    description: "Consome 20 PE: Enclausura Boss em catedral branca sem esquiva ou invisibilidade, garantindo Críticos Automáticos nos ataques contra ele." },
  { id: "sol_key44", label: "A METAMORFOSE DO SOL VERDADEIRO", cost: 65,
    requires: ["sol_1_b1", "sol_3_b1"],
    description: "Ritual (30 PE + 2 Sanidade): Vira Esfera de Sol Vivo por 3 turnos. Invulnerável a elementos e causa 8d12 Dano por turno em 10m." }
];

export const SOL_PATH: Path = {
  id: "sun",
  label: "O Sol",
  god: "Key of Light",
  color: "#fde047", // Amarelo solar
  dimColor: "#a16207",
  description: "A magia da Glória, da Luz Inquestionável e da Purificação pelo Fogo Sagrado. O Bardo traz o amanhecer sob comando.",
  sequences: sunSequences,
  keystones: sunKeystones,
};

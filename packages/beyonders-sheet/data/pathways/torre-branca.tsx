import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const torreBrancaData: PathwayData = {
    category: "God Almighty",
    pathway: "CAMINHO DA TORRE BRANCA",
    keyAttributes: "Inteligência e Raciocínio",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 2,
    sanidade: 8,
    mecanicaUnica: {
        titulo: "A Mente Analítica",
        recurso: {
            nome: "Insights Lógicos",
            descricao: "Representação do processamento de dados. Cada ponto é um vislumbre das falhas matemáticas/lógicas na estrutura do que o cerca."
        },
        habilidades: [
            {
                titulo: "Utilizando Insights",
                items: [
                    { nome: "Ataque Calculado", desc: "Custo: 1 Insight. No ataque, use Inteligência no lugar de Força/Destreza." },
                    { nome: "Escrutínio Profundo", desc: "Ação Padrão p/ analisar. Teste Inteligência + Percepção. Gera 1 Insight p/ sucesso decifrando padrões." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Leitor", bonus: "Memória Eidética. Grava livros, mapas e diagramas com 100% de precisão ao olhar por um turno.", burden: "Download de Terror. Ao ver textos corrompidos ou símbolos profanos, sofre efeitos imediatos e +1 DT em testes de Sanidade contra perigos visuais." },
        { seq: "8", nome: "Estudioso do Raciocínio", bonus: "Link Causal. Se possuir duas pistas sobre um mistério, o Mestre fornece a dedução lógica direta que as conecta sem teste.", burden: "Reinicialização Mental. Diante do puro absurdo mágico, perde Ação de Movimento no primeiro turno para calcular o paradoxo." },
        { seq: "7", nome: "Detetive", bonus: "Geometria de Combate. Ataques surpresa mundanos nunca o pegam desprevenido; aplica Defesa Total automaticamente.", burden: "Apatia Fria. Processa emoções como variáveis; nunca recebe bônus por motivação emocional (amor, fúria, desespero)." },
        { seq: "6", nome: "Polímata", bonus: "Hack Místico. Ao ver poder de Seq 6 ou inferior, sabe nome, Caminho e custo. Primeira tentativa de imitação falha sem gastar PE.", burden: "Soul Software. Ao imitar com sucesso, absorve temporariamente um tique ou falha mental do Caminho copiado." },
        { seq: "5", nome: "Magister", bonus: "Suspensão de Lei. Uma vez por cena (Ação Livre), suspende uma lei menor da física (fricção, inflamabilidade) em 5m por um turno.", burden: "TOC Sistêmico. Se equipamento ou área ritual forem sujos/desorganizados, incapaz de regenerar PE até que tudo seja limpo e ordenado." },
        { seq: "4", nome: "Profeta", bonus: "Cálculo de Probabilidade. Antes da Iniciativa, o Mestre revela ameaças letais e suas prováveis primeiras ações.", burden: "Maldição de Cassandra. Ao prever tragédia contra âncora e não intervir por lógica fria, sofre 1d3 Dano de Sanidade pelo peso do saber." },
        { seq: "3", nome: "Clarividente", bonus: "Banco de Dados Histórico. Ao tocar objeto/sala, recebe arquivo mental perfeito do evento mais significativo dos últimos 100 anos.", burden: "Dessincronia Temporal. Processa tudo simultaneamente; age por último no primeiro turno de combate (Iniciativa 0)." },
        { seq: "2", nome: "Anjo da Sabedoria", bonus: "Resposta Ótima. Uma vez por arco, exige do Mestre a tática mais segura ou ponto fraco de um enigma/Artefato.", burden: "Erosão de Dados. O processo corrói o corpo: -1 Dado permanente em todos os testes Físicos (Força/Vigor) pelo resto da crônica." },
        { seq: "1", nome: "Olho Onisciente", bonus: "Divulgação do Mestre. Uma vez por arco, recebe a ficha completa de qualquer criatura (até Seq 1); próximo ataque do grupo contra fraqueza é Crítico Automático.", burden: "Maldição da Singularidade. Deleta vínculos pessoais para arquivar dados absolutos; apaga permanentemente uma âncora Humana da sua memória." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade (arredondado para cima)." }
    ],
    formaMitica: {
        nome: "Estantes Ilusórias do Caos",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Biblioteca etérea de estantes de luz e sombras líquidas.",
        bonus: "Inteligência aumenta em +3.",
        poderes: []
    },
    mythicalForm: { incomplete: { tempHpBonus: 25, attributeBoosts: {}, abilities: [] }, complete: { tempHpBonus: 50, attributeBoosts: {}, abilities: [] } },
    domain: {
      description: "A magia do Conhecimento absoluto, da Lógica inflexível e da Razão pura.",
      particulas: [
        { name: "Logos", translation: "Lógica/Razão", type: "Característica", conceito: "A estrutura lógica fundamental da realidade e de suas leis naturais e arcanas.", exemplo: "Il Exa Logos (Revelar Inanimado com Lógica) — Analisa estrutura e funcionamento de mecanismo instantaneamente.", uso: "In Ala Kaos-Logos (Enfraquecer Abstrato Caos com Lógica) — Impõe ordem temporária a efeitos caóticos." },
        { name: "Analysis", translation: "Análise", type: "Função", conceito: "Desconstrói sistemas físicos, metafísicos ou psicológicos em partes componentes.", exemplo: "Analysis [Feitiço Alvo] — Desmonta feitiço ativo e revela Função, Objeto, Características e fraqueza.", uso: "Analysis Ani (Análise da Alma) — Deduz Sequência Beyonder pela inconsistência lógica da aura espiritual." },
        { name: "Sophia", translation: "Sabedoria", type: "Função", conceito: "Acesso e aplicação de conhecimento universal para deduzir a resposta ótima.", exemplo: "Sophia Azi (Sabedoria da Informação) — Concede vislumbre da chave para resolver enigmas ou códigos.", uso: "Sophia Fatum (Sabedoria do Destino) — Identifica a cadeia exata de ações para alcançar um objetivo complexo." }
      ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Torre Branca) ───────────────────────────────────────────────────

export const whiteTowerSequences: Sequence[] = [
  // ── SEQ 9: LEITOR ──────────────────────────────────────────────────────────
  {
    id: "tor_9", seqNum: 9,
    label: "Leitor",
    focus: "Arquivo Vivo · Geometria da Violência · Espelho Lógico",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"tor_9_core", label:"Biblioteca Mental", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Sua mente é um acervo sagrado. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Arquivo Vivo (Preparação e Magia Inventiva)
      { id:"tor_9_b1", label:"Disparo de Pergaminho", tier:"base", cost: 15, requires:["tor_9_core"],
        description:"Padrão (1 PE). Ativa pergaminho (Nív 1 ou 2) instantaneamente. Causa 1d6 + (Int x Maestria). Sem falha sob pressão.", dx: -220, dy: -150, branchId: "arquivo" },
      { id:"tor_9_s1", label:"Sobrecarga de Papel", tier:"support", cost: 10, requires:["tor_9_b1"],
        description:"Arremessa pergaminho como granada. Dano em área de 3m (teste de Reflexos p/ metade).", dx: -85, dy: -55, branchId: "arquivo" },
      { id:"tor_9_s2", label:"Transferência Autoridade", tier:"support", cost: 10, requires:["tor_9_b1"],
        description:"Ação Livre. Passa pergaminho p/ aliado usar. Usa sua Inteligência p/ calcular o dano.", dx: 0, dy: -95, branchId: "arquivo" },

      { id:"tor_9_b2", label:"Magia Inventiva", tier:"base", cost: 15, requires:["tor_9_core"],
        description:"Padrão (3 PE + 1 Insight). Feitiço on the fly: Escolha elemento. Causa 1d10+Int. Ignora Armadura/Resistência.", dx: -130, dy: -230, branchId: "arquivo" },
      { id:"tor_9_s3", label:"Fórmula Persistente", tier:"support", cost: 10, requires:["tor_9_b2"],
        description:"Dano Contínuo. Alvo sofre 1d4 residual do elemento no início dos próximos 2 turnos.", dx: -85, dy: -55, branchId: "arquivo" },
      { id:"tor_9_s4", label:"Otimização Algoritmo", tier:"support", cost: 10, requires:["tor_9_b2"],
        description:"Gaste +1 PE. Dano base sobe p/ 2d8 e descobre todas as imunidades/fraquezas do alvo.", dx: 0, dy: -95, branchId: "arquivo" },

      // Ramo 2: A Geometria da Violência (Precisão Física)
      { id:"tor_9_b3", label:"Golpe Cirúrgico", tier:"base", cost: 15, requires:["tor_9_core"],
        description:"Padrão (2 PE). Ataque usando Int. Dano fixo: 4 + (Int x Maestria). Aplica Sangramento ou Lento.", dx: -10, dy: -225, branchId: "geometria" },
      { id:"tor_9_s5", label:"Ruptura de Sistema", tier:"support", cost: 10, requires:["tor_9_b3"],
        description:"Se alvo tem fraqueza, aplica Desarmado ou Atordoado (se bater em ponto vital).", dx: -85, dy: -55, branchId: "geometria" },
      { id:"tor_9_s6", label:"Expor a Falha", tier:"support", cost: 10, requires:["tor_9_b3"],
        description:"Gaste +1 PE. Próximo aliado atacando esse alvo ganha um Sucesso Automático na rolagem.", dx: 0, dy: -95, branchId: "geometria" },

      { id:"tor_9_b4", label:"Ricochete Lógico", tier:"base", cost: 15, requires:["tor_9_core"],
        description:"Padrão (1 PE). Ataque quica em superfícies. Ignora 100% de Cobertura e Reações defensivas.", dx: 120, dy: -210, branchId: "geometria" },
      { id:"tor_9_s7", label:"Múltiplos Fatores", tier:"support", cost: 10, requires:["tor_9_b4"],
        description:"Bala/lâmina atinge segundo inimigo a até 5m do primeiro (metade do dano original).", dx: -85, dy: -55, branchId: "geometria" },
      { id:"tor_9_s8", label:"Ângulo Cego", tier:"support", cost: 10, requires:["tor_9_b4"],
        description:"Alvo fica 'Surpreendido' contra o próximo ataque que receber até o fim da rodada.", dx: 0, dy: -95, branchId: "geometria" },

      // Ramo 3: O Espelho Lógico (Anulação e Mímica)
      { id:"tor_9_b5", label:"Mímica Arcana", tier:"base", cost: 15, requires:["tor_9_core"],
        description:"Padrão (Custo da magia). Copia feitiço (Seq 6-) visto no turno anterior. Usa sua Int p/ cálculos.", dx: 220, dy: -145, branchId: "espelho" },
      { id:"tor_9_s9", label:"Refatorar Código", tier:"support", cost: 10, requires:["tor_9_b5"],
        description:"Melhora a Mímica: muda o elemento ou dobra a área de efeito da magia copiada.", dx: -85, dy: -55, branchId: "espelho" },
      { id:"tor_9_s10", label:"Memória Compartilhada", tier:"support", cost: 10, requires:["tor_9_b5"],
        description:"Gaste +1 PE. 'Cola' o conhecimento no aliado adjacente p/ ele usar a magia no turno dele.", dx: 0, dy: -95, branchId: "espelho" },

      { id:"tor_9_b6", label:"Anulação Racional", tier:"base", cost: 15, requires:["tor_9_core"],
        description:"Reação (3 PE + 1 Insight). Disputa Int+Ocult contra magia: se vencer, o feitiço inimigo falha.", dx: 230, dy: 20, branchId: "espelho" },
      { id:"tor_9_s11", label:"Feedback de Erro", tier:"support", cost: 10, requires:["tor_9_b6"],
        description:"Choque causa 1d6+Int Dano Mental p/ conjurador e aplica Confusão por 1 turno.", dx: -85, dy: -55, branchId: "espelho" },
      { id:"tor_9_s12", label:"Dissipação Cinética", tier:"support", cost: 10, requires:["tor_9_b6"],
        description:"Ganha PV Temporários iguais a 5 + custo de PE da magia que você anulou.", dx: 0, dy: -95, branchId: "espelho" }
    ],
  },
  // ── SEQ 8: ESTUDANTE DO RACIOCÍNIO ───────────────────────────────────────────
  {
    id: "tor_8", seqNum: 8,
    label: "Estudante do Raciocínio",
    focus: "Lógica do Combate · Arquiteto de Rituais · Teia da Causalidade",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"tor_8_core", label:"Mente Mestra", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Supercomputador dedutivo. Maestria em Magia Ritualística de combate.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Lógica do Combate
      { id:"tor_8_b1", label:"Leitura de Ação", tier:"base", cost: 15, requires:["tor_8_core"],
        description:"Bônus (1 PE / +1 Insight). Desmonta estilo de luta: sabe próxima ação e ganha +3 Defesa contra o alvo.", dx: -220, dy: -150, branchId: "logica" },
      { id:"tor_8_s1", label:"Ponto de Estresse", tier:"support", cost: 10, requires:["tor_8_b1"],
        description:"Revela falha na armadura. Seu primeiro ataque a cada turno ignora Armadura física.", dx: -85, dy: -55, branchId: "logica" },
      { id:"tor_8_s2", label:"Compartilhar Lógica", tier:"support", cost: 10, requires:["tor_8_b1"],
        description:"Reação: Avisa aliado sobre ataque previsto; ele ganha +3 Defesa ou 1 de seus Insights.", dx: 0, dy: -95, branchId: "logica" },

      { id:"tor_8_b2", label:"Script de Batalha", tier:"base", cost: 15, requires:["tor_8_core"],
        description:"Bônus (1 Insight). Comanda até 2 aliados. Eles ganham +2 dados p/ Teste de Ataque/Perícia no próximo turno.", dx: -130, dy: -230, branchId: "logica" },
      { id:"tor_8_s3", label:"Correção de Sintaxe", tier:"support", cost: 10, requires:["tor_8_b2"],
        description:"Reação (1 Insight). Força aliado instruído a rerrolar falha corrigindo o ângulo do golpe.", dx: -85, dy: -55, branchId: "logica" },
      { id:"tor_8_s4", label:"Compilação de Dano", tier:"support", cost: 10, requires:["tor_8_b2"],
        description:"Inimigos sob seu Script ficam Expostos: dano ignora RD ou Proteção Mágica.", dx: 0, dy: -95, branchId: "logica" },

      // Ramo 2: O Arquiteto de Rituais (Magia Rápida)
      { id:"tor_8_b3", label:"Ritual Acelerado", tier:"base", cost: 15, requires:["tor_8_core"],
        description:"Padrão (3 PE + 1 Insight). Ativa ritual básico instantaneamente (Proteção ou Purificação).", dx: -10, dy: -225, branchId: "arquiteto" },
      { id:"tor_8_s5", label:"Prisão Rúnica", tier:"support", cost: 10, requires:["tor_8_b3"],
        description:"Desenha sob inimigo: alvo fica enraizado (Teste de Força Dif 2 p/ quebrar).", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"tor_8_s6", label:"Sigilo Portátil", tier:"support", cost: 10, requires:["tor_8_b3"],
        description:"Aplica ritual em aliado; efeito o acompanha pelo campo por 3 turnos.", dx: 0, dy: -95, branchId: "arquiteto" },

      { id:"tor_8_b4", label:"Runa Contingência", tier:"base", cost: 15, requires:["tor_8_core"],
        description:"Padrão (2 PE). Pinta runa invisível com gatilho lógico. Dispara feitiço pré-armazenado (1d8).", dx: 120, dy: -210, branchId: "arquiteto" },
      { id:"tor_8_s7", label:"Gatilho Seletivo", tier:"support", cost: 10, requires:["tor_8_b4"],
        description:"IFF (Identificação de Amigo/Inimigo). Runa dispara APENAS contra entidades hostis.", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"tor_8_s8", label:"Reação em Cadeia", tier:"support", cost: 10, requires:["tor_8_b4"],
        description:"Se desenhar duas próximas, a segunda dispara automaticamente no mesmo alvo sem reação.", dx: 0, dy: -95, branchId: "arquiteto" },

      // Ramo 3: A Teia da Causalidade
      { id:"tor_8_b5", label:"Efeito Borboleta", tier:"base", cost: 15, requires:["tor_8_core"],
        description:"Padrão (2 PE + 1 Insight). Causa desastre ambiental (2d8). Ignora defesa normal (Teste Reflexos).", dx: 220, dy: -145, branchId: "causalidade" },
      { id:"tor_8_s9", label:"Isolamento Tático", tier:"support", cost: 10, requires:["tor_8_b5"],
        description:"Escombros criam Barreira de Terreno, bloqueando visão e impedindo passagem.", dx: -85, dy: -55, branchId: "causalidade" },
      { id:"tor_8_s10", label:"Gatilho de Aliado", tier:"support", cost: 10, requires:["tor_8_b5"],
        description:"Prepara a armadilha mas aliado ativa usando ataque dele; soma dano da arma ao cenário.", dx: 0, dy: -95, branchId: "causalidade" },

      { id:"tor_8_b6", label:"Refutação Arcana", tier:"base", cost: 15, requires:["tor_8_core"],
        description:"Reação (3 PE). Grita falha lógica p/ diminuir eficácia de feitiço inimigo (Dano -50% e DT+2).", dx: 230, dy: 20, branchId: "causalidade" },
      { id:"tor_8_s11", label:"Feedback Lógico", tier:"support", cost: 10, requires:["tor_8_b6"],
        description:"Se inimigo falhar na magia refutada por você, sofre 1d6 Dano Sanidade imediato.", dx: -85, dy: -55, branchId: "causalidade" },
      { id:"tor_8_s12", label:"Desvio de Fluxo", tier:"support", cost: 10, requires:["tor_8_b6"],
        description:"Se vencer por margem 2+, redireciona o feitiço p/ novo alvo da sua escolha.", dx: 0, dy: -95, branchId: "causalidade" }
    ],
  },
  // ── SEQ 7: DETETIVE ──────────────────────────────────────────────────────────
  {
    id: "tor_7", seqNum: 7,
    label: "Detetive",
    focus: "Olho da Dedução · Arquiteto de Rituais · Geometria da Causalidade",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"tor_7_core", label:"Conclusão Absoluta", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Vence a luta na mente antes do primeiro soco. Descobre fraquezas ocultas.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Olho da Dedução
      { id:"tor_7_b1", label:"Teorema do Combate", tier:"base", cost: 15, requires:["tor_7_core"],
        description:"Bônus (2 PE). Desmonta estilo de luta: sabe ação, ganha +2 dados Defesa e ignora Esquiva do alvo.", dx: -220, dy: -150, branchId: "deducao" },
      { id:"tor_7_s1", label:"Falha Estrutural", tier:"support", cost: 10, requires:["tor_7_b1"],
        description:"Próximo ataque físico/mágico causa 'Exposto' e reduz Armadura a zero no turno.", dx: -85, dy: -55, branchId: "deducao" },
      { id:"tor_7_s2", label:"Conclusão Partilhada", tier:"support", cost: 10, requires:["tor_7_b1"],
        description:"Gaste +1 PE. Grupo ganha +1 dado de acerto e ignora cobertura leve contra esse alvo.", dx: 0, dy: -95, branchId: "deducao" },

      { id:"tor_7_b2", label:"Rebobinar a Cena", tier:"base", cost: 15, requires:["tor_7_core"],
        description:"Padrão (2 PE + 1 Insight). Reconstrói evento: revela posição de invisíveis ou gatilho mágico.", dx: -130, dy: -230, branchId: "deducao" },
      { id:"tor_7_s3", label:"Antecipar Absurdo", tier:"support", cost: 10, requires:["tor_7_b2"],
        description:"Se inimigo teleporta/foge, você faz Ataque Oportunidade no ponto de chegada deduzido.", dx: -85, dy: -55, branchId: "deducao" },
      { id:"tor_7_s4", label:"Perfil Criminal", tier:"support", cost: 10, requires:["tor_7_b2"],
        description:"Entende a psique: ganha Vantagem em Percepção, Intimidação ou Rastreamento contra o autor.", dx: 0, dy: -95, branchId: "deducao" },

      // Ramo 2: O Arquiteto de Rituais (Superior)
      { id:"tor_7_b3", label:"Ritual de Bolso", tier:"base", cost: 15, requires:["tor_7_core"],
        description:"Padrão (3 PE). Ativa ritual menor instantaneamente usando pergaminho pré-preparado.", dx: -10, dy: -225, branchId: "arquiteto" },
      { id:"tor_7_s5", label:"Círculo Prisão", tier:"support", cost: 10, requires:["tor_7_b3"],
        description:"Alvo enraizado e impede teleporte (Teste Força Dif 3).", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"tor_7_s6", label:"Ritual Condensado", tier:"support", cost: 10, requires:["tor_7_b3"],
        description:"Gaste +1 PE. Efeito de barreira ou cura se move com o aliado por 3 turnos.", dx: 0, dy: -95, branchId: "arquiteto" },

      { id:"tor_7_b4", label:"Contingência Rúnica", tier:"base", cost: 15, requires:["tor_7_core"],
        description:"Padrão (2 PE). Runa invisível com gatilho lógico. Causa 1d8+Int e derruba o alvo.", dx: 120, dy: -210, branchId: "arquiteto" },
      { id:"tor_7_s7", label:"Reação em Cadeia", tier:"support", cost: 10, requires:["tor_7_b4"],
        description:"Conecta duas Contingências p/ disparar no mesmo alvo, dobrando dano sem chance de fuga.", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"tor_7_s8", label:"Assinatura Espiritual", tier:"support", cost: 10, requires:["tor_7_b4"],
        description:"Detector de intenção/energia: dispara contra Via específica ou invisíveis. Infalível.", dx: 0, dy: -95, branchId: "arquiteto" },

      // Ramo 3: A Geometria da Causalidade
      { id:"tor_7_b5", label:"Efeito Borboleta", tier:"base", cost: 15, requires:["tor_7_core"],
        description:"Padrão (2 PE + 1 Insight). Desastre ambiental calculado (2d8) com Dif 2 p/ evitar.", dx: 220, dy: -145, branchId: "geometria" },
      { id:"tor_7_s9", label:"Balística Improvável", tier:"support", cost: 10, requires:["tor_7_b5"],
        description:"Gasto balístico: quica tiro na parede p/ ignorar Cobertura Total (alvo com Desvantagem).", dx: -85, dy: -55, branchId: "geometria" },
      { id:"tor_7_s10", label:"Cálculo de Interceptação", tier:"support", cost: 10, requires:["tor_7_b5"],
        description:"Reação: Atira p/ abater projétil/magia no ar p/ anular ataque contra aliado.", dx: 0, dy: -95, branchId: "geometria" },

      { id:"tor_7_b6", label:"Axioma do Absurdo", tier:"base", cost: 15, requires:["tor_7_core"],
        description:"Reação (3 PE). Cancela magias 'impossíveis' (teleporte, fogo do nada). Inimigo sofre 1d6 Dano Mental.", dx: 230, dy: 20, branchId: "geometria" },
      { id:"tor_7_s11", label:"Falso Positivo", tier:"support", cost: 10, requires:["tor_7_b6"],
        description:"Muda o alvo da magia inimiga redirecionando p/ o aliado mais próximo dele.", dx: -85, dy: -55, branchId: "geometria" },
      { id:"tor_7_s12", label:"Paradoxo Restritivo", tier:"support", cost: 10, requires:["tor_7_b6"],
        description:"Choque brutal: alvo fica incapaz de usar essa magia específica por 1d4 turnos.", dx: 0, dy: -95, branchId: "geometria" }
    ],
  },
  // ── SEQ 6: O POLÍMATA ──────────────────────────────────────────────────────────
  {
    id: "tor_6", seqNum: 6,
    label: "O Polímata",
    focus: "O Engenheiro Reverso · Dissecador de Milagres · Acadêmico da Carne",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"tor_6_core", label:"O Banco de Dados Vivo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato 2 (Imitação Bruta): Pode conjurar habilidade Seq 6- que acabou de ver. Sem Insights opera a 20-50% e falha em passivas/destino.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O ENGENHEIRO REVERSO
      { id:"tor_6_b1", label:"Imitação Arcana", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Principal (Igual PE copiado). Copia habilidade Seq 6- ativa. Poder base é fraco (50%). Rola Razão + Ocultismo.", dx: -220, dy: -150, branchId: "engenheiro" },
      { id:"tor_6_s1", label:"Refatorar Código", tier:"support", cost: 10, requires:["tor_6_b1"],
        description:"Modificador (1 Insight). Altera parâmetro da magia: muda Elemento, Formato ou Gatilho.", dx: -85, dy: -55, branchId: "engenheiro" },
      { id:"tor_6_s2", label:"Overclock de Hardware", tier:"support", cost: 10, requires:["tor_6_b1"],
        description:"Modificador (2 Insights). Feitiço imitado tem 100% de eficácia. Risco: rola 1d6, em 1-2 sofre 1d4 Dano Letal de sangramento.", dx: 0, dy: -95, branchId: "engenheiro" },

      { id:"tor_6_b2", label:"Compilação de Bolso", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Ritual 1h (3 PE). Salva magia estudada em objeto, criando um Amuleto de uso único.", dx: -130, dy: -230, branchId: "engenheiro" },
      { id:"tor_6_s3", label:"Código Malicioso", tier:"support", cost: 10, requires:["tor_6_b2"],
        description:"Modificador. Se Amuleto sofrer interceptação/Dispel, explode e causa 1d6 Dano Psíquico no interceptador.", dx: -85, dy: -55, branchId: "engenheiro" },
      { id:"tor_6_s4", label:"Emulação de Complexidade", tier:"support", cost: 10, requires:["tor_6_b2"],
        description:"Modificador. Permite imitar e armazenar em Amuleto habilidades complexas de Suporte ou Passivas.", dx: 0, dy: -95, branchId: "engenheiro" },

      // Ramo 2: O DISSECADOR DE MILAGRES
      { id:"tor_6_b3", label:"Análise Estrutural Profunda", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Bônus (2 PE). Razão+Ocultismo DT 4 em magia/defesa. Gera 2 Insights e revela recarga, custo e fraqueza.", dx: -10, dy: -225, branchId: "dissecador" },
      { id:"tor_6_s5", label:"Falha Fatal", tier:"support", cost: 10, requires:["tor_6_b3"],
        description:"Modificador. Se Crítico, próximo ataque seu/aliado no alvo tem Dano Dobrado.", dx: -85, dy: -55, branchId: "dissecador" },
      { id:"tor_6_s6", label:"Dissonância Induzida", tier:"support", cost: 10, requires:["tor_6_b3"],
        description:"Modificador. A Dificuldade (DT) pro inimigo conjurar o mesmo poder aumenta em +1 nos próximos 2 turnos.", dx: 0, dy: -95, branchId: "dissecador" },

      { id:"tor_6_b4", label:"Engenharia de Proteção", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Reação (2 PE + 1 Insight). Barreira que anula ataque de magia conhecida. Imunidade Total ao dano primário.", dx: 120, dy: -210, branchId: "dissecador" },
      { id:"tor_6_s7", label:"Refração Calculada", tier:"support", cost: 10, requires:["tor_6_b4"],
        description:"Modificador. Escudo redireciona feitiço atingindo inimigo secundário a 10m com 50% do poder.", dx: -85, dy: -55, branchId: "dissecador" },

      // Ramo 3: O ACADÊMICO DA CARNE
      { id:"tor_6_b5", label:"Pesquisa Anatômica", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Exploração 30m (3 PE). Disseca cadáver p/ imitar 1 Habilidade Passiva da criatura por 24h. Reduz PE Máx em 3 enquanto durar.", dx: 220, dy: -145, branchId: "academico" },
      { id:"tor_6_s8", label:"Enxerto Lógico", tier:"support", cost: 10, requires:["tor_6_b5"],
        description:"Modificador. Instala a passiva em aliado voluntário em vez de si mesmo (aliado perde 3 PE).", dx: -85, dy: -55, branchId: "academico" },
      { id:"tor_6_s9", label:"Simbiose Falsa", tier:"support", cost: 10, requires:["tor_6_b5"],
        description:"Modificador. Imita a Aura da criatura autopsiada, enganando infalivelmente Artefatos ou rituais de facção.", dx: 0, dy: -95, branchId: "academico" },

      { id:"tor_6_b6", label:"Adaptação de Combate", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Bônus (2 PE + 1 Insight). Se sofreu dano elemental/biológico no turno anterior, ganha Resistência a esse dano na cena.", dx: 230, dy: 20, branchId: "academico" },
      { id:"tor_6_s10", label:"Imunidade Temporária", tier:"support", cost: 10, requires:["tor_6_b6"],
        description:"Modificador (+2 Insights). Alcança Imunidade Completa contra o elemento por 2 rodadas.", dx: -85, dy: -55, branchId: "academico" },
      { id:"tor_6_s11", label:"Adaptação Ofensiva", tier:"support", cost: 10, requires:["tor_6_b6"],
        description:"Modificador. Seus ataques/balas passam a causar dano bônus do elemento adaptado por 2 rodadas.", dx: 0, dy: -95, branchId: "academico" },

      { id:"tor_6_b7", label:"Quimera de Conhecimento", tier:"base", cost: 15, requires:["tor_6_core"],
        description:"Bônus (3 PE + 1 Insight). Ativa instantaneamente passiva de criatura autopsiada no passado sem precisar de cadáver.", dx: 170, dy: 145, branchId: "academico" },
      { id:"tor_6_s12", label:"Adaptação Reativa", tier:"support", cost: 10, requires:["tor_6_b7"],
        description:"Reação (2 Insights). Ativa passiva imune no milissegundo de ataque letal p/ anular completamente o dano.", dx: -85, dy: -55, branchId: "academico" }
    ]
  },
  // ── SEQ 5: MESTRE DO MISTICISMO ────────────────────────────────────────────────
  {
    id: "tor_5", seqNum: 5,
    label: "Mestre do Misticismo",
    focus: "O Físico do Caos · Arquiteto do Bizarro · Transhumanista Místico · Médico da Realidade · Forja de Códigos",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"tor_5_core", label:"O Chassi do Magíster", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Poder Inato 2 (Imitação Aprimorada): A sua capacidade de copiar o mundo evolui. Qualquer feitiço inimigo que você tentar Imitar de forma livre agora opera a 60% da eficácia original (em vez de 20-50%), rolando com mais dados e causando um impacto mais confiável, mesmo sem o gasto prévio de Insights Lógicos. Regra de Ouro: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O FÍSICO DO CAOS (A Ciência Arcana)
      { id:"tor_5_b1", label:"Ordem Elemental", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Principal (3 PE + 1 Insight Lógico). Reescreve a organização dos elétrons e a estrutura atômica em área de 3x3m a até 15m. Teste de Razão + Ocultismo/Ciência. Altera a matéria (gás venenoso, remoção de oxigênio/sufocamento, parede de diamante [+5 Defesa/Armadura]).", dx: -220, dy: -150, branchId: "caos" },
      { id:"tor_5_s1", label:"Reação Exotérmica", tier:"support", cost: 20, requires:["tor_5_b1"],
        description:"Modificador. Ao usar a Ordem Elemental, a área entra em combustão atômica causando 3d8 Dano de Fogo/Impacto. Destrói escudos mágicos ou barreiras de energia (Nív 6-).", dx: -85, dy: -55, branchId: "caos" },
      { id:"tor_5_s2", label:"Precisão Atômica", tier:"support", cost: 20, requires:["tor_5_b1"],
        description:"Reação (2 PE). Usa Ordem Elemental para transmutar projéteis ou ferver/evaporar magia de água/ácido inimiga, anulando o dano.", dx: 0, dy: -95, branchId: "caos" },

      { id:"tor_5_b2", label:"Raio Congelante de Evans", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Principal (4 PE). Dispara feixe que ignora Resistência a Gelo padrão. Causa 2d10 Dano de Frio (Mágico) e aplica Congelado (perde Ação Movimento e Reação no próximo turno).", dx: -130, dy: -230, branchId: "caos" },
      { id:"tor_5_s3", label:"Zero Absoluto", tier:"support", cost: 20, requires:["tor_5_b2"],
        description:"Modificador. Em acerto crítico, causa Dano Letal Agravado. Cura conjurada no alvo na próxima rodada falha e causa 1d6 Dano Letal extra.", dx: -85, dy: -55, branchId: "caos" },
      { id:"tor_5_s4", label:"Prisma de Gelo", tier:"support", cost: 20, requires:["tor_5_b2"],
        description:"Modificador. Raio cria zona de congelamento de 5m de raio. Iniciativa de inimigos cai pela metade e sofrem -1 Dado em agilidade.", dx: 0, dy: -95, branchId: "caos" },

      // Ramo 2: O ARQUITETO DO BIZARRO (Artes Não-Ortodoxas)
      { id:"tor_5_b3", label:"A Maldição do Espelho", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Principal (3 PE, requer espelho). Ataca reflexo de alvo a até 20m. Acerto Perfeito espacial (sem esquiva/bloqueio; Vontade DT 4 p/ mitigar). Causa 2d8 Dano de Sangramento (Letal) direto.", dx: -10, dy: -225, branchId: "bizarro" },
      { id:"tor_5_s5", label:"Reflexo Estilhaçado", tier:"support", cost: 20, requires:["tor_5_b3"],
        description:"Modificador. Torce o reflexo: causa 1d8 Dano de Contusão nas pernas do alvo e aplica a condição Caído (Derrubado).", dx: -85, dy: -55, branchId: "bizarro" },
      { id:"tor_5_s6", label:"Conexão Simpática", tier:"support", cost: 20, requires:["tor_5_b3"],
        description:"Modificador. Se possuir pedaço biológico do alvo (cabelo, sangue, unha), o feitiço tem alcance ilimitado na mesma cidade/região.", dx: 0, dy: -95, branchId: "bizarro" },

      { id:"tor_5_b4", label:"Feitiço de Assinatura", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Livre (1x/combate, 2 PE + 2 Insights Lógicos). Cria feitiço customizado para punir ação do inimigo. Anula ação atual e aplica debuff severo (ex: Cego, Desarmado ou Confuso).", dx: 120, dy: -210, branchId: "bizarro" },
      { id:"tor_5_s7", label:"Omissão Perfeita", tier:"support", cost: 20, requires:["tor_5_b4"],
        description:"Modificador. Conjuração torna-se indetectável (sem som, luz, calor ou flutuação de éter).", dx: -85, dy: -55, branchId: "bizarro" },

      // Ramo 3: O TRANSHUMANISTA MÍSTICO
      { id:"tor_5_b5", label:"Aprimoramento Biológico Lógico", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Bônus (2 PE). Eleva um Atributo Físico (Força, Destreza ou Vigor) por 3 rodadas, concedendo +2 Dados em todos os testes e ataques relacionados.", dx: 220, dy: -145, branchId: "transhumanista" },
      { id:"tor_5_s8", label:"Estabilização de Alma", tier:"support", cost: 20, requires:["tor_5_b5"],
        description:"Modificador. Cura alvo de Confusão, Frenesi ou Medo, e restaura imediatamente 1 Ponto de Vontade.", dx: -85, dy: -55, branchId: "transhumanista" },
      { id:"tor_5_s9", label:"Doping Arcano", tier:"support", cost: 20, requires:["tor_5_b5"],
        description:"Modificador (gasta +2 PE). Concede uma Ação Padrão Adicional no turno. Custo metabólico: sofre 1d6 Dano Letal irredutível ao final do turno.", dx: 0, dy: -95, branchId: "transhumanista" },

      { id:"tor_5_b6", label:"O Salto Paradoxal", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Movimento (3 PE + 1 Insight Lógico). Teleporta instantaneamente até 15m para ponto visível. Sem armadilhas, sem ataques de oportunidade.", dx: 230, dy: 20, branchId: "transhumanista" },
      { id:"tor_5_s10", label:"Troca de Posição", tier:"support", cost: 20, requires:["tor_5_b6"],
        description:"Modificador. Troca de posição com aliado voluntário a até 15m, abrindo caminho para esquivar e colocar tanque na frente de ataque.", dx: -85, dy: -55, branchId: "transhumanista" },

      // Ramo 4: O MÉDICO DA REALIDADE (O Transhumanista)
      { id:"tor_5_b7", label:"Terapia Oculta", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Completa (4 PE + 1 Insight Lógico). Cura 2d8 PV de alvo tocado. Reverte mutações físicas de Corrupção/Sanidade ou suprime risco de enlouquecer (Rampager) por 24h.", dx: 170, dy: 145, branchId: "medico" },
      { id:"tor_5_s11", label:"Quarentena Espiritual", tier:"support", cost: 20, requires:["tor_5_b7"],
        description:"Reação (+2 PE). Quando aliado sofrer Dano de Sanidade ou Miasma, isola a mente dele: anula dano, maldições ou mutações daquele ataque.", dx: -85, dy: -55, branchId: "medico" },
      { id:"tor_5_s12", label:"Estabilizador de Artefatos", tier:"support", cost: 20, requires:["tor_5_b7"],
        description:"Modificador. Toca artefato instável/perigoso e acalma o código de maldição, suprimindo o Fardo do item por uma cena inteira.", dx: 0, dy: -95, branchId: "medico" },

      { id:"tor_5_b8", label:"Aprimoramento Permanente", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Ritual Maior (1 Semana, Ingredientes + 1d4 Dano Psíquico). Efeito Temp (1 dia): +2 Dados em Força/Destreza, sem exaustão. Efeito Perm: +1 permanente em Força, Vigor ou Destreza (limite 1x/campanha, tentar novamente causa morte).", dx: 45, dy: 220, branchId: "medico" },
      { id:"tor_5_s13", label:"Enxerto de Armadura", tier:"support", cost: 20, requires:["tor_5_b8"],
        description:"Modificador. Funde pele do alvo com diamante/aço: concede +2 Pontos de Armadura Naturais passivos (sem peso, cumulativos).", dx: -85, dy: -55, branchId: "medico" },

      // Ramo 5: A FORJA DE CÓDIGOS
      { id:"tor_5_b9", label:"O Alfabeto da Criação", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Downtime (0 PE). Laboratório Mental: gasta PA de forma criativa com o Mestre para criar Nodos de Suporte customizados permanentes para habilidades que já possua.", dx: -170, dy: 145, branchId: "forja" },
      { id:"tor_5_s14", label:"Omissão de Sintaxe", tier:"support", cost: 20, requires:["tor_5_b9"],
        description:"Modificador. Comprime ritual de 10 minutos para Ação Completa no combate pagando dobro de PE, sem ingredientes externos.", dx: -85, dy: -55, branchId: "forja" },
      { id:"tor_5_s15", label:"Magia Entrelaçada", tier:"support", cost: 20, requires:["tor_5_b9"],
        description:"Modificador. Funde feitiço de Dano com Defesa/Cura em uma só Ação Padrão (custa +3 PE).", dx: 0, dy: -95, branchId: "forja" },

      { id:"tor_5_b10", label:"Análise de Assinatura", tier:"base", cost: 30, requires:["tor_5_core"],
        description:"Reação (2 PE + 1 Insight Lógico). Grava assinatura de energia de habilidade/artefato visto. Armazena até 3. Permite forjar aura/disfarçar Caminho.", dx: -45, dy: 220, branchId: "forja" },
      { id:"tor_5_s16", label:"Gatilho de Contingência", tier:"support", cost: 20, requires:["tor_5_b10"],
        description:"Modificador. Vincula assinatura gravada a condição lógica ('Se'/'Então'). Ao disparar, a magia é conjurada de graça.", dx: -85, dy: -55, branchId: "forja" },
      { id:"tor_5_s17", label:"Vírus Lógico", tier:"support", cost: 20, requires:["tor_5_b10"],
        description:"Modificador. Injeta assinatura em magia persistente do oponente (teste disputado). A cada rodada, 50% de chance de dissipar ou se voltar contra o criador.", dx: 0, dy: -95, branchId: "forja" }
    ]
  },
  // ── SEQ 4: O PROFETA ──────────────────────────────────────────────────────────
  {
    id: "tor_4", seqNum: 4,
    label: "O Profeta",
    focus: "O Arquiteto do Destino · Estudioso do Astral · Matriz da Realidade",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"tor_4_core", label:"O Olho da Causalidade", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Cálculo de Probabilidade. Antes da Iniciativa, o Mestre revela ameaças letais e suas prováveis primeiras ações.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O ARQUITETO DO DESTINO
      { id:"tor_4_b1", label:"A Visão do Cenário Mais Provável", tier:"base", cost: 30, requires:["tor_4_core"],
        description:"Exploração (1 min, 3 PE + 1 Insight Lógico). Fornece visão telepática clara do futuro mais provável de um alvo nas próximas horas. Garante Turno de Surpresa/Iniciativa Automática para o grupo se previu combate.", dx: -220, dy: -150, branchId: "destino" },
      { id:"tor_4_s1", label:"Entrelaçamento de Destinos", tier:"support", cost: 20, requires:["tor_4_b1"],
        description:"Modificador. Revela nome, rosto ou descrição de NPC chave para resolver o mistério atual, cortando investigação cega.", dx: -85, dy: -55, branchId: "destino" },
      { id:"tor_4_s2", label:"Profecia de Combate", tier:"support", cost: 20, requires:["tor_4_b1"],
        description:"Reação (2 PE). Força rerrolar ataque bem-sucedido de inimigo contra a equipe ou defesa falha de aliado.", dx: 0, dy: -95, branchId: "destino" },

      { id:"tor_4_b2", label:"O Decreto Inevitável", tier:"base", cost: 30, requires:["tor_4_core"],
        description:"Principal (4 PE). Força alvo a realizar uma Ação Principal ou de Movimento ditada por você no próximo turno. Alvo testa Vontade DT 5 (Mítico) para resistir; acredita que foi sua própria ideia.", dx: -130, dy: -230, branchId: "destino" },
      { id:"tor_4_s3", label:"Profecia Auto-Realizável", tier:"support", cost: 20, requires:["tor_4_b2"],
        description:"Modificador. Se decretar 'Você vai sangrar', no próximo turno o alvo sofre 2d10 Dano de Força Mágica/Destino inesquivável e irredutível.", dx: -85, dy: -55, branchId: "destino" },
      { id:"tor_4_s4", label:"Amnésia Causal", tier:"support", cost: 20, requires:["tor_4_b2"],
        description:"Modificador. Alvo esquece controle, cria justificativa lógica própria e adquire condição Surpreso contra o próximo ataque.", dx: 0, dy: -95, branchId: "destino" },

      // Ramo 2: O ESTUDIOSO DO ASTRAL
      { id:"tor_4_b3", label:"A Arte da Extinção de Vermes", tier:"base", cost: 30, requires:["tor_4_core"],
        description:"Principal (5 PE + 2 Insights Lógicos). Área de 10m. Alvos enquadrados em 'Verme/Parasita/Cópia' (como Vermes do Tempo, do Espírito, das Estrelas) sofrem 4d10 Dano Agravado (alma) e não podem se dividir/multiplicar/teleportar por 1 rodada.", dx: -10, dy: -225, branchId: "astral" },
      { id:"tor_4_s5", label:"Purga Conceitual", tier:"support", cost: 20, requires:["tor_4_b3"],
        description:"Modificador. Inimigos na área perdem capacidade de usar ilusões, cópias ou teleporte de curto alcance até o fim do combate.", dx: -85, dy: -55, branchId: "astral" },
      { id:"tor_4_s6", label:"Expansão do Dicionário Astral", tier:"support", cost: 20, requires:["tor_4_b3"],
        description:"Modificador (gasta +2 PE). Altera o 'Conceito Alvo' do ataque para outro conceito (Sombra, Fogo, Morto-Vivo, etc.), aplicando o mesmo dano e anulação.", dx: 0, dy: -95, branchId: "astral" },

      { id:"tor_4_b4", label:"O Selo do Conhecimento", tier:"base", cost: 30, requires:["tor_4_core"],
        description:"Completa ou Ritual (6 PE). Isola inimigo, artefato ou efeito místico em um cubo astral. Anula auras e efeitos passivos por 3 rodadas. Pode ser usado como auto-selo para congelar a perda de controle da Forma Mítica.", dx: 120, dy: -210, branchId: "astral" },
      { id:"tor_4_s7", label:"Engenharia Reversa do Selo", tier:"support", cost: 20, requires:["tor_4_b4"],
        description:"Modificador. Usado em modo inverso para dissolver instantaneamente selos místicos, portas ou proteções arcanas de Semideuses.", dx: -85, dy: -55, branchId: "astral" },
      { id:"tor_4_s8", label:"Retroalimentação Arcana", tier:"support", cost: 20, requires:["tor_4_b4"],
        description:"Modificador. Enquanto o cubo mantiver o alvo selado, gera 1 Insight Lógico ou recupera 2 PE por turno.", dx: 0, dy: -95, branchId: "astral" },

      // Ramo 3: A MATRIZ DA REALIDADE
      { id:"tor_4_b5", label:"O Plágio Perfeito", tier:"base", cost: 30, requires:["tor_4_core"],
        description:"Principal (Custo original + 2 Insights Lógicos). Imita feitiços de Nível Semideus/Anjo (Seq 4 e 3) a 80% do poder. Pode engarrafar magias imitadas em Amuletos de Bolso permanentes de uso único.", dx: 220, dy: -145, branchId: "matriz" },
      { id:"tor_4_s9", label:"Espelho de Fogo Cruzado", tier:"support", cost: 20, requires:["tor_4_b5"],
        description:"Reação (+3 PE). Quando feitiço de Semideus ou inferior atingir o grupo, imita-o instantaneamente para colidir e anular ambos em uma explosão de luz astral.", dx: -85, dy: -55, branchId: "matriz" },
      { id:"tor_4_s10", label:"Assimilação de Hardware", tier:"support", cost: 20, requires:["tor_4_b5"],
        description:"Modificador. Ao imitar feitiço inimigo, ganha Imunidade total ao elemento/efeito da magia pelo resto do combate.", dx: 0, dy: -95, branchId: "matriz" },

      { id:"tor_4_b6", label:"O Colapso da Variável", tier:"base", cost: 30, requires:["tor_4_core"],
        description:"Bônus (2 Insights Lógicos). Escolha uma ação (Ataques Físicos, Cura, Teleporte, etc.): por 1 rodada, a Dificuldade (DT) para realizar essa ação aumenta em +2 para todos no campo.", dx: 230, dy: 20, branchId: "matriz" },
      { id:"tor_4_s11", label:"Falsa Dedução", tier:"support", cost: 20, requires:["tor_4_b6"],
        description:"Modificador. Insere variável falsa: concede +4 Dados de Defesa (Esquiva absoluta) contra o próximo ataque.", dx: -85, dy: -55, branchId: "matriz" },
      { id:"tor_4_s12", label:"A Certeza Matemática", tier:"support", cost: 20, requires:["tor_4_b6"],
        description:"Modificador. Escolha uma ação de aliados: a Dificuldade (DT) para realizá-la cai em -2 no próximo turno.", dx: 0, dy: -95, branchId: "matriz" }
    ]
  },
  // ── SEQ 3: O CONHECEDOR ──────────────────────────────────────────────────────
  {
    id: "tor_3", seqNum: 3,
    label: "O Conhecedor",
    focus: "Física do Absurdo · Editor de Símbolos · Arquiteto da Solução Ótima",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id: "tor_3_core", label: "O Conhecedor", tier: "core", cost: 0, requires: [], description: "Chassi Divino: Arquivo do Passado, Mímica Intuitiva e Domínio Lógico. Nodos base 30 PA, Evoluções 20 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A FÍSICA DO ABSURDO
      { id: "tor_3_b1", label: "O Ponto de Arquimedes", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Bônus (4 PE + 1 Insight, 3 rds). Crava ponto místico: disparos que o cruzam ganham +2d10 + 15 Dano e +2 Sucessos, zerando Armadura.", dx: -220, dy: -150, branchId: "fisica" },
      { id: "tor_3_s1", label: "Alavanca do Vácuo", tier: "support", cost: 20, requires: ["tor_3_b1"], description: "Reação. Se o Boss cruzar a alavanca com feitiço, deleta metade dos Sucessos [S] do ataque inimigo.", dx: -85, dy: -55, branchId: "fisica" },
      { id: "tor_3_s2", label: "Colapso Estrutural", tier: "support", cost: 20, requires: ["tor_3_b1"], description: "Modificador (+2 PE). Desintegra magias contínuas, golems ou paredes de gelo instantaneamente sem teste.", dx: 0, dy: -95, branchId: "fisica" },
      { id: "tor_3_b2", label: "Fricção Existencial", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Principal (6 PE + 2 Insights). Adensa o Éter: cada gasto de PE ou movimento obriga o Boss a injetar 1 [C] na rolagem.", dx: -130, dy: -230, branchId: "fisica" },
      { id: "tor_3_s3", label: "Combustão Sináptica", tier: "support", cost: 20, requires: ["tor_3_b2"], description: "Modificador. Estouro de [C] faz o cérebro do Boss incendiar: 4d10 + 15 Fogo Sagrado e Atordoado.", dx: -85, dy: -55, branchId: "fisica" },
      { id: "tor_3_s4", label: "Desgaste de Atuação", tier: "support", cost: 20, requires: ["tor_3_b2"], description: "Passiva. Proíbe o Boss de usar Pontos de Atuação [A] para Esquivas Mitigadoras ou Reações.", dx: 0, dy: -95, branchId: "fisica" },
      { id: "tor_3_b3", label: "Causalidade Enganosa", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Reação (5 PE + 1 Atuação). Sequestra 100% dos Sucessos do Boss e desvia o ataque contra os próprios capangas dele.", dx: -10, dy: -225, branchId: "fisica" },
      { id: "tor_3_s5", label: "3ª Lei de Newton", tier: "support", cost: 20, requires: ["tor_3_b3"], description: "Modificador. Recuo causa 3d8 + 10 Dano Fixo + 2x [S] de ricochete no peito do Boss.", dx: -85, dy: -55, branchId: "fisica" },
      { id: "tor_3_s6", label: "Bug do Servidor", tier: "support", cost: 20, requires: ["tor_3_b3"], description: "Modificador. Transmuta o ataque desviado em cura: cura aliados no raio pelo valor da Potência do ataque.", dx: 0, dy: -95, branchId: "fisica" },
      { id: "tor_3_b4", label: "Troca Equivalente", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Bônus (4 PE + 1 Insight). Extirpa 2 Sucessos de ataque aliado com excesso para dar +30 Escudo Fixo a todos ou 6 PE aos magos.", dx: 120, dy: -210, branchId: "fisica" },
      { id: "tor_3_s7", label: "Inversão de Debuffs", tier: "support", cost: 20, requires: ["tor_3_b4"], description: "Modificador. Converte nuvem nociva inimiga em Regeneração e Aceleração para o grupo.", dx: -85, dy: -55, branchId: "fisica" },
      { id: "tor_3_s8", label: "Colapso do Vácuo", tier: "support", cost: 20, requires: ["tor_3_b4"], description: "Reação. Evapora barreiras do Boss e causa 4d12 + 15 Implosão Interna no criador.", dx: 0, dy: -95, branchId: "fisica" },

      // Ramo 2: O EDITOR DE SÍMBOLOS
      { id: "tor_3_b5", label: "Extração Vocabulário", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Reação (6 PE). Deleta um Símbolo/Adjetivo (ex: 'Gelada') da magia do Boss, anulando os efeitos secundários.", dx: 220, dy: -145, branchId: "simbolos" },
      { id: "tor_3_s9", label: "Fim da Semântica", tier: "support", cost: 20, requires: ["tor_3_b5"], description: "Modificador (+1 Insight). Coloca a tag em quarentena: proíbe o Boss de usar magias com aquela palavra.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_3_s10", label: "Anexar Código", tier: "support", cost: 20, requires: ["tor_3_b5"], description: "Bônus (+2 PE). Cola o elemento roubado na arma do aliado: +1 Sucesso Fixo por golpe.", dx: 0, dy: -95, branchId: "simbolos" },
      { id: "tor_3_b6", label: "Derivação Ambiental", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Principal (0 PE + 1 Insight, 50m). Compila símbolos do mapa e atira feitiço improvisado com +3 Sucessos sem d12 (4d10 + 15 Dano).", dx: 230, dy: 20, branchId: "simbolos" },
      { id: "tor_3_s11", label: "Símbolo Contradição", tier: "support", cost: 20, requires: ["tor_3_b6"], description: "Modificador (+2 PE). Engatilha antítese do mapa: apaga bônus do ambiente e dá -2 Dados na Defesa do Boss.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_3_s12", label: "Sintaxe em Corrente", tier: "support", cost: 20, requires: ["tor_3_b6"], description: "Modificador (+2 Insights). Ramifica feitiço improvisado para 3 alvos, aplicando 20 Dano + 3 debuffs.", dx: 0, dy: -95, branchId: "simbolos" },
      { id: "tor_3_b7", label: "Colapso Função Onda", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Reação (6 PE + 2 Insights). Interrompe d12 do Ultimate do Boss: converte TODOS os Sucessos dele em Falhas Vazias.", dx: 170, dy: 145, branchId: "simbolos" },
      { id: "tor_3_s13", label: "Observação Maximizada", tier: "support", cost: 20, requires: ["tor_3_b7"], description: "Modificador (+1 Insight). Deleta faces [C] expostas nas rolagens de aliados antes que a sanidade cobre.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_3_s14", label: "Prisão da Variância", tier: "support", cost: 20, requires: ["tor_3_b7"], description: "Passiva. Proíbe o Boss de rolar d12 por 2 rodadas, retendo-o nos dados simples (d6/d10).", dx: 0, dy: -95, branchId: "simbolos" },
      { id: "tor_3_b8", label: "Injeção Código Malicioso", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Principal (8 PE, 30m). Embute malware no Boss: ao conjurar magias, sofre 20 + 5x [S] em Dano Verdadeiro.", dx: 45, dy: 220, branchId: "simbolos" },
      { id: "tor_3_s15", label: "Corrupção Cascata", tier: "support", cost: 20, requires: ["tor_3_b8"], description: "Passiva. Injeta 1 Símbolo [C] inegável no Boss toda vez que ele forçar o uso de magias sob o vírus.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_3_s16", label: "Backdoor", tier: "support", cost: 20, requires: ["tor_3_b8"], description: "Modificador (+2 PE). Dá +1 Dado de Vantagem aos aliados e ignora 100% da Armadura (RD) do alvo.", dx: 0, dy: -95, branchId: "simbolos" },

      // Ramo 3: O ARQUITETO DA SOLUÇÃO ÓTIMA
      { id: "tor_3_b9", label: "A Solução Elegante", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Principal (6 PE + 2 Insights). Força Mestre a revelar Ponto Crítico Estrutural: ao atingir, destrói barreira/cancela Ultimate.", dx: -170, dy: 145, branchId: "solucao" },
      { id: "tor_3_s17", label: "Execução Automatizada", tier: "support", cost: 20, requires: ["tor_3_b9"], description: "Modificador. Executa a Solução Elegante como Bônus no mesmo turno com +3 Sucessos Automáticos.", dx: -85, dy: -55, branchId: "solucao" },
      { id: "tor_3_s18", label: "Reciclagem de Erros", tier: "support", cost: 20, requires: ["tor_3_b9"], description: "Passiva. Quebrar escudo/mecânica pela Solução Elegante repõe 2 Insights Lógicos na reserva.", dx: 0, dy: -95, branchId: "solucao" },
      { id: "tor_3_b10", label: "Paradoxo Observador", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Bônus (5 PE + 1 Insight). Força Mestre a declarar ação e alvo do Boss; o Boss fica proibido de mudar o plano.", dx: -45, dy: 220, branchId: "solucao" },
      { id: "tor_3_s19", label: "Sabotagem Agendamento", tier: "support", cost: 20, requires: ["tor_3_b10"], description: "Modificador. Aliados atacando antes do Boss agir somam +2 Sucessos de Potência Líquida.", dx: -85, dy: -55, branchId: "solucao" },
      { id: "tor_3_s20", label: "Trava do Tempo", tier: "support", cost: 20, requires: ["tor_3_b10"], description: "Passiva. Proíbe o Boss de usar Aceleração de Tempo, Ações Extras ou roubo de Iniciativa.", dx: 0, dy: -95, branchId: "solucao" },
      { id: "tor_3_b11", label: "A Prova de Falsidade", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Reação (4 PE + 2 Insights). Converte Acerto Crítico do Boss contra aliado em Erro Automático (0 Dano).", dx: -240, dy: 10, branchId: "solucao" },
      { id: "tor_3_s21", label: "Punição por Fraude", tier: "support", cost: 20, requires: ["tor_3_b11"], description: "Modificador. Refutar ataque do Boss causa 20 Dano Verdadeiro de descompressão lógica no agressor.", dx: -85, dy: -55, branchId: "solucao" },
      { id: "tor_3_s22", label: "Rebote de Corrupção", tier: "support", cost: 20, requires: ["tor_3_b11"], description: "Modificador. Se o feitiço continha faces [C], o Boss absorve a insanidade: fica Confuso e com Desvantagem.", dx: 0, dy: -95, branchId: "solucao" },
      { id: "tor_3_b12", label: "Arquitetura de Campo", tier: "base", cost: 30, requires: ["tor_3_core"], description: "Principal (8 PE, 30m). Permuta posição de até 3 alvos/objetos inesquivavelmente para reescrever o cerco.", dx: 40, dy: -240, branchId: "solucao" },
      { id: "tor_3_s23", label: "Xeque Descoberto", tier: "support", cost: 20, requires: ["tor_3_b12"], description: "Modificador. Teleportar inimigo para o corpo a corpo de aliado aplica Surpreso (Acerto Perfeito).", dx: -85, dy: -55, branchId: "solucao" },
      { id: "tor_3_s24", label: "Quarentena Espacial", tier: "support", cost: 20, requires: ["tor_3_b12"], description: "Passiva. Trava teleporte e fuga sombria no raio por 2 rodadas.", dx: 0, dy: -95, branchId: "solucao" }
    ]
  },
  // ── SEQ 2: O ANJO DA SABEDORIA ───────────────────────────────────────────────
  {
    id: "tor_2", seqNum: 2,
    label: "O Anjo da Sabedoria",
    focus: "Burocracia da Realidade · Cirurgião do Id · Arquiteto da Predição",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id: "tor_2_core", label: "Anjo da Sabedoria", tier: "core", cost: 0, requires: [], description: "Núcleo da Constelação: Burocracia da Realidade e Cirurgião do Id. Nodos base 40 PA, Evoluções 25 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A BUROCRACIA DA REALIDADE
      { id: "tor_2_b1", label: "Constante Universal", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Livre (4 PE + 2 Insights). Dita Lei Inquebrável para a rodada (ex: máx 3 Sucessos no combate / 0 Movimento).", dx: -220, dy: -150, branchId: "burocracia" },
      { id: "tor_2_s1", label: "Exceção à Regra", tier: "support", cost: 25, requires: ["tor_2_b1"], description: "Modificador (+1 Insight). Isola 1 aliado da lei, permitindo agir normalmente enquanto os outros obedecem.", dx: -85, dy: -55, branchId: "burocracia" },
      { id: "tor_2_s2", label: "Punição pela Quebra", tier: "support", cost: 25, requires: ["tor_2_b1"], description: "Modificador. Burlar a constante gera 2 [C] inevitáveis na ficha do Boss e 15 Dano de Ruptura.", dx: 0, dy: -95, branchId: "burocracia" },
      { id: "tor_2_b2", label: "Estado de Zugzwang", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Principal (6 PE + 2 Insights). Força Mestre a escolher: Boss perde Ação Principal OU ataca e sofre 100% de Dano de Paradoxo.", dx: -130, dy: -230, branchId: "burocracia" },
      { id: "tor_2_s3", label: "Dilema de Fichas", tier: "support", cost: 25, requires: ["tor_2_b2"], description: "Modificador. Altera opções: Boss desativa Passiva Suprema OU deleta 50% de seu PE atual.", dx: -85, dy: -55, branchId: "burocracia" },
      { id: "tor_2_s4", label: "Blefe Divino", tier: "support", cost: 25, requires: ["tor_2_b2"], description: "Passiva. Hesitação dá Vantagem Absoluta ao grupo, reduzindo armadura do Boss a 0.", dx: 0, dy: -95, branchId: "burocracia" },
      { id: "tor_2_b3", label: "Auditoria do Arcano", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Reação (8 PE + 1 Insight). Proíbe Mestre de rolar d12 Arcano no Ultimate: Boss usa apenas d10 sem críticos.", dx: -10, dy: -225, branchId: "burocracia" },
      { id: "tor_2_s5", label: "Subtração Maestria", tier: "support", cost: 25, requires: ["tor_2_b3"], description: "Modificador (+1 Insight). Retira Maestria Gratuita: para validar Sucessos no d10, Boss atrai [C].", dx: -85, dy: -55, branchId: "burocracia" },
      { id: "tor_2_s6", label: "Anexar Probabilidade", tier: "support", cost: 25, requires: ["tor_2_b3"], description: "Modificador. Transfere d12 cassado para aliado: ganha 1 d12 limpo imune a [C] no próximo turno.", dx: 0, dy: -95, branchId: "burocracia" },
      { id: "tor_2_b4", label: "Sobreposição Quântica", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Reação (8 PE + 3 Insights). Se ataca aliado falhar/corromper, declara simulação mental: recua tempo e escolhe nova ação.", dx: 120, dy: -210, branchId: "burocracia" },
      { id: "tor_2_s7", label: "Simulação Perfeita", tier: "support", cost: 25, requires: ["tor_2_b4"], description: "Modificador. Se o teste original era Acerto Perfeito, aprova a linha e cura 3d8 PV ao aliado.", dx: -85, dy: -55, branchId: "burocracia" },
      { id: "tor_2_s8", label: "Paralisia Analisado", tier: "support", cost: 25, requires: ["tor_2_b4"], description: "Passiva. Deja-vu dá -2 Dados na Defesa do Boss contra o novo ataque escolhido.", dx: 0, dy: -95, branchId: "burocracia" },

      // Ramo 2: O CIRURGIÃO DO "ID"
      { id: "tor_2_b5", label: "Síndrome Impostor", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Principal (6 PE + 2 Insights). Vontade vs Razão: impede Boss de usar seu Maior Atributo, forçando-o a usar o Pior.", dx: 220, dy: -145, branchId: "id" },
      { id: "tor_2_s9", label: "Eco da Humilhação", tier: "support", cost: 25, requires: ["tor_2_b5"], description: "Passiva. Erro usando o atributo ruim dá 1 [C] inevitável e 10 Dano Psíquico no Boss.", dx: -85, dy: -55, branchId: "id" },
      { id: "tor_2_s10", label: "Vantagem Psicológica", tier: "support", cost: 25, requires: ["tor_2_b5"], description: "Passiva. Engodos e ataques psíquicos aliados ganham +3 Sucessos Garantidos na potência.", dx: 0, dy: -95, branchId: "id" },
      { id: "tor_2_b6", label: "Regressão de Classe", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Bônus (10 PE + 3 Insights, 3 rds). Desliga magias/áreas do Boss: reduzido a golpes mundanos de soco.", dx: 230, dy: 20, branchId: "id" },
      { id: "tor_2_s11", label: "Vácuo Memória Muscular", tier: "support", cost: 25, requires: ["tor_2_s11"], description: "Passiva. Escudos, Auras de Fogo e Redomas do Boss desligam instantaneamente.", dx: -85, dy: -55, branchId: "id" },
      { id: "tor_2_s12", label: "Confissão do Tolo", tier: "support", cost: 25, requires: ["tor_2_b6"], description: "Passiva. Recarrega 2 Insights Lógicos a cada rodada em que o alvo permanecer emburrecido.", dx: 0, dy: -95, branchId: "id" },
      { id: "tor_2_b7", label: "Vazamento Intenção", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Passiva (0 PE). Mestre marca hexágono do ataque do Boss; se o grupo evacuar, o Boss bate no nada.", dx: 170, dy: 145, branchId: "id" },
      { id: "tor_2_s13", label: "Espelho Ilusório", tier: "support", cost: 25, requires: ["tor_2_b7"], description: "Reação (1 Insight). Coloca holograma no lugar evacuado: Boss gasta 100% da Ultimate na ilusão.", dx: -85, dy: -55, branchId: "id" },
      { id: "tor_2_s14", label: "Foco Cego", tier: "support", cost: 25, requires: ["tor_2_b7"], description: "Passiva. Se o alvo fugir, Boss é incapaz de repriorizar mira e aborta a ação.", dx: 0, dy: -95, branchId: "id" },
      { id: "tor_2_b8", label: "Fardo da Onisciência", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Principal (12 PE + 4 Insights, 2 rds). Projeta derrotas na mente do Boss: perde d12, Atuação e 2ª Fase.", dx: 45, dy: 220, branchId: "id" },
      { id: "tor_2_s15", label: "Catatonia Fetal", tier: "support", cost: 25, requires: ["tor_2_b8"], description: "Passiva. Se Boss tiver <30% HP, abandona armas e fica Paralisado/Desistente.", dx: -85, dy: -55, branchId: "id" },
      { id: "tor_2_s16", label: "Absorção Autoridade", tier: "support", cost: 25, requires: ["tor_2_b8"], description: "Modificador. Inala aura apática: restaura 3 PE e dá +1 Atuação [A] de escudo a todos a 10m.", dx: 0, dy: -95, branchId: "id" },

      // Ramo 3: O ARQUITETO DA PREDIÇÃO
      { id: "tor_2_b9", label: "Loop de Laplace", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Reação (8 PE + 2 Insights). Simula turno do Boss publicamente e reseta a rodada: aliados ganham +3 Sucessos defensivos.", dx: -170, dy: 145, branchId: "predicao" },
      { id: "tor_2_s17", label: "Retenção de Dados", tier: "support", cost: 25, requires: ["tor_2_b9"], description: "Passiva. Revelar mecânica oculta na simulação concede Vantagem Absoluta (+3 Dados) na luta.", dx: -85, dy: -55, branchId: "predicao" },
      { id: "tor_2_s18", label: "Desespero Precognitivo", tier: "support", cost: 25, requires: ["tor_2_b9"], description: "Modificador. Mestre é forçado a atrelar 1 Símbolo [C] inevitável à rolagem real do Boss.", dx: 0, dy: -95, branchId: "predicao" },
      { id: "tor_2_b10", label: "Edição de Parâmetros", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Reação (6 PE + 1 Insight). Redireciona Magia de Área do Boss para os próprios aliados/lacaios dele.", dx: -45, dy: 220, branchId: "predicao" },
      { id: "tor_2_s19", label: "Fogo Amigo Lógico", tier: "support", cost: 25, requires: ["tor_2_b10"], description: "Modificador. Matar lacaio próprio faz o Boss perder 3 PE por cada lacaio morto.", dx: -85, dy: -55, branchId: "predicao" },
      { id: "tor_2_s20", label: "Redundância Nula", tier: "support", cost: 25, requires: ["tor_2_b10"], description: "Modificador (+2 PE). Epicentro onde o grupo está absorve 0 Dano do AoE.", dx: 0, dy: -95, branchId: "predicao" },
      { id: "tor_2_b11", label: "Anotação de Margem", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Livre (2 Insights). Retcon: declara que previu o bloqueio e materializa chave/antídoto/solução no ato.", dx: -240, dy: 10, branchId: "predicao" },
      { id: "tor_2_s21", label: "Antídoto Retroativo", tier: "support", cost: 25, requires: ["tor_2_b11"], description: "Modificador (+2 PE). Erradica Sangramento, Cegueira ou Corrupção de toda a esquadra sem teste.", dx: -85, dy: -55, branchId: "predicao" },
      { id: "tor_2_s22", label: "Aliado Improvável", tier: "support", cost: 25, requires: ["tor_2_b11"], description: "Modificador (+3 PE). Converte tenente de elite do Boss para lealdade imediata à Party.", dx: 0, dy: -95, branchId: "predicao" },
      { id: "tor_2_b12", label: "Análise de Autoridade", tier: "base", cost: 40, requires: ["tor_2_core"], description: "Principal (10 PE + 3 Insights). Desativa e bane uma Habilidade Passiva/Imunidade da ficha do Boss.", dx: 40, dy: -240, branchId: "predicao" },
      { id: "tor_2_s23", label: "Confisco Domínio", tier: "support", cost: 25, requires: ["tor_2_b12"], description: "Modificador. Anexa a Imunidade/Passiva desativada do Boss à sua própria ficha por 3 turnos.", dx: -85, dy: -55, branchId: "predicao" },
      { id: "tor_2_s24", label: "Veto Ressurreição", tier: "support", cost: 25, requires: ["tor_2_b12"], description: "Modificador (+4 PE). Proíbe o Boss de ter Segunda Fase ou reviver; morte a 0 PV é definitiva.", dx: 0, dy: -95, branchId: "predicao" }
    ]
  },
  // ── SEQ 1: O OLHO ONISCIENTE ───────────────────────────────────────────────
  {
    id: "tor_1", seqNum: 1,
    label: "O Olho Onisciente",
    focus: "Mentor do Mundo Astral · Editor de Símbolos · Arquiteto da Informação",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id: "tor_1_core", label: "Olho Onisciente", tier: "core", cost: 0, requires: [], description: "Núcleo da Constelação: Mentor Astral, Editor de Símbolos e Arquiteto da Informação. Nodos base 50 PA, Evoluções 30 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O MENTOR DO MUNDO ASTRAL
      { id: "tor_1_b1", label: "Edição Semântica", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Principal (6 PE + 2 Insights, 3 rds). Redefine Tag/Elemento no Éter: altera 'Água' para 'Areia', reduzindo dano a 0.", dx: -220, dy: -150, branchId: "astral" },
      { id: "tor_1_s1", label: "Alterar Identidade Alvo", tier: "support", cost: 30, requires: ["tor_1_b1"], description: "Modificador. Altera o conceito de 'Aliados' na mente do Boss: Curas e Buffs dele caem na Party.", dx: -85, dy: -55, branchId: "astral" },
      { id: "tor_1_s2", label: "Redefinir Distância", tier: "support", cost: 30, requires: ["tor_1_b1"], description: "Modificador (+2 PE, 2 rds). Deleta lei da distância: todos contam como Adjacentes/Corpo-a-Corpo.", dx: 0, dy: -95, branchId: "astral" },
      { id: "tor_1_b2", label: "Anomalia de Classe", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Reação (8 PE + 1 Insight). Causa Erro Fatal no feitiço do Boss: ele engole a própria Potência em Dano Verdadeiro.", dx: -130, dy: -230, branchId: "astral" },
      { id: "tor_1_s3", label: "Loop do Erro", tier: "support", cost: 30, requires: ["tor_1_b2"], description: "Passiva. Tranca a habilidade que falhou: Boss proibido de usá-la por 3 rodadas.", dx: -85, dy: -55, branchId: "astral" },
      { id: "tor_1_s4", label: "Vazamento Corrupção", tier: "support", cost: 30, requires: ["tor_1_b2"], description: "Modificador. Anomalia neuronal injeta 2 [C] passivos na ficha do Boss, acelerando o Estouro.", dx: 0, dy: -95, branchId: "astral" },
      { id: "tor_1_b3", label: "Sincronização Estados", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Bônus (5 PE + 2 Insights). Copia estado 'Saudável' do mapa para aliado (cura 50% HP) ou 'Morto' para o item do Boss.", dx: -10, dy: -225, branchId: "astral" },
      { id: "tor_1_s5", label: "Distribuição em Massa", tier: "support", cost: 30, requires: ["tor_1_b3"], description: "Modificador. Copia Imunidade de poção tomada por um aliado e replica para TODA a Party por 1 rd.", dx: -85, dy: -55, branchId: "astral" },
      { id: "tor_1_s6", label: "Estado Híbrido", tier: "support", cost: 30, requires: ["tor_1_b3"], description: "Modificador. Torna Condições de Envenenado/Sangrando no Boss permanentes e inerradicáveis.", dx: 0, dy: -95, branchId: "astral" },
      { id: "tor_1_b4", label: "Amplificação Conceitual", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Principal (8 PE, 3 rds). Eleva magia/item comum a Conceito Divino (ex: Fraqueza reduz Força/Movimento a 0).", dx: 120, dy: -210, branchId: "astral" },
      { id: "tor_1_s7", label: "Amplificação Prolongada", tier: "support", cost: 30, requires: ["tor_1_b4"], description: "Modificador. Debuff ou Buff amplificado dura até o final completo do combate.", dx: -85, dy: -55, branchId: "astral" },
      { id: "tor_1_s8", label: "Cadeia de Conceitos", tier: "support", cost: 30, requires: ["tor_1_b4"], description: "Passiva. Condição amplificada no Boss espalha-se para todos os lacaios da mesma Via/Facção.", dx: 0, dy: -95, branchId: "astral" },

      // RAMO 2: O EDITOR DE SÍMBOLOS (REI DOS ANJOS)
      { id: "tor_1_b5", label: "Extração Vocabulário I", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Reação (6 PE). Deleta adjetivo/tag de magia do Boss e armazena na rede neural.", dx: 220, dy: -145, branchId: "simbolos" },
      { id: "tor_1_s9", label: "Fim da Semântica I", tier: "support", cost: 30, requires: ["tor_1_b5"], description: "Modificador (+1 Insight). Proíbe Boss de usar magias que contenham o Símbolo roubado.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_1_s10", label: "Anexar Código I", tier: "support", cost: 30, requires: ["tor_1_b5"], description: "Bônus (+2 PE). Cola elemento roubado na arma do aliado (+1 Sucesso Fixo).", dx: 0, dy: -95, branchId: "simbolos" },
      { id: "tor_1_b6", label: "Derivação Ambiental I", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Principal (0 PE + 1 Insight, 50m). Compila mapa em feitiço improvisado (15 + [S] Dano, +3 Sucessos sem d12).", dx: 230, dy: 20, branchId: "simbolos" },
      { id: "tor_1_s11", label: "Símbolo Contradição I", tier: "support", cost: 30, requires: ["tor_1_b6"], description: "Modificador (+2 PE). Neutraliza bônus do mapa e tira -2 Dados da Defesa do Boss.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_1_s12", label: "Sintaxe em Corrente I", tier: "support", cost: 30, requires: ["tor_1_b6"], description: "Modificador (+2 Insights). Ramifica feitiço improvisado para 3 alvos dando 20 Dano + 3 debuffs.", dx: 0, dy: -95, branchId: "simbolos" },
      { id: "tor_1_b7", label: "Colapso Função Onda I", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Reação (6 PE + 2 Insights). Converte todos os Sucessos do Ultimate do Boss em Falhas Vazias.", dx: 170, dy: 145, branchId: "simbolos" },
      { id: "tor_1_s13", label: "Observação Maximizada I", tier: "support", cost: 30, requires: ["tor_1_b7"], description: "Modificador (+1 Insight). Deleta faces [C] das rolagens de aliados.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_1_s14", label: "Prisão Variância I", tier: "support", cost: 30, requires: ["tor_1_b7"], description: "Passiva. Proíbe Boss de rolar d12 por 2 rodadas (apenas d6/d10).", dx: 0, dy: -95, branchId: "simbolos" },
      { id: "tor_1_b8", label: "Injeção Código Malicioso I", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Principal (8 PE, 30m). Malware no Boss: ao conjurar magias, sofre 20 + 5x [S] Dano Verdadeiro.", dx: 45, dy: 220, branchId: "simbolos" },
      { id: "tor_1_s15", label: "Corrupção Cascata I", tier: "support", cost: 30, requires: ["tor_1_b8"], description: "Passiva. Injeta 1 [C] inegável no Boss toda vez que ele usar magias sob o vírus.", dx: -85, dy: -55, branchId: "simbolos" },
      { id: "tor_1_s16", label: "Backdoor I", tier: "support", cost: 30, requires: ["tor_1_b8"], description: "Modificador (+2 PE). Dá +1 Dado Vantagem aos aliados e ignora 100% da Armadura (RD).", dx: 0, dy: -95, branchId: "simbolos" },

      // RAMO 3: O ARQUITETO DA INFORMAÇÃO
      { id: "tor_1_b9", label: "Omissão de Registros", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Principal (8 PE + 2 Insights, 3 rds). Deleta o grupo da percepção do Boss: proibido de usar alvos únicos na Party.", dx: -170, dy: 145, branchId: "informacao" },
      { id: "tor_1_s17", label: "Cegueira Espacial", tier: "support", cost: 30, requires: ["tor_1_b9"], description: "Reação (+1 Insight). Força o Boss a errar o centro do AoE, garantindo 0 Dano ao grupo.", dx: -85, dy: -55, branchId: "informacao" },
      { id: "tor_1_s18", label: "Furtividade Narrativa", tier: "support", cost: 30, requires: ["tor_1_b9"], description: "Passiva. Todos os ataques da Party ganham Ataque Surpresa (0 Defesa/Esquiva no Boss).", dx: 0, dy: -95, branchId: "informacao" },
      { id: "tor_1_b10", label: "Auditoria do Destino", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Bônus (6 PE + 1 Insight). Força Mestre a revelar o Gatilho da 2ª Fase e imunidades absolutas do Boss.", dx: -45, dy: 220, branchId: "informacao" },
      { id: "tor_1_s19", label: "Trava do Gatilho", tier: "support", cost: 30, requires: ["tor_1_b10"], description: "Modificador (+2 Insights). Proíbe Boss de mudar de fase ou reviver por 2 rodadas.", dx: -85, dy: -55, branchId: "informacao" },
      { id: "tor_1_s20", label: "Código Desnudo", tier: "support", cost: 30, requires: ["tor_1_b10"], description: "Modificador. Desativa temporariamente a principal Imunidade Absoluta/RD do Boss.", dx: 0, dy: -95, branchId: "informacao" },
      { id: "tor_1_b11", label: "Sobrecarga Epistemológica", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Principal (12 PE + 3 Insights). Torrente de dados: injeta 4 [C] inevitáveis no Boss e tira sua Ação no próximo turno.", dx: -240, dy: 10, branchId: "informacao" },
      { id: "tor_1_s21", label: "Eco da Demência", tier: "support", cost: 30, requires: ["tor_1_b11"], description: "Passiva. Lacaios de Seq 4 ou inferior num raio de 20m sofrem Morte Cerebral instantânea.", dx: -85, dy: -55, branchId: "informacao" },
      { id: "tor_1_s22", label: "Filtro Conhecimento", tier: "support", cost: 30, requires: ["tor_1_b11"], description: "Passiva. Recupera 4 Insights Lógicos e 10 PE no impacto.", dx: 0, dy: -95, branchId: "informacao" },
      { id: "tor_1_b12", label: "Falácia da Existência", tier: "base", cost: 50, requires: ["tor_1_core"], description: "Reação (10 PE + 2 Insights). Aponta contradição e deleta magia do Boss no ar (0 Dano).", dx: 40, dy: -240, branchId: "informacao" },
      { id: "tor_1_s23", label: "Paradoxo Machuca", tier: "support", cost: 30, requires: ["tor_1_b12"], description: "Modificador. Deletar magia causa Dano Fixo no Boss com +6 Sucessos Irredutíveis.", dx: -85, dy: -55, branchId: "informacao" },
      { id: "tor_1_s24", label: "Regra Permanente", tier: "support", cost: 30, requires: ["tor_1_b12"], description: "Modificador. O feitiço deletado fica banido de ser conjurado pelo Boss até o fim da luta.", dx: 0, dy: -95, branchId: "informacao" }
    ]
  }
];

// ── KEYSTONES TORRE BRANCA ───────────────────
export const whiteTowerKeystones: Keystone[] = [
  // SEQ 9
  { id:"tor_key1", label:"Biblioteca de Batalha", cost: 20,
    requires:["tor_9_b1", "tor_9_b2"],
    description:"Gaste 2 Insights p/ usar Disparo de Pergaminho como Ação Bônus (permite 2 feitiços/turno)." },
  { id:"tor_key2", label:"O Xeque-Mate", cost: 20,
    requires:["tor_9_b3", "tor_9_b4"],
    description:"Se focar o escrutínio no mesmo alvo por 2 turnos, próximo ataque será Crítico Brutal Automático." },
  { id:"tor_key3", label:"O Plágio Armado", cost: 20,
    requires:["tor_9_b5", "tor_9_b6"],
    description:"Ao anular magia (Reação), você armazena o feitiço e o dispara de volta na mesma hora sem custo." },

  // SEQ 8
  { id:"tor_key4", label:"Teorema da Vitória", cost: 20,
    requires:["tor_8_b1"],
    description:"Leitura (2 turnos) decifra o teorema: Ataque será Crítico Brutal e anula esquiva mágica." },
  { id:"tor_key5", label:"O Plano Perfeito", cost: 20,
    requires:["tor_8_b1"],
    description:"Gaste 3 Insights pré-combate: aliados rolam Iniciativa/Ataque com Vantagem no 1º turno." },
  { id:"tor_key6", label:"Altar Ambulante", cost: 20,
    requires:["tor_8_b3", "tor_8_b4"],
    description:"Aura estática vira Altar: custo rituais -2 PE e pode manter 2 ativos simultaneamente." },
  { id:"tor_key7", label:"Paradoxo Induzido", cost: 20,
    requires:["tor_8_b5", "tor_8_b6"],
    description:"Gaste 5 PE + 2 Insights p/ criar Zona de 10m: Teleporte/Invisibilidade falham automaticamente." },

  // SEQ 7
  { id:"tor_key8", label:"Palácio da Memória", cost: 20,
    requires:["tor_7_b1", "tor_7_b2"],
    description:"Sempre que inimigo erra ataque contra você, gera 1 Insight gratuito decifrando os padrões." },
  { id:"tor_key9", label:"Altar de Batalha", cost: 20,
    requires:["tor_7_b3", "tor_7_b4"],
    description:"Permanece imóvel p/ criar Altar 5m: custo -2 PE p/ rituais e +1 em rolagens defensivas p/ aliados." },
  { id:"tor_key10", label:"Lei da Consequência", cost: 20,
    requires:["tor_7_b5", "tor_7_b6"],
    description:"Punir Irracionalidade: Falha Crítica inimiga (15m) gera 1 Insight e permite Ataque Calculado de Reação." },

  // SEQ 6
  { id:"tor_key_s6_1", label:"O Teorema de Edwina", cost: 20,
    requires:["tor_6_b1"],
    description:"Ação Completa (6 PE + 2 Insights). Funde 2 magias analisadas em 1 Feitiço Híbrido operando a 100% de eficácia. Alvo sofre +1 DT." },
  { id:"tor_key_s6_2", label:"O Código Fonte Divino", cost: 20,
    requires:["tor_6_b1", "tor_6_b3"],
    description:"1x/arco: Imita milagre Nív Semideus/Anjo. Custo: 10 PE + todos Insights (mín 3). Razão+Ocultismo DT 5. Causa obliteração. Fardo: perde 1 Sanidade Permanente, Silenciado 1h." },
  { id:"tor_key_s6_3", label:"A Equação da Derrota", cost: 20,
    requires:["tor_6_b3"],
    description:"Analisa alvo 2 turnos seguidos. Inimigo perde defesas passivas/escudos e sofre +2 DT em magias. Reação (1 Insight): avisa aliado p/ evitar magia alvo." },
  { id:"tor_key_s6_4", label:"O Homem Vitruviano Arcano", cost: 20,
    requires:["tor_6_b5"],
    description:"Não sofre mutações/tiques ao imitar biologia. Pode manter DUAS Passivas distintas de autópsia ativas simultaneamente no corpo." },
  { id:"tor_key_s6_5", label:"O Contrato Paradoxal", cost: 20,
    requires:["tor_6_b5", "tor_6_b2"],
    description:"Ritual Rápido (5 PE + 2 Insights). Invoca Wraith intencionalmente quebrando contrato. Monstro é liberto enfurecido no campo." },

  // SEQ 5
  { id:"tor_key11", label:"O Teorema da Nulidade Absoluta", cost: 40,
    requires:["tor_9_b6", "tor_5_b1"],
    description:"Se você anular/destruir magia inimiga com sucesso (Anulação Racional ou Precisão Atômica), a energia condensa em Cristais de Mana. Ação Livre: atira como Evans (1d4 Dano inesquivável cada) ou recupera PE." },
  { id:"tor_key12", label:"A Sala de Espelhos", cost: 40,
    requires:["tor_9_b4", "tor_5_b3"],
    description:"Gaste 6 PE + 2 Insights Lógicos: por 3 rodadas, superfícies reflexivas (até o brilho nas pupilas) servem como condutor da Maldição do Espelho. Ignora cobertura e concede Acerto Perfeito." },
  { id:"tor_key13", label:"O Código da Imortalidade", cost: 40,
    requires:["tor_5_b5", "tor_5_b7"],
    description:"Imunidade passiva contra falhas críticas na criação de feitiços. 1x/sessão: ao sofrer dano fatal, reescreve células e sobrevive com 1 PV, ganha 3 Insights e teleporta-se a 10m." },
  { id:"tor_key14", label:"A Biblioteca da Alma", cost: 40,
    requires:["tor_5_b9", "tor_5_b10"],
    description:"Memoriza receitas de feitiços igual a Razão x 2. 1x/sessão: gastando 3 Insights Lógicos, obtém visão de cena importante da lore em um local. Fardo: -2 Dados em Furtividade contra adivinhação." },

  // SEQ 4
  { id:"tor_key15", label:"O Teorema de Cassandra", cost: 40,
    requires:["tor_5_b10", "tor_4_b2"],
    description:"Lê destino de inimigo por 1 rodada e profetiza morte. Define Gatilho banal; se cumprido, alvo sofre 5d10 Dano Físico Agravado. Se não cumprir até o fim do combate, sofre 2 Níveis de Degradação de Sanidade Permanente." },
  { id:"tor_key16", label:"A Biblioteca de Babel", cost: 40,
    requires:["tor_4_b4", "tor_4_b5"],
    description:"Ação Completa (8 PE + 3 Insights). Cria Domínio Astral de 15m: revela feitiços, fraquezas e PVs. Ação Livre: silencia/anula habilidade de inimigo ou garante Crítico Brutal para aliado. Custo: teste de Vontade DT 6 por rodada." },
  { id:"tor_key17", label:"O Lapso do Cronista", cost: 40,
    requires:["tor_7_b2", "tor_4_b1"],
    description:"1x/sessão, como Reação Suprema (3 PE + 2 Insights) a emboscada/ataque surpresa fatal: trata como premonição, cancelando a rodada e recuando posições/rolagens." },
  { id:"tor_key18", label:"O Paradoxo do Observador", cost: 40,
    requires:["tor_9_core", "tor_4_b6"],
    description:"Início do combate: gasta 2 Insights Lógicos para travar inimigo. A iniciativa dele é reduzida a 0 automaticamente." },
  { id:"tor_key19", label:"A Anatomia da Divindade", cost: 40,
    requires:["tor_5_b7", "tor_4_b5"],
    description:"Ritual (1h, 10 PE) em Semideus derrotado/capturado: extrai e instala permanentemente uma Habilidade Passiva/Suporte Nív 4 na ficha (ex: regeneração, escamas). Ativar gera 1 Ponto Dano Sanidade/rodada." },

  // SEQ 3: O CONHECEDOR
  { id:"tor_key20", label:"A BIBLIOTECA DE BABEL", cost: 40,
    requires:["tor_3_b5", "tor_3_b9"],
    description:"Ação Livre (3 Insights, 1x/chefe). Revela PVs exatos, RD, fases e vulnerabilidade máxima do Boss. Toda a Party ganha +1 Sucesso Fixo na rolagem de dano." },
  { id:"tor_key21", label:"O TEOREMA DE GÖDEL", cost: 40,
    requires:["tor_3_b7", "tor_3_b11"],
    description:"Principal (10 PE + 2 Insights). Força o Mestre a escolher por 3 rds: Boss perde magias de Área/Ultimates OU perde todas Imunidades/RD." },
  { id:"tor_key22", label:"PLÁGIO DO DESTINO", cost: 40,
    requires:["tor_3_b5", "tor_3_b10"],
    description:"Reação (15 PE + 3 Insights). Corta e rouba uma Passiva/Imunidade do Boss até o fim da luta. Você herda a passiva roubada por 3 rodadas." },
  { id:"tor_key23", label:"EFEITO BORBOLETA APOCALÍPTICO", cost: 40,
    requires:["tor_3_b1", "tor_3_b9"],
    description:"Bônus (6 PE). Altera um detalhe estéril: após exatas 3 rodadas, a reação cósmica causa 60 + 5 [S] Dano Fixo inesquivável no Boss." },
  { id:"tor_key24", label:"CÓDIGO ABERTO", cost: 40,
    requires:["tor_3_b6", "tor_3_b12"],
    description:"Passiva. Compartilha Insights com a Party: qualquer aliado pode consumir 1 Insight seu para rerrolar rodada ou alterar elemento do próprio ataque." },
  { id:"tor_key25", label:"A RESPOSTA ÓTIMA", cost: 40,
    requires:["tor_3_b9", "tor_3_b11"],
    description:"Reação TPK (Todos Insights, mín 4 + todo PE). Rebobina narração e aborta catástrofe que exterminaria a equipe, zerando o dano recebido." },

  // SEQ 2: O ANJO DA SABEDORIA
  { id:"tor_key26", label:"O PARADOXO DO DEUS EX MACHINA", cost: 50,
    requires:["tor_2_b4", "tor_2_b9"],
    description:"Reação Extrema 1x/campanha. Cancelar TPK: recua tempo para o Turno 1 com 100% HP/PE na Party; Boss recomeça carregando 4 [C] passivos." },
  { id:"tor_key27", label:"A TORRE DE BABEL", cost: 50,
    requires:["tor_2_b2", "tor_2_b11"],
    description:"Completa (15 PE). Mestre é obrigado a anotar em papel os 2 próximos ataques do Boss e mantê-los virados para baixo sem poder alterar." },
  { id:"tor_key28", label:"PLÁGIO ONTOLÓGICO", cost: 50,
    requires:["tor_2_b12", "tor_2_b5"],
    description:"Principal (10 PE + 4 Insights). Ao Boss conjurar Ultimate, copia e deleta a magia da ficha dele permanentemente, disparando-a de volta no mesmo turno." },
  { id:"tor_key29", label:"INCERTEZA DE HEISENBERG", cost: 50,
    requires:["tor_2_b1", "tor_2_b3"],
    description:"Passiva Suprema (2 Insights por dado). Converte cada Sucesso [S] do d12 do Boss em Símbolo de Corrupção [C] e Falhas Vazias." },
  { id:"tor_key30", label:"O ACORDO DE METAGAME", cost: 50,
    requires:["tor_2_b8", "tor_2_b11"],
    description:"1x/sessão. Sacrifica recurso permanente da ficha (ex: perder Forma Mítica) para Ditar um Fato Narrativo Absoluto inegável no combate." },
  { id:"tor_key31", label:"TEOREMA FIM DA HISTÓRIA", cost: 50,
    requires:["tor_2_b2", "tor_2_b12"],
    description:"Principal (Todos Insights). Se Boss tiver <50% HP, rola Disputado: falha do Boss acarreta Morte Cerebral instantânea por rendimento lógico." },

  // SEQ 1: O OLHO ONISCIENTE
  { id:"tor_key32", label:"O PLÁGIO DE DEUS", cost: 50,
    requires:["tor_1_b1", "tor_1_b10"],
    description:"Reação (15 PE + 4 Insights). Ao Boss conjurar Ultimate, deleta a magia da ficha dele para sempre e a atira de volta no mesmo turno." },
  { id:"tor_key33", label:"TEOREMA DE GÖDEL SUPREMO", cost: 50,
    requires:["tor_1_b2", "tor_1_b10"],
    description:"Principal (10 PE + 3 Insights). Força Mestre a escolher por 3 rds: Boss perde Magias de Área/Ultimates OU perde Armadura (RD) e Imunidades." },
  { id:"tor_key34", label:"A CENSURA DE ARRODES", cost: 50,
    requires:["tor_1_b9", "tor_1_b5"],
    description:"Livre (4 Insights). Bane um Conceito/Tag da batalha (ex: 'Fogo', 'Necromancia'): Mestre proibido de usar magias com esse termo." },
  { id:"tor_key35", label:"SALA DO ADMINISTRADOR", cost: 50,
    requires:["tor_1_b10", "tor_1_b12"],
    description:"Ritual (20 PE + todos Insights, 50m). Proíbe Mestre de rolar d12 no Boss (usa d10 sem críticos) e imuniza a Party de gerar [C]." },
  { id:"tor_key36", label:"MORTE POR CONTRADIÇÃO", cost: 50,
    requires:["tor_1_b12", "tor_1_b1"],
    description:"Reação (12 PE + 3 Insights). Se Boss tentar usar habilidade vetada/deletada, a ação falha e ele sofre Dano Fixo +10 [S] e 3 [C] automáticos." },
  { id:"tor_key37", label:"A EDIÇÃO DO DESTINO", cost: 50,
    requires:["tor_1_b10", "tor_1_b9"],
    description:"Reação TPK 1x/campanha (Zera PE/Insights). Em caso de TPK, retrocede luta para o Turno 1 com Party 100% restaurada e Boss infectado com 4 [C]." }
];

export const WHITE_TOWER_PATH: Path = {
  id: "white-tower",
  label: "A Torre Branca",
  god: "God of Knowledge and Wisdom",
  color: "#e2e8f0", // Branco/Cinza claro místico
  dimColor: "#94a3b8",
  description: "A busca pelo conhecimento absoluto. Para a Torre Branca, a realidade não é mágica, mas um sistema perfeitamente decifrável.",
  sequences: whiteTowerSequences,
  keystones: whiteTowerKeystones,
};

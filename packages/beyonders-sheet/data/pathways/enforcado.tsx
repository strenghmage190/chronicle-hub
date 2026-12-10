import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const enforcadoData: PathwayData = {
    category: "God Almighty",
    pathway: "CAMINHO DO ENFORCADO",
    keyAttributes: "Espiritualidade e Manipulação",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 1,
    sanidade: 6,
    description: "Alguns buscam poder na ordem, outros no caos. O seguidor do Caminho do Enforcado busca poder no sacrifício. Esta é a trilha do conhecimento que só é obtido através do sofrimento. Seus seguidores são suplicantes que ouvem os sussurros do abismo, ascetas que se tornam um com as sombras, e pastores que colecionam as almas dos perdidos.",
    mecanicaUnica: {
        titulo: "O Mártir, O Ouvinte e A Corrente",
        recurso: {
            nome: "Marcas de Martírio",
            descricao: "O Enforcado converte seu sofrimento passivo em ameaça ativa. Toda vez que você sofre dano, você ganha 1 Marca para cada vez que tomar dano ou Ponto de Humanidade/Vontade perdido. Reserva Máxima: Vigor + Espiritualidade.",
            calculoMaximo: "Vigor + Espiritualidade"
        },
        habilidades: [
            {
                titulo: "A Adição Genial: O Ouvinte do Abismo",
                items: [
                    { nome: "Escutar a Profanação (Ação de Risco)", desc: "Bônus/Movimento. Sofre 1d4 Dano Mental para ganhar a mesma quantidade de Marcas e descobrir fraqueza/intenção de um inimigo." }
                ]
            },
            {
                titulo: "Ferramentas de Retaliação",
                items: [
                    { nome: "Conexão Blasfema (Ação Padrão)", desc: "Vincula seu destino ao alvo por uma cena. Curas e escudos do inimigo te beneficiam em 50%. Pode quebrar o Elo para roubar 100% da cura." },
                    { nome: "Julgamento de Sangue (Reação)", desc: "Gaste X Marcas. Ignora X * Esp de dano e reflete Marcas gastas como Dano Profano Agravado incontestável." },
                    { nome: "Campo Corrompido (Ação)", desc: "Custo: 4 Marcas. Corta a própria palma (1 dano). Raio 5m: Inimigos ganham 'Pés de Chumbo' (Movimento 0) se falharem em Vontade." }
                ]
            },
            {
                titulo: "Ápice Suicida",
                items: [
                    { nome: "O Som do Relógio Parado", desc: "Gatilho: Cair a 0 HP. Gasta TODAS as marcas para causar um Vórtice Abissal de Dano Extremo ou puxar e desmaiar inimigos ao redor." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Suplicante de Segredos", bonus: "Faro Profano. Sente 'cheiro' de profanação/amaldiçoados em 5m sem rolar Ocultismo.", burden: "Fome do Abismo. -1 dado em testes não relacionados à investigação da corrupção detectada até saciar a curiosidade." },
        { seq: "8", nome: "Ouvinte", bonus: "Audição Biométrica. Ouve corações e respiração a 15m; imune a emboscadas mundanas.", burden: "Silêncio Inexistente. Murmúrios do Criador Verdadeiro impõem -2 em Lábia e Diplomacia com mundanos." },
        { seq: "7", nome: "Asceta das Sombras", bonus: "Sombra Fluida. Indetectável em sombras densas e imune a asfixia/gases tóxicos respirando umbra.", burden: "Fotofobia. Luz solar suprime poderes umbrais e impõe -1 dado em testes Físicos se desprotegido." },
        { seq: "6", nome: "Bispo Rosa", bonus: "Biologia Mutável. Imune a Críticos mundanos (órgãos deslizam); reduz dano p/ normal sem teste.", burden: "Estética do Horror. Curas de Caminhos puros (Sol) causam dor; falha automática em disfarces de normalidade." },
        { seq: "5", nome: "Pastor", bonus: "Prisão de Almas. Suga alma de Beyonder (5m) ao morrer automaticamente p/ o rebanho.", burden: "Esquizofrenia Mística. Ao equipar alma, adota temporariamente a maior falha/medo dela." },
        { seq: "4", nome: "Cavaleiro Negro", bonus: "Oxidacao Corrupta. Armas não-divinas de metal/madeira que te atingem ganham 'Quebrada' ou 'Enferrujada' após 1º golpe.", burden: "Aura de Decadência Involuntária. Comida apodrece e plantas murcham ao seu toque; impossível interagir com o mundo sem destruí-lo." },
        { seq: "3", nome: "Trindade Templária", bonus: "Corpo Trindade. Age em múltiplos turnos de iniciativa perfeitamente sincronizados sem teste de concentração.", burden: "Choque de Reintegração. Ao unir, sofre imediatamente o dano mais alto entre clones e perde Ação de Movimento." },
        { seq: "2", nome: "Presbítero Profano", bonus: "Retaliação Absoluta. Julgamento de Sangue ignora escudos mágicos, armaduras ou invulnerabilidades temporárias.", burden: "Fome do Mártir. Para receber buffs/cura de aliados, conjurador ou você deve sofrer 1 Dano Letal (sacrifício)." },
        { seq: "1", nome: "Anjo das Trevas", bonus: "Estandarte do Abismo. Cria domínio onde Sorte/Milagres ortodoxos não existem; todo dano se torna Agravado.", burden: "Mácula Indelével. Área corrompida vira zona morta; sofre Degradação de Sanidade incurável." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Sombra da Degeneração",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Massa de sombras líquidas e pulsantes com membros alongados e correntes quebradas.",
        bonus: "Espiritualidade e Inteligência aumentam em +2.",
        poderes: []
    },
    mythicalForm: { incomplete: { tempHpBonus: 30, attributeBoosts: {}, abilities: [] }, complete: { tempHpBonus: 60, attributeBoosts: {}, abilities: [] } },
    domain: {
      description: "A magia do Sacrifício Voluntário, da Visão através da dor e da Conexão blasfema com o invisível.",
      particulas: [
        { name: "Anker", translation: "Ancorar", type: "Função", conceito: "Prende uma força, espírito ou conceito a um novo recipiente por transferência e vinculação forçada.", exemplo: "Anker Pneuma Exa (Ancorar Espírito em Inanimado) — Cria item mal-assombrado vinculando espírito a objeto.", uso: "Anker Miasma Ivi (Ancorar Corrupção em Pessoa) — Transfere maldição ou insanidade para nova vítima, a um preço terrível." },
        { name: "Umbra", translation: "Sombra Viva", type: "Objeto/Característica", conceito: "Sombra senciente, uma fina camada do Abismo que se agarra à realidade e corrompe o que toca.", exemplo: "Ev Umbra (Invocar Sombra Viva) — Anima a própria sombra como servo tridimensional.", uso: "As Lum Umbra (Destruir Luz com Sombra Viva) — A escuridão devora a luz e deixa frio degenerativo." },
        { name: "Abyssus", translation: "Abismo", type: "Objeto", conceito: "Canal direto para conhecimento proibido e insanidade cósmica.", exemplo: "Vat Abyssus (Divinar pelo Abismo) — Obtém resposta verdadeira, ambígua e perturbadora.", uso: "Lues Locus Abyssus (Corromper Lugar com Abismo) — Abre uma ferida na realidade com física e lógica instáveis." }
      ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Enforcado) ───────────────────────────────────────────────────

export const hangedManSequences: Sequence[] = [
  // ── SEQ 9: O SUPLICANTE DE SEGREDOS ──────────────────────────────────────────────────
  {
    id: "enf_9", seqNum: 9,
    label: "Suplicante de Segredos",
    focus: "Ritualista de Sangue · Observador do Abismo · Asceta da Dor",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"enf_9_core", label:"O Véu Rasgado", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Você vê o mundo através do trauma e do sangue. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Ritualista de Sangue
      { id:"enf_9_b1", label:"Ritual de Petição", tier:"base", cost: 15, requires:["enf_9_core"],
        description:"Ritual 5min (2 PE + 1d4 Dano). Resposta 'Sim ou Não' sobre perigo ou natureza de objeto mágico.", dx: -220, dy: -150, branchId: "ritualista" },
      { id:"enf_9_s1", label:"Sangue Fervente", tier:"support", cost: 10, requires:["enf_9_b1"],
        description:"Sofre +1d6 Dano adicional p/ expandir a visão: pergunta complexa extra ou detalhe vital.", dx: -85, dy: -55, branchId: "ritualista" },
      { id:"enf_9_s2", label:"Oferenda Alheia", tier:"support", cost: 10, requires:["enf_9_b1"],
        description:"Substitui o custo de dano próprio derramando sangue de criatura recém-morta ou inimigo agarrado.", dx: 0, dy: -95, branchId: "ritualista" },

      { id:"enf_9_b2", label:"Cântico Profano", tier:"base", cost: 15, requires:["enf_9_core"],
        description:"Padrão (2 PE). Murmura nomes profanos. Alvo (10m) testa Vontade ou sofre -2 dados no próximo ataque.", dx: -130, dy: -230, branchId: "ritualista" },
      { id:"enf_9_s3", label:"Palavras de Agonia", tier:"support", cost: 10, requires:["enf_9_b2"],
        description:"O cântico causa 1d6 de Dano Mental adicional além da penalidade de dados.", dx: -85, dy: -55, branchId: "ritualista" },
      { id:"enf_9_s4", label:"Eco do Sussurro", tier:"support", cost: 10, requires:["enf_9_b2"],
        description:"O efeito do cântico afeta a mente de até 3 inimigos num raio de 3 metros entre eles.", dx: 0, dy: -95, branchId: "ritualista" },

      // Ramo 2: O Observador do Abismo
      { id:"enf_9_b3", label:"Radar de Mácula", tier:"base", cost: 15, requires:["enf_9_core"],
        description:"Movimento (1 PE). Vê rastros de Abismo/Trevas por uma cena. Não exige Investigação p/ seguir.", dx: -10, dy: -225, branchId: "observador" },
      { id:"enf_9_s5", label:"Avaliação Ameaça", tier:"support", cost: 10, requires:["enf_9_b3"],
        description:"Mestre revela se a fonte do rastro é de Sequência Superior, Igual ou Inferior.", dx: -85, dy: -55, branchId: "observador" },
      { id:"enf_9_s6", label:"Foco Penetrante", tier:"support", cost: 10, requires:["enf_9_b3"],
        description:"Força teste (Esp vs Ocult) contra disfarce Beyonder: revela a verdadeira face maligna por 1 turno.", dx: 0, dy: -95, branchId: "observador" },

      { id:"enf_9_b4", label:"Visão Além do Véu", tier:"base", cost: 15, requires:["enf_9_core"],
        description:"Reação (2 PE). Ao ser alvo de ilusão: +4 dados p/ quebrar o efeito imediatamente.", dx: 120, dy: -210, branchId: "observador" },
      { id:"enf_9_s7", label:"Partilhar Verdade", tier:"support", cost: 10, requires:["enf_9_b4"],
        description:"Ação Livre. Concede +2 dados a aliados p/ também quebrarem a ilusão que você superou.", dx: -85, dy: -55, branchId: "observador" },
      { id:"enf_9_s8", label:"Preço da Clareza", tier:"support", cost: 10, requires:["enf_9_b4"],
        description:"Se destruir ilusão inimiga, causa 1d4 Dano Sanidade no conjurador (recuo mental).", dx: 0, dy: -95, branchId: "observador" },

      // Ramo 3: O Asceta da Dor
      { id:"enf_9_b5", label:"Ancorar na Dor", tier:"base", cost: 15, requires:["enf_9_core"],
        description:"Bônus (0 PE). Sofre 1d4 Dano p/ ganhar Vantagem em próximo teste de Vontade (Medo/Controle).", dx: 220, dy: -145, branchId: "asceta" },
      { id:"enf_9_s9", label:"Masoquismo Tático", tier:"support", cost: 10, requires:["enf_9_b5"],
        description:"Além da Vantagem, seu próximo ataque físico ganha +1d4 de Dano extra.", dx: -85, dy: -55, branchId: "asceta" },
      { id:"enf_9_s10", label:"Sangue Frio", tier:"support", cost: 10, requires:["enf_9_b5"],
        description:"Pode usar Ancorar na Dor como Reação ao ser surpreendido, permitindo agir no turno de surpresa.", dx: 0, dy: -95, branchId: "asceta" },

      { id:"enf_9_b6", label:"Catalisador Carnal", tier:"base", cost: 15, requires:["enf_9_core"],
        description:"Passivo. Quando sem PE, pode pagar custo em sangue (1d4 Dano p/ cada 1 PE faltante).", dx: 230, dy: 20, branchId: "asceta" },
      { id:"enf_9_s11", label:"Oferenda Profusa", tier:"support", cost: 10, requires:["enf_9_b6"],
        description:"Pode pagar 1d6 Dano extra p/ ganhar qualidade Brutal ou aumentar DT de resistência em 1.", dx: -85, dy: -55, branchId: "asceta" },
      { id:"enf_9_s12", label:"Transmutar Dor", tier:"support", cost: 10, requires:["enf_9_b6"],
        description:"Ação Completa. Converte feridas em energia arcana, recuperando 1d4 PE (1x por combate).", dx: 0, dy: -95, branchId: "asceta" }
    ],
  },
  // ── SEQ 8: O OUVINTE ─────────────────────────────────────────────────────────────────
  {
    id: "enf_8", seqNum: 8,
    label: "O Ouvinte",
    focus: "Cacofonia do Abismo · Dádiva Retorcida · Silêncio Tático",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"enf_8_core", label:"Sintonia do Caos", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Você ouve o sangue nas veias dos inimigos. Imune a surpresas não-mágicas.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Cacofonia do Abismo
      { id:"enf_8_b1", label:"Radar Biológico", tier:"base", cost: 15, requires:["enf_8_core"],
        description:"Bônus (1 PE). Ouve através de paredes (15m). Revela silhuetas de invisíveis na área.", dx: -220, dy: -150, branchId: "cacofonia" },
      { id:"enf_8_s1", label:"Frequência Pavor", tier:"support", cost: 10, requires:["enf_8_b1"],
        description:"Ganha +2 na Defesa contra ataques de inimigos dentro do seu radar biológico.", dx: -85, dy: -55, branchId: "cacofonia" },
      { id:"enf_8_s2", label:"Eco de Marcação", tier:"support", cost: 10, requires:["enf_8_b1"],
        description:"Aliados ignoram penalidade de cobertura contra inimigos que você revelou sonicamente.", dx: 0, dy: -95, branchId: "cacofonia" },

      { id:"enf_8_b2", label:"Grito Blasfemo", tier:"base", cost: 15, requires:["enf_8_core"],
        description:"Padrão (3 PE). Cone 5m causa 1d8+Esp Dano Mental. Alvos falhando em Vontade ficam abalados.", dx: -130, dy: -230, branchId: "cacofonia" },
      { id:"enf_8_s3", label:"Sobrecarga Proxima", tier:"support", cost: 10, requires:["enf_8_b2"],
        description:"Inimigos a até 2m sofrem Dano Agravado e 50% de chance de perderem a ação do turno.", dx: -85, dy: -55, branchId: "cacofonia" },
      { id:"enf_8_s4", label:"Ressonância Profana", tier:"support", cost: 10, requires:["enf_8_b2"],
        description:"Se falhar no teste, no próximo turno 50% de chance de atacar o aliado mais próximo p/ alucinação.", dx: 0, dy: -95, branchId: "cacofonia" },

      // Ramo 2: A Dádiva Retorcida
      { id:"enf_8_b3", label:"O Rogo da Carne", tier:"base", cost: 15, requires:["enf_8_core"],
        description:"Padrão (2 PE + 1d4 Sanidade). Escolha Buff (3 turnos): Força+3 (1d4 Dano/t) ou Regenera 1d10 (Des-1).", dx: -10, dy: -225, branchId: "dadiva" },
      { id:"enf_8_s5", label:"Mutação Defensiva", tier:"support", cost: 10, requires:["enf_8_b3"],
        description:"Opção: +4 Armadura p/ próximo golpe; impacto causa 1d6 Perf em área ao explodir carapaça.", dx: -85, dy: -55, branchId: "dadiva" },
      { id:"enf_8_s6", label:"Partilhar Heresia", tier:"support", cost: 10, requires:["enf_8_b3"],
        description:"Gaste +1 PE. Transfere o Buff (e seus efeitos colaterais) p/ um aliado adjacente.", dx: 0, dy: -95, branchId: "dadiva" },

      { id:"enf_8_b4", label:"Eco de Feitiço", tier:"base", cost: 15, requires:["enf_8_core"],
        description:"Reação (3 PE + 1 Martírio). 'Ouve' estrutura de magia inimiga ao ser atingido e a devolve no próximo turno.", dx: 120, dy: -210, branchId: "dadiva" },
      { id:"enf_8_s7", label:"Eco Aprimorado", tier:"support", cost: 10, requires:["enf_8_b4"],
        description:"A versão devolvida é mais letal: adiciona +1d6 de Dano de Corrupção extra ao efeito.", dx: -85, dy: -55, branchId: "dadiva" },
      { id:"enf_8_s8", label:"Distorção Origem", tier:"support", cost: 10, requires:["enf_8_b4"],
        description:"Ganha Resistência (metade do dano) contra o elemento da magia absorvida pelo resto do combate.", dx: 0, dy: -95, branchId: "dadiva" },

      // Ramo 3: O Silêncio Tático
      { id:"enf_8_b5", label:"Vácuo Acústico", tier:"base", cost: 15, requires:["enf_8_core"],
        description:"Padrão (2 PE). Bolha 5m por 1min. Silencia tudo; magias verbais falham automaticamente na área.", dx: 220, dy: -145, branchId: "silencio" },
      { id:"enf_8_s9", label:"Sombra Silenciosa", tier:"support", cost: 10, requires:["enf_8_b5"],
        description:"Sucesso Automático em Furtividade dentro da bolha (desde que sem luz direta).", dx: -85, dy: -55, branchId: "silencio" },
      { id:"enf_8_s10", label:"Sufoco Sonoro", tier:"support", cost: 10, requires:["enf_8_b5"],
        description:"Inimigos na bolha (1+ turno) ficam Lentos e sofrem -1 em todos os testes Físicos.", dx: 0, dy: -95, branchId: "silencio" },

      { id:"enf_8_b6", label:"Passo Deslizado", tier:"base", cost: 15, requires:["enf_8_core"],
        description:"Movimento (2 PE). Desliza 6m ignorando terreno e armadilhas. Não provoca Ataque Oportunidade.", dx: 230, dy: 20, branchId: "silencio" },
      { id:"enf_8_s11", label:"Resgate Silencioso", tier:"support", cost: 10, requires:["enf_8_b6"],
        description:"Gaste +1 PE. Pode levar um aliado voluntário junto no deslocamento rápido.", dx: -85, dy: -55, branchId: "silencio" },
      { id:"enf_8_s12", label:"Rastro Fantasma", tier:"support", cost: 10, requires:["enf_8_b6"],
        description:"Deixa 'eco' na posição antiga: próximo ataque inimigo pode errar se falhar em Percepção.", dx: 0, dy: -95, branchId: "silencio" }
    ],
  },
  // ── SEQ 7: ASCETA DAS SOMBRAS ──────────────────────────────────────────────────────────
  {
    id: "enf_7", seqNum: 7,
    label: "Asceta das Sombras",
    focus: "Mergulho Umbral · Pastor de Pesadelos · Oráculo da Agonia",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"enf_7_core", label:"Oceano de Sombras", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A sombra é um oceano faminto que você respira. Fotofobia profunda.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Tecelão de Correntes Sombrias
      { id:"enf_7_b1", label:"Espreitar Sombras", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Padrão (2 PE/min). Entra no Mundo das Sombras: invisível, indetectável, atravessa frestas.", dx: -220, dy: -150, branchId: "tecelao" },
      { id:"enf_7_s1", label:"Terror Passivo", tier:"support", cost: 10, requires:["enf_7_b1"],
        description:"Espiar da sombra do alvo força teste (DT 2 Vontade) ou alvo fica Amedrontado.", dx: -85, dy: -55, branchId: "tecelao" },
      { id:"enf_7_s2", label:"Passo Sombrio", tier:"support", cost: 10, requires:["enf_7_b1"],
        description:"Gaste +1 PE p/ teleportar-se (Movimento) p/ qualquer sombra densa a até 15 metros.", dx: 0, dy: -95, branchId: "tecelao" },

      { id:"enf_7_b2", label:"Lâmina de Trevas", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Bônus (2 PE). Arma de umbra: causa Dano Frio e Degeneração (impede cura por 1 turno).", dx: -130, dy: -230, branchId: "tecelao" },
      { id:"enf_7_s3", label:"Lâmina Entrópica", tier:"support", cost: 10, requires:["enf_7_b2"],
        description:"A lâmina desfaz a matéria: ignora 100% de Armadura não-mágica do alvo.", dx: -85, dy: -55, branchId: "tecelao" },
      { id:"enf_7_s4", label:"Toque Congelante", tier:"support", cost: 10, requires:["enf_7_b2"],
        description:"Crítico: impõe Lento ou estilhaça instantaneamente a arma mundana que o alvo maneja.", dx: 0, dy: -95, branchId: "tecelao" },

      { id:"enf_7_b3", label:"Crisálida", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Padrão (4 PE). Casulo negro sobre inimigo (falha Reflexos). Fica Imobilizado e Cedo (2 turnos).", dx: -10, dy: -225, branchId: "tecelao" },
      { id:"enf_7_s5", label:"Casulo Devorador", tier:"support", cost: 10, requires:["enf_7_b3"],
        description:"O inimigo no casulo sofre 1d8 Dano Frio/Corrupção no início de cada turno dele.", dx: -85, dy: -55, branchId: "tecelao" },
      { id:"enf_7_s6", label:"Muralha Sussurros", tier:"support", cost: 10, requires:["enf_7_b3"],
        description:"Reação: Ergue parede de sombras gritantes p/ Cobertura Total contra projétil/magia.", dx: 0, dy: -95, branchId: "tecelao" },

      // Ramo 2: O Pastor de Pesadelos
      { id:"enf_7_b4", label:"Invocar Fera", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Padrão (4 PE). Puxa entidade (Fera Sombria) por 3 turnos. Risco: pode trair se sem controle.", dx: 120, dy: -210, branchId: "pastor" },
      { id:"enf_7_s7", label:"Pacto Controle", tier:"support", cost: 10, requires:["enf_7_b4"],
        description:"Gaste +2 PE p/ selar a mente da fera, removendo o Risco de Traição.", dx: -85, dy: -55, branchId: "pastor" },
      { id:"enf_7_s8", label:"Besta Maior", tier:"support", cost: 10, requires:["enf_7_b4"],
        description:"Gaste +3 PE. A fera ganha +10 Vida e +1d6 Dano, mas chance de trair aumenta.", dx: 0, dy: -95, branchId: "pastor" },

      { id:"enf_7_b5", label:"Animar Sombra", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Padrão (3 PE). Descola a própria sombra como Familiar (bidimensional independente).", dx: 220, dy: -145, branchId: "pastor" },
      { id:"enf_7_s9", label:"Olhos da Noite", tier:"support", cost: 10, requires:["enf_7_b5"],
        description:"Bônus p/ entrar em transe e ver/ouvir através da sombra animada (mesma cidade).", dx: -85, dy: -55, branchId: "pastor" },
      { id:"enf_7_s10", label:"Sombra Substituta", tier:"support", cost: 10, requires:["enf_7_b5"],
        description:"Reação: Sombra salta na frente de golpe letal; ela é dissipada mas você não sofre dano.", dx: 0, dy: -95, branchId: "pastor" },

      // Ramo 3: O Oráculo da Agonia
      { id:"enf_7_b6", label:"Maldição Sombra", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Padrão (4 PE). Finca agulha na sombra do alvo. Reduz curas e buffs do alvo pela metade.", dx: 230, dy: 20, branchId: "oraculo" },
      { id:"enf_7_s11", label:"Fraqueza Óssea", tier:"support", cost: 10, requires:["enf_7_b6"],
        description:"Corrói ossos: alvo amaldiçoado sofre -1 dado em testes de Vigor e Força.", dx: -85, dy: -55, branchId: "oraculo" },
      { id:"enf_7_s12", label:"Salto Parasita", tier:"support", cost: 10, requires:["enf_7_b6"],
        description:"Ação Livre: Se o alvo morrer, a maldição salta p/ a sombra do inimigo mais próximo (10m).", dx: 0, dy: -95, branchId: "oraculo" },

      { id:"enf_7_b7", label:"Desligar Mundo", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Ação Livre (1 PE). Fecha ouvidos mágicos: Imune a Medo/Confusão e +3 dados em Sanidade.", dx: 170, dy: 145, branchId: "oraculo" },
      { id:"enf_7_s13", label:"Silêncio Absoluto", tier:"support", cost: 10, requires:["enf_7_b7"],
        description:"Projeta aura 3m: DT p/ conjurar magias verbais na área aumenta em +1.", dx: -85, dy: -55, branchId: "oraculo" },
      { id:"enf_7_s14", label:"Foco do Mártir", tier:"support", cost: 10, requires:["enf_7_b7"],
        description:"Corpo torna-se insensível: +2 dados p/ resistir a venenos agressivos, doenças e tortura.", dx: 0, dy: -95, branchId: "oraculo" },

      // Ramo 4: O Guardião do Sacrifício
      { id:"enf_7_b8", label:"Corrente Sacrifício", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Padrão (3 PE). Vínculo de fumaça: divide QUALQUER dano (Vida/Sanidade) recebido por ambos.", dx: 45, dy: 220, branchId: "guardiao" },
      { id:"enf_7_s15", label:"Vínculo Inquebrável", tier:"support", cost: 10, requires:["enf_7_b8"],
        description:"Âncora mental: ambos ganham Vantagem contra ilusão/controle pela dor compartilhada.", dx: -85, dy: -55, branchId: "guardiao" },
      { id:"enf_7_s16", label:"Retorno da Dor", tier:"support", cost: 10, requires:["enf_7_b8"],
        description:"Reação (1 Martírio): Reflete 1d10 Dano Profano ao atacante que feriu você ou seu vinculado.", dx: 0, dy: -95, branchId: "guardiao" },

      { id:"enf_7_b9", label:"Manto Meia-Noite", tier:"base", cost: 15, requires:["enf_7_core"],
        description:"Reação (2 PE). Aliado ganha 10 PV Temporários. Se sobrar no final, converte em cura real.", dx: -80, dy: 200, branchId: "guardiao" },
      { id:"enf_7_s17", label:"Frio do Crepúsculo", tier:"support", cost: 10, requires:["enf_7_b9"],
        description:"Inimigos atacando corpo a corpo o protegido sofrem 1d6 Frio e ficam Lentos.", dx: -85, dy: -55, branchId: "guardiao" },
      { id:"enf_7_s18", label:"Abraço Restaura", tier:"support", cost: 10, requires:["enf_7_b9"],
        description:"A sombra cicatriza: dobra a eficiência da conversão de PV Temp p/ cura real.", dx: 0, dy: -95, branchId: "guardiao" }
    ],
  },
  // ── SEQ 6: O BISPO ROSA ──────────────────────────────────────────────────────────
  {
    id: "enf_6", seqNum: 6,
    label: "O Bispo Rosa",
    focus: "A Forja de Carne · O Parasita Rastejante · O Cirurgião Macabro",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"enf_6_core", label:"O Templo Biológico", tier:"core", cost: 0, requires:[],
        description:"Poder Inato 1 (Controle Celular Profundo): Imune a Acertos Críticos mundanos. Poder Inato 2 (Flesh Feed): Consumir carne fresca fora de combate recupera 1 PE por 'refeição'.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Forja de Carne
      { id:"enf_6_b1", label:"Fios de Carne", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Principal (3 PE). Projeta tentáculos a até 5m. Força + Briga: Imobiliza ou puxa alvo p/ adjacente.", dx: -220, dy: -150, branchId: "forja_carne" },
      { id:"enf_6_s1", label:"Absorção Sanguessuga", tier:"support", cost: 10, requires:["enf_6_b1"],
        description:"Ação Bônus em alvo agarrado: Drena fluidos vitais. Causa 1d6 Dano Letal irredutível e você cura a mesma quantia.", dx: -85, dy: -55, branchId: "forja_carne" },
      { id:"enf_6_s2", label:"Marionete de Sangue", tier:"support", cost: 10, requires:["enf_6_b1"],
        description:"Movimento: Finca fios em cadáver fresco para manipulá-lo como isca.", dx: 0, dy: -95, branchId: "forja_carne" },

      { id:"enf_6_b2", label:"Bomba de Carne", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Principal (2 PE + 1d10 Dano Letal Voluntário). Arremessa carne (15m). Explosão (3x3m) causa Dano Corrosão (dano voluntário + 1d8 Ácido). Gera 1 Marca.", dx: -130, dy: -230, branchId: "forja_carne" },
      { id:"enf_6_s3", label:"Mina Parasitária", tier:"support", cost: 10, requires:["enf_6_b2"],
        description:"Movimento: Planta bomba dormente (no alvo ou cenário) e detona com Ação Livre. Ignora 100% da Armadura se dentro do alvo.", dx: -85, dy: -55, branchId: "forja_carne" },
      { id:"enf_6_s4", label:"Chuva de Ácido", tier:"support", cost: 10, requires:["enf_6_b2"],
        description:"Custo muda p/ 3 PE. Dobra raio (6m). Ácido destrói permanentemente 1 Ponto de Armadura dos inimigos atingidos.", dx: 0, dy: -95, branchId: "forja_carne" },

      { id:"enf_6_b3", label:"Maldição Sanguínea", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Completa (3 PE). Requer sangue/carne do alvo. Vontade (DT 4): alvo fica Enfraquecido (-2 dados fis.) e perde 1d4 PV/hora.", dx: -10, dy: -225, branchId: "forja_carne" },
      { id:"enf_6_s5", label:"Rastreador Biológico", tier:"support", cost: 10, requires:["enf_6_b3"],
        description:"Sabe direção e distância exata do amaldiçoado 24h/dia. Fuga impossível.", dx: -85, dy: -55, branchId: "forja_carne" },
      { id:"enf_6_s6", label:"Boneco de Vodu Carnal", tier:"support", cost: 10, requires:["enf_6_b3"],
        description:"Ao usar Reação de Julgamento de Sangue em combate, pode direcionar 100% do dano refletido para a alma do amaldiçoado remoto.", dx: 0, dy: -95, branchId: "forja_carne" },

      // Ramo 2: O Parasita Rastejante
      { id:"enf_6_b4", label:"Rio de Carne", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Movimento (2 PE). Derrete em poça de carne. Imune a Agarrado/Imobilizado/Caído. Desliza por teto/frestas.", dx: 120, dy: -210, branchId: "parasita" },
      { id:"enf_6_s7", label:"Invasão de Hospedeiro", tier:"support", cost: 10, requires:["enf_6_b4"],
        description:"Espreme-se para dentro do estômago/torso de criatura viva. Indetectável. Sair violentamente causa dano massivo.", dx: -85, dy: -55, branchId: "parasita" },
      { id:"enf_6_s8", label:"Velocidade Viscosa", tier:"support", cost: 10, requires:["enf_6_b4"],
        description:"Custo cai p/ 1 PE. Reação p/ derreter antes de ataque corpo a corpo atingi-lo: inimigo erra e você foge 5m.", dx: 0, dy: -95, branchId: "parasita" },

      { id:"enf_6_b5", label:"Remodelagem Grotesca", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Bônus (1 PE). Realoca 2 pts de Aptidões Físicas. Fora de Combate: Ritual 1m para mudar aparência e voz perfeitamente p/ mundanos.", dx: 220, dy: -145, branchId: "parasita" },
      { id:"enf_6_s9", label:"Máscara Roubada", tier:"support", cost: 10, requires:["enf_6_b5"],
        description:"Ao usar após consumir cérebro/rosto de cadáver, disfarce torna-se 100% perfeito (voz, tiques, postura).", dx: -85, dy: -55, branchId: "parasita" },
      { id:"enf_6_s10", label:"Carne Podre", tier:"support", cost: 10, requires:["enf_6_b5"],
        description:"Se usar realocação para Vigor, ganha Resistência a Dano Perfurante e Impacto (balas/maças param na gordura).", dx: 0, dy: -95, branchId: "parasita" },

      // Ramo 3: O Cirurgião Macabro
      { id:"enf_6_b6", label:"Magia de Carne: Cura", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Principal (1-3 PE). Restaura 1d10 + Vigor em PV por PE gasto. Gastar 3 PE obriga alvo a testar Vigor (DT 3) ou sofrer Mutação.", dx: 230, dy: 20, branchId: "cirurgiao" },
      { id:"enf_6_s11", label:"Manto de Vísceras", tier:"support", cost: 10, requires:["enf_6_b6"],
        description:"Cura excedente no PV Max vira Manto: Escudo de Vida Temporária que absorve dano e magias.", dx: -85, dy: -55, branchId: "cirurgiao" },
      { id:"enf_6_s12", label:"Sutura de Combate", tier:"support", cost: 10, requires:["enf_6_b6"],
        description:"Reação (2 PE). Se aliado cair a 0 PV, você lança sangue para estabilizá-lo instantaneamente com 1 PV.", dx: 0, dy: -95, branchId: "cirurgiao" },

      { id:"enf_6_b7", label:"Pergaminho de Pele", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Ritual 1h (1d10 Dano Letal Voluntário). Cria Pergaminho que reduz Dificuldade de Magias Ritualísticas/Selo em 2.", dx: 170, dy: 145, branchId: "cirurgiao" },
      { id:"enf_6_s13", label:"Tatuagem de Amuleto", tier:"support", cost: 10, requires:["enf_6_b7"],
        description:"Tatua o feitiço direto na carne (sua ou aliado). Ativação desse feitiço vira Ação Bônus/Reação.", dx: -85, dy: -55, branchId: "cirurgiao" },

      { id:"enf_6_b8", label:"Servo de Carne e Sangue", tier:"base", cost: 15, requires:["enf_6_core"],
        description:"Principal (4 PE + 1 Marca). Cria Golem de Carne (PV 20+Vigor, Atk: Força+2). Imune a ataques mentais e venenos.", dx: 45, dy: 220, branchId: "cirurgiao" },
      { id:"enf_6_s14", label:"O Porco do Abate", tier:"support", cost: 10, requires:["enf_6_b8"],
        description:"Interceptação Perfeita: Servo pula na linha de fogo/corte (2m) sofrendo 100% do dano no lugar do aliado.", dx: -85, dy: -55, branchId: "cirurgiao" },
      { id:"enf_6_s15", label:"Ordens Explosivas", tier:"support", cost: 10, requires:["enf_6_b8"],
        description:"Livre: Servo explode causando 1d6 de Corrosão/Fogo para cada 10 PV restantes do Golem.", dx: 0, dy: -95, branchId: "cirurgiao" }
    ]
  },
  // ── SEQ 5: O PASTOR ──────────────────────────────────────────────────────────────
  {
    id: "enf_5", seqNum: 5,
    label: "O Pastor",
    focus: "Prisão de Almas · Devorar Físico e Espiritual · Escultor de Sombras",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"enf_5_core", label:"A Prisão de Almas", tier:"core", cost: 0, requires:[],
        description:"Poder Inato 1 (Pastoreio): Pode abrigar até 7 Almas de inimigos mortos (3 habilidades cada, equipa 1). Poder Inato 2 (Devorar): Aniquila vestígios físicos e espirituais do alvo.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Senhor do Rebanho
      { id:"enf_5_b1", label:"Sobrecarga Espectral", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Bônus (2 PE). Próxima habilidade da Alma equipada tem 100% eficácia e +1 Potência. Alma se desfaz no 3º uso.", dx: -220, dy: -150, branchId: "rebanho" },
      { id:"enf_5_s1", label:"Depravação Induzida", tier:"support", cost: 20, requires:["enf_5_b1"],
        description:"Gastando 1 Marca ao usar Sobrecarga, a alma não sofre degradação (usa a dor como combustível).", dx: -85, dy: -55, branchId: "rebanho" },
      { id:"enf_5_s2", label:"Ressonância Passiva", tier:"support", cost: 20, requires:["enf_5_b1"],
        description:"Seleciona e mantém ativa 1 Habilidade Passiva de uma Alma NÃO equipada.", dx: 0, dy: -95, branchId: "rebanho" },

      { id:"enf_5_b2", label:"Escudo de Mártires", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Reação (3 PE). Projeta Alma p/ absorver ataque letal ou maldição. Alma grita aterrorizando inimigos.", dx: -130, dy: -230, branchId: "rebanho" },
      { id:"enf_5_s3", label:"Detonação do Rejeitado", tier:"support", cost: 20, requires:["enf_5_b2"],
        description:"A alma é destruída, explodindo e causando 2d6 Dano Psíquico no atacante.", dx: -85, dy: -55, branchId: "rebanho" },
      { id:"enf_5_s4", label:"Substituição Tática", tier:"support", cost: 20, requires:["enf_5_b2"],
        description:"A alma não é destruída. Você troca de lugar c/ ela instantaneamente (teleporte 10m).", dx: 0, dy: -95, branchId: "rebanho" },

      { id:"enf_5_b3", label:"Libertar o Espectro", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Principal (5 PE + 1 Marca). Vomita Alma (Nível Semideus ou Espectro) q age de forma independente na sua inciativa.", dx: -10, dy: -225, branchId: "rebanho" },
      { id:"enf_5_s5", label:"Assombração Parasítica", tier:"support", cost: 20, requires:["enf_5_b3"],
        description:"Espectro pode possuir alvo. Se aliado: concede poderes. Se inimigo: causa Dano Psíquico contínuo e sabotagem.", dx: -85, dy: -55, branchId: "rebanho" },
      { id:"enf_5_s6", label:"Reintegração de Emergência", tier:"support", cost: 20, requires:["enf_5_b3"],
        description:"Livre: Invoca Espectro de volta instantaneamente p/ interceptar golpe letal; a alma é destruída, você sobrevive.", dx: 0, dy: -95, branchId: "rebanho" },

      // Ramo 2: A Gula do Abismo
      { id:"enf_5_b4", label:"Mandíbula do Caos", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Principal (3 PE). Manifesta bocarra. Ataque corpo a corpo: 2d8 Letal (Agravado). Se matar, engole ativando Devorar.", dx: 120, dy: -210, branchId: "gula" },
      { id:"enf_5_s7", label:"Fornalha Gástrica", tier:"support", cost: 20, requires:["enf_5_b4"],
        description:"Ao Devorar alvo com a Mandíbula, cura 1d10+Vigor PVs e gera 1 Marca de Martírio.", dx: -85, dy: -55, branchId: "gula" },
      { id:"enf_5_s8", label:"Roubo de Memória Carnal", tier:"support", cost: 20, requires:["enf_5_b4"],
        description:"Qualquer dano da Mandíbula revela secretamente fraqueza do alvo ou a última intenção tática/segredo.", dx: 0, dy: -95, branchId: "gula" },

      { id:"enf_5_b5", label:"Forja Sanguinária", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Livre, 1x/rodada (3 PE). Vomita biomassa p/ forjar Arma Pesada de Sangue ou Escudo de Carne (Cobertura Parcial).", dx: 220, dy: -145, branchId: "gula" },
      { id:"enf_5_s9", label:"Arsenal Cruel", tier:"support", cost: 20, requires:["enf_5_b5"],
        description:"Ataques da arma serrilhada impõem Sangramento. DT para cura mágica no alvo sofre +2.", dx: -85, dy: -55, branchId: "gula" },
      { id:"enf_5_s10", label:"Armadura Reativa", tier:"support", cost: 20, requires:["enf_5_b5"],
        description:"Se o Escudo de Carne for quebrado por ataque físico, explode causando 1d6 Ácido/Corrosão num raio de 1,5m.", dx: 0, dy: -95, branchId: "gula" },

      // Ramo 3: O Escultor de Umbras
      { id:"enf_5_b6", label:"Comandar as Profundezas", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Principal (3 PE). Sombras ganham massa e agarram alvo (15m). Teste disputado p/ Imobilizar e causar 2d6 Contusão.", dx: 230, dy: 20, branchId: "umbras" },
      { id:"enf_5_s11", label:"Frio Corrosivo", tier:"support", cost: 20, requires:["enf_5_b6"],
        description:"Alvo preso sofre +1d6 Ácido/Degeneração todo turno; armadura metálica enferruja e derrete.", dx: -85, dy: -55, branchId: "umbras" },
      { id:"enf_5_s12", label:"Empalamento", tier:"support", cost: 20, requires:["enf_5_b6"],
        description:"Estacas umbrais: Movimento cai a 0 (Imobilizado). Sair exige Ação Principal e causa Sangramento letal.", dx: 0, dy: -95, branchId: "umbras" },

      { id:"enf_5_b7", label:"Guilhotina Umbral", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Principal (4 PE). Lâmina cai de cima (10m). Esquiva DT 4: falha causa 2d10 Físico/Cortante e Imobiliza.", dx: 170, dy: 145, branchId: "umbras" },
      { id:"enf_5_s13", label:"Frio Necrótico", tier:"support", cost: 20, requires:["enf_5_b7"],
        description:"Alvo atinge pela guilhotina sofre condição Lento (2 turnos) e perde Ação de Reação no próximo turno.", dx: -85, dy: -55, branchId: "umbras" },
      { id:"enf_5_s14", label:"Empalamento Múltiplo", tier:"support", cost: 20, requires:["enf_5_b7"],
        description:"Custo +1 PE. Transforma em explosão do chão 3x3m (até 3 alvos). Dano cai p/ 1d10, mas afeta em área.", dx: 0, dy: -95, branchId: "umbras" },

      { id:"enf_5_b8", label:"Poço de Piche Cósmico", tier:"base", cost: 30, requires:["enf_5_core"],
        description:"Bônus (4 PE). Inverte luz em 5m, cria poço de 3 rodadas. Pisar = Vontade DT 5 ou Movimento reduzido a 0.", dx: 45, dy: 220, branchId: "umbras" },
      { id:"enf_5_s15", label:"Sombras Vorazes", tier:"support", cost: 20, requires:["enf_5_b8"],
        description:"Alvos afundam e sofrem 1d6 Ácido/Corrosão automático todo início de turno em que pisarem.", dx: -85, dy: -55, branchId: "umbras" },
      { id:"enf_5_s16", label:"Assimilação de Luz", tier:"support", cost: 20, requires:["enf_5_b8"],
        description:"Engole feitiços de Fogo/Luz lançados no poço, usando-os de combustível para dobrar o raio p/ 10m grátis.", dx: 0, dy: -95, branchId: "umbras" }
    ]
  },
  // ── SEQ 4: O CAVALEIRO NEGRO ──────────────────────────────────────────────────────
  {
    id: "enf_4", seqNum: 4,
    label: "O Cavaleiro Negro",
    focus: "O Ceifador de Conceitos · Arquiteto do Eclipse · Purgador da Alma",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"enf_4_core", label:"O Mártir do Abismo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato 2 (Pastoreio de Legiões): Limite de Almas aumenta p/ 9. Almas libertadas no mundo físico usam habilidades originais c/ 100% de poder.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Ceifador de Conceitos
      { id:"enf_4_b1", label:"O Montante da Degeneração", tier:"base", cost: 30, requires:["enf_4_core"],
        description:"Principal (4 PE + 2 Marcas). Espadão colossal. Atk Corpo a corpo (3d10 Agravado). Ignora 100% de Armadura/Escudos se alvo tiver medo/ódio/intenção contra você.", dx: -220, dy: -150, branchId: "ceifador" },
      { id:"enf_4_s1", label:"Amputação Amnésica", tier:"support", cost: 20, requires:["enf_4_b1"],
        description:"Alvo fatiado sofre choque e esquece como usar sua principal habilidade/arma por 1 rodada.", dx: -85, dy: -55, branchId: "ceifador" },
      { id:"enf_4_s2", label:"Cisão de Juramento", tier:"support", cost: 20, requires:["enf_4_b1"],
        description:"A lâmina corta a conexão de Buffs (Cura contínua, escudos, buffs de força), destruindo a magia benigna no impacto.", dx: 0, dy: -95, branchId: "ceifador" },
      { id:"enf_4_s3", label:"Divisor de Horizontes", tier:"support", cost: 20, requires:["enf_4_b1"],
        description:"Dano propaga em linha reta de 10m, fatiando múltiplos alvos e o cenário.", dx: -85, dy: -135, branchId: "ceifador" },

      { id:"enf_4_b2", label:"O Tapete de Carne", tier:"base", cost: 30, requires:["enf_4_core"],
        description:"Movimento (4 PE). Derrete metade inferior num tapete de 10m de raio. Inimigos na área têm mov. reduzido a 1m e não teleportam. Cobre tetos e atua como sensor tátil.", dx: -130, dy: -230, branchId: "ceifador" },
      { id:"enf_4_s4", label:"Ventosas Umbrais", tier:"support", cost: 20, requires:["enf_4_b2"],
        description:"Para sair da área, inimigo precisa usar Ação Principal (Força DT 5) ou fica imobilizado no chão orgânico.", dx: -85, dy: -55, branchId: "ceifador" },
      { id:"enf_4_s5", label:"Pulsação Regenerativa", tier:"support", cost: 20, requires:["enf_4_b2"],
        description:"No início de cada turno, o Tapete digere lixo/cadáveres na arena e cura você em 1d10 PVs.", dx: 0, dy: -95, branchId: "ceifador" },
      { id:"enf_4_s6", label:"Boca de Assimilação", tier:"support", cost: 20, requires:["enf_4_b2"],
        description:"Gasta 1 Marca. Engole alvo Caído/Inconsciente na área, prendendo-o em animação suspensa dentro de você.", dx: -85, dy: -135, branchId: "ceifador" },

      // Ramo 2: O Arquiteto do Eclipse
      { id:"enf_4_b3", label:"O Caixão de Sombras", tier:"base", cost: 30, requires:["enf_4_core"],
        description:"Principal (5 PE). Cubo de escuridão hermético ao redor do alvo (15m). Esquiva DT 5 ou aprisionado por 2 rodadas. Útil para stasis em aliados.", dx: 120, dy: -210, branchId: "eclipse" },
      { id:"enf_4_s7", label:"Espremer do Abismo", tier:"support", cost: 20, requires:["enf_4_b3"],
        description:"O caixão encolhe, causando 3d6 de Dano de Contusão automático todo início de turno do prisioneiro.", dx: -85, dy: -55, branchId: "eclipse" },
      { id:"enf_4_s8", label:"Isolamento Auditivo", tier:"support", cost: 20, requires:["enf_4_b3"],
        description:"O cubo devora sons. Alvo adquire condição Silenciado perfeitamente, anulando magias verbais longas e comunicação.", dx: 0, dy: -95, branchId: "eclipse" },

      { id:"enf_4_b4", label:"Decepar o Reflexo", tier:"base", cost: 30, requires:["enf_4_core"],
        description:"Bônus (2 PE + 1 Marca). Puxa, pisa e corta a sombra física do alvo. O alvo perde metade dos PV atuais (Dano Irredutível) e fica Incapacitado por 1 rodada.", dx: 220, dy: -145, branchId: "eclipse" },
      { id:"enf_4_s9", label:"Sombra Órfã", tier:"support", cost: 20, requires:["enf_4_b4"],
        description:"A sombra ganha vida, agarra as pernas do dono e o sabota: o inimigo conjura feitiços e rituais com Desvantagem.", dx: -85, dy: -55, branchId: "eclipse" },
      { id:"enf_4_s10", label:"Cegueira do Reflexo", tier:"support", cost: 20, requires:["enf_4_b4"],
        description:"A perspectiva do alvo fica invertida: pena de -3 Dados em todos ataques à distância e testes visuais.", dx: 0, dy: -95, branchId: "eclipse" },

      // Ramo 3: O Purgador da Alma
      { id:"enf_4_b5", label:"Sombra de Depravação", tier:"base", cost: 30, requires:["enf_4_core"],
        description:"Reação Especial (4 PE). Anula invasão mental/medo inimigo e cospe o feitiço no chão como uma Sombra Senciente aliada.", dx: 230, dy: 20, branchId: "purgador" },
      { id:"enf_4_s11", label:"Reflexão Ideológica", tier:"support", cost: 20, requires:["enf_4_b5"],
        description:"Sombra retorna pela conexão telepática do mago atacante (qualquer lugar do continente). Ataca o mago: Vontade DT 5 ou sofre 2d10 Psíquico.", dx: -85, dy: -55, branchId: "purgador" },
      { id:"enf_4_s12", label:"Sombra Parasítica", tier:"support", cost: 20, requires:["enf_4_b5"],
        description:"Se a sombra tocar arma/armadura inimiga, o item corrói perdendo bônus e vira 'Amaldiçoado' (1d6 dano letal p/ portador por turno).", dx: 0, dy: -95, branchId: "purgador" },

      { id:"enf_4_b6", label:"Desligar o Mundo", tier:"base", cost: 30, requires:["enf_4_core"],
        description:"Livre (1 PE). Silencia o cosmos por 1 rodada. Imune a Medo/Confusão/Charme e ganha +3 Dados p/ resistir a Dano Psíquico/Sanidade.", dx: 170, dy: 145, branchId: "purgador" },
      { id:"enf_4_s13", label:"Silêncio Absoluto", tier:"support", cost: 20, requires:["enf_4_b6"],
        description:"Aura 3m: DT para conjurar magias verbais na área aumenta em +1 (DT 6 Divina).", dx: -85, dy: -55, branchId: "purgador" },
      { id:"enf_4_s14", label:"Foco do Mártir", tier:"support", cost: 20, requires:["enf_4_b6"],
        description:"O corpo se torna insensível: +2 Dados em Vigor para resistir a venenos agressivos, doenças e dores de mutilação.", dx: 0, dy: -95, branchId: "purgador" }
    ]
  },
  // ── SEQ 3: A TRINDADE TEMPLÁRIA ──────────────────────────────────────────────────
  {
    id: "enf_3", seqNum: 3,
    label: "A Trindade Templária",
    focus: "Clones Físicos · Sacrifício de Sombra · Regeneração Celular",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"enf_3_core", label:"O Dogma da Trindade", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Você rasga a própria carne e divide a sua Ficha em Três Corpos Físicos. Em combate, a sua Iniciativa concede 3 Ações Principais por rodada (uma para cada corpo). O Fardo: Ao fundir os corpos de volta em um só, o choque de mentes bloqueia a sua Ação de Movimento no próximo turno.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Milagre da Carne
      { id:"enf_3_b1", label:"O Julgamento do Triângulo (Trinity Execution)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Principal Conjunta (6 PE + 2 Marcas de Martírio). Três corpos atacam simultaneamente com Arcano (d12). Dano Fixo 30 + 6d12 de Dano Letal, com Potência Líquida multiplicando a laceração.", dx: -220, dy: -150, branchId: "milagre_carne" },
      { id:"enf_3_s1", label:"Carnificina Sincronizada [Multiplicador de Dor]", tier:"support", cost: 20, requires:["enf_3_b1"],
        description:"Modificador (+1 Corrupção). Mestre rola estabilidade do Boss com Desvantagem e adiciona +2d12 de Dano Profano na rolagem final.", dx: -85, dy: -55, branchId: "milagre_carne" },
      { id:"enf_3_s2", label:"Transfusão Umbral [Sustento Fluido]", tier:"support", cost: 20, requires:["enf_3_b1"],
        description:"Ação Livre. Drena vitalidade de clone seguro na retaguarda; transfere 3d10 PVs para o corpo ferido no meio do combo inimigo.", dx: 0, dy: -95, branchId: "milagre_carne" },

      { id:"enf_3_b2", label:"O Substituto de Sombra (Shadow Substitute)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Reação Mítica (4 PE + 1 Marca de Martírio). Sombra toma 100% do impacto letal e é vaporizada; corpo sai ileso com Zero Dano. (1x por cena).", dx: -130, dy: -230, branchId: "milagre_carne" },
      { id:"enf_3_s3", label:"Sombra Retaliatória [O Fim do Algoz]", tier:"support", cost: 20, requires:["enf_3_b2"],
        description:"Passiva. Ao ser destruída, sombra implode infligindo 4d10 de Dano de Corrosão Mítica contra a Vontade do agressor.", dx: -85, dy: -55, branchId: "milagre_carne" },
      { id:"enf_3_s4", label:"O Mártir das Sombras [Proteção de Aliados]", tier:"support", cost: 20, requires:["enf_3_b2"],
        description:"Modificador (+2 PE). Projeta a sombra na frente de um Aliado alvo de golpe letal, engolindo a magia inimiga.", dx: 0, dy: -95, branchId: "milagre_carne" },

      { id:"enf_3_b3", label:"Imortalidade de Uma Célula", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Reação de Morte (10 PE + 4 Marcas de Martírio). Se PVs zerarem e explodir, uma gota de sangue suga a carne morta da sala e regenera 8d10 PVs recriando o corpo.", dx: -10, dy: -225, branchId: "milagre_carne" },
      { id:"enf_3_s5", label:"Assimilação Genética [Herança da Carne]", tier:"support", cost: 20, requires:["enf_3_b3"],
        description:"Passiva. Ao consumir a biomassa para se reconstruir, ganha +2 Dados nas rolagens de Instinto (Força/Vigor) pelo resto do combate.", dx: -85, dy: -55, branchId: "milagre_carne" },
      { id:"enf_3_s6", label:"Grito do Renascimento [Horror Biológico]", tier:"support", cost: 20, requires:["enf_3_b3"],
        description:"Modificador. Inimigos que testemunharem a ressurreição sofrem 3d12 de Dano Psíquico e Condição Amedrontado (DT 5).", dx: 0, dy: -95, branchId: "milagre_carne" },

      { id:"enf_3_b4", label:"O Pacto da Aberração (Flesh Leviathan)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Principal (8 PE). Três corpos se fundem num Leviatã. Iniciativa única, mas rola +5 Dados em ataques corpo a corpo, com tag Brutal e golpes em Área.", dx: 120, dy: -210, branchId: "milagre_carne" },
      { id:"enf_3_s7", label:"Punhos da Degeneração [Ácido e Necrose]", tier:"support", cost: 20, requires:["enf_3_b4"],
        description:"Passiva. Cada acerto secreta bile abissal: +2d10 de Dano de Ácido/Necrótico e dissolve armadura do Boss.", dx: -85, dy: -55, branchId: "milagre_carne" },
      { id:"enf_3_s8", label:"Montanha de Carne [A Esponja de Dano]", tier:"support", cost: 20, requires:["enf_3_b4"],
        description:"Passiva. Ao ser atacado fisicamente, rola 3d10 e os Sucessos são subtraídos diretamente da Potência Líquida do golpe.", dx: 0, dy: -95, branchId: "milagre_carne" },

      // Ramo 2: O Carrasco Ontológico
      { id:"enf_3_b5", label:"Corte de Espírito e Carne", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Principal (5 PE + 1 Marca de Martírio). Ataque com Arcano (d12). Causa Fixo 20 + 4d12 Dano Letal e desativa uma Passiva de Defesa ou Cura do Boss por 2 rodadas.", dx: 220, dy: -145, branchId: "carrasco_ontologico" },
      { id:"enf_3_s9", label:"Necrose de Cura [Anti-Regeneração]", tier:"support", cost: 20, requires:["enf_3_b5"],
        description:"Modificador. Qualquer cura que tentar recuperar o Chefe falha e causa 1d12 de Dano de Degeneração por Sucesso de cura.", dx: -85, dy: -55, branchId: "carrasco_ontologico" },
      { id:"enf_3_s10", label:"Hemorragia de Mana [Sangria de PE]", tier:"support", cost: 20, requires:["enf_3_b5"],
        description:"Modificador. Seca 2d10 PE (Mana) do Chefe Inimigo no golpe, esvaziando suas magias.", dx: 0, dy: -95, branchId: "carrasco_ontologico" },

      { id:"enf_3_b6", label:"A Degeneração do Triunfo (Rotting the Buff)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Reação Divina (6 PE + 2 Marcas). Anula Escudo/Buff do Boss. Boss perde o Buff e sofre 3d12 de Dano de Esmagamento Conceitual/rodada por 3 rodadas.", dx: 230, dy: 20, branchId: "carrasco_ontologico" },
      { id:"enf_3_s11", label:"Roubo de Essência [Vampirismo]", tier:"support", cost: 20, requires:["enf_3_b6"],
        description:"Modificador. O montante de PVs protegidos pelo feitiço anulado vira Escudo de Sangue (PV Temporário) de 2d10 para você.", dx: -85, dy: -55, branchId: "carrasco_ontologico" },
      { id:"enf_3_s12", label:"Falência do Arsenal [Ferrugem]", tier:"support", cost: 20, requires:["enf_3_b6"],
        description:"Modificador. Arma/Cajado do Boss é coberto de ferrugem espiritual; ataques rolam sob Desvantagem e perdem 2 Sucessos.", dx: 0, dy: -95, branchId: "carrasco_ontologico" },

      { id:"enf_3_b7", label:"Ferrugem de Domínios (Domain Rust)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Principal (8 PE). Transforma o Domínio ativo do Mestre (Lava, Gelo) contra éle: vira miasma/piche, causa 10 + 2d10 de Dano Ácido por rodada aos inimigos.", dx: 170, dy: 145, branchId: "carrasco_ontologico" },
      { id:"enf_3_s13", label:"Pântano de Asfixia [Sufocar]", tier:"support", cost: 20, requires:["enf_3_b7"],
        description:"Passiva. Inimigos na área que proferirem componentes verbais sofrem 3d8 de Dano de Sangramento Interno.", dx: -85, dy: -55, branchId: "carrasco_ontologico" },
      { id:"enf_3_s14", label:"Prisão de Piche [O Chão Morde]", tier:"support", cost: 20, requires:["enf_3_b7"],
        description:"Modificador. Transforma o terreno hostil num brejo; reduz mobilidade e Boss rola Defesa/Esquivas com Desvantagem.", dx: 0, dy: -95, branchId: "carrasco_ontologico" },

      { id:"enf_3_b8", label:"O Vômito Profano (Transferência de Mutação)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Reação Extrema (3 Marcas). Ao atingir o limite de Corrupção, transfere TODOS os Símbolos [C] para o Boss (DT 5). Você limpa a mente e Boss rola o Estouro da Mutação.", dx: 45, dy: 220, branchId: "carrasco_ontologico" },
      { id:"enf_3_s15", label:"Estouro Forçado [Dano]", tier:"support", cost: 20, requires:["enf_3_b8"],
        description:"Passiva. Se o Boss falhar na sanidade do estouro, sofre 5d12 de Dano Letal (Corrosão Negra) adicional.", dx: -85, dy: -55, branchId: "carrasco_ontologico" },
      { id:"enf_3_s16", label:"Alívio Sádico [Cura pela Repressão]", tier:"support", cost: 20, requires:["enf_3_b8"],
        description:"Modificador. Recupera PVs e PEs iguais a 3d10 ao expurgar a loucura no adversário.", dx: 0, dy: -95, branchId: "carrasco_ontologico" },

      // Ramo 3: O Panteão do Abismo (A Horda de Almas)
      { id:"enf_3_b9", label:"O Tribunal dos Condenados (Simultaneous Release)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Principal Conjunta (8 PE + 3 Marcas). Os 3 corpos vomitam Almas que disparam 3 feitiços no Boss. Causa Fixo 25 + 6d12 de Dano Híbrido, sem esquivas.", dx: 110, dy: 300, branchId: "panteao_abismo" },
      { id:"enf_3_s17", label:"Fogo Cruzado Impossível [Defesa Zero]", tier:"support", cost: 20, requires:["enf_3_b9"],
        description:"Modificador. Cada Sucesso reduz a Armadura (RD) do Chefe em -2 pontos permanentemente pela rodada.", dx: -85, dy: -55, branchId: "panteao_abismo" },
      { id:"enf_3_s18", label:"O Rebanho Kamikaze [Detonação]", tier:"support", cost: 20, requires:["enf_3_b9"],
        description:"Modificador (+1 Corrupção). Almas explodem causando +15 + 3d10 de Dano Profano extra, sem defesa.", dx: 0, dy: -95, branchId: "panteao_abismo" },

      { id:"enf_3_b10", label:"O Bode Expiatório Divino (Scapegoat Soul)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Reação de Morte. Sacrifica 1 Alma Pastoreada para anular 100% do ataque letal hit-kill do Mestre; corpo sofre Zero Dano.", dx: 0, dy: 380, branchId: "panteao_abismo" },
      { id:"enf_3_s19", label:"Blindagem do Bando [Mártir de Grupo]", tier:"support", cost: 20, requires:["enf_3_b10"],
        description:"Modificador. A alma se expande e anula magia em Área (AoE), protegendo aliados a até 10 metros.", dx: -85, dy: -55, branchId: "panteao_abismo" },
      { id:"enf_3_s20", label:"O Eco do Sacrifício [Cura]", tier:"support", cost: 20, requires:["enf_3_b10"],
        description:"Modificador. A explosão da alma regenera 4d10 PVs do seu corpo principal na hora.", dx: 0, dy: -95, branchId: "panteao_abismo" },

      { id:"enf_3_b11", label:"A Máscara Ontológica (Identity Metagame)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Bônus (5 PE). Veste a alma/rosto de ente querido falecido do Boss. Boss deve rolar Vontade (DT 5) para tentar atacar a máscara.", dx: -100, dy: 290, branchId: "panteao_abismo" },
      { id:"enf_3_s21", label:"Dissonância Afetiva [Dano de Luto]", tier:"support", cost: 20, requires:["enf_3_b11"],
        description:"Passiva. Falha do Boss em atacar causa 3d12 Dano Psíquico e concede 1 Marca de Martírio gratuita.", dx: -85, dy: -55, branchId: "panteao_abismo" },
      { id:"enf_3_s22", label:"Traição do Subconsciente [Punição]", tier:"support", cost: 20, requires:["enf_3_b11"],
        description:"Reação. Se Boss atacar a máscara, ele engole 2 Símbolos de Corrupção [C] Inevitáveis no seu ataque.", dx: 0, dy: -95, branchId: "panteao_abismo" },

      { id:"enf_3_b12", label:"O Coral do Deus Louco (True Creator's Choir)", tier:"base", cost: 30, requires:["enf_3_core"],
        description:"Ação Principal (10 PE + 4 Marcas). Voz conjunta causa 20 + 6d12 de Dano Psíquico/Corrupção em raio de 30m e induz Frenesi por 1 rodada.", dx: -200, dy: 200, branchId: "panteao_abismo" },
      { id:"enf_3_s23", label:"Evaporação de Invocações [Limpeza]", tier:"support", cost: 20, requires:["enf_3_b12"],
        description:"Modificador. Invocações inimigas (mortos-vivos, elementais) de nível 4 ou inferior são evaporadas pelo Grito.", dx: -85, dy: -55, branchId: "panteao_abismo" },
      { id:"enf_3_s24", label:"Surdez Mística Permanente [Isolamento]", tier:"support", cost: 20, requires:["enf_3_b12"],
        description:"Modificador. Boss fica Silenciado para magias e bloqueado de receber curas/buffs de aliados.", dx: 0, dy: -95, branchId: "panteao_abismo" }
    ]
  },
  // ── SEQ 2: O PRESBÍTERO PROFANO ──────────────────────────────────────────────────
  {
    id: "enf_2", seqNum: 2,
    label: "O Presbítero Profano",
    focus: "Linguagem Profana · Oceano de Piche · Catedral de Almas",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"enf_2_core", label:"A Trindade de 18 Almas", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Você pode brotar cabeças ou membros extras, e a sua capacidade de Pastoreio expande-se para reter até 18 Almas. A sua Trindade permite a separação de ações simultâneas: uma cabeça controla, a outra causa dano letal, e a terceira cura na mesma rodada.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Sintaxe do Abismo (A Linguagem Profana)
      { id:"enf_2_b1", label:"Extração Semântica (Word Extraction)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Principal ou Reação (6 PE + 1 Marca). Recorta adjetivo/verbo da realidade. Se ofensivo, recorta tag 'Letal' do golpe inimigo anulando-o e atira de volta causando 4d12 Dano Profano.", dx: -220, dy: -150, branchId: "sintaxe_abismo" },
      { id:"enf_2_s1", label:"Prisão de Sentido [Controle Absoluto]", tier:"support", cost: 20, requires:["enf_2_b1"],
        description:"Modificador (+2 PE). Impede Boss de usar movimento ou fuga por 2 rodadas completas.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_2_s2", label:"Dissonância Gramatical [Dano Punitivo]", tier:"support", cost: 20, requires:["enf_2_b1"],
        description:"Passiva. Se o Boss tentar forçar ações do conceito roubado, sofre 3d10 Dano Psíquico e 1 Corrupção [C] Inevitável.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      { id:"enf_2_b2", label:"Cisão de Persona (Identity Severance)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Principal (8 PE + 2 Marcas). Liberta aliado de controle mental ou cinde a classe do Boss por 3 rodadas (ex: perde magia). Causa 5d12 de Dano de Sanidade.", dx: -130, dy: -230, branchId: "sintaxe_abismo" },
      { id:"enf_2_s3", label:"A Sombra Órfã [Invocação Vingativa]", tier:"support", cost: 20, requires:["enf_2_b2"],
        description:"Modificador (+3 PE). A Persona cindida vira clone sombrio que ataca o Boss por 3d10 de Dano Fixo por rodada.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_2_s4", label:"Mimetismo Cindido [Infiltração Absoluta]", tier:"support", cost: 20, requires:["enf_2_b2"],
        description:"Modificador. Você absorve a Persona cindida; adquire a assinatura mágica dele, burlando barreiras celestiais.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      { id:"enf_2_b3", label:"Proclamação do Cânone (Enhancement of the Self)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Bônus (4 PE). A cada rodada proferindo o seu nome, aumenta o dano acumulativamente (+1d12 no 1t; +2d12 no 2t; +3d12 e Ignorar Armaduras no 3t).", dx: -10, dy: -225, branchId: "sintaxe_abismo" },
      { id:"enf_2_s5", label:"O Eco Ensurdecedor [Punição Acústica]", tier:"support", cost: 20, requires:["enf_2_b3"],
        description:"Passiva. Inimigos na área que não se curvarem sofrem 4d10 de Dano Sônico e Condição Surdo.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_2_s6", label:"Redação da Realidade [Alteração Física]", tier:"support", cost: 20, requires:["enf_2_b3"],
        description:"Modificador (+2 PE). No 3º turno, dita que armaduras/portas são 'papel molhado' e zera a RD/HP do alvo.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      { id:"enf_2_b4", label:"O Decreto da Condição (Profane Curse)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Principal (6 PE + 3 Marcas). Tece Maldição gatilho no inimigo. Violar o Decreto detona causadores 8d12 de Dano de Corrupção Necrótica, ignorando armadura.", dx: 120, dy: -210, branchId: "sintaxe_abismo" },
      { id:"enf_2_s7", label:"Contágio Semântico [A Peste]", tier:"support", cost: 20, requires:["enf_2_b4"],
        description:"Modificador. Detonação da maldição alastra-se em área; inimigos a até 10m sofrem 3d12 de Dano Profano por contágio passivo.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_2_s8", label:"A Cláusula de Brecha [Resgate Tático]", tier:"support", cost: 20, requires:["enf_2_b4"],
        description:"Modificador (+2 PE). Aliado que cair para 0 PV sob Decreto é teleportado vivo e blindado para a sua retaguarda.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      // Ramo 2: O Oceano de Piche (O Crepúsculo da Alma)
      { id:"enf_2_b5", label:"A Captura do Verbo", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Reação Divina (8 PE + 2 Marcas). Extrai verbo do Boss; Boss perde a ação/mana. Atira o verbo de volta causando Fixo 20 + 6d10 de Dano Profano (Inesquivável).", dx: 220, dy: -145, branchId: "oceano_piche" },
      { id:"enf_2_s9", label:"Cisão de Persona (Cull Identity) [Roubo]", tier:"support", cost: 20, requires:["enf_2_b5"],
        description:"Modificador. Extrai classe do Boss (ex: perde magias de invocação/AoE). Boss sofre 3d12 de Dano Psíquico.", dx: -85, dy: -55, branchId: "oceano_piche" },
      { id:"enf_2_s10", label:"A Mentira Dissonante [Punição]", tier:"support", cost: 20, requires:["enf_2_b5"],
        description:"Modificador (+2 PE). Inimigo que mentir/recitar magia sofre 2d10 de Dano de Sangramento por frase.", dx: 0, dy: -95, branchId: "oceano_piche" },

      { id:"enf_2_b6", label:"O Édito do Declínio (Edict of Decay)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Principal (12 PE + 4 Marcas). Boss ganha Exausto Mítico (movimento, força e curas caem em 50%). Causa 8d12 Dano Mental e 3 Símbolos [C] Inevitáveis.", dx: 230, dy: 20, branchId: "oceano_piche" },
      { id:"enf_2_s11", label:"Sangria Perene [Atrofia]", tier:"support", cost: 20, requires:["enf_2_b6"],
        description:"Passiva. A cada rodada do Édito, Boss perde -1 Dado em ataques físicos permanentemente.", dx: -85, dy: -55, branchId: "oceano_piche" },
      { id:"enf_2_s12", label:"Eco Retransmitido [O Terror]", tier:"support", cost: 20, requires:["enf_2_b6"],
        description:"Modificador. Estouro de mutação do Boss faz capangas num raio de 30m sofrerem 3d10 Dano de Sanidade e Exaustão.", dx: 0, dy: -95, branchId: "oceano_piche" },

      { id:"enf_2_b7", label:"O Oceano de Piche (Embodiment of Darkness)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Completa (12 PE). Domínio de 50m. Devora magias/esquivas (reduz Sucessos a 0). Inimigos andam 1m/turno e atacam com 50% de chance de fogo amigo.", dx: 170, dy: 145, branchId: "oceano_piche" },
      { id:"enf_2_s13", label:"O Piche Devorador [Afogamento]", tier:"support", cost: 20, requires:["enf_2_b7"],
        description:"Passiva. Todo inimigo no piche inicia o turno sofrendo 4d10 de Dano de Corrosão/Degradação.", dx: -85, dy: -55, branchId: "oceano_piche" },
      { id:"enf_2_s14", label:"O Vácuo de Provas [Furtividade]", tier:"support", cost: 20, requires:["enf_2_b7"],
        description:"Utilidade Furtiva. Limpa todos os corpos, sangue e magias da arena. Inquisidores têm falha automática ao investigar.", dx: 0, dy: -95, branchId: "oceano_piche" },

      // Ramo 3: A Catedral de Sangue e Almas (A Quimera Divina)
      { id:"enf_2_b8", label:"O Pastoreio Quimérico (Chimeric Grazing)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Principal (8 PE + 2 Marcas). Funde magias de duas Almas e as dispara como um único feitiço. Ganha +3 Sucessos e causa 8d12 Dano Misto.", dx: 45, dy: 220, branchId: "catedral_sangue" },
      { id:"enf_2_s15", label:"Ressonância Tripla", tier:"support", cost: 20, requires:["enf_2_b8"],
        description:"Modificador (+3 Marcas). Funde uma terceira alma ao golpe; adiciona +3d12 de Dano e corta Defesa/Esquiva do alvo pela metade.", dx: -85, dy: -55, branchId: "catedral_sangue" },
      { id:"enf_2_s16", label:"Coleta Residual", tier:"support", cost: 20, requires:["enf_2_b8"],
        description:"Modificador. Se errar, transforma o solo em Terreno Perigoso infligindo Lentidão e 2d8 de Dano.", dx: 0, dy: -95, branchId: "catedral_sangue" },

      { id:"enf_2_b9", label:"Parasitismo Celular (Flesh Immortality)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Reação de Morte (10 PE + Sacrifício de 1 Alma). Se PV zerar, reconstrói o corpo a partir de uma gota de sangue com 6d10 PV.", dx: 110, dy: 300, branchId: "catedral_sangue" },
      { id:"enf_2_s17", label:"Parto Violento", tier:"support", cost: 20, requires:["enf_2_b9"],
        description:"Modificador. Se a gota estiver no inimigo, a reconstrução implode-o causando 4d12 Dano de Corrosão em raio de 5m.", dx: -85, dy: -55, branchId: "catedral_sangue" },
      { id:"enf_2_s18", label:"Parto Duplo (A Trindade Ressurge)", tier:"support", cost: 20, requires:["enf_2_b9"],
        description:"Modificador (Sacrifício de 3 Almas). Se toda a Trindade morrer, os 3 corpos renascem de 3 poças simultaneamente.", dx: 0, dy: -95, branchId: "catedral_sangue" },

      { id:"enf_2_b10", label:"O Fardo da Dádiva (Cursed Symbiosis)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Reação Divina (0 PE). Sequestra cura/buff do inimigo; o valor de cura vira Sucessos de Dano Profano que ferem o Chefe.", dx: 0, dy: 380, branchId: "catedral_sangue" },
      { id:"enf_2_s19", label:"O Pedágio de Sangue", tier:"support", cost: 20, requires:["enf_2_b10"],
        description:"Modificador (Sofrer 2d10 Dano). A cura roubada preenche os seus próprios PVs e gera 3 Marcas de Martírio.", dx: -85, dy: -55, branchId: "catedral_sangue" },
      { id:"enf_2_s20", label:"O Veto da Segunda Fase", tier:"support", cost: 20, requires:["enf_2_b10"],
        description:"Modificador. Se Mestre usar Cura Suprema para ativar Fase 2 ou ressurreição, anula-a na rodada.", dx: 0, dy: -95, branchId: "catedral_sangue" },

      { id:"enf_2_b11", label:"O Coral da Degeneração (Choir of the Abyss)", tier:"base", cost: 30, requires:["enf_2_core"],
        description:"Ação Principal (12 PE + 4 Marcas). Os 3 corpos e 18 Almas cantam. Raio 30m, causa 8d12 Dano Psíquico e induz Frenesi.", dx: -100, dy: 290, branchId: "catedral_sangue" },
      { id:"enf_2_s21", label:"Evaporação de Invocações", tier:"support", cost: 20, requires:["enf_2_b11"],
        description:"Passiva. Invocações inimigas de nível 4 ou inferior sofrem Hit-Kill automático.", dx: -85, dy: -55, branchId: "catedral_sangue" },
      { id:"enf_2_s22", label:"Surdez Mística Permanente", tier:"support", cost: 20, requires:["enf_2_b11"],
        description:"Modificador. Chefes atingidos perdem audição espiritual e não recebem curas/buffs verbais dos lacaios.", dx: 0, dy: -95, branchId: "catedral_sangue" }
    ]
  },
  // ── SEQ 1: O ANJO DAS TREVAS ──────────────────────────────────────────────────────
  {
    id: "enf_1", seqNum: 1,
    label: "O Anjo das Trevas",
    focus: "Linguagem Absoluta · Abismo Cósmico · Rei de Trevas e Sangue",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"enf_1_core", label:"O Rebanho Profano", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Permite reter e canalizar até 22 Almas simultâneas. Imunidade passiva a ataques de Luz/Fogo Sagrado e comando de seres de sombras.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Sintaxe do Abismo (A Linguagem Profana)
      { id:"enf_1_b1", label:"Extração Semântica (Word Extraction)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Principal ou Reação (6 PE + 1 Marca). Elimina tags (ex: 'Trancada', 'Envenenada'). Se reação, remove a tag 'Letal' do golpe inimigo anulando-o e atira de volta causando 4d12 Dano Profano.", dx: -220, dy: -150, branchId: "sintaxe_abismo" },
      { id:"enf_1_s1", label:"Prisão de Sentido [Controle Geométrico]", tier:"support", cost: 35, requires:["enf_1_b1"],
        description:"Modificador. Bloqueia o Boss de realizar Ações de Deslocamento por 2 rodadas completas.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_1_s2", label:"Dissonância Gramatical [Dano Punitivo]", tier:"support", cost: 35, requires:["enf_1_b1"],
        description:"Passiva. Se Boss violar restrição verbal, sofre 3d10 Dano Psíquico e 1 Corrupção [C] Inevitável.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      { id:"enf_1_b2", label:"Cisão de Persona (Identity Severance)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Principal (8 PE + 2 Marcas). Separa Hospedeiro do Parasita. Se ofensivo, tranca classe do Boss por 3 rodadas; causa 5d12 de Dano de Sanidade.", dx: -130, dy: -230, branchId: "sintaxe_abismo" },
      { id:"enf_1_s3", label:"A Sombra Órfã [Invocação Sádica]", tier:"support", cost: 35, requires:["enf_1_b2"],
        description:"Modificador (+3 PE). A Persona cindida vira clone sombrio que ataca o Boss por 3d10 Dano Fixo.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_1_s4", label:"Mimetismo Cindido [Infiltração Absoluta]", tier:"support", cost: 35, requires:["enf_1_b2"],
        description:"Modificador. Absorve a Persona roubada e adquire suas digitais mágicas, burlando barreiras celestiais.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      { id:"enf_1_b3", label:"Proclamação do Cânone (Enhancement of the Self)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Bônus (4 PE). Nome verdadeiro afasta terrenos hostis. Acumula letalidade (+1d12 1t; +2d12 2t; +3d12 + 2 Sucessos e Ignorar Armaduras no 3t).", dx: -10, dy: -225, branchId: "sintaxe_abismo" },
      { id:"enf_1_s5", label:"O Eco Ensurdecedor [Punição Acústica]", tier:"support", cost: 35, requires:["enf_1_b3"],
        description:"Passiva. Quem não se curvar na área sofre 4d10 Dano Sônico e Condição Surdo por rodada.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_1_s6", label:"Redação da Realidade [Alteração Mística]", tier:"support", cost: 35, requires:["enf_1_b3"],
        description:"Modificador (+2 PE). Dita que aço ou barreira do Mestre é 'papel úmido' e anula o HP estrutural.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      { id:"enf_1_b4", label:"O Decreto da Condição (Profane Curse)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Principal (6 PE + 3 Marcas). Maldição gatilho (ex: mentir verte sangue). Violar causa 8d12 de Dano de Corrupção Necrótica, varando armaduras.", dx: 120, dy: -210, branchId: "sintaxe_abismo" },
      { id:"enf_1_s7", label:"Contágio Semântico [A Peste]", tier:"support", cost: 35, requires:["enf_1_b4"],
        description:"Modificador. Detonação alastra-se em área; inimigos a 10m sofrem 3d12 de Dano Profano por som.", dx: -85, dy: -55, branchId: "sintaxe_abismo" },
      { id:"enf_1_s8", label:"A Cláusula de Brecha [Resgate Tático]", tier:"support", cost: 35, requires:["enf_1_b4"],
        description:"Modificador (+2 PE). Aliado que cair para 0 PV é teleportado vivo e blindado diretamente para a sua retaguarda.", dx: 0, dy: -95, branchId: "sintaxe_abismo" },

      // Ramo 2: O Vocabulário do Abismo (A Sintaxe e o Piche)
      { id:"enf_1_b5", label:"A Captura do Verbo", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Reação Divina (8 PE + 2 Marcas). Extrai verbo do Boss; Boss perde a ação/mana. Retorna a palavra como lâmina causando Fixo 20 + 6d10 Dano Profano (Inesquivável).", dx: 220, dy: -145, branchId: "vocabulario_abismo" },
      { id:"enf_1_s9", label:"Cisão de Persona (Cull Identity) [Roubo]", tier:"support", cost: 35, requires:["enf_1_b5"],
        description:"Modificador. Extrai classe do Boss. Boss perde magias de invocação/AoE e sofre 3d12 Dano Psíquico.", dx: -85, dy: -55, branchId: "vocabulario_abismo" },
      { id:"enf_1_s10", label:"A Mentira Dissonante [Punição]", tier:"support", cost: 35, requires:["enf_1_b5"],
        description:"Modificador (+2 PE). Mentir ou conjurar com componente verbal inflige 2d10 de Dano de Sangramento.", dx: 0, dy: -95, branchId: "vocabulario_abismo" },

      { id:"enf_1_b6", label:"O Édito do Declínio (Edict of Decay)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Principal (12 PE + 4 Marcas). 'Blasfemo, Morra!'. Boss ganha Exausto Mítico (deslocamento, força e curas caem a 50%). Causa 8d12 Dano Mental e 3 Corrupção [C] Imediatas.", dx: 230, dy: 20, branchId: "vocabulario_abismo" },
      { id:"enf_1_s11", label:"Sangria Perene [Atrofia]", tier:"support", cost: 35, requires:["enf_1_b6"],
        description:"Passiva. A cada rodada do Édito, Boss perde -1 Dado em ataques físicos.", dx: -85, dy: -55, branchId: "vocabulario_abismo" },
      { id:"enf_1_s12", label:"Eco Retransmitido [O Terror]", tier:"support", cost: 35, requires:["enf_1_b6"],
        description:"Modificador. Estouro de mutação do Boss causa 3d10 Dano de Sanidade e Exaustão em capangas a 30m.", dx: 0, dy: -95, branchId: "vocabulario_abismo" },

      { id:"enf_1_b7", label:"O Oceano de Piche (Embodiment of Darkness)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Completa (12 PE). Domínio 50m. Devora magias/esquivas (reduz Sucessos a 0). Inimigos andam 1m/turno; Boss cego tem 50% de fogo amigo.", dx: 170, dy: 145, branchId: "vocabulario_abismo" },
      { id:"enf_1_s13", label:"O Piche Devorador [Afogamento]", tier:"support", cost: 35, requires:["enf_1_b7"],
        description:"Passiva. Inimigos mergulhados sofrem 4d10 de Dano de Corrosão/Degradação ao iniciar o turno.", dx: -85, dy: -55, branchId: "vocabulario_abismo" },
      { id:"enf_1_s14", label:"O Vácuo de Provas [Furtividade]", tier:"support", cost: 35, requires:["enf_1_b7"],
        description:"Utilidade Furtiva. Engole todos os corpos, sangue e magias. Inquisidores divinos têm falha automática ao investigar.", dx: 0, dy: -95, branchId: "vocabulario_abismo" },

      // Ramo 3: O Rei de Trevas e Sangue (O Panteão do Abismo)
      { id:"enf_1_b8", label:"A Marcha dos 22 Apóstolos (Legion of the Damned)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Completa Suprema (12 PE + 4 Marcas). Liberta até 5 Almas no físico. Canaliza 5 magias simultâneas ou fuzila Boss com 12d12 de Dano Híbrido Inesquivável.", dx: 45, dy: 220, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s15", label:"O Mártir de Almas [Bode Expiatório]", tier:"support", cost: 35, requires:["enf_1_b8"],
        description:"Reação Mítica. Sacrifica 1 alma para anular magia de Wipe instantaneamente.", dx: -85, dy: -55, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s16", label:"Fogo Cruzado de Mácula [Injeção]", tier:"support", cost: 35, requires:["enf_1_b8"],
        description:"Modificador. Se Boss resistir, testa Vontade com Desvantagem ou ganha 2 Símbolos de Corrupção [C] Inevitáveis.", dx: 0, dy: -95, branchId: "rei_trevas_sangue" },

      { id:"enf_1_b9", label:"O Soberano Umbral (Shadow Ruler)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Reação Divina ou Passiva (6 PE). Confisca Domínios Sombrios, Espectros ou Magias de Trevas inimigas. Inimigo que tentar fugir nelas sofre 5d10 Dano e Condição Derrubado.", dx: 110, dy: 300, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s17", label:"Banimento para o Mundo Inferior", tier:"support", cost: 35, requires:["enf_1_b9"],
        description:"Ação Principal. Suga Capanga ou Tenente (Seq. 4 ou inferior) para dentro da própria sombra, exilando-o ao Umbral (Morte Imediata).", dx: -85, dy: -55, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s18", label:"Escudo de Absorção Fotofóbica", tier:"support", cost: 35, requires:["enf_1_b9"],
        description:"Reação Especial (+2 Marcas). Sombra devora Luz/Fogo Sagrado e cura PE (Mana) igual aos sucessos do ataque.", dx: 0, dy: -95, branchId: "rei_trevas_sangue" },

      { id:"enf_1_b10", label:"A Quimera de Carne (Trinity Flesh-Forge)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Ação Bônus (8 PE + 3 Marcas). Cabeças da Trindade ganham passivas de 2 Almas simultaneamente. Golpes ganham elementos e causam 8d12 Dano Multielementar.", dx: 0, dy: 380, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s19", label:"Regeneração Canibal [Sustento]", tier:"support", cost: 35, requires:["enf_1_b10"],
        description:"Passiva. Consome biomassa de inimigo tombado por perto, curando 4d10 PVs.", dx: -85, dy: -55, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s20", label:"Sangue Ácido [Retaliação]", tier:"support", cost: 35, requires:["enf_1_b10"],
        description:"Passiva. Quem ferir a Quimera corpo a corpo sofre 3d8 de Dano de Corrosão Ácida.", dx: 0, dy: -95, branchId: "rei_trevas_sangue" },

      { id:"enf_1_b11", label:"O Parasita Absoluto (Cellular Rebellion)", tier:"base", cost: 50, requires:["enf_1_core"],
        description:"Reação de Morte Suprema (12 PE + 5 Marcas). Corpo vira sangue e habita veias do Boss inimigo em coma. No turno seguinte, eclode do peito do Boss causando 10d12 Dano Letal e ressurgindo com 100% PV.", dx: -100, dy: 290, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s21", label:"Câncer Ontológico [Sequela]", tier:"support", cost: 35, requires:["enf_1_b11"],
        description:"Modificador. Eclosão impede o Mestre de gerar Sucessos Múltiplos (Críticos) nas jogadas do Boss.", dx: -85, dy: -55, branchId: "rei_trevas_sangue" },
      { id:"enf_1_s22", label:"Multiplicação Trina [Parto Triplo]", tier:"support", cost: 35, requires:["enf_1_b11"],
        description:"Modificador. Se toda a Trindade morrer, ressurgem 3 corpos a partir de 3 veias/poças cercando o Boss.", dx: 0, dy: -95, branchId: "rei_trevas_sangue" }
    ]
  }
];

// ── KEYSTONES ENFORCADO ─────────────────────
export const hangedManKeystones: Keystone[] = [
  // SEQ 9
  { id: "enf_key1", label: "Oráculo do Sangue", cost: 20,
    requires: ["enf_9_b1", "enf_9_b4"],
    description: "Visão Abissal: Gasta 1d6 PV p/ Epifania Clara ignorando rituais. Fardo: +1 Degradação Temporária." },
  { id: "enf_key2", label: "Prece do Degredado", cost: 20,
    requires: ["enf_9_b2", "enf_9_b5"],
    description: "Reação (0 PE) ao sofrer Crítico: Cântico Profano instantâneo no agressor com DT +2." },
  { id: "enf_key3", label: "Paranoico Sobrevivente", cost: 20,
    requires: ["enf_9_b3", "enf_9_b6"],
    description: "Reflexo Carnal: Ativa defesa/movimento instintivo em emboscada sem Ação. Paga PE em dobro de PV." },

  // SEQ 8
  { id: "enf_key4", label: "Mente Inabitável", cost: 20,
    requires: ["enf_8_b1", "enf_8_b2"],
    description: "Armadilha de Sussurros: Imune a leitura mental. Invasor sofre 2d10 Sanidade e fica Atordoado." },
  { id: "enf_key5", label: "Roleta Insanidade", cost: 20,
    requires: ["enf_8_b3", "enf_8_b4"],
    description: "Botão de Pânico: Com PV < 30% entra em Transe. PE zero p/ tudo, mas Mestre controla agressão." },
  { id: "enf_key6", label: "Ceifador Sussurro", cost: 20,
    requires: ["enf_8_b5", "enf_8_b6"],
    description: "Abate Cruel: Vantagem Máxima e Dano Cruel contra silenciados ou conjuradores em ritual." },

  // SEQ 7 Superiores
  { id: "enf_key7", label: "Titereiro Abissal", cost: 20,
    requires: ["enf_7_b4", "enf_7_b5"],
    description: "Fusão Sombria: Bônus p/ fundir-se à Fera. Controle absoluto; usa HP/Stats da fera no seu lugar." },
  { id: "enf_key8", label: "Último Guarda-Costas", cost: 20,
    requires: ["enf_7_b8", "enf_7_b9"],
    description: "Mártir Supremo: Reação p/ teleportar p/ frente de golpe letal em aliado. Invulnerável (1 hit); Atordoado 1t." },
  { id: "enf_key9", label: "Marionete da Agonia", cost: 20,
    requires: ["enf_7_b4", "enf_7_b6"],
    description: "Rasgo Psíquico: Padrão (5 PE + 1 Martírio). Fera nasce DE DENTRO do inimigo. Dano na fera reflete na Sanidade dele." },

  // SEQ 6
  { id:"enf_key10", label:"A Metamorfose do Abatedouro", cost: 20,
    requires:["enf_6_b1", "enf_6_b6"],
    description:"Ação Completa (5 PE). Braços viram Lâmina e Martelo Ósseo. Alcance 3m, Brutal e Cruel. Custo: Perde 2 PVs/turno passivamente." },
  { id:"enf_key11", label:"O Casulo do Mártir", cost: 20,
    requires:["enf_6_b4", "enf_9_core"],
    description:"Gatilho 0 PV: derrete em Rio de Carne p/ fugir. Se consumir um corpo fresco/NPC vivo em até 3 turnos, revive c/ 50% PV, mas ganha 1 Corrupção." },
  { id:"enf_key12", label:"O Horror Oculto", cost: 20,
    requires:["enf_6_b4", "enf_6_b2"], // Invasão de hospedeiro + Bomba/Fios
    description:"Pode conjurar feitiços de Carne (Fios/Granadas) de dentro do hospedeiro pelo Rio de Carne, parecendo que o próprio hospedeiro as lançou." },
  { id:"enf_key13", label:"A Catedral de Carne", cost: 20,
    requires:["enf_6_b6", "enf_6_b8"], // Manto + Servo
    description:"Completa (6 PE+2 Marcas). Derrete Manto/Servos em Domínio 10m. Chão causa 1d6 Ácido agarrando inimigos. Transfere ataques aos aliados na área p/ vc e reflete via Marcas. Fica Imobilizado." },

  // SEQ 5
  { id:"enf_key14", label:"A Quimera de Almas", cost: 40,
    requires:["enf_5_core", "enf_8_b3"],
    description:"Completa (5 PE+1 Marca). Equipa DUAS Almas simultâneas (6 poderes) por 3 turnos. Fim: Sofre 2d8 Psíquico irredutível, 2 Corrupção e perde Ação de Movimento." },
  { id:"enf_key15", label:"O Bode Expiatório", cost: 40,
    requires:["enf_5_core", "enf_9_b2"],
    description:"Reação (0 PE). Se for receber Dano Letal (0 PV) ou Perda de Controle Extrema, sacrifica uma Alma armazenada para assumir o dano; sai ileso c/ 1 PV e puro." },
  { id:"enf_key16", label:"Mácula da Origem", cost: 40,
    requires:["enf_5_b3", "enf_5_b8"],
    description:"Libertar Espectro Nív Semideus em Poço Cósmico alucina inimigos na área (1d8 Sanidade auto/turno) e cria neblina onde atacantes de fora erram 50%." },
  { id:"enf_key17", label:"O Banquete do Profano", cost: 40,
    requires:["enf_5_b4", "enf_6_b2"],
    description:"Completa (4 PE+2 Marcas). Engole inimigo agarrado vivo. Implanta Bomba de Carne dentro dele e cospe-o. Inimigo explode de dentro p/ fora: 3d10 Corrosão e Raio 5m." },
  { id:"enf_key18", label:"O Abismo que Morde", cost: 40,
    requires:["enf_5_b7", "enf_7_b2"],
    description:"Ataca Sombra do alvo c/ magias do Ramo 3 (Guilhotina, etc). A Sombra não pode esquivar/Armadura. Dano e Debuff vão direto p/ corpo/alma ignorando proteção mágica." },
  { id:"enf_key19", label:"O Coral dos Condenados", cost: 40,
    requires:["enf_8_b2", "enf_5_b1"],
    description:"Transmissão da Loucura usa Almas do Rebanho. Gasta 4 PE+1 Marca: cone vira 15m, Dano base + 1d4 por Alma. Margem >2 causa Surdez permanente/paranoia." },
  { id:"enf_key20", label:"A Carne Herege", cost: 40,
    requires:["enf_5_b5", "enf_7_b6"],
    description:"Gasta +2 PE na Forja Sanguinária p/ arma hospedar Sombra. Alvos feridos c/ Letal ganham Sangramento Severo; curas tem Desvantagem até curado por Sol/Mãe." },
  { id:"enf_key21", label:"O Altar das Vísceras", cost: 40,
    requires:["enf_6_b8", "enf_5_b6"],
    description:"Ao conjurar Servo (+3 PE+1 Marca), o recheia de sombras. Ganha +20 PV, imune a Dano Não-Mágico/Contusão. Morrer cria Poço Piche Cósmico onde caiu." },

  // SEQ 4
  { id:"enf_key22", label:"O Monstro de Frankenstein", cost: 40,
    requires:["enf_4_b2", "enf_6_b6", "enf_5_core"], // Tapete Carne + Cura + Devorar
    description:"Completa (5 PE+2 Marcas). Se engolir 3 cadáveres pelo Tapete de Carne, reconstrói o corpo. Renasce do tapete curando 100% do PV e restaurando Armadura Negra." },
  { id:"enf_key23", label:"A Peste da Depreciação", cost: 40,
    requires:["enf_4_b4", "enf_7_b6", "enf_9_b1"], // Decepar Reflexo + Maldição + Rituais
    description:"Cortar sombra de alvo amaldiçoado apaga sua 'História'. NPC Fama cai em 1. Em combate: Aliados inimigos esquecem combos, anulando bônus de Sinergia com o alvo na cena." },
  { id:"enf_key24", label:"Paranoia Coletiva", cost: 40,
    requires:["enf_4_b5", "enf_8_b1", "enf_8_b2"], // Sombra Deprav. + Transmissão Loucura
    description:"Se anular/resistir magia mental, inimigos que usarem Adivinhação Ativa/Visão Espiritual em você sofrem alucinações auditivas. Desvantagem passiva em testes lógicos e descanso longo por 1h." },

  // SEQ 3
  { id: "enf_key25", label: "A Supernova do Mártir", cost: 40,
    requires: ["enf_3_b3", "enf_6_b2"],
    description: "O Suicídio Tático Absoluto: Ancora o Elo de Sangue no Chefe. Como Ação Completa, explode infligindo 40 + 10d12 de Dano Profano no Boss (que sofre o DOBRO e engole seus Símbolos [C]). Você morre, mas usa a Imortalidade de Uma Célula para se regenerar no mesmo turno, ileso." },
  { id: "enf_key26", label: "O Pelotão de Fuzilamento", cost: 40,
    requires: ["enf_3_b1", "enf_3_b9"],
    description: "A Guerra de Um Homem Só: Consumindo 10 PE e 5 Marcas de Martírio como Ação Principal Conjunta, seus 3 Corpos Físicos vomitam 3 Almas. Ataca simultaneamente com Arcano + Luta/Ocultismo. Causa Fixo 50 + 12d12 de Dano Híbrido, ignorando 100% da Armadura." },
  { id: "enf_key27", label: "A Peste da Degeneração", cost: 40,
    requires: ["enf_3_b6", "enf_3_b5"],
    description: "O Vírus Geográfico: Sempre que quebrar escudo ou Buff com a Degeneração, o chão num raio de 50 metros vira Piche Abissal. Qualquer inimigo que mover/esquivar ali perde 2 PE e sofre Fixo 10 Dano Ácido (curando seus PVs em valor equivalente)." },
  { id: "enf_key28", label: "O Assassinato da Sombra", cost: 40,
    requires: ["enf_3_b2", "enf_3_b5"],
    description: "A Amputação Conceitual: Como Ação Principal (12 PE), ataca a sombra do Boss (Defesa 0) com Arcano + Armas Brancas e Crítico Garantido. Decepar a sombra faz o Boss perder permanentemente e irredutivelmente 50% dos PVs Máximos." },
  { id: "enf_key29", label: "O Álibi do Deus Louco", cost: 40,
    requires: ["enf_3_b2", "enf_3_b12"],
    description: "A Rejeição do Acerto: Reação Extrema (6 Marcas). Se Boss rolar ataque letal contra a party, sequestra a rolagem e converte 100% dos sucessos [S] dele em Símbolos [C] Inevitáveis. O ataque falha e Boss sofre Estouro de Corrupção." },
  { id: "enf_key30", label: "A Última Ceia dos Hereges", cost: 40,
    requires: ["enf_3_core", "enf_5_core"],
    description: "O Banquete da Triplicação: Ação Bônus (15 PE). Tendo Elo de Sangue com o Boss, encerra forma de Trindade. O choque de reintegração física é transferido ao Boss: ele sofre Fixo 35 + 8d12 de Dano Psíquico/Profano e fica Atordoado." },

  // SEQ 2
  { id: "enf_key31", label: "O Plágio de Personas", cost: 40,
    requires: ["enf_2_b2", "enf_2_b8"],
    description: "O Roubo da Identidade: Ação Principal (10 PE + 5 Marcas). Aplica Cisão de Persona no Boss. Ao vencer, Extrai a Habilidade Suprema (Ultimate) do Boss e a armazena. Você pode conjurar o Ultimate dele usando seu próprio Arcano (d12)." },
  { id: "enf_key32", label: "A Redação do Criador Verdadeiro", cost: 40,
    requires: ["enf_2_b1", "enf_2_b4"],
    description: "O Veto do Narrador: Reação Extrema (15 PE + 4 Marcas; 1x/combate). Quando o Mestre declarar o alvo de um Ultimate do Boss, reescreve a declaração: o alvo passa a ser O Próprio Boss, que sofre o próprio ataque." },
  { id: "enf_key33", label: "A Ruptura do Código Bifurcado", cost: 40,
    requires: ["enf_2_b5", "enf_2_b1"],
    description: "A Lobotomia Cósmica: Ação Completa (100% PE restantes + 6 Marcas). Por 2 rodadas completas, Boss regride mentalmente a Humano Comum: perde Habilidades, Auras e AoE, restrito a Ataques Básicos." },
  { id: "enf_key34", label: "O Mártir do Apocalipse", cost: 40,
    requires: ["enf_2_core", "enf_2_b8"],
    description: "A Bomba de Corrupção: Ação Livre. No ataque de d12, aceita voluntariamente o máximo de Símbolos [C] possíveis para acumular dano. No milissegundo final, transfere 100% de [C] ao Boss, forçando-o a rolar Estouro e sofrer 15d12 de Dano." },
  { id: "enf_key35", label: "O Campo de Concentração de Almas", cost: 40,
    requires: ["enf_2_b8", "enf_2_b11"],
    description: "O Holocausto do Rebanho: Ação Completa Suprema (20 PE + 5 Almas). As 3 cabeças da Trindade cospem 5 almas pastoreadas (apagando-as). Zera a Defesa/Absorção (RD) de todos na sala e causa 25d12 de Dano Híbrido inesquivável." },
  { id: "enf_key36", label: "A Tela de Reinicialização do Sangue", cost: 40,
    requires: ["enf_2_b9", "enf_4_b2"],
    description: "O Checkpoint Carnal: Reação de TPK (1x por campanha). Se a equipe morrer, ativa gota de sangue e volta a rodada ao início. A equipe renasce com 50% PV, e Boss herda 4 Símbolos [C] pelo estresse temporal." },

  // SEQ 1
  { id: "enf_key37", label: "O Plágio de Deus", cost: 65,
    requires: ["enf_1_core", "enf_1_b5", "enf_1_b9"],
    description: "A Cópia Perfeita: Reação Extrema (10 PE + 3 Marcas). Copia 100% da magia de aniquilação do Boss, anulando a dele. A sua réplica esmagadora atinge o Boss incólume." },
  { id: "enf_key38", label: "O Escriba Cósmico", cost: 65,
    requires: ["enf_1_b1", "enf_1_b6"],
    description: "Sintaxe Fluida: Ação Livre. Sempre que extrair uma palavra (adjetivo/verbo), pode propagá-la para 3 alvos adjacentes. O custo em PE de Extração Semântica cai a zero." },
  { id: "enf_key39", label: "A Sentença do Abismo Absoluto", cost: 65,
    requires: ["enf_1_b6", "enf_1_b8"],
    description: "Execução Conceitual: Principal (20 PE + 5 Marcas). Proclama sentença definitiva: Boss sofre imediatamente 15d12 de Dano Letal e fica Silenciado e Paralisado por 2 turnos, sem testes." },
  { id: "enf_key40", label: "O Oceano de Piche Supremo", cost: 65,
    requires: ["enf_1_b7", "enf_1_b10"],
    description: "Dilúvio Negro: Ação Completa (20 PE). Expande o Oceano de Piche a toda a masmorra. Todos os inimigos sofrem 6d10 de Dano de Corrosão/rodada e têm 75% de chance de fogo amigo em qualquer feitiço." },
  { id: "enf_key41", label: "A Ascensão Blasfema do Rei", cost: 65,
    requires: ["enf_1_b8", "enf_1_b11"],
    description: "Forma de Sequência 0: Ação Completa Suprema (25 PE + 6 Marcas). Entra na jurisdição de Sequência 0 por 3 rodadas: você tem acertos críticos garantidos e causa 30d12 de Dano Profano/Caótico em cada golpe." },
  { id: "enf_key42", label: "O Checkpoint Final do Universo", cost: 65,
    requires: ["enf_1_b11", "enf_1_core"],
    description: "Reset Espaço-Temporal: Reação Suprema de Wipe (1x por sessão). Se a equipe for desintegrada, ativa o checkpoint e retrocede 1 rodada. Equipe cura 100% de PVs, e Boss sofre 6 Símbolos [C] passivos." }
];

export const HANGED_MAN_PATH: Path = {
  id: "hanged",
  label: "O Enforcado",
  god: "God Almighty",
  color: "#7e22ce", // Roxo escuro/sangue
  dimColor: "#4c1d95",
  description: "A magia do sacrifício e da conexão profunda com as sombras do Criador. O Ouvinte não apenas escuta; ele canaliza a agonia do cosmos.",
  sequences: hangedManSequences,
  keystones: hangedManKeystones,
};

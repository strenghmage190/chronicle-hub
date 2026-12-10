import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const trevasData: PathwayData = {
    category: "Eternal Darkness",
    pathway: "CAMINHO DAS TREVAS",
    keyAttributes: "Destreza e Manipulação",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 1,
    sanidade: 7,
    mecanicaUnica: {
        titulo: "O Tecelão do Véu (The Weaver of the Veil)",
        recurso: {
            nome: "Fios de Sombra",
            descricao: "Pontos acumulados ao impor o Silêncio e o Repouso. Gastos para 'costurar o Véu' sobre a realidade e ocultar ou distorcer elementos."
        },
        habilidades: [
            {
                titulo: "Fios de Sombra (O Recurso)",
                items: [
                    {
                        nome: "Aprofundando a Noite (Como Acumular)",
                        desc: "Você ganha 1 Fio de Sombra ao: \n1) Extinguir luz ou destruir percepção. \n2) Inimigo falhar em Resistência vs seus feitiços de sono/medo. \n3) Predador Inisível: Acertar ataque furtivo/cego."
                    },
                    {
                        nome: "Reserva Máxima",
                        desc: "Você pode acumular Fios de Sombra igual ao seu valor de Espiritualidade."
                    }
                ]
            },
            {
                titulo: "1. Ocultação Tática (Suporte e Defesa)",
                items: [
                    {
                        nome: "Ação Bônus: Mortalha",
                        desc: "Custo: 1 Fio. Cobre a si ou aliado pelo 'Véu' até o final do próximo turno. Inimigos sofrem -2 em ataques direcionados ao alvo e não podem usar ataques de oportunidade."
                    },
                    {
                        nome: "Reação: Ocultar Ação",
                        desc: "Custo: 2 Fios. Quando você ou um aliado usa um item ou magia de buff, oculte o ato. Inimigos não percebem o conjuro, impedindo contra-feitiços."
                    },
                    {
                        nome: "Ação Bônus: Ocultar Dor",
                        desc: "Custo: 2 Fios. Apaga a sensação de dor de um aliado, ignorando penalidades de ferimentos. Ganha PV Temp (Ocultismo+Inteligência) por 3 turnos. Quando acaba, a dor retorna instantaneamente."
                    }
                ]
            },
            {
                titulo: "2. Invasão do Pesadelo (Controle)",
                items: [
                    {
                        nome: "Modificador: Terror Contagioso",
                        desc: "Custo: 1 Fio. Ao causar Medo/Atordoamento e o alvo falhar, o efeito infecta alvos adjacentes, que também precisam testar Vontade ou sofrem o efeito."
                    },
                    {
                        nome: "Modificador: Sono Pesado",
                        desc: "Custo: 2 Fios. Poderes de Sono/Tranquilidade têm dano necessário para despertar dobrado. O primeiro ataque recebido durante o sono se torna Acerto Crítico letal."
                    }
                ]
            },
            {
                titulo: "3. O Infortúnio Inevitável (Sabotagem Ativa)",
                items: [
                    {
                        nome: "Reação Suprema: Apagar a Luz",
                        desc: "Custo: 3 Fios. O poder supremo de interrupção. Quando um inimigo tenta conjurar buff, cura ou rádio/telepatia, sua sombra engole o conceito. A magia some e nenhum resultado é obtido. Ele gasta a ação e mana atoa."
                    }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Insone", bonus: "Olhos da Noite. Enxerga perfeitamente na escuridão total; imune ao cansaço físico.", burden: "Letargia Diurna. Sob a luz do sol, sofre penalidades em agilidade e testes sociais." },
        { seq: "8", nome: "Poeta da Meia-Noite", bonus: "Aura de Silêncio. Abafa sons em raio de 5m; indetectável por audição.", burden: "Voz Fúnebre. Incapacidade de expressar alegria; falha em testes de carisma positivo." },
        { seq: "7", nome: "Pesadelo", bonus: "Intrusão Onírica. Pode entrar e interagir fisicamente com sonhos de terceiros.", burden: "Brecha de Terror. Falhas críticas permitem que pesadelos escapem de sua mente." },
        { seq: "6", nome: "Apaziguador de Almas", bonus: "Toque Letárgico. Pode encerrar estados de fúria, medo ou pânico em qualquer alvo.", burden: "Placidez Inabalável. Dificuldade extrema em demonstrar emoções fortes sob demanda." },
        { seq: "5", nome: "Feiticeiro dos Espíritos", bonus: "Portões Abertos. Espíritos abrem trancas e revelam caminhos ocultos sem custo.", burden: "Tóxico à Vida. Presença estraga alimentos e atrai sussurros perturbadores de mortos." },
        { seq: "4", nome: "Observador Noturno", bonus: "Golpe Oculto. Uma vez por cena, seu ataque é invisível e impossível de esquivar.", burden: "Síndrome do Esquecimento. NPCs mundanos esquecem sua existência minutos após sua saída." },
        { seq: "3", nome: "Bispo do Terror", bonus: "Olhar de Ruína. Causa fuga ou inconsciência em alvos fracos via contato visual.", burden: "Aura de Vedação. Fontes de luz mundanas falham permanentemente ao se aproximar." },
        { seq: "2", nome: "Servo da Ocultação", bonus: "Exílio Consciente. Pode esconder objetos ou pessoas fora da realidade física.", burden: "Pagamento de Memória. Exige sacrificar lembranças pessoais para selar segredos poderosos." },
        { seq: "1", nome: "Cavaleiro do Infortúnio", bonus: "Azar Absoluto. Condena alvos à sabotagem constante do destino (falhas críticas).", burden: "Banido da Sorte. Perda da capacidade de ter sucessos críticos naturais; depende da perícia." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é reduzido permanentemente pela metade." }
    ],
    formaMitica: {
        nome: "Lobo Demoníaco das Sombras",
        disponivel: "(Habilidade disponível a partir da Sequência 4)",
        ativacao: "Requer uma ação completa e causa Degradação de Sanidade e acumula Pontos de Corrupção Mítica, conforme as regras do sistema.",
        descricao: "Seu corpo se transforma em uma criatura híbrida e aterrorizante de lobo e humanoide. Oito patas negras como carvão, terminadas em garras de obsidiana, brotam de seu corpo, junto com seis braços musculosos. Sua pelagem é feita de névoa sólida, e cada movimento seu deixa rastros de trevas que corroem a luz. Seus olhos vermelhos brilham como brasas no vácuo, e seu uivo silencia não apenas o som, mas a própria alma.",
        bonus: "Sua Destreza e Presença aumentam em +2.",
        poderes: [
            { tipo: "Passivo", nome: "Senhor das Sombras - Seq. 4", desc: "Você tem controle absoluto sobre a escuridão em um raio de 50m. Você pode moldá-la para criar paredes, tentáculos para agarrar inimigos ou torná-la sólida e sufocante." },
            { tipo: "Ação", nome: "Presa dos Pesadelos - Seq. 4 Requisito", desc: "Custo 6 PE. Ataque com garras sombrias que não ferem a carne, mas injetam escuridão na mente. Teste: Destreza + Intimidação. Dano: 1d8 + Sucessos de dano [Mental]. Alvos atingidos são afligidos por um Pesadelo Ativo por 3 turnos, sofrendo -1 dado em todos os testes." },
            { tipo: "Ação", nome: "Cortina da Quietude - Seq. 3", desc: "Gaste 10 PE. Você cria uma área de silêncio e escuridão absoluta e impenetrável. Nada entra, nada sai. Aliados dentro dela ganham camuflagem perfeita, enquanto inimigos ficam completamente cegos e surdos." },
            { tipo: "Reação", nome: "Dança das Seis Garras - Seq. 2", desc: "Custo 8 PE. Ao ser atacado, você responde com um frenesi de 6 ataques de garras sombrias. Cada ataque tem uma parada de dados de Destreza + Briga (com um bônus de +2 dados da forma mítica) e causa 1d6 + Sucessos de dano [Físico]." }
        ]
    },
    mythicalForm: {
      incomplete: {
        tempHpBonus: 30,
        attributeBoosts: { destreza: 2, 'presença': 1 },
        sanityCostPerTurn: "1d2",
        abilities: [
          { name: "Manto de Sombras", desc: "Você pode se tornar invisível em áreas de escuridão ou sombra. O efeito se quebra se você atacar." },
          { name: "Sussurros Inquietantes", desc: "Você pode gastar 2 PE para forçar um alvo a fazer um teste de Vontade (Requer 2 Sucessos — Rotineiro / Simples) ou ele ficará assustado por um turno, sofrendo -1 em suas ações." }
        ]
      },
      complete: {
        tempHpBonus: 60,
        attributeBoosts: { destreza: 4, 'presença': 2 },
        abilities: [
          { name: "Um com a Noite", desc: "Você pode se fundir completamente com as sombras, viajando instantaneamente entre quaisquer duas sombras em sua linha de visão." },
          { name: "Invocar Pesadelo", desc: "Gaste 10 PE para mergulhar a mente de um alvo em um pesadelo vivo. O alvo fica paralisado de terror por 1d4 turnos e sofre dano de Sanidade." }
        ]
      }
    },
    domain: {
        description: "A magia da Noite, do Silêncio e dos Segredos velados na escuridão. Um seguidor das Trevas não comanda as sombras, ele se torna uma delas, compreendendo que o verdadeiro poder reside no que não pode ser visto ou nomeado.",
        particulas: [
            { name: "Nyx", translation: "Noite", type: "Característica/Objeto", conceito: "Não é apenas a ausência de luz (No-Lum), mas a presença da noite como uma entidade própria. É o domínio da escuridão profunda, do frio reconfortante e do silêncio que esconde.", exemplo: "Ev Locus Nyx (Criar Lugar da Noite) — Invoca uma área de escuridão mágica que abafa o som e resiste a fontes de luz não-mágicas.", uso: "Al Ani Nyx (Alterar Alma com a Noite) — Permite a um alvo 'vestir a noite', tornando sua alma e intenções indetectáveis para a maioria das formas de adivinhação e leitura de mentes." },
            { name: "Eros", translation: "Laço", type: "Característica", conceito: "A essência dos laços profundos e das paixões. No Caminho das Trevas, Eros representa a beleza e o perigo da sedução, da lealdade e da obsessão que florescem sob o manto da noite.", exemplo: "Al Ivi Eros (Alterar Pessoa com Laço) — Encanta sutilmente um alvo, fazendo-o se sentir mais confortável e confiante na presença do conjurador.", uso: "Un Ivi-Ivi Eros (Conectar Pessoa-Pessoa com Laço) — Fortalece ou corrompe um laço emocional já existente entre duas outras pessoas. Transforma amor em obsessão, ou lealdade em servidão fanática." },
            { name: "Phobetor", translation: "Pesadelo", type: "Objeto/Característica", conceito: "O poder dos medos e fobias que se escondem no subconsciente. Permite dar forma e substância aos terrores da mente.", exemplo: "Im Ivi Phobetor (Atacar Pessoa com Pesadelo) — Um ataque psíquico que faz o alvo reviver um de seus piores medos, causando dano de Sanidade.", uso: "Ev Phobetor (Invocar Pesadelo) — Manifesta o medo do alvo como uma criatura de sombra semi-real, visível e aterrorizante para todos ao redor." }
        ]
    },
    sequences: {}
};

const SEQ6: Sequence = {
  id: "trevas_6",
  seqNum: 6,
  label: "Apaziguador de Almas",
  focus: "O Maestro do Silêncio · O Instigador do Abismo · O Franco-Atirador de Sonhos",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "trevas_6_core", label: "Apaziguador de Almas", tier: "core", cost: 0, requires: [], description: "Poder Inato: Toque Letárgico e Placidez Inabalável. Pode encerrar estados de fúria, medo ou pânico em qualquer alvo. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O MAESTRO DO SILÊNCIO
    { id: "trevas_6_b1", label: "O Cântico do Réquiem (Requiem of Sleep)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Principal | Custo: 4 PE. Alvo em 30m testa Vontade ou fica Atordoado por 1r (trava como estátua consciente).", dx: -220, dy: -150, branchId: "silencio" },
    { id: "trevas_6_s1", label: "Silenciar a Intuição", tier: "support", cost: 10, requires: ["trevas_6_b1"], description: "Modificador | Custo: +2 PE. Alvo sob Réquiem perde intuição. Próximo ataque aliado é Ataque Furtivo Impossível (+3 dados e Vantagem).", dx: -85, dy: -55, branchId: "silencio" },
    { id: "trevas_6_s2", label: "O Sono dos Mortos", tier: "support", cost: 10, requires: ["trevas_6_b1"], description: "Modificador | Custo: +1 Fio de Sombra. Réquiem dissipa mortos-vivos ou fantasmas sem precisar zerar os PV.", dx: 0, dy: -95, branchId: "silencio" },

    { id: "trevas_6_b2", label: "Terapia Anímica (Soul Psychiatry)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Bônus | Custo: 3 PE. Purga Perda de Controle, Sanidade, Frenesi ou Encantamento de aliado a 15m.", dx: -130, dy: -230, branchId: "silencio" },
    { id: "trevas_6_s3", label: "Barreira de Calmaria", tier: "support", cost: 10, requires: ["trevas_6_b2"], description: "Modificador | Custo: +2 PE. Aliado purificado ganha Imunidade por 2r a controle mental, hipnose e danos mentais.", dx: -85, dy: -55, branchId: "silencio" },
    { id: "trevas_6_s4", label: "Sifão do Pesadelo", tier: "support", cost: 10, requires: ["trevas_6_b2"], description: "Modificador. Purificação bem-sucedida gera 1 Fio de Sombra para o arsenal.", dx: 0, dy: -95, branchId: "silencio" },

    { id: "trevas_6_b3", label: "Canto Contínuo (Midnight Singing)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Principal Sustentada | Custo: 5 PE + 1 PE/t. Aura 15m impõe Lento. Inimigos perdem Ações Bônus e metade da velocidade.", dx: -10, dy: -225, branchId: "silencio" },
    { id: "trevas_6_s5", label: "Lullaby Embutido", tier: "support", cost: 10, requires: ["trevas_6_b3"], description: "Modificador | Custo: +2 Fios de Sombra. Inimigos falhando em Vigor na aura dormem (desmaiam no meio da corrida).", dx: -85, dy: -55, branchId: "silencio" },
    { id: "trevas_6_s6", label: "Cortina do Coral", tier: "support", cost: 10, requires: ["trevas_6_b3"], description: "Modificador | Custo: +3 PE. Projéteis físicos cruzando a aura sofrem -2 Dados de Acerto.", dx: 0, dy: -95, branchId: "silencio" },

    // RAMO 2: O INSTIGADOR DO ABISMO
    { id: "trevas_6_b4", label: "Agitação Espiritual (Agitate Soul)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Principal | Custo: 4 PE. Alvo em 20m testa Vontade ou entra em fúria por 2r: perde absorção/esquiva, mas ataca com força máxima.", dx: 120, dy: -210, branchId: "abismo" },
    { id: "trevas_6_s7", label: "Fogo Amigo Irrefreável", tier: "support", cost: 10, requires: ["trevas_6_b4"], description: "Modificador | Custo: +2 Fios de Sombra. Se o alvo sob agitação errar ataque, redireciona o golpe para o aliado mais próximo dele.", dx: -85, dy: -55, branchId: "abismo" },
    { id: "trevas_6_s8", label: "Colapso de Esforço", tier: "support", cost: 10, requires: ["trevas_6_b4"], description: "Modificador | Custo: +2 PE. Ataque sob agitação causa 1d6 de Dano Físico autoinfligido por turno devido à distensão muscular.", dx: 0, dy: -95, branchId: "abismo" },

    { id: "trevas_6_b5", label: "Varredura de Falhas (Discern Latent Problems)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Principal | Custo: 2 PE. Revela fraqueza, dano elemental temido ou maldição em 20m. Vira Ação Livre se alvo já estiver sob Agitação.", dx: 220, dy: -145, branchId: "abismo" },
    { id: "trevas_6_s9", label: "Exploração de Trauma", tier: "support", cost: 10, requires: ["trevas_6_b5"], description: "Modificador | Custo: +3 PE. Revelar trauma causa 2d10 Dano Psíquico absoluto no alvo.", dx: -85, dy: -55, branchId: "abismo" },
    { id: "trevas_6_s10", label: "O Alvo Iluminado", tier: "support", cost: 10, requires: ["trevas_6_b5"], description: "Passiva. Expõe ponto fraco. Próximo ataque aliado ignora 100% da Armadura de Absorção Mística.", dx: 0, dy: -95, branchId: "abismo" },

    { id: "trevas_6_b6", label: "O Cântico da Ira Mútua (Mass Agitation)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Principal | Custo: 6 PE. Inimigos em 10m de raio perdem bônus de flanqueamento/auras e não podem apoiar/curar por 2r.", dx: 230, dy: 20, branchId: "abismo" },
    { id: "trevas_6_s11", label: "A Fome de Malícia", tier: "support", cost: 10, requires: ["trevas_6_b6"], description: "Modificador | Custo: +1 Fio de Sombra. Cada inimigo falhando em Vontade contra a ira regenera 1 PE no início do seu turno.", dx: -85, dy: -55, branchId: "abismo" },
    { id: "trevas_6_s12", label: "Gatilho de Desespero", tier: "support", cost: 10, requires: ["trevas_6_b6"], description: "Passiva. Ação egoísta (curar-se ou fugir) sob a ira causa 1d8 Dano Espiritual kármico.", dx: 0, dy: -95, branchId: "abismo" },

    // RAMO 3: O FRANCO-ATIRADOR DE SONHOS
    { id: "trevas_6_b7", label: "O Cerco do Sonhador (150m Dream Invasion)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ação Completa | Custo: 6 PE + 1 Fio de Sombra. Invasão onírica a 150m. Corpo do alvo cai em coma; você inicia combate psíquico do esconderijo.", dx: 170, dy: 145, branchId: "franco" },
    { id: "trevas_6_s13", label: "Prisão de Chumbo Mental", tier: "support", cost: 10, requires: ["trevas_6_b7"], description: "Modificador | Custo: +2 Fios de Sombra. DT para acordar do pesadelo aumenta em +2.", dx: -85, dy: -55, branchId: "franco" },
    { id: "trevas_6_s14", label: "Abdução Coletiva (Sonho Compartilhado)", tier: "support", cost: 10, requires: ["trevas_6_b7"], description: "Modificador | Custo: +4 PE. Traga a mente de até três (3) inimigos simultaneamente para o pesadelo.", dx: 0, dy: -95, branchId: "franco" },

    { id: "trevas_6_b8", label: "O Ritualista Obscuro (Complex Ritualistic Magic)", tier: "base", cost: 15, requires: ["trevas_6_core"], description: "Ritual Longo | Custo: 5 PE. Grava selo de proteção/adivinhação (24h). Inimigos ativam Canção de Ninar e Mortalha no local.", dx: 45, dy: 220, branchId: "franco" },
    { id: "trevas_6_s15", label: "Detonação de Bolso (Ritual Rápido)", tier: "support", cost: 10, requires: ["trevas_6_b8"], description: "Ação Padrão | Custo: +2 Fios de Sombra. Quebra amuleto de prata para detonar ritual instantaneamente como bomba de trevas.", dx: -85, dy: -55, branchId: "franco" },
    { id: "trevas_6_s16", label: "O Altar da Recuperação", tier: "support", cost: 10, requires: ["trevas_6_b8"], description: "Modificador. Descanso dentro da área do ritual duplica PEs regenerados e limpa toda a Degradação de Sanidade.", dx: 0, dy: -95, branchId: "franco" }
  ]
};

const SEQ5: Sequence = {
  id: "trevas_5",
  seqNum: 5,
  label: "Feiticeiro dos Espíritos",
  focus: "O Necrotério de Marfim · A Simbiose do Submundo · O Franco-Atirador do Vazio",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "trevas_5_core", label: "Feiticeiro dos Espíritos", tier: "core", cost: 0, requires: [], description: "Poder Inato: A Prisão de Marfim e Tóxico à Vida. Abriga até cinco (5) Espíritos de Alto Nível nos dentes encantados. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O NECROTÉRIO DE MARFIM
    { id: "trevas_5_b1", label: "A Banshee do Terror (Terror Banshee)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Principal | Custo: 6 PE. Banshee ataca mente de alvo a 30m. Vontade (DT 3) ou perde 1d6 PE e fica Aterrorizado por 3r.", dx: -220, dy: -150, branchId: "necroterio" },
    { id: "trevas_5_s1", label: "Lamento em Área", tier: "support", cost: 20, requires: ["trevas_5_b1"], description: "Modificador | Custo: +4 PE + 1 Fio de Sombra. Banshee emite grito em cone de 15m afetando a todos.", dx: -85, dy: -55, branchId: "necroterio" },
    { id: "trevas_5_s2", label: "O Assalto Mudo", tier: "support", cost: 20, requires: ["trevas_5_b1"], description: "Modificador | Custo: +2 PE. Banshee ataca em silêncio, ignorando Percepção de Perigo (Ataque Surpresa).", dx: 0, dy: -95, branchId: "necroterio" },

    { id: "trevas_5_b2", label: "O Esquadrão Silencioso (Multi-Tasking)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Livre | Custo: 4 PE + 1 Fio de Sombra. Ganha duas (2) Ações Livres Mágicas para espíritos operarem cenários ou poções.", dx: -130, dy: -230, branchId: "necroterio" },
    { id: "trevas_5_s3", label: "Fantasmas Armados", tier: "support", cost: 20, requires: ["trevas_5_b2"], description: "Modificador | Custo: +4 PE. Permite que espíritos realizem ataques com armas brancas ou de fogo em seu inventário.", dx: -85, dy: -55, branchId: "necroterio" },
    { id: "trevas_5_s4", label: "O Escudo Vingador", tier: "support", cost: 20, requires: ["trevas_5_b2"], description: "Reação | Custo: +2 PE. Se sofrer ataque físico, espíritos empurram você (esquiva 50% dano) e retalham agressor (1d6 Dano Frio).", dx: 0, dy: -95, branchId: "necroterio" },

    { id: "trevas_5_b3", label: "Projétil Cinerário (Tooth Bullet)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Principal | Custo: 5 PE + 1 Fio de Sombra. Arranca dente e atira (3d8 Perfurante). Cravado no alvo, espírito reduz Armadura Mágica.", dx: -10, dy: -225, branchId: "necroterio" },
    { id: "trevas_5_s5", label: "Poltergeist Interno", tier: "support", cost: 20, requires: ["trevas_5_b3"], description: "Modificador | Custo: +3 PE. Espírito sabota magias do hospedeiro, causando 25% de chance de Falha Crítica Mística.", dx: -85, dy: -55, branchId: "necroterio" },
    { id: "trevas_5_s6", label: "Extração de Sombra", tier: "support", cost: 20, requires: ["trevas_5_b3"], description: "Reação | Custo: +1 Fio de Sombra. Detona dente no alvo (2d10 Dano Sangramento) e gera 2 Fios de Sombra ao retornar.", dx: 0, dy: -95, branchId: "necroterio" },

    { id: "trevas_5_b4", label: "Canalização Ectoplasmática (Spirit Channeling)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Principal | Custo: 6 PE. Engole espírito para fundir biologia por 3r. Concede imunidades ou intangibilidade conforme tipo.", dx: -170, dy: -80, branchId: "necroterio" },
    { id: "trevas_5_s7", label: "Possessão Ofensiva", tier: "support", cost: 20, requires: ["trevas_5_b4"], description: "Modificador | Custo: +4 PE + 1 Fio de Sombra. Cospe espírito no corpo do inimigo. Causa Dano Necrótico e Desvantagem nos ataques.", dx: -85, dy: -55, branchId: "necroterio" },
    { id: "trevas_5_s8", label: "O Interrogatório do Túmulo", tier: "support", cost: 20, requires: ["trevas_5_b4"], description: "Modificador | Custo: +2 PE. Selar espírito de inimigo abatido no dente concede suas memórias de 24h e segredos.", dx: 0, dy: -95, branchId: "necroterio" },

    // RAMO 2: A SIMBIOSE DO SUBMUNDO
    { id: "trevas_5_b5", label: "O Trem das Sombras (Earth Fusion Travel)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação de Movimento | Custo: 3 PE. Afunda e desliza na terra (50m). Invisível e imune a projéteis arremessados.", dx: 120, dy: -210, branchId: "simbiose" },
    { id: "trevas_5_s9", label: "Terremoto de Emersão", tier: "support", cost: 20, requires: ["trevas_5_b5"], description: "Modificador | Custo: +4 PE. Irrompe gerando explosão de rochas em 5m, aplicando a condição Caído.", dx: -85, dy: -55, branchId: "simbiose" },
    { id: "trevas_5_s10", label: "O Raio de Silêncio", tier: "support", cost: 20, requires: ["trevas_5_b5"], description: "Modificador | Custo: +2 Fios de Sombra. Inimigos por onde passar por baixo sofrem a condição Silenciado por 1 rodada.", dx: 0, dy: -95, branchId: "simbiose" },

    { id: "trevas_5_b6", label: "Asas do Túmulo (Spirit Flight)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Bônus | Custo: 4 PE. Adquire Voo ectoplasmático silencioso. Melhora letalidade de balísticas aéreas.", dx: 220, dy: -145, branchId: "simbiose" },
    { id: "trevas_5_s11", label: "Voo Tangível (Abdução)", tier: "support", cost: 20, requires: ["trevas_5_b6"], description: "Ação Livre | Custo: +3 PE. Garras agarram inimigo de tamanho médio e o içam a 10m. Dano de queda se solto.", dx: -85, dy: -55, branchId: "simbiose" },
    { id: "trevas_5_s12", label: "Mergulho Espectral", tier: "support", cost: 20, requires: ["trevas_5_b6"], description: "Reação | Custo: +1 Fio de Sombra. Se alvejado nos céus, desaba ganhando intangibilidade instantânea.", dx: 0, dy: -95, branchId: "simbiose" },

    { id: "trevas_5_b7", label: "Manto de Almas (Wraith Armor)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Principal | Custo: 6 PE. Armadura concede +4 dados em defesas e cria Falso Espaço (impossibilita Mira Travada).", dx: 230, dy: 20, branchId: "simbiose" },
    { id: "trevas_5_s13", label: "Congelamento Retaliativo", tier: "support", cost: 20, requires: ["trevas_5_b7"], description: "Modificador | Custo: +3 PE. Golpe físico no Manto congela a arma/tendões do atacante (ataques pela metade).", dx: -85, dy: -55, branchId: "simbiose" },
    { id: "trevas_5_s14", label: "Esconderijo de Almas (Ocultação Móvel)", tier: "support", cost: 20, requires: ["trevas_5_b7"], description: "Modificador | Custo: +2 Fios de Sombra. Manto colapsa em uma espessa e opaca nuvem negra de 3x3 metros. Aliados protegidos ficam ocultos.", dx: 0, dy: -95, branchId: "simbiose" },

    { id: "trevas_5_b8", label: "A Muralha de Lamentos (Wall of Souls)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Completa | Custo: 8 PE + 2 Fios de Sombra. Muralha de espíritos (10x5m) obstrui visão. Cruzar causa 2d10 Dano e imobiliza.", dx: 180, dy: -100, branchId: "simbiose" },
    { id: "trevas_5_s15", label: "A Gaiola de Espectros", tier: "support", cost: 20, requires: ["trevas_5_b8"], description: "Modificador | Custo: +1 Fio de Sombra. Conforma muralha em domo ao redor do Boss. Congela e anula suas magias de fogo/área.", dx: -85, dy: -55, branchId: "simbiose" },
    { id: "trevas_5_s16", label: "O Mensageiro do Além", tier: "support", cost: 20, requires: ["trevas_5_b8"], description: "Ritual Rápido | Custo: +2 PE. Envia fantasma menor para entregar item/mensagem a aliado globalmente de forma indetectável.", dx: 0, dy: -95, branchId: "simbiose" },

    // RAMO 3: O FRANCO-ATIRADOR DO VAZIO
    { id: "trevas_5_b9", label: "O Domínio dos 200 Metros (Grand Dream Invasion)", tier: "base", cost: 30, requires: ["trevas_5_core"], description: "Ação Completa | Custo: 8 PE + 2 Fios de Sombra. Invasão onírica a 200m em até 5 alvos. Vigor (DT 4) ou caem em coma de pesadelo.", dx: 170, dy: 145, branchId: "vazio" },
    { id: "trevas_5_s17", label: "Sonho Inquebrável", tier: "support", cost: 20, requires: ["trevas_5_b9"], description: "Modificador | Custo: +4 PE. Tentativa inimiga de acordar o companheiro arrasta o salvador para dentro do sonho.", dx: -85, dy: -55, branchId: "vazio" },
    { id: "trevas_5_s18", label: "Sangria Telepática", tier: "support", cost: 20, requires: ["trevas_5_b9"], description: "Modificador | Custo: +3 PE. Dor psíquica no sonho causa sangramento físico real nas presas.", dx: 0, dy: -95, branchId: "vazio" }
  ]
};

const SEQ4: Sequence = {
  id: "trevas_4",
  seqNum: 4,
  label: "Observador Noturno",
  focus: "O Senhor do Domínio Negro · A Tecelã de Pesadelos · O Soberano dos Sonhos e Cemitérios",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "trevas_4_core", label: "Observador Noturno", tier: "core", cost: 0, requires: [], description: "Poder Inato: O Arsenal de Marfim e Golpe Oculto. Controla e hospeda até 32 Fantasmas simultaneamente. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O SOBERANO DO DOMÍNIO NEGRO
    { id: "trevas_4_b1", label: "O Domínio da Noite (Night Domain)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Principal | Custo: 8 PE + 2 Fios de Sombra. Inunda área de 50m de raio com escuridão densa. Inimigos perdem 5% de Vida Máxima e ficam Cegos.", dx: -220, dy: -150, branchId: "dominio_negro" },
    { id: "trevas_4_s1", label: "Oásis das Sombras [Purificação Umbral]", tier: "support", cost: 20, requires: ["trevas_4_b1"], description: "Modificador | Custo: +4 PE. Anula passivamente qualquer maldição, veneno ou debuff do grupo ao conjurar o domínio.", dx: -85, dy: -55, branchId: "dominio_negro" },
    { id: "trevas_4_s2", label: "Asfixia da Esperança [Sufocamento Tático]", tier: "support", cost: 20, requires: ["trevas_4_b1"], description: "Modificador | Custo: +2 Fios de Sombra. Inimigos perdem metade da velocidade e têm 50% de chance de falhar em magias verbais.", dx: 0, dy: -95, branchId: "dominio_negro" },

    { id: "trevas_4_b2", label: "Devorar a Tempestade (Magic Devouring)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Reação Especial | Custo: 6 PE + 2 Fios de Sombra. Engole feitiço apocalíptico de área do inimigo, anulando 100% do Dano.", dx: -130, dy: -230, branchId: "dominio_negro" },
    { id: "trevas_4_s3", label: "Digestão Arcana [Absorção Massiva]", tier: "support", cost: 20, requires: ["trevas_4_b2"], description: "Modificador. Dobra tamanho do domínio e recupera PE proporcional à força da magia devorada.", dx: -85, dy: -55, branchId: "dominio_negro" },
    { id: "trevas_4_s4", label: "Regurgitar a Fúria [Golpe Carregado]", tier: "support", cost: 20, requires: ["trevas_4_b2"], description: "Modificador | Custo: +5 PE. Concentra todo o dano da magia devorada no seu próximo ataque físico.", dx: 0, dy: -95, branchId: "dominio_negro" },

    { id: "trevas_4_b3", label: "A Maldição do Infortúnio (Curse of Misfortune)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Bônus | Custo: 4 PE. Marca alvo por 3r: rolagens de 1 e 2 geram desastres ativos. Desvantagem em Defesas Mágicas.", dx: -10, dy: -225, branchId: "dominio_negro" },
    { id: "trevas_4_s5", label: "Cascata do Infortúnio [Maldição Epidêmica]", tier: "support", cost: 20, requires: ["trevas_4_b3"], description: "Modificador | Custo: +1 Fio de Sombra. Se alvo sofrer erro crítico, a maldição salta e infecta o aliado inimigo mais próximo.", dx: -85, dy: -55, branchId: "dominio_negro" },
    { id: "trevas_4_s6", label: "O Sexto Sentido Kármico [Premonição Passiva]", tier: "support", cost: 20, requires: ["trevas_4_b3"], description: "Passiva. Mente prevê emboscadas e perigos, impedindo que a party seja surpreendida narrativamente.", dx: 0, dy: -95, branchId: "dominio_negro" },

    { id: "trevas_4_b4", label: "Ocultação de Vínculos (Conceal Mystical Connections)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Completa ou Passiva | Custo: 8 PE. Desconecta alvo de magias de controle, maldições, rastreios e acertos garantidos hostis.", dx: -170, dy: -80, branchId: "dominio_negro" },
    { id: "trevas_4_s7", label: "A Névoa do Anonimato [Metajogo Cego]", tier: "support", cost: 20, requires: ["trevas_4_b4"], description: "Modificador | Custo: +2 PE. Esconde classe, raça e armas na névoa, impedindo táticas de contra-ataque direcionadas.", dx: -85, dy: -55, branchId: "dominio_negro" },
    { id: "trevas_4_s8", label: "Desconectar a Cura Inimiga [Isolamento Arcano]", tier: "support", cost: 20, requires: ["trevas_4_b4"], description: "Modificador | Custo: +3 Fios de Sombra. Oclui cura do Chefe. Poções e buffs de suporte falham em alcançá-lo.", dx: 0, dy: -95, branchId: "dominio_negro" },

    // RAMO 2: O TECELEÃ DE PESADELOS
    { id: "trevas_4_b5", label: "O Emaranhado Noturno (Hair Entanglement)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Bônus | Custo: 5 PE + 1 Fio de Sombra. Fios de cabelo laçam até 3 inimigos, causando dano de frio e sono profundo induzido.", dx: 120, dy: -210, branchId: "tecela" },
    { id: "trevas_4_s9", label: "A Morte Pacífica [Assassinato Limpo]", tier: "support", cost: 20, requires: ["trevas_4_b5"], description: "Modificador | Custo: +3 PE. Mortes por cabelo não emitem sons, permitindo eliminação em absoluto silêncio.", dx: -85, dy: -55, branchId: "tecela" },
    { id: "trevas_4_s10", label: "Estrangulamento Invisível [Pânico Induzido]", tier: "support", cost: 20, requires: ["trevas_4_b5"], description: "Modificador. Sufocamento invisível faz o Chefe entrar em pânico, atacando o ar em confusão.", dx: 0, dy: -95, branchId: "tecela" },

    { id: "trevas_4_b6", label: "O Réquiem Absoluto (Qualitative Requiem)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Principal | Custo: 10 PE + 2 Fios de Sombra. Apaga luz e gera escuridão profunda em 20m. Lacaios perdem fúria e ficam inoperantes.", dx: 220, dy: -145, branchId: "tecela" },
    { id: "trevas_4_s11", label: "O Exorcismo Suave [Erradicação Sombria]", tier: "support", cost: 20, requires: ["trevas_4_b6"], description: "Modificador | Custo: +4 PE. Purifica e dissolve mortos-vivos maiores, sombras e elementais inimigos sem bater nos PVs.", dx: -85, dy: -55, branchId: "tecela" },
    { id: "trevas_4_s12", label: "Esvaziar a Fúria [Neutralizador de Buffs]", tier: "support", cost: 20, requires: ["trevas_4_b6"], description: "Modificador | Custo: +2 Fios de Sombra. Canção purga fúria e zera modo berserker ou bônus de força bruta do Boss.", dx: 0, dy: -95, branchId: "tecela" },

    { id: "trevas_4_b7", label: "Tática de Nocturnalidade (Nocturnality Mastery)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Passiva Absoluta | Custo: 0 PE. No escuro ou domínio, custo de PE cai pela metade e cura 1d10 PV/rodada. Sol forte dá debuffs.", dx: 230, dy: 20, branchId: "tecela" },
    { id: "trevas_4_s13", label: "Esmagar o Sol [Retaliação Cósmica]", tier: "support", cost: 20, requires: ["trevas_4_b7"], description: "Reação | Custo: +1 Fio de Sombra. Sombra esmaga clarão de Paladino, rebatendo Dano Psíquico contra o conjurador.", dx: -85, dy: -55, branchId: "tecela" },
    { id: "trevas_4_s14", label: "Sinergia de Sombras Profundas [Fuga Tática]", tier: "support", cost: 20, requires: ["trevas_4_b7"], description: "Modificador. Dissolve biologia em névoa preta, ganhando status Inalvejável contra ataques físicos diretos.", dx: 0, dy: -95, branchId: "tecela" },

    { id: "trevas_4_b8", label: "A Luz Extinta (Point of Extinction)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Principal | Custo: 6 PE + 2 Fios de Sombra. Transmuta ponto de luz em nódoa negra (5m). Inimigos perdem agressividade e entram em transe.", dx: 180, dy: -100, branchId: "tecela" },
    { id: "trevas_4_s15", label: "Silêncio Esmagador [Asfixia Arcana]", tier: "support", cost: 20, requires: ["trevas_4_b8"], description: "Modificador | Custo: +4 PE. Forçar magias no vácuo de trevas asfixia o alvo, forçando torpor compulsório.", dx: -85, dy: -55, branchId: "tecela" },
    { id: "trevas_4_s16", label: "O Buraco Negro Poético [Armadilha Gravitacional]", tier: "support", cost: 20, requires: ["trevas_4_b8"], description: "Modificador | Custo: +1 Fio de Sombra. Nódoa negra distorce massa e força inimigos a gastarem o dobro de deslocamento na fuga.", dx: 0, dy: -95, branchId: "tecela" },

    // RAMO 3: O SOBERANO DOS SONHOS E CEMITÉRIOS
    { id: "trevas_4_b9", label: "O Cerco de 1 Quilômetro (Metropolitan Dream)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Completa | Custo: 12 PE + 4 Fios de Sombra. Traga pelotão a 1km para pesadelo compartilhado. Alvos dormem no plano real.", dx: 170, dy: 145, branchId: "soberano_sonhos" },
    { id: "trevas_4_s17", label: "Diretor do Sonho Real [Homicídio Subconsciente]", tier: "support", cost: 20, requires: ["trevas_4_b9"], description: "Modificador | Custo: +4 PE. Altera pesadelo para que braço direito traia o Chefe. Dano de morte mental reverbera no físico.", dx: -85, dy: -55, branchId: "soberano_sonhos" },
    { id: "trevas_4_s18", label: "O Pesadelo Dissonante [Contágio Indutivo]", tier: "support", cost: 20, requires: ["trevas_4_b9"], description: "Modificador | Custo: +3 Fios de Sombra. Curar o coma arrasta a consciência do curandeiro para o pesadelo.", dx: 0, dy: -95, branchId: "soberano_sonhos" },

    { id: "trevas_4_b10", label: "O Exército de Marfim (32 Spirit Command)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Principal | Custo: 10 PE + 3 Fios de Sombra. Horda de 32 espíritos ataca em área 20x20m, causando 3d10 Dano Misto por rodada.", dx: 45, dy: 220, branchId: "soberano_sonhos" },
    { id: "trevas_4_s19", label: "A Legião Utilitária [Mecanismo de 32 Ações]", tier: "support", cost: 20, requires: ["trevas_4_b10"], description: "Modificador. Dispersa almas para realizarem interações livres (municiar armas, poções, alavancas).", dx: -85, dy: -55, branchId: "soberano_sonhos" },
    { id: "trevas_4_s20", label: "O Sacrifício do Dente [Imortalidade de Custo]", tier: "support", cost: 20, requires: ["trevas_4_b10"], description: "Reação | Custo: Perda de 1 dente. Destrói hóspede para anular 100% de dano de ataque fatal iminente.", dx: 0, dy: -95, branchId: "soberano_sonhos" },

    { id: "trevas_4_b11", label: "O Sangue do Ancestral (Bloodline Ability)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Passiva | Custo: 5 PE. Icor de Semideus funde-se a poder espiritual. Escolha o panteão consanguíneo para alterar propriedades.", dx: 110, dy: 300, branchId: "soberano_sonhos" },
    { id: "trevas_4_s21", label: "Ressonância Ancestral [Adaptação Carnal]", tier: "support", cost: 20, requires: ["trevas_4_b11"], description: "Modificador | Custo: +2 Fios de Sombra. Ataque com sangue herda propriedade de queimar metal ou calcificar sangue inimigo.", dx: -85, dy: -55, branchId: "soberano_sonhos" },
    { id: "trevas_4_s22", label: "O Preço do Icor [Banquete de Almas]", tier: "support", cost: 20, requires: ["trevas_4_b11"], description: "Modificador. Destroçar entidade etérea com arma de sangue devolve 2d8 PV por assimilação.", dx: 0, dy: -95, branchId: "soberano_sonhos" },

    { id: "trevas_4_b12", label: "A Névoa da Falsa Forma (Dreamy Dark Mist)", tier: "base", cost: 30, requires: ["trevas_4_core"], description: "Ação Principal | Custo: 4 PE. Transfigura aliado em borrão de fumaça preta. Anula identificação de fraqueza e armas.", dx: 100, dy: 80, branchId: "soberano_sonhos" },
    { id: "trevas_4_s23", label: "Confusão Cármica [Espelho Traiçoeiro]", tier: "support", cost: 20, requires: ["trevas_4_b12"], description: "Modificador | Custo: +3 PE. Devolve qualquer Dano de Retaliação da armadura aliada com potência duplicada.", dx: -85, dy: -55, branchId: "soberano_sonhos" },
    { id: "trevas_4_s24", label: "Névoa Assassina [Furtividade Condensada]", tier: "support", cost: 20, requires: ["trevas_4_b12"], description: "Modificador | Custo: +1 Fio de Sombra. Ataque ao rasgar a névoa é Furtivo, infligindo dano extra e ignorando escudos.", dx: 0, dy: -95, branchId: "soberano_sonhos" }
  ]
};

const SEQ3: Sequence = {
  id: "trevas_3",
  seqNum: 3,
  label: "Bispo do Terror",
  focus: "O Carrasco do Abismo · O Soberano do Mundo dos Pesadelos · A Igreja da Noite",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "trevas_3_core", label: "Bispo do Terror", tier: "core", cost: 0, requires: [], description: "Poder Inato: Olhar de Ruína e Aura de Vedação. Causa fuga ou inconsciência em alvos fracos via contato visual. Fontes de luz mundanas falham ao se aproximar. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O CARRASCO DO ABISMO
    { id: "trevas_3_b1", label: "A Espada das Trevas (Sword of Darkness)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ação Bônus | Custo: 5 PE + 1 Fio de Sombra. Invoca Espada de Osso rúnica. Ataques escalam com Ocultismo Mítico e causam Dano Espiritual/Cortante e Lentidão Extrema.", dx: -220, dy: -150, branchId: "carrasco" },
    { id: "trevas_3_s1", label: "Lâmina do Repouso Absoluto [Supressão Arcana]", tier: "support", cost: 20, requires: ["trevas_3_b1"], description: "Modificador | Custo: +4 PE. Perfura o alvo desativando e dissipando buffs, auras de fúria e escudos divinos ativos.", dx: -85, dy: -55, branchId: "carrasco" },
    { id: "trevas_3_s2", label: "O Peso do Terror [Debuff Mental]", tier: "support", cost: 20, requires: ["trevas_3_b1"], description: "Modificador | Custo: +2 Fios de Sombra. Ataque impõe Desvantagem em testes defensivos de Vontade pelo resto da cena.", dx: 0, dy: -95, branchId: "carrasco" },

    { id: "trevas_3_b2", label: "A Maré da Noite (Tide of Darkness)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ação Principal | Custo: 8 PE + 3 Fios de Sombra. Onda de trevas (15x15m) força Vigor Mítico (DT 4) ou causa Morte Súbita (Instakill) ou Dano Ácido/Necrótico.", dx: -130, dy: -230, branchId: "carrasco" },
    { id: "trevas_3_s3", label: "A Lei da Inevitabilidade [Ataque Inescapável]", tier: "support", cost: 20, requires: ["trevas_3_b2"], description: "Modificador | Custo: +4 PE. Zera esquiva e aparo de inimigos que não prepararam ação, contramágica ou escudos antes.", dx: -85, dy: -55, branchId: "carrasco" },
    { id: "trevas_3_s4", label: "Assimilação da Carne (Onda Crescente) [Dano Exponencial]", tier: "support", cost: 20, requires: ["trevas_3_b2"], description: "Modificador | Custo: +1 Fio de Sombra. Cada morte aumenta cone em +5m e adiciona +1d10 Dano. Cura 1d10 PV e gera 2 Fios de Sombra.", dx: 0, dy: -95, branchId: "carrasco" },

    { id: "trevas_3_b3", label: "Ocultação do Golpe (Concealed Vanquishment)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Reação | Custo: 6 PE. Torna Maré da Noite ou Espada das Trevas invisível. Inimigos ativam defesas/bloqueios às cegas.", dx: -10, dy: -225, branchId: "carrasco" },
    { id: "trevas_3_s5", label: "Silêncio de Túmulo [Furtividade Perfeita]", tier: "support", cost: 20, requires: ["trevas_3_b3"], description: "Modificador | Custo: +2 Fios de Sombra. Alvos derretem sem som, mantendo furtividade e impedindo alarmes.", dx: -85, dy: -55, branchId: "carrasco" },
    { id: "trevas_3_s6", label: "Finta do Vazio [Reposicionamento Tático]", tier: "support", cost: 20, requires: ["trevas_3_b3"], description: "Modificador. Se esquivado, funde-se à sombra do golpe e teleporta para as costas do alvo, desferindo ataque básico grátis.", dx: 0, dy: -95, branchId: "carrasco" },

    { id: "trevas_3_b4", label: "Focar o Pavor (Targeted Horror Aura)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ação Principal | Custo: 5 PE + 1 Fio de Sombra. Intimidação vs Vontade (DT 3) ou Paralisado de Medo por 1r e Desvantagem por 2 turnos.", dx: -170, dy: -80, branchId: "carrasco" },
    { id: "trevas_3_s7", label: "Quebra de Autoridade [Supressão Ambiental]", tier: "support", cost: 20, requires: ["trevas_3_b4"], description: "Modificador | Custo: +4 PE. Desativa auras colossais e domínios ambientais do Chefe.", dx: -85, dy: -55, branchId: "carrasco" },
    { id: "trevas_3_s8", label: "O Tremor Revelador (Anti-Concealment) [Exposição Forçada]", tier: "support", cost: 20, requires: ["trevas_3_b4"], description: "Modificador | Custo: +3 PE. Espasmos revelam e quebram invisibilidade/ocultação de inimigos na sala.", dx: 0, dy: -95, branchId: "carrasco" },

    // RAMO 2: O SOBERANO DO MUNDO DOS PESADELOS
    { id: "trevas_3_b5", label: "Mundo do Pesadelo (Nightmare World)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ação Completa | Custo: 15 PE + 6 Fios de Sombra. Sequestra área urbana para dimensão onírica controlando clima e física.", dx: 120, dy: -210, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s9", label: "O Asilo da Alma [Proteção Divina Absoluta]", tier: "support", cost: 20, requires: ["trevas_3_b5"], description: "Passiva. Aliados e civis no Mundo do Pesadelo ganham Imunidade Absoluta a corrupção, maldições e danos de Sanidade.", dx: -85, dy: -55, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s10", label: "Distorção Geométrica [Criação de Labirinto]", tier: "support", cost: 20, requires: ["trevas_3_b5"], description: "Ação Livre | Custo: +4 PE. Altera relevo onírico a cada rodada criando Terreno Difícil Severo para inimigos.", dx: 0, dy: -95, branchId: "soberano_pesadelo" },

    { id: "trevas_3_b6", label: "O Caminhante Desperto (Awake in the Dream)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Passiva Absoluta. Sua consciência permanece acordada no mundo real. Pode atacar fisicamente inimigos em torpor.", dx: 220, dy: -145, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s11", label: "O Despertar Seletivo [Acordar a Party]", tier: "support", cost: 20, requires: ["trevas_3_b6"], description: "Modificador | Custo: +3 PE. Acorda toda a party no mundo real para abater os inimigos em coma de sono.", dx: -85, dy: -55, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s12", label: "Sonambulismo Assassino [Ataque em Dois Planos]", tier: "support", cost: 20, requires: ["trevas_3_b6"], description: "Modificador. Ataca mente do Chefe no sonho (Dano Psíquico) e seu corpo adormecido no plano físico com a Lâmina das Trevas.", dx: 0, dy: -95, branchId: "soberano_pesadelo" },

    { id: "trevas_3_b7", label: "O Poeta Metropolitano (City-Wide Pacify)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ritual Rápido | Custo: 20 PE + 8 Fios de Sombra. Inimigos Seq 5- de uma cidade adormecem por 3r. Interrompe guerras e motins.", dx: 230, dy: 20, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s13", label: "O Réquiem Seletivo [Canção Codificada]", tier: "support", cost: 20, requires: ["trevas_3_b7"], description: "Modificador. Canção afeta apenas cultistas e monstros hostis; aliados e civis permanecem despertos.", dx: -85, dy: -55, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s14", label: "Drenagem Metropolitana [Regeneração Contínua]", tier: "support", cost: 20, requires: ["trevas_3_b7"], description: "Modificador | Custo: +4 Fios de Sombra. Drena energia psíquica das massas adormecidas, ganhando regeneração de PE máxima.", dx: 0, dy: -95, branchId: "soberano_pesadelo" },

    { id: "trevas_3_b8", label: "A Invasão Fatal (Fatal Dream Invasion)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ação Principal | Custo: 12 PE + 4 Fios de Sombra. Invade mente do Chefe. Vontade (DT 4) ou Morte Cerebral / Perda de Controle Mítica.", dx: 180, dy: -100, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s15", label: "Contágio de Sanidade [Pânico em Área]", tier: "support", cost: 20, requires: ["trevas_3_b8"], description: "Modificador. Se Chefe sofrer perda de controle, lacaios vendo a aberração sofrem 2d8 Dano de Sanidade absoluto.", dx: -85, dy: -55, branchId: "soberano_pesadelo" },
    { id: "trevas_3_s16", label: "Retirada Inviolável [Blindagem Mental]", tier: "support", cost: 20, requires: ["trevas_3_b8"], description: "Passiva. Se Anjo rival resistir e revidar no sonho, é expulso em segurança do subconsciente sem sofrer retaliativos.", dx: 0, dy: -95, branchId: "soberano_pesadelo" },

    // RAMO 3: A IGREJA DA NOITE
    { id: "trevas_3_b9", label: "O Altar da Escuta (Prayer Response)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Ação Livre ou Ritual | Custo: 0 PE. Conecta-se mediunicamente com fiéis continentalmente para ver batalhas e dar instruções.", dx: 170, dy: 145, branchId: "igreja_noite" },
    { id: "trevas_3_s17", label: "Envio de Réquiem (Remote Cast) [Conjuração Distante]", tier: "support", cost: 20, requires: ["trevas_3_b9"], description: "Modificador | Custo: +5 PE + 2 Fios de Sombra. Entoa Canção de Ninar/Réquiem através do fiel, adormecendo oponentes dele.", dx: -85, dy: -55, branchId: "igreja_noite" },
    { id: "trevas_3_s18", label: "Chuva de Lâminas Ósseas [Guarda Celestial]", tier: "support", cost: 20, requires: ["trevas_3_b9"], description: "Modificador | Custo: +8 PE + 3 Fios de Sombra. Materializa avalanche de trevas rúnicas no local do seguidor em perigo.", dx: 0, dy: -95, branchId: "igreja_noite" },

    { id: "trevas_3_b10", label: "O Dízimo de Fios (Faith Harvest)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Passiva | Custo: 0 PE. Medo e paz dos fiéis recarregam os Fios de Sombra ao máximo ao iniciar confrontos.", dx: 45, dy: 220, branchId: "igreja_noite" },
    { id: "trevas_3_s19", label: "Sacrifício de Âncora [Restauração Herege]", tier: "support", cost: 20, requires: ["trevas_3_b10"], description: "Reação Divina. Se vitalidade/PEs zerarem, devoto se sacrifica a distância para curar 30% PV e PE do conjurador.", dx: -85, dy: -55, branchId: "igreja_noite" },
    { id: "trevas_3_s20", label: "Oração do Escudo Noturno [Bênção Protetora]", tier: "support", cost: 20, requires: ["trevas_3_b10"], description: "Passiva. Aliados clamando seu nome ganham +3 Armadura Mágica e proteção contra extermínios.", dx: 0, dy: -95, branchId: "igreja_noite" },

    { id: "trevas_3_b11", label: "A Maldição do Olhar Devoto (Horrifying Reveal)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Reação Especial | Custo: 6 PE + 2 Fios de Sombra. Projeta avatar em fiel atacado. Agressor desaba com pânico da sua face mítica.", dx: 110, dy: 300, branchId: "igreja_noite" },
    { id: "trevas_3_s21", label: "A Cegueira da Revelação [Punição Ocular]", tier: "support", cost: 20, requires: ["trevas_3_b11"], description: "Modificador. Olhar de ruína causa Cegueira Permanente no agressor.", dx: -85, dy: -55, branchId: "igreja_noite" },
    { id: "trevas_3_s22", label: "Confisco do Herege [Desarmamento Sagrado]", tier: "support", cost: 20, requires: ["trevas_3_b11"], description: "Modificador. Sombras engolem artefato/arma do inimigo ajoelhado e entregam para seu esquadrão.", dx: 0, dy: -95, branchId: "igreja_noite" },

    { id: "trevas_3_b12", label: "O Santuário do Repouso (Bestowed Protection)", tier: "base", cost: 30, requires: ["trevas_3_core"], description: "Reação Especial Divina | Custo: 8 PE + 2 Fios de Sombra. Envolve mente aliada em casulo onírico contra corrupção e perda de sanidade.", dx: 100, dy: 80, branchId: "igreja_noite" },
    { id: "trevas_3_s23", label: "Repouso Ofensivo [Retaliação Cósmica]", tier: "support", cost: 20, requires: ["trevas_3_b12"], description: "Modificador | Custo: +3 PE. Inimigo que tentou corromper o aliado sofre ricochete da Aura de Horror e Dano Psíquico.", dx: -85, dy: -55, branchId: "igreja_noite" },
    { id: "trevas_3_s24", label: "Oração do Despertar [Renascimento da Fúria]", tier: "support", cost: 20, requires: ["trevas_3_b12"], description: "Modificador | Custo: +1 Fio de Sombra. Aliado acorda sem loucura e com +2 Dados de Vantagem no acerto do contra-ataque.", dx: 0, dy: -95, branchId: "igreja_noite" }
  ]
};

const SEQ2: Sequence = {
  id: "trevas_2",
  seqNum: 2,
  label: "Servo da Ocultação",
  focus: "A Borracha Cósmica · A Censura do Universo · A Metrópole do Pesadelo",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "trevas_2_core", label: "Servo da Ocultação", tier: "core", cost: 0, requires: [], description: "Poder Inato: Exílio Consciente e Pagamento de Memória. Pode esconder objetos/pessoas fora do plano real. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: A BORRACHA CÓSMICA
    { id: "trevas_2_b1", label: "Ocultação de Entidade (The Eraser)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Principal | Custo: 6 PE + 3 Fios de Sombra. Alvo testa Vontade Mítica (DT 4) ou é apagado da realidade para um limbo por 3r.", dx: -220, dy: -150, branchId: "borracha" },
    { id: "trevas_2_s1", label: "Ocultação de Ataque [Defesa Absoluta]", tier: "support", cost: 20, requires: ["trevas_2_b1"], description: "Reação | Custo: +4 PE. Oculta magia, meteoro ou projétil em voo, neutralizando 100% de seu Dano.", dx: -85, dy: -55, branchId: "borracha" },
    { id: "trevas_2_s2", label: "Asfixia no Vazio [Prisão Letal]", tier: "support", cost: 20, requires: ["trevas_2_b1"], description: "Modificador | Custo: +2 Fios de Sombra. Alvo no limbo sofre 2d10 Dano de Trevas Irredutível por rodada.", dx: 0, dy: -95, branchId: "borracha" },

    { id: "trevas_2_b2", label: "O Mundo Oculto (Concealed World)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Completa | Custo: 10 PE + 4 Fios de Sombra. Isola 100x100m em abóbada estanque. Bloqueia espionagem e magias de deidades arcanas.", dx: -130, dy: -230, branchId: "borracha" },
    { id: "trevas_2_s3", label: "Elemento Surpresa [Primeiro Impacto Mítico]", tier: "support", cost: 20, requires: ["trevas_2_b2"], description: "Modificador | Custo: +3 PE. Aliados ganham Ataque Surpresa Absoluto no 1º turno (+2 Dados, ignorando reações/bloqueios).", dx: -85, dy: -55, branchId: "borracha" },
    { id: "trevas_2_s4", label: "Oclusão de Reforços [Duelo Isolado]", tier: "support", cost: 20, requires: ["trevas_2_b2"], description: "Passiva. Impossibilita o Chefe encurralado de invocar lacaios por teleporte ou súplicas.", dx: 0, dy: -95, branchId: "borracha" },

    { id: "trevas_2_b3", label: "Ocultação Inversa (Reverse Concealment)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Principal | Custo: 5 PE + 1 Fio de Sombra. Expõe e anula furtividades, intangibilidades e bolsões dimensionais inimigos.", dx: -10, dy: -225, branchId: "borracha" },
    { id: "trevas_2_s5", label: "Choque de Exposição [Ofuscamento Punitivo]", tier: "support", cost: 20, requires: ["trevas_2_b3"], description: "Modificador | Custo: +2 Fios de Sombra. Alvo exposto fica Cego e Desorientado por 1 rodada.", dx: -85, dy: -55, branchId: "borracha" },
    { id: "trevas_2_s6", label: "Extração Limpa [Loot Seguro]", tier: "support", cost: 20, requires: ["trevas_2_b3"], description: "Ritual Rápido. Oculta corrupção ao extrair Característica Beyonder de corpos abatidos, limpando maldições.", dx: 0, dy: -95, branchId: "borracha" },

    { id: "trevas_2_b4", label: "O Sequestro Histórico (Historical Hijack)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Reação Mítica | Custo: 0 PE. Toma controle de projeção do seu Eu do passado invocada por oponente.", dx: -170, dy: -80, branchId: "borracha" },
    { id: "trevas_2_s7", label: "Tração Instantânea [Punição Espelhada]", tier: "support", cost: 20, requires: ["trevas_2_b4"], description: "Modificador | Custo: +3 PE. O clone usurpado ataca o próprio invocador pelas costas com Vantagem Absoluta.", dx: -85, dy: -55, branchId: "borracha" },
    { id: "trevas_2_s8", label: "Possessão de Terceiros [Domínio Epidêmico]", tier: "support", cost: 20, requires: ["trevas_2_b4"], description: "Modificador | Custo: +5 PE + 3 Fios de Sombra. Toma controle de clones históricos de qualquer vilão derrotado por você.", dx: 0, dy: -95, branchId: "borracha" },

    // RAMO 2: A CENSURA DO UNIVERSO
    { id: "trevas_2_b5", label: "O Segredo Indizível (Unspeakable Secret)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Principal | Custo: 8 PE + 2 Fios de Sombra. Censura segredo/fraqueza da party na mente inimiga. Ele é impedido de ditar e agir sob o fato.", dx: 120, dy: -210, branchId: "censura" },
    { id: "trevas_2_s9", label: "Sufocamento Cármico [Execução Laringológica]", tier: "support", cost: 20, requires: ["trevas_2_b5"], description: "Modificador | Custo: +2 Fios de Sombra. Tentar forçar o segredo impõe Dano de Asfixia e sangramento.", dx: -85, dy: -55, branchId: "censura" },
    { id: "trevas_2_s10", label: "Silêncio Absoluto [Vácuo Tático]", tier: "support", cost: 20, requires: ["trevas_2_b5"], description: "Modificador. Isola som de combate em raio amplo. Canhões e mortes emudecem, impedindo alarmes.", dx: 0, dy: -95, branchId: "censura" },

    { id: "trevas_2_b6", label: "O Domínio do Campo Cego (Intuition Blackout)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Bônus | Custo: 5 PE. Aura 30m anula sentidos e intuição hostis (vidência/telepatia). Furtividades aliadas são absolutas.", dx: 220, dy: -145, branchId: "censura" },
    { id: "trevas_2_s11", label: "Emboscada Contínua [Exploração da Cegueira]", tier: "support", cost: 20, requires: ["trevas_2_b6"], description: "Passiva | Custo: +3 PE. Golpes por flanqueamento/costas causam +2d6 Dano Oculto (alvo carece de instinto).", dx: -85, dy: -55, branchId: "censura" },
    { id: "trevas_2_s12", label: "Ocultar Magia de Cura [Barra de Vida Falsa]", tier: "support", cost: 20, requires: ["trevas_2_b6"], description: "Modificador | Custo: +1 Fio de Sombra. Cura aliada fica camuflada em neblina para enganar táticas inimigas.", dx: 0, dy: -95, branchId: "censura" },

    { id: "trevas_2_b7", label: "Exibição de Segredos (Projection of Secrets)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Principal | Custo: 6 PE + 2 Fios de Sombra. Projeta segredo cósmico. Vontade (DT 4) ou 1 nível de Degradação de Sanidade e Aterrorizado.", dx: 230, dy: 20, branchId: "censura" },
    { id: "trevas_2_s13", label: "Revelar Ponto Fraco [Punição de Trauma]", tier: "support", cost: 20, requires: ["trevas_2_b7"], description: "Modificador. Expõe passado do Chefe, tirando invulnerabilidades e gerando Vulnerabilidade Elemental.", dx: -85, dy: -55, branchId: "censura" },
    { id: "trevas_2_s14", label: "Teatro Fantasma [Apresentação Material]", tier: "support", cost: 20, requires: ["trevas_2_b7"], description: "Modificador. Holograma do trauma ganha densidade física e desfere Dano Físico Extremo.", dx: 0, dy: -95, branchId: "censura" },

    { id: "trevas_2_b8", label: "Supressão Rápida de Alarmes (The Extreme Peace)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Reação ou Passiva | Custo: 0 PE. Apazigua sentinela que ia alertar, removendo fúria e cancelando alarme automaticamente.", dx: 180, dy: -100, branchId: "censura" },
    { id: "trevas_2_s15", label: "Apaziguar Golpes Fatais [Cancelamento Irreverente]", tier: "support", cost: 20, requires: ["trevas_2_b8"], description: "Modificador | Custo: +5 PE. Intercepta Ultimate letal do Boss: ele se desinteressa e aborta feitiço por lassidão divina.", dx: -85, dy: -55, branchId: "censura" },
    { id: "trevas_2_s16", label: "Sono Cúmplice [Apatia Definitiva]", tier: "support", cost: 20, requires: ["trevas_2_b8"], description: "Modificador. Soldados e guardas alertas caem desmaiados em sono profundo na guarita.", dx: 0, dy: -95, branchId: "censura" },

    { id: "trevas_2_b13", label: "A Emboscada Inevitável (Zaratul's Request)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Bônus | Custo: 10 PE + 4 Fios de Sombra. Garante surpresa absoluta. Inimigo não pode se esquivar ou bloquear passivamente.", dx: 150, dy: -50, branchId: "censura" },
    { id: "trevas_2_s25", label: "Surpresa Contagiosa [Obliteração Encadeada]", tier: "support", cost: 20, requires: ["trevas_2_b13"], description: "Modificador | Custo: Nenhum. Quando a Emboscada degolar o alvo, o verniz da Ocultação salta para o próximo aliado que golpear na rodada.", dx: -85, dy: -55, branchId: "censura" },
    { id: "trevas_2_s26", label: "Ocultar a Autoria (Crime Perfeito)", tier: "support", cost: 20, requires: ["trevas_2_b13"], description: "Modificador | Custo: Nenhum. Cegueira de autoria: inimigo não consegue gerar Aggro contra suas tropas.", dx: 0, dy: -95, branchId: "censura" },

    // RAMO 3: A METRÓPOLE DO PESADELO
    { id: "trevas_2_b9", label: "O Pesadelo Metropolitano (Large City Nightmare)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Completa | Custo: 15 PE + 6 Fios de Sombra. Traga capital inteira para dimensão onírica, forçando coma geral.", dx: 170, dy: 145, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s17", label: "Extermínio Onírico Passivo [Carnificina Assíncrona]", tier: "support", cost: 20, requires: ["trevas_2_b9"], description: "Passiva. 32 Espíritos patrulham cidade onírica, eliminando lacaios e baixos níveis sem gastar ações.", dx: -85, dy: -55, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s18", label: "Curar Metrópoles [Purificação em Massa]", tier: "support", cost: 20, requires: ["trevas_2_b9"], description: "Modificador. Cura surtos de loucura, pragas psíquicas ou radiação letal de deidades em toda a metrópole.", dx: 0, dy: -95, branchId: "metropole_pesadelo" },

    { id: "trevas_2_b10", label: "Devoração da Umbra (Umbral Devouring)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Principal | Custo: 12 PE + 3 Fios de Sombra. Mandíbula do Lobo abocanha alvo. Remove do mapa e causa 4d10 Dano Digestão por rodada.", dx: 45, dy: 220, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s19", label: "Predador da Umbra [Assaltos Sombrios Múltiplos]", tier: "support", cost: 20, requires: ["trevas_2_b10"], description: "Ação Livre | Custo: +5 PE. Concede 3 Ações Físicas Extras no turno com Dano Furtivo Máximo.", dx: -85, dy: -55, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s20", label: "Blindagem de Carcaça [Absorção Sombria]", tier: "support", cost: 20, requires: ["trevas_2_b10"], description: "Passiva. Vítima sendo devorada gera escudo de 100 PV Temporários para o conjurador.", dx: 0, dy: -95, branchId: "metropole_pesadelo" },

    { id: "trevas_2_b11", label: "As Teias do Submundo (Umbilical Shadows)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Bônus | Custo: 6 PE. Cabos de sombra laçam alvos in 20m. Paz Terminal: defesas zeram e desiste de reagir.", dx: 110, dy: 300, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s21", label: "Dreno Múltiplo [Bateria Divina]", tier: "support", cost: 20, requires: ["trevas_2_b11"], description: "Modificador. Cada alvo anestesiado drena +10 PV e +2 PE por rodada para o conjurador.", dx: -85, dy: -55, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s22", label: "Esganar no Escuro [A Degola Silenciosa]", tier: "support", cost: 20, requires: ["trevas_2_b11"], description: "Modificador. Cabos decapitam alvos simultaneamente. Impede reações e gatilhos de morte.", dx: 0, dy: -95, branchId: "metropole_pesadelo" },

    { id: "trevas_2_b12", label: "Exibição da Ocultação (Scene Presentation)", tier: "base", cost: 30, requires: ["trevas_2_core"], description: "Ação Principal | Custo: 6 PE. Reintegra dano ou cena apocalíptica ocultada em turnos anteriores num raio de 15m.", dx: 100, dy: 80, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s23", label: "Palco de Horrores [Massacre Psicológico]", tier: "support", cost: 20, requires: ["trevas_2_b12"], description: "Modificador. Projeta massacre histórico ou verdade indizível, causando morte cerebral na escória.", dx: -85, dy: -55, branchId: "metropole_pesadelo" },
    { id: "trevas_2_s24", label: "A Gravação da Morte [Vingança Espelhada]", tier: "support", cost: 20, requires: ["trevas_2_b12"], description: "Modificador. Exibe morte de companheiro e projeta sua dor na alma do Chefe como Dano Espiritual.", dx: 0, dy: -95, branchId: "metropole_pesadelo" }
  ]
};

const SEQ1: Sequence = {
  id: "trevas_1",
  seqNum: 1,
  label: "Cavaleiro do Infortúnio",
  focus: "Mestre da Espada e da Destruição · A Maldição de Nações · A Alma Insone e os Mundos Oníricos",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "trevas_1_core", label: "Cavaleiro do Infortúnio", tier: "core", cost: 0, requires: [], description: "Poder Inato: Azar Absoluto e Banido da Sorte. Condena alvos a sabotagens constantes do destino. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O MESTRE DA ESPADA E DA DESTRUIÇÃO
    { id: "trevas_1_b1", label: "A Espada do Repouso Eterno (Absolute Sword of Darkness)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Principal | Custo: 12 PE + 4 Fios de Sombra. Ataque físico causa 6d10 Dano e anula todos os buffs, passivas e ressurreições do alvo.", dx: -220, dy: -150, branchId: "destruicao" },
    { id: "trevas_1_s1", label: "Corte Exterminador de Luz [Supressão Arcana]", tier: "support", cost: 35, requires: ["trevas_1_b1"], description: "Modificador | Custo: +5 PE. Adjacentes sofrem Cegueira Absoluta e escudos de luz/fogo são extintos.", dx: -85, dy: -55, branchId: "destruicao" },
    { id: "trevas_1_s2", label: "Fissura do Desespero [Degradação de Vontade]", tier: "support", cost: 35, requires: ["trevas_1_b1"], description: "Modificador | Custo: +2 Fios de Sombra. Alvo esvai 1 Ponto de Força de Vontade por rodada de sangramento.", dx: 0, dy: -95, branchId: "destruicao" },

    { id: "trevas_1_b2", label: "O Servo da Escuridão (Return from the Darkness)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Reação Mítica Automática | Custo: 0 PE. Ao cair a 0 PV na noite, ressurge com 50% PV/PE. Gera marcador de Integração.", dx: -130, dy: -230, branchId: "destruicao" },
    { id: "trevas_1_s3", label: "Sacrifício Ectoplasmático [Bode Expiatório]", tier: "support", cost: 35, requires: ["trevas_1_b2"], description: "Modificador | Custo: 15 Fios + 5 Espíritos. Sacrifica almas no renascimento para evitar marcador de Integração.", dx: -85, dy: -55, branchId: "destruicao" },
    { id: "trevas_1_s4", label: "O Retorno Aterrorizante [Ressurreição Ofensiva]", tier: "support", cost: 35, requires: ["trevas_1_b2"], description: "Modificador. Ativa Aura de Horror de pânico total em raio de 30m no local de renascimento.", dx: 0, dy: -95, branchId: "destruicao" },

    { id: "trevas_1_b3", label: "A Vanguarda do Pesadelo (Nightmare Knight Stance)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Bônus | Custo: 10 PE + 2 Fios de Sombra. Armadura concede imunidade física mundana, +1 Ação de Movimento e +1 Ataque Extra no escuro.", dx: -10, dy: -225, branchId: "destruicao" },
    { id: "trevas_1_s5", label: "Colisão Noturna [Impacto de Arremesso]", tier: "support", cost: 35, requires: ["trevas_1_b3"], description: "Modificador | Custo: +4 PE. Colisão de investida aplica Dano Contundente Mítico e joga alvo 10m pelo ar.", dx: -85, dy: -55, branchId: "destruicao" },
    { id: "trevas_1_s6", label: "Aparo do Vazio [Defesa Cinética]", tier: "support", cost: 35, requires: ["trevas_1_b3"], description: "Reação | Custo: +2 Fios de Sombra. Intercepta golpe com Ocultação Pura, anulando 100% da energia cinética.", dx: 0, dy: -95, branchId: "destruicao" },

    { id: "trevas_1_b4", label: "Comandante dos Mortos Incontáveis (Supreme Spirit Control)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Principal | Custo: 15 PE. Controla espíritos em 10km. Tenentes Seq 3- adversários traem mestre se Ocultismo vencer.", dx: -170, dy: -80, branchId: "destruicao" },
    { id: "trevas_1_s7", label: "Exército Etéreo [Invocação de Cerco]", tier: "support", cost: 35, requires: ["trevas_1_b4"], description: "Modificador | Custo: +5 Fios de Sombra. Invoca 5 Espectros Semideuses por 3 rodadas como falange.", dx: -85, dy: -55, branchId: "destruicao" },
    { id: "trevas_1_s8", label: "O Comando Pelo Transe [Usurpação Pacífica]", tier: "support", cost: 35, requires: ["trevas_1_b4"], description: "Modificador. Adormece tropas inimigas, dissolvendo laço com o mestre original deles. Acordam leais a você.", dx: 0, dy: -95, branchId: "destruicao" },

    // RAMO 2: A MALDIÇÃO DE NAÇÕES
    { id: "trevas_1_b5", label: "O Veredito do Azar Cósmico (National-Scale Misfortune)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ritual Contínuo | Custo: 30 PE + 15 Fios de Sombra. Corrói nação inimiga. Exércitos dela lutam sob Desvantagem Constante.", dx: 120, dy: -210, branchId: "maldicao" },
    { id: "trevas_1_s9", label: "O Declínio Terrestre [Desastres Naturais]", tier: "support", cost: 35, requires: ["trevas_1_b5"], description: "Modificador | Custo: +8 PE. Maldição provoca raios e terremotos na arena, gerando Dano de Natureza em Área.", dx: -85, dy: -55, branchId: "maldicao" },
    { id: "trevas_1_s10", label: "Ruína de Recurso [Sabotagem Mística]", tier: "support", cost: 35, requires: ["trevas_1_b5"], description: "Passiva. Poções e itens mágicos dos inimigos engasgam, reagem com defeito ou vertem venenos por acidente.", dx: 0, dy: -95, branchId: "maldicao" },

    { id: "trevas_1_b6", label: "Supressão do Destino (Anti-Fate Domain)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Bônus | Custo: 10 PE + 4 Fios de Sombra. Domínio 50m anula acertos automáticos e probabilidade. Transforma vantagens em rolagens secas.", dx: 220, dy: -145, branchId: "maldicao" },
    { id: "trevas_1_s11", label: "A Queda da Inevitabilidade [Negação Divina]", tier: "support", cost: 35, requires: ["trevas_1_b6"], description: "Passiva. Magias absolutas de tempo e édito infalível de Entidades Exteriores falham no domínio.", dx: -85, dy: -55, branchId: "maldicao" },
    { id: "trevas_1_s12", label: "Feedback de Paradoxo [Retaliação Cármica]", tier: "support", cost: 35, requires: ["trevas_1_b6"], description: "Reação | Custo: +5 PE. Forçar boa sorte no domínio causa Falha Crítica Automática (1) e Dano Psíquico.", dx: 0, dy: -95, branchId: "maldicao" },

    { id: "trevas_1_b7", label: "A Lei de Murphy (Aura of Chaos Accidents)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Principal Sustentada | Custo: 8 PE. Inimigos rolam 1d6 ao conjurar: 1-3 faz golpe falhar e atingir a si mesmos/aliados.", dx: 230, dy: 20, branchId: "maldicao" },
    { id: "trevas_1_s13", label: "Morte Acidental [Execução Cômica e Fatal]", tier: "support", cost: 35, requires: ["trevas_1_b7"], description: "Modificador. Lacaios de vida baixa sofrem escorregões bizarros e morrem sem ataque direto.", dx: -85, dy: -55, branchId: "maldicao" },
    { id: "trevas_1_s14", label: "O Gatilho do Caos Coletivo [Evasão Amaldiçoada]", tier: "support", cost: 35, requires: ["trevas_1_b7"], description: "Modificador | Custo: +3 Fios de Sombra. Evasões e bloqueios hostis têm margem de Falha Crítica ampliada.", dx: 0, dy: -95, branchId: "maldicao" },

    { id: "trevas_1_b8", label: "Absorber a Sorte (Misfortune Inversion)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Reação Especial | Custo: 12 PE. Transforma acerto crítico inimigo em golpe normal e garante crítico no seu próximo ataque.", dx: 180, dy: -100, branchId: "maldicao" },
    { id: "trevas_1_s15", label: "Vácuo Providencial [Tank Absoluto]", tier: "support", cost: 35, requires: ["trevas_1_b8"], description: "Modificador | Custo: +4 PE. Converte probabilidade anulada em campo de força de absorção igual ao dano do crítico.", dx: -85, dy: -55, branchId: "maldicao" },
    { id: "trevas_1_s16", label: "Fio de Azar [Transferência de Maldição]", tier: "support", cost: 35, requires: ["trevas_1_b8"], description: "Ação Livre | Custo: +3 Fios de Sombra. Remove azar/debuff de aliado e transfere contra deidade inimiga.", dx: 0, dy: -95, branchId: "maldicao" },

    // RAMO 3: A ALMA INSONE E OS MUNDOS ONÍRICOS
    { id: "trevas_1_b9", label: "O Pesadelo Quilométrico (1000m Dream Invasion)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Completa | Custo: 15 PE + 5 Fios de Sombra. Invasão onírica a 1000m. Acampamento/cidade inteira cai em pesadelo coletivo.", dx: 170, dy: 145, branchId: "onirico" },
    { id: "trevas_1_s17", label: "Matrix Controlada (Overdose Psicológica)", tier: "support", cost: 35, requires: ["trevas_1_b9"], description: "Modificador. Altera sonho para que tropas ataquem seu próprio general, matando-o na realidade.", dx: -85, dy: -55, branchId: "onirico" },
    { id: "trevas_1_s18", label: "Sincronização Sádica", tier: "support", cost: 35, requires: ["trevas_1_b9"], description: "Modificador | Custo: +5 PE. Ao acordar, alvos sofrem Dano de Sanidade Permanente e Atordoado por 2 rodadas.", dx: 0, dy: -95, branchId: "onirico" },

    { id: "trevas_1_b10", label: "O Réquiem Pacífico e Corrosivo (Qualitative Requiem)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Principal | Custo: 10 PE + 4 Fios de Sombra. Notas silenciadoras impõem paz e torpor compulsório, purgando ira e medo.", dx: 45, dy: 220, branchId: "onirico" },
    { id: "trevas_1_s19", label: "Silenciar a Rebeldia", tier: "support", cost: 35, requires: ["trevas_1_b10"], description: "Modificador | Custo: +4 PE. Deidades/Anjos sofrem Desvantagem extrema em sanidade para manterem pálpebras abertas.", dx: -85, dy: -55, branchId: "onirico" },
    { id: "trevas_1_s20", label: "O Apagar da Existência", tier: "support", cost: 35, requires: ["trevas_1_b10"], description: "Modificador | Custo: +4 Fios de Sombra. Fantasmas, abominações e mortos-vivos na área desintegram instantaneamente.", dx: 0, dy: -95, branchId: "onirico" },

    { id: "trevas_1_b11", label: "Sinergia Noturna Perfeita (Nocturnality Supreme)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Passiva | Custo: 0 PE. Ataques somam +2d10 Dano Base e regeneração recupera +5 PE por turno na noite/domínios.", dx: 110, dy: 300, branchId: "onirico" },
    { id: "trevas_1_s21", label: "Canibalizar a Luz", tier: "support", cost: 35, requires: ["trevas_1_b11"], description: "Reação | Custo: +2 Fios de Sombra. Macula e engole auras solares, reduzindo 70% de seu dano no ato da ignição.", dx: -85, dy: -55, branchId: "onirico" },
    { id: "trevas_1_s22", label: "Recuperação do Breu", tier: "support", cost: 35, requires: ["trevas_1_b11"], description: "Passiva. Sob vida crítica (<20%), sombras engolem o conjurador, curando 40% do PV e dando invisibilidade por 1r.", dx: 0, dy: -95, branchId: "onirico" },

    { id: "trevas_1_b12", label: "Domínio dos Tentáculos e Sombras (Hair/Tentacle Overlord)", tier: "base", cost: 50, requires: ["trevas_1_core"], description: "Ação Bônus | Custo: 8 PE + 2 Fios de Sombra. Tentáculos e fios laçam alvos em 30m. Causa dreno de frio e condições Estrangulado e Hipnotizado.", dx: 100, dy: 80, branchId: "onirico" },
    { id: "trevas_1_s23", label: "Marionete Obscura", tier: "support", cost: 35, requires: ["trevas_1_b12"], description: "Modificador | Custo: +4 PE. Costura fios na medula do alvo adormecido, comandando-o por 1d3 rodadas.", dx: -85, dy: -55, branchId: "onirico" },
    { id: "trevas_1_s24", label: "O Manto Impenetrável", tier: "support", cost: 35, requires: ["trevas_1_b12"], description: "Passiva. Filamentos de sombra tecem escudo que desintegra passivamente qualquer balística hostil.", dx: 0, dy: -95, branchId: "onirico" }
  ]
};

export const darknessSequences: Sequence[] = [
  // ── SEQ 9: O INSONE ────────────────────────────────────────────────────────────────
  {
    id: "trevas_9", seqNum: 9,
    label: "O Insone",
    focus: "A Vigília Eterna",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"trevas_9_core", label:"O Núcleo da Noite", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // RAMO 1: O PREDADOR DA VIGÍLIA
      { id:"trevas_9_r1_1", label:"Adrenalina Noturna", tier:"base", cost: 15, requires:["trevas_9_core"],
        description:"Buff físico em penumbra/noite. +2 Dados em Força/Destreza.", dx: -220, dy: -150, branchId: "r1" },
      { id:"trevas_9_r1_1_1", label:"Reflexos do Morcego", tier:"support", cost: 10, requires:["trevas_9_r1_1"],
        description:"Imunidade a ataques surpresa; vantagem em esquiva.", dx: -85, dy: -55, branchId: "r1" },
      { id:"trevas_9_r1_1_2", label:"Golpe do Desperto", tier:"support", cost: 10, requires:["trevas_9_r1_1"],
        description:"Punição a alvos lentos; rola dano duas vezes.", dx: 0, dy: -95, branchId: "r1" },

      { id:"trevas_9_r1_2", label:"Furtividade Umbral", tier:"base", cost: 15, requires:["trevas_9_core"],
        description:"Funde-se a sombras (+3 Dados em Furtividade).", dx: -130, dy: -230, branchId: "r1" },
      { id:"trevas_9_r1_2_1", label:"Passos de Fantasma", tier:"support", cost: 10, requires:["trevas_9_r1_2"],
        description:"Ignora armadilhas de pressão; silêncio total.", dx: -85, dy: -55, branchId: "r1" },
      { id:"trevas_9_r1_2_2", label:"Emboscada do Véu", tier:"support", cost: 10, requires:["trevas_9_r1_2"],
        description:"Gaste 1 Fio: +1d6 Dano de Frio; não revela posição.", dx: 0, dy: -95, branchId: "r1" },

      // RAMO 2: O GUARDIÃO DO LIMIAR
      { id:"trevas_9_r2_1", label:"Visão Espiritual Bruta", tier:"base", cost: 15, requires:["trevas_9_core"],
        description:"Vê espíritos e auras de Artefatos em cinza brilhante.", dx: -10, dy: -225, branchId: "r2" },
      { id:"trevas_9_r2_1_1", label:"Faro Ectoplasmático", tier:"support", cost: 10, requires:["trevas_9_r2_1"],
        description:"+2 Dados para rastrear magia/Beyonders (até 1h).", dx: -85, dy: -55, branchId: "r2" },
      { id:"trevas_9_r2_1_2", label:"Olhar do Cadáver", tier:"support", cost: 10, requires:["trevas_9_r2_1"],
        description:"Olhos de trevas; +2 Dados em Intimidação; força verdade.", dx: 0, dy: -95, branchId: "r2" },

      { id:"trevas_9_r2_2", label:"Rito da Vigília", tier:"base", cost: 15, requires:["trevas_9_core"],
        description:"Consagra área; alarme silencioso contra hostis.", dx: 120, dy: -210, branchId: "r2" },
      { id:"trevas_9_r2_2_1", label:"Fogo Frio", tier:"support", cost: 10, requires:["trevas_9_r2_2"],
        description:"1d8 Dano Frio e perda de Movimento em invasores espirituais.", dx: -85, dy: -55, branchId: "r2" },
      { id:"trevas_9_r2_2_2", label:"Ritual Apressado", tier:"support", cost: 10, requires:["trevas_9_r2_2"],
        description:"Pode conjurar o Rito como Ação Completa em combate.", dx: 0, dy: -95, branchId: "r2" },

      // RAMO 3: O TECELÃO INICIANTE
      { id:"trevas_9_r3_1", label:"Extinguir a Luz", tier:"base", cost: 15, requires:["trevas_9_core"],
        description:"Apaga fonte de luz (15m); gera 1 Fio de Sombra.", dx: 220, dy: -145, branchId: "r3" },
      { id:"trevas_9_r3_1_1", label:"Sombra Expansiva", tier:"support", cost: 10, requires:["trevas_9_r3_1"],
        description:"Vácuo gera trevas mágica (3m) que cega inimigos.", dx: -85, dy: -55, branchId: "r3" },
      { id:"trevas_9_r3_1_2", label:"Choque Térmico", tier:"support", cost: 10, requires:["trevas_9_r3_1"],
        description:"1d4 Dano Frio e -1 Dado em ataques a alvos perto da luz.", dx: 0, dy: -95, branchId: "r3" },

      { id:"trevas_9_r3_2", label:"O Sussurro da Insônia", tier:"base", cost: 15, requires:["trevas_9_core"],
        description:"Sussurro paranoico (5m); alvo fica Amedrontado.", dx: 230, dy: 20, branchId: "r3" },
      { id:"trevas_9_r3_2_1", label:"Eco do Pesadelo", tier:"support", cost: 10, requires:["trevas_9_r3_2"],
        description:"Gaste 1 Fio: 1d8 Dano Psíquico; recupera Fio se falhar.", dx: -85, dy: -55, branchId: "r3" },
      { id:"trevas_9_r3_2_2", label:"Insônia Infecciosa", tier:"support", cost: 10, requires:["trevas_9_r3_2"],
        description:"Cancela ações que exigem concentração ou preparação.", dx: 0, dy: -95, branchId: "r3" }
    ],
  },

  // ── SEQ 8: O POETA DA MEIA-NOITE ──────────────────────────────────────────────────
  {
    id: "trevas_8", seqNum: 8,
    label: "O Poeta da Meia-Noite",
    focus: "O Réquiem do Vigilante",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"trevas_8_core", label:"O Réquiem", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Escolha um Nodo Base gratuito.", dx: 0, dy: 0, branchId: "core" },

      // RAMO 1: O CANTOR DO BERÇO
      { id:"trevas_8_r1_1", label:"Canção de Ninar", tier:"base", cost: 15, requires:["trevas_8_core"],
        description:"Ouve ressonância anímica; alvos caem em sono profundo.", dx: -220, dy: -150, branchId: "r1" },
      { id:"trevas_8_r1_1_1", label:"Pesadelo Entrelaçado", tier:"support", cost: 10, requires:["trevas_8_r1_1"],
        description:"Sono Pesado: Dano dobrado para acordar; Crítico Automático.", dx: -85, dy: -55, branchId: "r1" },
      { id:"trevas_8_r1_1_2", label:"Sonambulismo Poético", tier:"support", cost: 10, requires:["trevas_8_r1_1"],
        description:"Gaste 1 Fio: Comando simples executado como sonâmbulo.", dx: 0, dy: -95, branchId: "r1" },

      { id:"trevas_8_r1_2", label:"Poema da Tranquilidade", tier:"base", cost: 15, requires:["trevas_8_core"],
        description:"Purga Fúria/Pânico/Confusão. Revela naturezas míticas.", dx: -130, dy: -230, branchId: "r1" },
      { id:"trevas_8_r1_2_1", label:"Serenidade Gélida", tier:"support", cost: 10, requires:["trevas_8_r1_2"],
        description:"Imunidade a Dano Psíquico (Sanidade) por 1 rodada.", dx: -85, dy: -55, branchId: "r1" },
      { id:"trevas_8_r1_2_2", label:"O Véu do Descanso", tier:"support", cost: 10, requires:["trevas_8_r1_2"],
        description:"Gaste 1 Fio: Concede Mortalha gratuita a aliado purificado.", dx: 0, dy: -95, branchId: "r1" },

      // RAMO 2: O RÉQUIEM DA DESOLAÇÃO
      { id:"trevas_8_r2_1", label:"Versos da Apatia", tier:"base", cost: 15, requires:["trevas_8_core"],
        description:"Drena desejo de existir. Alvos perdem Ação Principal.", dx: -10, dy: -225, branchId: "r2" },
      { id:"trevas_8_r2_1_1", label:"Braços Pesados", tier:"support", cost: 10, requires:["trevas_8_r2_1"],
        description:"Inimigos deixam cair armas espontaneamente fôlego.", dx: -85, dy: -55, branchId: "r2" },
      { id:"trevas_8_r2_1_2", label:"Degradação Contínua", tier:"support", cost: 10, requires:["trevas_8_r2_1"],
        description:"Reduz Armadura (Absorção) em 1 ponto em cada acerto.", dx: 0, dy: -95, branchId: "r2" },

      { id:"trevas_8_r2_2", label:"Estrofes de Pavor", tier:"base", cost: 15, requires:["trevas_8_core"],
        description:"1d8 Dano Psíquico e Amedrontado por 3 rodadas.", dx: 120, dy: -210, branchId: "r2" },
      { id:"trevas_8_r2_2_1", label:"Terror Paralisante", tier:"support", cost: 10, requires:["trevas_8_r2_2"],
        description:"Se falhar por 2+, alvo fica Imobilizado de terror.", dx: -85, dy: -55, branchId: "r2" },
      { id:"trevas_8_r2_2_2", label:"Epidemia Noturna", tier:"support", cost: 10, requires:["trevas_8_r2_2"],
        description:"Ativa Terror Contagioso gratuitamente para adjacentes.", dx: 0, dy: -95, branchId: "r2" },

      // RAMO 3: O DANÇARINO DO BREU
      { id:"trevas_8_r3_1", label:"Balística Silenciosa", tier:"base", cost: 15, requires:["trevas_8_core"],
        description:"Disparo silenciado e sem clarão; ignora reações auditivas.", dx: 220, dy: -145, branchId: "r3" },
      { id:"trevas_8_r3_1_1", label:"Tiro do Caçador Cego", tier:"support", cost: 10, requires:["trevas_8_r3_1"],
        description:"Ignora Armadura se alvo estiver sob Sono ou Cego.", dx: -85, dy: -55, branchId: "r3" },
      { id:"trevas_8_r3_1_2", label:"Recarga Fantasma", tier:"support", cost: 10, requires:["trevas_8_r3_1"],
        description:"Ação Livre para recarregar ou trocar armas (ignora Lenta).", dx: 0, dy: -95, branchId: "r3" },

      { id:"trevas_8_r3_2", label:"Passo do Gárgula", tier:"base", cost: 15, requires:["trevas_8_core"],
        description:"Escala paredes e tetos; move-se grudado a superfícies.", dx: 230, dy: 20, branchId: "r3" },
      { id:"trevas_8_r3_2_1", label:"Morte Vinda de Cima", tier:"support", cost: 10, requires:["trevas_8_r3_2"],
        description:"Salto elevado em inimigo: sem dano queda; +Brutal.", dx: -85, dy: -55, branchId: "r3" },
      { id:"trevas_8_r3_2_2", label:"Abdução Sombria", tier:"support", cost: 10, requires:["trevas_8_r3_2"],
        description:"Gaste 1 Fio: Ocultar Ação no abate vertical imediato.", dx: 0, dy: -95, branchId: "r1" }
    ],
  },

  // ── SEQ 7: O PESADELO ──────────────────────────────────────────────────────────────
  {
    id: "trevas_7", seqNum: 7,
    label: "O Pesadelo",
    focus: "O Horror Acordado",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"trevas_7_core", label:"O Pesadelo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Escolha um Nodo Base gratuito.", dx: 0, dy: 0, branchId: "core" },

      // RAMO 1: O ARQUITETO DO TERROR
      { id:"trevas_7_r1_1", label:"Invasão Onírica", tier:"base", cost: 15, requires:["trevas_7_core"],
        description:"Sono massivo (100m). Invade sonho de alvo (corpo inerte).", dx: -220, dy: -150, branchId: "r1" },
      { id:"trevas_7_r1_1_1", label:"Arrasto Violento", tier:"support", cost: 10, requires:["trevas_7_r1_1"],
        description:"Ação Principal em combate p/ abduzir mente de 1 alvo.", dx: -85, dy: -55, branchId: "r1" },
      { id:"trevas_7_r1_1_2", label:"Torpor Persistente", tier:"support", cost: 10, requires:["trevas_7_r1_1"],
        description:"DT 5 (Mítico) p/ resistir. Se passar, fica Lento.", dx: 0, dy: -95, branchId: "r1" },

      { id:"trevas_7_r1_2", label:"Moldar Pesadelos", tier:"base", cost: 15, requires:["trevas_7_core"],
        description:"Controla sonho; inflige 2d8 Dano Psíquico p/ rodada.", dx: -130, dy: -230, branchId: "r1" },
      { id:"trevas_7_r1_2_1", label:"Extração de Trauma", tier:"support", cost: 10, requires:["trevas_7_r1_2"],
        description:"Força revelação de fraqueza/segredo sem percepção do alvo.", dx: -85, dy: -55, branchId: "r1" },
      { id:"trevas_7_r1_2_2", label:"Reflexo do Tormento", tier:"support", cost: 10, requires:["trevas_7_r1_2"],
        description:"Gaste 1 Fio: Dano Psíquico no sonho gera 1d8 Dano Letal físico.", dx: 0, dy: -95, branchId: "r1" },

      // RAMO 2: A ABERRAÇÃO DA MEIA-NOITE
      { id:"trevas_7_r2_1", label:"Membros de Pesadelo", tier:"base", cost: 15, requires:["trevas_7_core"],
        description:"Cria 4 tentáculos pretos. +1 Ataque Extra (1d8+Instinto).", dx: -10, dy: -225, branchId: "r2" },
      { id:"trevas_7_r2_1_1", label:"Chicotes de Gelo Sombrio", tier:"support", cost: 10, requires:["trevas_7_r2_1"],
        description:"Dano Frio e Sangramento Degenerativo (sem cura por 1 rod).", dx: -85, dy: -55, branchId: "r2" },
      { id:"trevas_7_r2_1_2", label:"Postura da Aranha", tier:"support", cost: 10, requires:["trevas_7_r2_1"],
        description:"+3m Deslocamento; escala tetos segurando armas de 2 mãos.", dx: 0, dy: -95, branchId: "r2" },

      { id:"trevas_7_r2_2", label:"Abraço do Horror", tier:"base", cost: 15, requires:["trevas_7_core"],
        description:"Agarra 3m. Esmaga (dano auto=Força) por turno.", dx: 120, dy: -210, branchId: "r2" },
      { id:"trevas_7_r2_2_1", label:"Casulo de Escuridão", tier:"support", cost: 10, requires:["trevas_7_r2_2"],
        description:"Alvo agarrado fica Cego e Silenciado.", dx: -85, dy: -55, branchId: "r2" },
      { id:"trevas_7_r2_2_2", label:"Parasitismo Vital", tier:"support", cost: 10, requires:["trevas_7_r2_2"],
        description:"Gaste 1 Fio: Recupera PV igual ao dano de esmagamento.", dx: 0, dy: -95, branchId: "r2" },

      // RAMO 3: O FANTASMA DA VIGÍLIA
      { id:"trevas_7_r3_1", label:"O Cântico do Vácuo", tier:"base", cost: 15, requires:["trevas_7_core"],
        description:"Poemas onipresentes e indetectáveis. Não quebra Furtividade.", dx: 220, dy: -145, branchId: "r3" },
      { id:"trevas_7_r3_1_1", label:"Frequência do Abismo", tier:"support", cost: 10, requires:["trevas_7_r3_1"],
        description:"Dificuldade de ritos e poemas aumenta em +1 (DT 4).", dx: -85, dy: -55, branchId: "r3" },
      { id:"trevas_7_r3_1_2", label:"Acústica Direcionada", tier:"support", cost: 10, requires:["trevas_7_r3_1"],
        description:"Comprime som em feixe; alvo testa com Desvantagem.", dx: 0, dy: -95, branchId: "r3" },

      { id:"trevas_7_r3_2", label:"Projeção de Combate", tier:"base", cost: 15, requires:["trevas_7_core"],
        description:"Projeta alma em combate (15m, voa, atravessa paredes).", dx: 230, dy: 20, branchId: "r3" },
      { id:"trevas_7_r3_2_1", label:"Assassino Intangível", tier:"support", cost: 10, requires:["trevas_7_r3_2"],
        description:"Projeção ataca c/ Membros de Pesadelo ignorando Armadura.", dx: -85, dy: -55, branchId: "r3" },
      { id:"trevas_7_r3_2_2", label:"Retorno Defensivo", tier:"support", cost: 10, requires:["trevas_7_r3_2"],
        description:"Reação: Puxa alma instantaneamente p/ corpo (+3 Defesa).", dx: 0, dy: -95, branchId: "r3" }
    ],
  },
  SEQ6,
  SEQ5,
  SEQ4,
  SEQ3,
  SEQ2,
  SEQ1
];

export const darknessKeystones: Keystone[] = [
  // SEQ 9
  { id: "trevas_key1", label: "O Soberano da Meia-Noite", cost: 20,
    requires: ["trevas_9_r1_1", "trevas_9_r1_2"],
    description: "Vigília Suprema. Adrenalina custo 0 e ilimitada no breu total." },
  { id: "trevas_key2", label: "A Mente que Nunca Desliga", cost: 20,
    requires: ["trevas_9_r2_1", "trevas_9_r2_2"],
    description: "Imunidade a Sono e Transe. Pode usar PV em vez de PE em ritos." },
  { id: "trevas_key3", label: "A Cortina Cai", cost: 20,
    requires: ["trevas_9_r3_1", "trevas_9_r3_2"],
    description: "Apagão Massivo (20m). Gera 3 Fios; Mortalha coletiva ativada." },

  // SEQ 8
  { id: "trevas_key4", label: "A Plateia Cativa", cost: 20,
    requires: ["trevas_8_r1_1", "trevas_8_r1_2"],
    description: "Gera 2 Fios se 2+ alvos dormirem ou Tranquilidade curar." },
  { id: "trevas_key5", label: "A Sinfonia da Morte Irrevogável", cost: 20,
    requires: ["trevas_8_r2_1", "trevas_8_r2_2"],
    description: "Alvos sob Réquiem não recebem cura/buffs (são dissipados)." },
  { id: "trevas_key6", label: "A Última Estrofe", cost: 20,
    requires: ["trevas_8_r3_1", "trevas_8_r3_2"],
    description: "Canto e Tiro fundidos. Use Ação Principal p/ Poema e Bônus p/ Atirar." },

  // SEQ 7
  { id: "trevas_key7", label: "O Bicho-Papão", cost: 20,
    requires: ["trevas_7_r1_1", "trevas_7_r1_2"],
    description: "Morte cerebral se PV/San cair a 0 no sonho. Recarrega Fios." },
  { id: "trevas_key8", label: "Besta de Múltiplos Braços", cost: 20,
    requires: ["trevas_7_r2_1", "trevas_7_r2_2"],
    description: "+3 Armadura (Absorção) física; Reação p/ Retaliação auto." },
  { id: "trevas_key9", label: "O Sonho que Caminha", cost: 20,
    requires: ["trevas_7_r3_2", "trevas_7_r3_1"],
    description: "Controla corpo e projeção simultaneamente. +1 Ação Principal." },

  // SEQ 6
  { id: "trevas_key10", label: "O Maestro do Caos e da Paz", cost: 20,
    requires: ["trevas_6_b1", "trevas_6_b4"],
    description: "A Guilhotina de Sentimentos. Gaste 10 PE e 2 Fios. No mesmo turno, usa Réquiem no Curandeiro (Paralisado) e Agitação no Tank (Fogo Amigo). Tank acerta Crítico Automático no Curandeiro." },
  { id: "trevas_key11", label: "O Sniper de Pesadelos", cost: 20,
    requires: ["trevas_6_b7", "trevas_7_r1_2"],
    description: "O Assassinato Limpo. Alvo a 150m. Gaste 12 PE e 4 Fios. Comprime todo Dano Psíquico de 3 rodadas em um ataque mental instantâneo. Ejetado sem retaliações." },
  { id: "trevas_key12", label: "A Canção da Morte Submersa", cost: 20,
    requires: ["trevas_6_b3", "trevas_9_r3_1", "trevas_9_r1_2"],
    description: "O Coral Silencioso. Gaste 3 Fios. Ativa Aura de Letargia mantendo Furtividade Umbral (Invisível). Alvos dormem sem ver o cantor." },
  { id: "trevas_key13", label: "A Mente do Soberano", cost: 20,
    requires: ["trevas_6_b2", "trevas_6_b8"],
    description: "A Terapia Fantasma. Gaste 3 Fios. Instala selo na armadura aliada. Se sofrer dano psíquico/controle mental, cura-se com Terapia sozinho (0 ações)." },

  // SEQ 4
  { id: "trevas_key14", label: "O Conto de Fadas Letal", cost: 40,
    requires: ["trevas_4_b9", "trevas_4_b6"],
    description: "O Engodo do Sonho Perfeito. Custando 15 PE e 6 Fios, o Cerco abduz o Chefe e transmuta cenário em Éden Absoluto. Defesa cai para Zero e aliada finaliza o corte sereno." },
  { id: "trevas_key15", label: "O Buraco Negro Kármico", cost: 40,
    requires: ["trevas_4_b3", "trevas_4_b4"],
    description: "A Bomba de Infortúnio. Custando 10 PE e 5 Fios, por 2 rodadas retém e oculta flagelos destinados a perfurar o grupo. No Turno 3, despeja tudo de uma vez contra o monarca." },
  { id: "trevas_key16", label: "A Noite que Devora Deuses", cost: 40,
    requires: ["trevas_4_b1", "trevas_4_b2", "trevas_4_b10"],
    description: "O Eclipse Supremo. Antecipando magia apocalíptica inimiga, o Domínio anula o brilho e ingere o ataque, distribuindo essa energia térmica e fria em 32 mísseis espíritos." },
  { id: "trevas_key17", label: "A Mortalha do Mundo", cost: 40,
    requires: ["trevas_4_core", "trevas_4_b1"],
    description: "The Void Battle. Liquidando a totalidade das reservas, você oculta o combate. A luta cessa da percepção global; guardas e oráculos de deidades visualizam pastos pacíficos." },
  { id: "trevas_key18", label: "A Cortina da Identidade Morta", cost: 40,
    requires: ["trevas_4_b12", "trevas_4_b10", "trevas_9_r1_2"],
    description: "O Clone Fantasma. Gaste 10 PE e 4 Fios. Espírito assume sua silhueta majestosa coberto por Névoa da Falsa Forma. Clone ataca e desmascara sua essência Banshee com Dano Mítico." },
  { id: "trevas_key19", label: "O Tribunal da Noite Ancestral", cost: 40,
    requires: ["trevas_4_b1", "trevas_4_b11"],
    description: "O Domínio Híbrido. Exigindo 15 PE e 6 Fios, o Domínio de 50m funde leis de punição física do deus correlato, criando um inferno claustrofóbico de dano que dilacera resistências." },

  // SEQ 3
  { id: "trevas_key20", label: "O Alvorecer do Fim", cost: 40,
    requires: ["trevas_3_b2", "trevas_9_r3_1", "trevas_3_b3"],
    description: "A Extinção da Realidade. Gaste 15 PE e 6 Fios. Lâmina Rúnica apaga fontes de luz em 40m. Estruturas, golens e legiões Seq 4- são deletados da realidade em vácuo total." },
  { id: "trevas_key21", label: "A Redoma da Corrupção Onírica", cost: 40,
    requires: ["trevas_3_b5", "trevas_6_b7", "trevas_3_b6"],
    description: "O Inception de Massa. Gaste 20 PE e 8 Fios. Traga até 200 alvos para o Mundo do Pesadelo e blindagem impede deuses de os acordar. Sua party fica livre no plano físico para abatê-los." },
  { id: "trevas_key22", label: "A Hecatombe da Invasão Fatal", cost: 40,
    requires: ["trevas_3_b8", "trevas_6_b4"],
    description: "O Câncer da Sanidade. Rito de 12 PE e 5 Fios. Semeia Agitação Espiritual profunda na mente do Chefe. Vítima sofre Mutação Monstruosa e foca-se em estraçalhar seus próprios aliados." },
  { id: "trevas_key23", label: "O Réquiem Metropolitano Absoluto", cost: 40,
    requires: ["trevas_3_b7", "trevas_6_b1"],
    description: "A Canção da Paz da Morte. Gaste 20 PE e 10 Fios. Poesia funesta faz zumbis, fantasmas e invocações derreterem em poeira. Civis e patrulhas dormem por 24 horas." },
  { id: "trevas_key24", label: "A Epifania da Loucura", cost: 40,
    requires: ["trevas_3_b4", "trevas_3_b8"],
    description: "Morte de Susto. Gaste 10 PE e 4 Fios. Alvos Seq 5- (ou chefes <20% PV) testam Vigor ou sofrem parada cardíaca fulminante. Sobreviventes sofrem Mutação Aberrante grotesca." },
  { id: "trevas_key25", label: "O Dilúvio Onírico", cost: 40,
    requires: ["trevas_3_b2", "trevas_3_b5"],
    description: "A Maré do Pesadelo. Gaste 15 PE e 6 Fios. Engole a província no Mundo do Pesadelo e faz jorrar a Maré da Noite no sonho. Cascas físicas nas ruas viram cinzas e somem para sempre." },

  // SEQ 2
  { id: "trevas_key26", label: "O Apagamento da Causalidade", cost: 40,
    requires: ["trevas_2_b1", "trevas_9_r3_1", "trevas_2_s1"],
    description: "O Counter-Spell Definitivo. Gaste 15 PE e 8 Fios. Quando inimigo ativa gatilho de morte, cura 100% ou invoca deidade, você apaga a ação da cronologia, anulando o turno." },
  { id: "trevas_key27", label: "A Arena das Sombras Neutras", cost: 40,
    requires: ["trevas_2_b2", "trevas_2_b5", "trevas_2_b6"],
    description: "O Duelo Oculto. Gaste 20 PE e 6 Fios. Encapsula apenas você e o Boss no Mundo Oculto. Campo Cego cega sentidos e intuição dele, permitindo fuzilamento a curta distância no breu." },
  { id: "trevas_key28", label: "O Massacre Metropolitano Silencioso", cost: 40,
    requires: ["trevas_2_b9", "trevas_3_b8", "trevas_4_core"],
    description: "The Dream Erasure. Gaste 25 PE e 10 Fios. Encadeia metrópole sob Invasão Fatal e Ocultação. Pelotões a quilômetros sofrem morte cerebral simultânea sem emitir alarmes." },
  { id: "trevas_key29", label: "O Gênese dos Fantasmas", cost: 40,
    requires: ["trevas_2_b10", "trevas_4_b10"],
    description: "A Alcateia do Lobo Oculto. Transmutado em Lobo Demoníaco, expele 32 Espíritos que ocultam presença em seus pelos, concedendo +32 Ataques Bônus de Dano Espiritual Massivo." },
  { id: "trevas_key30", label: "A Zona Zero do Mestre de Jogo", cost: 40,
    requires: ["trevas_2_b2", "trevas_2_b13", "trevas_4_core"],
    description: "O Blackout do RPG. Gaste 15 PE e 8 Fios. Cria abóbada ao redor do Boss impondo Cegueira Absoluta por 2 rodadas. Ele perde coordenadas e apanha do escuro sem saber quem bate." },
  { id: "trevas_key31", label: "A Apoteose do Lobo Demoníaco", cost: 40,
    requires: ["trevas_2_b10", "trevas_2_s1", "trevas_4_b4"],
    description: "O Engolidor de Sóis. Gaste 20 PE e todos os Fios. Em forma de Lobo, engole Supernova ou Raio Sagrado. Garante 100% de Imunidade a esse elemento e adiciona Dano Solar em seus botes." },

  // SEQ 1
  { id: "trevas_key32", label: "A Ceifa da Noite Sem Fim", cost: 65,
    requires: ["trevas_1_b1", "trevas_4_b1", "trevas_1_b11"],
    description: "A Execução Absoluta. Ativado o Domínio, consome 20 PE e 10 Fios. Espada das Trevas ganha Vantagem Crítica Ilimitada e causa 10d10 Dano Cortante. Executa se alvo cair abaixo de 30% PV." },
  { id: "trevas_key33", label: "A Depressão do Panteão", cost: 65,
    requires: ["trevas_1_b10", "trevas_8_r2_1"],
    description: "O Combate Pacifista Letal. Gaste 15 PE e 8 Fios. Sonata faz deidade e exército inimigos renunciarem às armas e deitarem na terra. Party chacinada os alvos sem sofrer reações." },
  { id: "trevas_key34", label: "O Infarto do Céu", cost: 65,
    requires: ["trevas_1_b9", "trevas_3_b8"],
    description: "O Pesadelo Nacional de 1000m. Gaste 20 PE e 10 Fios. Invasão onírica em 1km impõe pânico de Morte por Susto. Infarto místico aniquila batalhões enquanto dormem na masmorra." },
  { id: "trevas_key35", label: "A Roleta Russsa Amaldiçoada", cost: 65,
    requires: ["trevas_1_b5", "trevas_1_b8"],
    description: "O Sifão do Azar Mestre. Gaste 15 PE e 5 Fios. Boss sob cúpula rola 1d20 nas ações: abaixo de 15 dispara Azar Crítico, fazendo magias explodirem em si e se mutilar." },
  { id: "trevas_key36", label: "A Ruína do Império de Papel", cost: 65,
    requires: ["trevas_1_b5", "trevas_1_s9"],
    description: "O Cataclismo do Infortúnio Nacional. Gaste 15 PE e 8 Fios. Nação inimiga sofre Desvantagem Absoluta por 3 rodadas. Terremotos e relâmpagos contínuos destroçam colossos da arena." },
  { id: "trevas_key37", label: "A Transição da Coroa Noturna", cost: 65,
    requires: ["trevas_1_b2", "trevas_1_b1"],
    description: "O Sacrifício e o Retorno Cármico. Gaste 20 PE e todos os Fios. Ao ressurgir da morte, reflete todo dano recebido de volta contra o executor em Dano Espiritual Irredutível." }
];

export const TREVAS_PATH: Path = {
  id: "darkness",
  label: "Caminho das Trevas",
  god: "Eternal Darkness",
  color: "#1e1b4b", // Azul índigo quase preto
  dimColor: "#0f172a",
  description: "A magia da Noite, do Silêncio e dos Pesadelos. Onde a luz falha, a escuridão prospera.",
  sequences: darknessSequences,
  keystones: darknessKeystones,
};

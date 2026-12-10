import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const tiranoData: PathwayData = {
    category: "God Almighty",
    pathway: "CAMINHO DO TIRANO",
    keyAttributes: "Força e Vigor",
    pvBase: 15,
    pvPorAvanço: 5,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 1,
    sanidade: 7,
    description: "O Caminho do Tirano é a fúria indomável da natureza. Seus seguidores não suplicam aos céus por poder; eles são a tempestade. Este é o caminho dos marinheiros que se tornam um com o mar e dos guerreiros que lutam com a força de um furacão.",
    mecanicaUnica: {
        titulo: "A FÚRIA DA TEMPESTADE",
        recurso: {
            nome: "Pontos de Fúria",
            descricao: "Recurso de crescendo. Ganhe 1 por: Início do Turno, Dano Elemental causado, ou Dano sofrido. Máximo: 5. Descarregar p/ Dano Extra.",
            calculoMaximo: "5"
        },
        habilidades: [
            {
                titulo: "Estágios da Tempestade (Auras 10m)",
                items: [
                    { nome: "Estágio 1: Brisa Gélida (1 Fúria)", desc: "Enfrentar você impõe -1 em Vontade e Iniciativa inimiga; ignora terreno difícil." },
                    { nome: "Estágio 2: Maré Violenta (2 Fúria)", desc: "Ataques à distância contra alvos na aura sofrem -2 dados. Seus ataques ganham Brutal (ignora 2 Armadura)." },
                    { nome: "Estágio 3: Arauto do Trovão (3 Fúria)", desc: "Inimigos adjacentes sofrem 1d4+Vigor Dano Elétrico. Seus golpes Aplicam Surdo/Atordoado (Vigor DT 2)." },
                    { nome: "Estágio 4: Olho do Furacão (4 Fúria)", desc: "Aliados em 5m ganham +2 Defesa contra ataques externos. Você fica imune a imobilizações/paralisia." },
                    { nome: "Estágio 5: Calamidade Viva (5 Fúria)", desc: "Dano elétrico dobrado. Ação Principal extra/turno. Obrigatório atacar; sem recuo; alvo mais próximo se não houver inimigos." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Marinheiro", bonus: "Âncora Viva. Incapaz de ser movido ou derrubado contra vontade por forças mundanas.", burden: "Claustrofobia Crônica. Se não ver céu/mar por 24h, sofre -2 em testes Mentais e Sociais." },
        { seq: "8", nome: "Povo da Fúria", bonus: "Onda de Choque. Deslocamento de ar de golpes corpo a corpo desvia projéteis mundanos.", burden: "Surdez ao Sutil. Incapaz de ouvir sussurros; exige fala em tom normal ou grito." },
        { seq: "7", nome: "Marítimo", bonus: "Radar Aquático. Respira na água e rastreia tudo em 1km via contato aquático natural.", burden: "Fobia Seca. Pele racha e corpo enfraquece em locais quentes/secos; -2 em testes Físicos." },
        { seq: "6", nome: "Abençoado pelo Vento", bonus: "Comando Atmosférico. Ação Menor: Prende alvos no ar ou dobra custo de movimento inimigo.", burden: "Inércia Amaldiçoada. Ficar parado exige Vontade DT 3 ou o corpo se move involuntariamente." },
        { seq: "5", nome: "Cantor do Oceano", bonus: "Esmagar Silêncio. Grito/Estalo: Impõe silêncio absoluto 30m; anula feitiços verbais.", burden: "Voz de Trovão. Perda permanente da capacidade de sussurrar; voz sempre ressoa poderosa." },
        { seq: "4", nome: "Cataclisma", bonus: "Pó de Estrutura. Ação Completa: Transforma em pó pedra/madeira/aço mundano com um toque.", burden: "Aura de Desastre. Exala terror; civis fogem instintivamente; impossível Diplomacia." },
        { seq: "3", nome: "Rei do Mar", bonus: "Suserano Implacável. Monstros marinhos e elementais (Seq 4-) são incapazes de te atacar.", burden: "Intolerância à Insolência. Se subordinado desobedecer, deve punir ou sofre dano de Sanidade." },
        { seq: "2", nome: "Calamidade", bonus: "Fisiologia de Trovão. Dano físico sofrido é convertido em relâmpago que atesta o agressor.", burden: "Farol Meteorológico. Emoções alteram o clima (quilômetros); impossível passar despercebido." },
        { seq: "1", nome: "Deus do Trovão", bonus: "Sentença Final. Relâmpago supremo ignora defesas/imunidades de Seq 2 ou inferior.", burden: "Rejeição da Fraqueza. Recuar contra quem te desonrou fragmenta divindade; compulsão de caça cega." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Leviatã do Caos Eletrizante",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Seu corpo se transforma em uma criatura abissal colossal envolta em relâmpagos.",
        bonus: "Vigor e Força aumentam em +2.",
        poderes: [
            { tipo: "Reação", nome: "Maré de Sangue (Seq. 4)", desc: "Quando você sofre dano, pode gastar 5 PE para explodir em água fervente." },
            { tipo: "Ação", nome: "Trovão do Juízo Final (Seq. 3 Requisito)", desc: "Gaste 10 PE. Um relâmpago cai do céu ignorando tetos, causando dano massivo." },
            { tipo: "Passivo", nome: "Domínio Absoluto (Seq. 2)", desc: "Você pode respirar e agir normalmente em qualquer ambiente líquido, incluindo magma ou vácuo." }
        ]
    },
    mythicalForm: { incomplete: { tempHpBonus: 40, attributeBoosts: { vigor: 2, forca: 1 }, abilities: [] }, complete: { tempHpBonus: 80, attributeBoosts: { vigor: 4, forca: 2 }, abilities: [] } },
    domain: {
      description: "A magia da Tempestade Indomável, do Poder Esmagador e da Autoridade Absoluta sobre os Elementos.",
      particulas: [
        { name: "Keraunos", translation: "Tempestade", type: "Objeto/Característica", conceito: "A essência da tempestade em totalidade: ventos, relâmpagos e ondas esmagadoras.", exemplo: "Ev Locus Keraunos (Criar Lugar de Tempestade) — Invoca chuva torrencial e ventos fortes em área.", uso: "Al Ani Keraunos (Alterar Alma com Tempestade) — Imbui a alma com pressão espiritual aterrorizante." },
        { name: "Basileus", translation: "Soberano", type: "Característica", conceito: "Autoridade tirânica que subjuga pela intimidação e poder esmagador.", exemplo: "Et Ivi Basileus (Controlar Pessoa como Soberano) — Comando vocal simples exige teste de Vontade para resistir.", uso: "In Magia Basileus (Enfraquecer Magia como Soberano) — Subjuga feitiço inimigo e reduz sua potência." },
        { name: "Pontus", translation: "Oceano", type: "Objeto", conceito: "Poder primordial do mar profundo, marés, pressão e silêncio abissal.", exemplo: "Im Locus Pontus (Atacar Lugar com Oceano) — Onda fantasmagórica ou jato pressurizado surge para atacar.", uso: "It Pneuma Pontus (Transportar Espírito para o Oceano) — Aprisiona espírito em profundezas conceituais, enfraquecendo-o." }
      ]
    },
    sequences: {}
};

const SEQ3: Sequence = {
  id: "tir_3",
  seqNum: 3,
  label: "O Rei do Mar",
  focus: "Ditador da Topografia Líquida · Rede Neural da Tempestade · Soberano das Águas",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "tir_3_core", label: "O Rei do Mar", tier: "core", cost: 0, requires: [], description: "Poder Inato: Audição do Abismo e Soberania Aquática Absoluta. Pode ouvir preces e súplicas continentalmente. Atributos físicos e letalidade de suas magias dobram se no oceano.", dx: 0, dy: 0 },

    // RAMO 1: O DITADOR DA TOPOGRAFIA LÍQUIDA
    { id: "tir_3_b1", label: "O Oceano Repressor (Wrath of the Sea)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Principal | Custo: 6 PE. Raio 50m torna-se Oceano Profundo. Inimigos afundam e têm velocidade dividida por três. Dissipa armadilhas terrestres e anula vantagens.", dx: -220, dy: -150, branchId: "topografia" },
    { id: "tir_3_s1", label: "Pressão Abissal Esmagadora", tier: "support", cost: 20, requires: ["tir_3_b1"], description: "Passiva. Magia em área inimiga no seu Oceano tem raio e extensão reduzidos pela metade.", dx: -85, dy: -55, branchId: "topografia" },
    { id: "tir_3_s2", label: "O Reflexo do Passado (Calm Waters)", tier: "support", cost: 20, requires: ["tir_3_b1"], description: "Fora de Combate. Superfície da água espelha a Causalidade, projetando eventos e segredos ocorridos no local nos últimos 10 anos.", dx: 0, dy: -95, branchId: "topografia" },

    { id: "tir_3_b2", label: "Fissão Abissal (Destructive Droplet / E=MC²)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Principal | Custo: 10 PE. Gota d'água gera fissão atômica em 15m. Inimigos sofrem 8d12 de Dano Físico Conceitual (Desintegração).", dx: -130, dy: -230, branchId: "topografia" },
    { id: "tir_3_s3", label: "Obliteração de Escudos", tier: "support", cost: 20, requires: ["tir_3_b2"], description: "Modificador | Custo: +2 Pontos de Fúria. Armadura mágica, parede de gelo ou escudo divino do inimigo vira pó.", dx: -85, dy: -55, branchId: "topografia" },
    { id: "tir_3_s4", label: "Dissonância de Substitutos", tier: "support", cost: 20, requires: ["tir_3_b2"], description: "Modificador. Se alvo usar bonecos de papel, ilusão ou teleporte na explosão, a ilusão morre e ele sofre 50% do dano colateral.", dx: 0, dy: -95, branchId: "topografia" },

    { id: "tir_3_b3", label: "Vórtice do Náufrago (Death Whirlpool)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Bônus | Custo: 6 PE. Redemoinho vertical em 30m suga alvos num raio de 20m. Sofrem 4d10 Dano Contundente/turno e ficam Presos. Apaga fogos.", dx: -10, dy: -225, branchId: "topografia" },
    { id: "tir_3_s5", label: "Puxão Absoluto (Anti-Phasing)", tier: "support", cost: 20, requires: ["tir_3_b3"], description: "Passiva. Sucção ignora intangibilidade. Inimigos etéreos, espectros e zumbis são tragados e impedidos de fugir flutuando.", dx: -85, dy: -55, branchId: "topografia" },
    { id: "tir_3_s6", label: "Supressão por Vácuo", tier: "support", cost: 20, requires: ["tir_3_b3"], description: "Passiva. Centro do vórtice sem ar silencia mágica e fisicamente o alvo. Impede uso de Artefatos Selados.", dx: 0, dy: -95, branchId: "topografia" },

    { id: "tir_3_b4", label: "Dessecação Tirânica (Flesh Desiccation)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Principal | Custo: 5 PE. Alvo orgânico testa Vigor (DT 5) ou tem umidade extraída. Sofre 5d8 Dano Necrótico e -2 Dados em atributos físicos.", dx: -170, dy: -80, branchId: "topografia" },
    { id: "tir_3_s7", label: "Quebra da Estrutura", tier: "support", cost: 20, requires: ["tir_3_b4"], description: "Modificador. Próximo ataque de impacto/corpo a corpo no alvo dessecado rola com Vantagem Absoluta.", dx: -85, dy: -55, branchId: "topografia" },
    { id: "tir_3_s8", label: "Reabsorção Sanguínea", tier: "support", cost: 20, requires: ["tir_3_b4"], description: "Passiva. Umidade roubada cura 3d8 PV e gera 1 Ponto de Fúria na reserva.", dx: 0, dy: -95, branchId: "topografia" },

    // RAMO 2: A REDE NEURAL DA TEMPESTADE
    { id: "tir_3_b5", label: "O Dilúvio Senciente (Sentient Downpour)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Completa (Domínio) | Custo: 8 PE. Chuva torrencial concede Visão Onipresente Perfeita sobre o mapa. Teleportes e saltos elementais falham.", dx: 120, dy: -210, branchId: "tempestade" },
    { id: "tir_3_s9", label: "Corrosão de Intenção", tier: "support", cost: 20, requires: ["tir_3_b5"], description: "Passiva. Sabe passivamente quem cada inimigo planeja atacar, concedendo ao aliado avisado +4 Dados na Defesa.", dx: -85, dy: -55, branchId: "tempestade" },
    { id: "tir_3_s10", label: "Afogamento Celeste", tier: "support", cost: 20, requires: ["tir_3_b5"], description: "Modificador | Custo: +1 Ponto de Fúria. Chuva se concentra nas vias aéreas do inimigo. Vigor/turno ou fica Sufocando.", dx: 0, dy: -95, branchId: "tempestade" },

    { id: "tir_3_b6", label: "Estrondo do Soberano (Sonic Boom / Thunderclap)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Reação ou Bônus | Custo: 5 PE. Colapso do ar rasga Corpo Espiritual em 15m. Causa 3d10 Dano Sônico/Mental.", dx: 220, dy: -145, branchId: "tempestade" },
    { id: "tir_3_s11", label: "O Terror dos Espectros", tier: "support", cost: 20, requires: ["tir_3_b6"], description: "Passiva. Dano sônico dobrado contra espíritos, fantasmas ou invocações ocultistas, aplicando a condição Amedrontado.", dx: -85, dy: -55, branchId: "tempestade" },
    { id: "tir_3_s12", label: "Quebra de Concentração Absoluta", tier: "support", cost: 20, requires: ["tir_3_b6"], description: "Reação. Usado no milissegundo de uma conjuração/ilusão inimiga, anula o feitiço e faz alvo sangrar pelos ouvidos.", dx: 0, dy: -95, branchId: "tempestade" },

    { id: "tir_3_b7", label: "A Floresta de Relâmpagos (Lightning Forest)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Principal | Custo: 8 PE. Área de 50m sofre 6d8 Dano Elétrico Agravado. Sobreviventes sofrem -3 Dados em Inteligência/Ocultismo por 2r.", dx: 230, dy: 20, branchId: "tempestade" },
    { id: "tir_3_s13", label: "Trava Sináptica", tier: "support", cost: 20, requires: ["tir_3_b7"], description: "Passiva. Inimigo que tentar múltiplos ataques ou avançar testa Vigor ou sofre espasmos, perdendo arma/turno.", dx: -85, dy: -55, branchId: "tempestade" },
    { id: "tir_3_s14", label: "Fúria Conduzida", tier: "support", cost: 20, requires: ["tir_3_b7"], description: "Modificador | Custo: +3 Pontos de Fúria. Inimigo com menos de 25% da Vida Máxima na área é sumariamente desintegrado.", dx: 0, dy: -95, branchId: "tempestade" },

    { id: "tir_3_b8", label: "Dominação Supersônica (Supersonic Flight)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação de Movimento | Custo: 4 PE. Voo na velocidade do som (Mach 1). Inalvejável. Causa 2d8 Dano de Força e Derrubado no trajeto.", dx: 180, dy: -100, branchId: "tempestade" },
    { id: "tir_3_s15", label: "Vácuo Estrangulador", tier: "support", cost: 20, requires: ["tir_3_b8"], description: "Modificador. Terminar movimento adjacente a chefe asfixia o alvo por 1 rodada, impedindo falas/gritos.", dx: -85, dy: -55, branchId: "tempestade" },
    { id: "tir_3_s16", label: "O Desastre como Impulso", tier: "support", cost: 20, requires: ["tir_3_b8"], description: "Modificador. Avançar contra magia hostil ou projétil de cerco anula seu dano e gera 1 Ponto de Fúria.", dx: 0, dy: -95, branchId: "tempestade" },

    // RAMO 3: O SOBERANO DAS ÁGUAS
    { id: "tir_3_b9", label: "As Águas do Passado (Calm Waters)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ritual (1min) | Custo: 4 PE. Água espelha causalidade local e projeta conversas e segredos dos últimos 10 anos. Imune a ilusões/ocultamento.", dx: 170, dy: 145, branchId: "soberano" },
    { id: "tir_3_s17", label: "Afogar a Memória [Anti-Vidente]", tier: "support", cost: 20, requires: ["tir_3_b9"], description: "Modificador. Agitar a água deleta permanentemente os rastros espirituais de sua party no local.", dx: -85, dy: -55, branchId: "soberano" },
    { id: "tir_3_s18", label: "Pescar a Realidade [Roubo Temporal]", tier: "support", cost: 20, requires: ["tir_3_b9"], description: "Modificador | Custo: +2 Pontos de Fúria. Extrai objeto inanimado e não-mágico do passado para o presente por 10 minutos.", dx: 0, dy: -95, branchId: "soberano" },

    { id: "tir_3_b10", label: "O Suserano do Abismo (Sea Master Transformation)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Bônus | Custo: 4 PE. Transmuta forma em qualquer criatura marinha. Concede controle mental sobre vida marinha/monstros.", dx: 45, dy: 220, branchId: "soberano" },
    { id: "tir_3_s19", label: "A Rede de Espionagem Submersa", tier: "support", cost: 20, requires: ["tir_3_b10"], description: "Passiva. Enxerga através da vida marinha natural em tempo real, mapeando submarinos e frotas inimigas.", dx: -85, dy: -55, branchId: "soberano" },
    { id: "tir_3_s20", label: "O Submarino Vivo", tier: "support", cost: 20, requires: ["tir_3_b10"], description: "Modificador | Custo: +5 PE. Como leviatã, transporta aliados dentro do estômago com oxigênio estéril e imune a rastreios.", dx: 0, dy: -95, branchId: "soberano" },

    { id: "tir_3_b11", label: "A Bússola Absoluta (Perfect Navigation)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Passiva Absoluta | Custo: 0 PE. Jamais perde o rumo. Imunidade total contra labirintos de espaço-tempo e ilusões de caminhada.", dx: 110, dy: 300, branchId: "soberano" },
    { id: "tir_3_s21", label: "Impor a Bússola Quebrada", tier: "support", cost: 20, requires: ["tir_3_b11"], description: "Ação Principal | Custo: +4 PE. Alvo testa Vontade (DT 5) ou perde senso direcional, atacando direções erradas.", dx: -85, dy: -55, branchId: "soberano" },
    { id: "tir_3_s22", label: "O Passo do Náufrago", tier: "support", cost: 20, requires: ["tir_3_b11"], description: "Ação Completa | Custo: +2 Pontos de Fúria. Party mergulha em qualquer poça/tonel de água local e é ejetada na costa marinha real mais próxima.", dx: 0, dy: -95, branchId: "soberano" },

    { id: "tir_3_b12", label: "E=MC² (Reorganização Atômica)", tier: "base", cost: 30, requires: ["tir_3_core"], description: "Ação Principal | Custo: 8 PE. Altera ligação atômica da umidade em 30m: vapor vira ar puro, lagos viram barreiras de gelo.", dx: 100, dy: 80, branchId: "soberano" },
    { id: "tir_3_s23", label: "Anulação Alquímica", tier: "support", cost: 20, requires: ["tir_3_b12"], description: "Reação. Altera isótopos de beberagens e elixires ingeridos pelo inimigo, transformando poções em lama nula.", dx: -85, dy: -55, branchId: "soberano" },
    { id: "tir_3_s24", label: "Desidratação Mística", tier: "support", cost: 20, requires: ["tir_3_b12"], description: "Modificador | Custo: +3 PE. Seca umidade ambiental para silenciar feitiços de magia de sangue ou necromancia carnal.", dx: 0, dy: -95, branchId: "soberano" }
  ]
};

const SEQ2: Sequence = {
  id: "tir_2",
  seqNum: 2,
  label: "Calamidade",
  focus: "Manipulador de Polos · Maestro da Dor · Descenso da Calamidade",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "tir_2_core", label: "Calamidade", tier: "core", cost: 0, requires: [], description: "Poder Inato: Fisiologia de Trovão e Farol Meteorológico. Dano físico sofrido converte-se em relâmpago contra o agressor. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: O MANIPULADOR DE POLOS
    { id: "tir_2_b1", label: "Ruptura Eletromagnética", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Principal | Custo: 6 PE. Pulso de estática magnética em 5km destrói elos telepáticos, comunicações e rituais de voz.", dx: -220, dy: -150, branchId: "polos" },
    { id: "tir_2_s1", label: "Cegueira de Radar", tier: "support", cost: 20, requires: ["tir_2_b1"], description: "Passiva. Feitiços ou projéteis teleguiados, com mira automática ou baseados em sexto sentido erram a party automaticamente.", dx: -85, dy: -55, branchId: "polos" },
    { id: "tir_2_s2", label: "Apagão de Artefatos", tier: "support", cost: 20, requires: ["tir_2_b1"], description: "Modificador | Custo: +3 PE. Armas de fogo e Artefatos Selados (Grau 2 ou inferior) entram em curto e falham na cena.", dx: 0, dy: -95, branchId: "polos" },

    { id: "tir_2_b2", label: "O Titereiro Magnético", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Bônus | Custo: 4 PE. Inverte a polaridade do alvo (Inteligência+Ocultismo vs Força). Move-o até 20m in qualquer direção.", dx: -130, dy: -230, branchId: "polos" },
    { id: "tir_2_s3", label: "Rotação Cinética", tier: "support", cost: 20, requires: ["tir_2_b2"], description: "Modificador | Custo: +2 Pontos de Fúria. Gira objeto colossal e o arremessa, destruindo instantaneamente barreiras ou escudos.", dx: -85, dy: -55, branchId: "polos" },
    { id: "tir_2_s4", label: "Desarmamento Absoluto", tier: "support", cost: 20, requires: ["tir_2_b2"], description: "Modificador | Custo: +2 PE. Desarma o alvo repelindo arma de metal, que voa para longe ou diretamente para sua mão.", dx: 0, dy: -95, branchId: "polos" },

    { id: "tir_2_b3", label: "A Gaiola de Castigo", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Reação Mítica | Custo: 8 PE. Gatilho: alvo tenta teleporte ou blink. Intercepta com raio e o prende em Gaiola Magnética por 3r.", dx: -10, dy: -225, branchId: "polos" },
    { id: "tir_2_s5", label: "Gaiola de Faraday", tier: "support", cost: 20, requires: ["tir_2_b3"], description: "Passiva. Alvo aprisionado fica imune a receber curas ou buffs vindos de fora da gaiola.", dx: -85, dy: -55, branchId: "polos" },
    { id: "tir_2_s6", label: "Condução Retaliatória", tier: "support", cost: 20, requires: ["tir_2_b3"], description: "Modificador. Magias de fogo/luz/água aliadas contra a gaiola têm acerto automático e conduzem o dano ao alvo.", dx: 0, dy: -95, branchId: "polos" },

    { id: "tir_2_b4", label: "A Fonte da Ira", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Principal | Custo: 10 PE + 2 Pontos de Fúria. Alvo falha em Vontade (DT 5) ou entra em fúria cega por 3r, atacando fisicamente.", dx: -170, dy: -80, branchId: "polos" },
    { id: "tir_2_s7", label: "Direcionamento do Ódio", tier: "support", cost: 20, requires: ["tir_2_b4"], description: "Modificador. Faz o inimigo em fúria cega priorizar seus próprios aliados e lacaio no ataque físico.", dx: -85, dy: -55, branchId: "polos" },
    { id: "tir_2_s8", label: "O Preço do Limite", tier: "support", cost: 20, requires: ["tir_2_b4"], description: "Passiva. Ao fim da fúria, alvo perde todas as ações da rodada e tem sua Armadura (RD) reduzida pela metade.", dx: 0, dy: -95, branchId: "polos" },

    // RAMO 2: O MAESTRO DA DOR
    { id: "tir_2_b5", label: "A Canção do Luto Etéreo", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Principal (Canto) | Custo: 6 PE. Alvos em 30m testam Vontade ou sofrem 6d8 Dano Psíquico, ficam Lentos e sem Reações por 1r.", dx: 120, dy: -210, branchId: "dor" },
    { id: "tir_2_s9", label: "Correntes do Passado", tier: "support", cost: 20, requires: ["tir_2_b5"], description: "Passiva | Custo: +2 PE. Alvos perdem capacidade de ler o futuro, premonição ou manipular a sorte (Via da Roda da Fortuna).", dx: -85, dy: -55, branchId: "dor" },
    { id: "tir_2_s10", label: "Roubo de Motivação", tier: "support", cost: 20, requires: ["tir_2_b5"], description: "Passiva. Lacaios e capangas menores de nível 5 ou inferior abandonam armas e ajoelham em lágrimas.", dx: 0, dy: -95, branchId: "dor" },

    { id: "tir_2_b6", label: "Réquiem da Autossabotagem", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Bônus | Custo: 8 PE. Alvo sofre 3d10 Dano Psíquico Verdadeiro no início do turno por braços que saem do tronco.", dx: 220, dy: -145, branchId: "dor" },
    { id: "tir_2_s11", label: "Catalisador de Mutação", tier: "support", cost: 20, requires: ["tir_2_b6"], description: "Passiva | Custo: +2 Pontos de Fúria. Alvo acumula 2 Pontos de Corrupção por rodada. Ao encher a barra, perde o controle.", dx: -85, dy: -55, branchId: "dor" },
    { id: "tir_2_s12", label: "Fogo Amigo Mítico", tier: "support", cost: 20, requires: ["tir_2_b6"], description: "Passiva. Braços espirituais impedem e desintegram qualquer feitiço de cura ou buffs aplicados ao alvo.", dx: 0, dy: -95, branchId: "dor" },

    { id: "tir_2_b7", label: "O Som do Terror Absoluto", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Completa (Grito) | Custo: 12 PE + 2 Pontos de Fúria. Grito metropolitano força lacaios a obedecer comandos simples.", dx: 230, dy: 20, branchId: "dor" },
    { id: "tir_2_s13", label: "Dominação de Artefatos", tier: "support", cost: 20, requires: ["tir_2_b7"], description: "Modificador. Artefatos de Grau 1 e 2 perdem a submissão e ativam suas maldições contra o próprio dono.", dx: -85, dy: -55, branchId: "dor" },
    { id: "tir_2_s14", label: "Êxodo Selvagem", tier: "support", cost: 20, requires: ["tir_2_b7"], description: "Modificador | Custo: +2 PE. Estouro de manada de animais causa 6d10 Dano Contundente coletivo na retaguarda.", dx: 0, dy: -95, branchId: "dor" },

    { id: "tir_2_b8", label: "A Face Oculta no Furacão", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ritual | Custo: 15 PE. Projeta seu rosto em nuvens a 50km. Ponto de origem de magias elétricas a distância infinita.", dx: 180, dy: -100, branchId: "dor" },
    { id: "tir_2_s15", label: "Pressão Psicológica", tier: "support", cost: 20, requires: ["tir_2_b8"], description: "Passiva. Inimigos sob a nuvem sofrem Desvantagem Absoluta em rolagens de defesa mental e sanidade.", dx: -85, dy: -55, branchId: "dor" },
    { id: "tir_2_s16", label: "Inalação do Vórtice", tier: "support", cost: 20, requires: ["tir_2_b8"], description: "Modificador. Nuvem suga ar da arena, apagando fogos, limpando venenos e derrubando voadores com 4d12 Dano.", dx: 0, dy: -95, branchId: "dor" },

    // RAMO 3: O DESCENSO DA CALAMIDADE
    { id: "tir_2_b9", label: "A Era do Gelo Instantânea", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Principal | Custo: 8 PE. Temperatura cai a zero absoluto em 100m. Vigor (DT 5) ou Cristalizado (Paralizado).", dx: 170, dy: 145, branchId: "descenso" },
    { id: "tir_2_s17", label: "Termodinâmica Reversa", tier: "support", cost: 20, requires: ["tir_2_b9"], description: "Passiva. Magias de fogo e domínios solares de nível Anjo ou inferior na área são extintos e congelados.", dx: -85, dy: -55, branchId: "descenso" },
    { id: "tir_2_s18", label: "Fragilidade de Vidro", tier: "support", cost: 20, requires: ["tir_2_b9"], description: "Modificador | Custo: +2 PE. Ataques físicos de impacto/sônico causam Dano Dobrado em alvos cristalizados.", dx: 0, dy: -95, branchId: "descenso" },

    { id: "tir_2_b10", label: "O Tsunami Continental", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Completa | Custo: 12 PE + 1 Ponto de Fúria. Onda de dezenas de metros varre o mapa, tornando-o oceano aberto.", dx: 45, dy: 220, branchId: "descenso" },
    { id: "tir_2_s19", label: "O Arrasto do Submundo", tier: "support", cost: 20, requires: ["tir_2_b10"], description: "Passiva. Lacaios, golens e invocações menores (nível 5-) são sumariamente afogados e varridos do mapa.", dx: -85, dy: -55, branchId: "descenso" },
    { id: "tir_2_s20", label: "A Pressão do Fundo", tier: "support", cost: 20, requires: ["tir_2_b10"], description: "Modificador | Custo: +3 PE. Voadores atingidos são tragados para a água e perdem a capacidade de voo enquanto molhados.", dx: 0, dy: -95, branchId: "descenso" },

    { id: "tir_2_b11", label: "Tempestade de Ruína Arquitetônica", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Ação Principal | Custo: 10 PE. Furacão destrói barreiras, muralhas e coberturas em 50m. Zera bônus de cobertura.", dx: 110, dy: 300, branchId: "descenso" },
    { id: "tir_2_s21", label: "Gaiola de Destroços", tier: "support", cost: 20, requires: ["tir_2_b11"], description: "Ação Bônus | Custo: +2 PE. Orbita e dispara destroços causando 6d10 Dano Físico Bruto ignorando defesas mágicas.", dx: -85, dy: -55, branchId: "descenso" },
    { id: "tir_2_s22", label: "Condutividade da Ruína", tier: "support", cost: 20, requires: ["tir_2_b11"], description: "Passiva. Metais das estruturas criam campo magnético que impõe a condição Lento em inimigos blindados.", dx: 0, dy: -95, branchId: "descenso" },

    { id: "tir_2_b12", label: "O Olho do Cataclismo", tier: "base", cost: 30, requires: ["tir_2_core"], description: "Passiva Absoluta | Custo: 0 PE. Aura 5m protege aliados. Borda causa 4d12 Dano Cortante se cruzada por inimigos.", dx: 100, dy: 80, branchId: "descenso" },
    { id: "tir_2_s23", label: "Expulsão Punitiva", tier: "support", cost: 20, requires: ["tir_2_b12"], description: "Modificador | Custo: +3 PE. Arremessar inimigo contra a borda causa Sangramento Severo e encerra o turno dele.", dx: -85, dy: -55, branchId: "descenso" },
    { id: "tir_2_s24", label: "Fúria Alimentada pelo Caos", tier: "support", cost: 20, requires: ["tir_2_b12"], description: "Passiva. Cada estrutura maciça destruída por suas calamidades gera 2 Pontos de Fúria na reserva.", dx: 0, dy: -95, branchId: "descenso" }
  ]
};

const SEQ1: Sequence = {
  id: "tir_1",
  seqNum: 1,
  label: "Deus do Trovão",
  focus: "Autoridade dos Céus · Lorde da Calamidade · Deus da Informação e da Massa",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "tir_1_core", label: "Deus do Trovão", tier: "core", cost: 0, requires: [], description: "Poder Inato: Sentença Final e Rejeição da Fraqueza. Relâmpago supremo ignora defesas/imunidades de Seq 2-. Nodos custam 15 PA.", dx: 0, dy: 0 },

    // RAMO 1: A AUTORIDADE DOS CÉUS
    { id: "tir_1_b1", label: "A Punição Celestial (Heavenly Punishment)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Principal | Custo: 12 PE + 2 Pontos de Fúria. Pilar de raio causa 10d12+20 Dano Elétrico/Sagrado e bloqueia teleportes/viagem por 2r.", dx: -220, dy: -150, branchId: "autoridade" },
    { id: "tir_1_s1", label: "Purificação da Podridão", tier: "support", cost: 35, requires: ["tir_1_b1"], description: "Modificador. Dano explode (rola novamente dados 10-12) contra mortos-vivos, trevas ou corrupção; impede cura por 1r.", dx: -85, dy: -55, branchId: "autoridade" },
    { id: "tir_1_s2", label: "Estilhaçar a Simbolização", tier: "support", cost: 35, requires: ["tir_1_b1"], description: "Passiva. O raio rastreia o corpo verdadeiro através de cópias/ilusões, causando 6d12+10 Dano Elétrico Fixo nele.", dx: 0, dy: -95, branchId: "autoridade" },

    { id: "tir_1_b2", label: "Dança do Trovão (Dance of Thunder)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Bônus | Custo: 8 PE. Trovão sutil causa 6d10+15 Dano Psíquico em 50m e bloqueia conjuração da Ultimate por 1r.", dx: -130, dy: -230, branchId: "autoridade" },
    { id: "tir_1_s3", label: "Apagão Sináptico", tier: "support", cost: 35, requires: ["tir_1_b2"], description: "Modificador. Frita conexões neurais de marionetes, golens ou invocações inimigas, forçando a atacarem o próprio dono.", dx: -85, dy: -55, branchId: "autoridade" },
    { id: "tir_1_s4", label: "O Choque Silencioso", tier: "support", cost: 35, requires: ["tir_1_b2"], description: "Passiva. Ataque considerado Furtivo e Inesquivável. Alvos ficam Magnetizados (+2 Sucessos em raios aliados).", dx: 0, dy: -95, branchId: "autoridade" },

    { id: "tir_1_b3", label: "Oceano de Relâmpagos (Ocean of Lightning)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Completa (Domínio) | Custo: 15 PE. Transmuta metrópole em mar elétrico (4d8+10 Dano/turno). Anula paradas de tempo.", dx: -10, dy: -225, branchId: "autoridade" },
    { id: "tir_1_s5", label: "Magnetismo Aprisionador", tier: "support", cost: 35, requires: ["tir_1_b3"], description: "Passiva. Inimigos usando armadura ou armas pesadas ficam Lentos, com movimento restrito a 2m/rodada.", dx: -85, dy: -55, branchId: "autoridade" },
    { id: "tir_1_s6", label: "A Forja de Plasma", tier: "support", cost: 35, requires: ["tir_1_b3"], description: "Passiva. Ressuscita aliado que cair a 0 PV no oceano com 20% do PV máximo (1x por cena).", dx: 0, dy: -95, branchId: "autoridade" },

    { id: "tir_1_b4", label: "A Fonte da Ira Divina", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Bônus | Custo: 10 PE + 5 Pontos de Fúria Máxima. Transe por 3r: sem esquiva/defesa, mas attacks ganham +6d12+25 Dano Fixo.", dx: -170, dy: -80, branchId: "autoridade" },
    { id: "tir_1_s7", label: "Contágio do Abismo", tier: "support", cost: 35, requires: ["tir_1_b4"], description: "Modificador. Contamina o Boss com fúria cega, fazendo-o atacar o alvo mais próximo (incluindo aliados).", dx: -85, dy: -55, branchId: "autoridade" },
    { id: "tir_1_s8", label: "Corpo de Vento Intangível", tier: "support", cost: 35, requires: ["tir_1_b4"], description: "Passiva. Elementos atmosféricos protegem você durante o frenesi, reducing em 50% todo dano cinético ou elemental sofrido.", dx: 0, dy: -95, branchId: "autoridade" },

    // RAMO 2: O LORDE DA CALAMIDADE
    { id: "tir_1_b5", label: "O Inferno da Tempestade (Storm Hell)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ritual (5min) | Custo: 20 PE. Tormenta urbana causa 5d10+15 Dano Frio/Impacto por turno e destrói construções. Imune a climas normais.", dx: 120, dy: -210, branchId: "calamidade" },
    { id: "tir_1_s9", label: "Parede da Perdição", tier: "support", cost: 35, requires: ["tir_1_b5"], description: "Passiva. Bordas de vento causam 8d12+20 Dano Cortante Divino caso o inimigo tente cruzar para fugir.", dx: -85, dy: -55, branchId: "calamidade" },
    { id: "tir_1_s10", label: "A Vontade do Olho", tier: "support", cost: 35, requires: ["tir_1_b5"], description: "Modificador. Cria olho do furacão (20m) ao seu redor que protege aliados de todo o dano da tempestade.", dx: 0, dy: -95, branchId: "calamidade" },

    { id: "tir_1_b6", label: "O Rugido do Deus do Trovão", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Principal | Custo: 10 PE. Grito cego em cone de 50m causa 6d12+20 Dano Psíquico/Sônico e aplica Atordoado e Caído por 2r.", dx: 220, dy: -145, branchId: "calamidade" },
    { id: "tir_1_s11", label: "Estilhaçamento Físico", tier: "support", cost: 35, requires: ["tir_1_b6"], description: "Passiva. Condensa inimigos incorpóreos, névoas ou espectros de volta à carne, desativando esquivas por 2r.", dx: -85, dy: -55, branchId: "calamidade" },
    { id: "tir_1_s12", label: "Eco Aprisionador", tier: "support", cost: 35, requires: ["tir_1_b6"], description: "Modificador. Bloqueia funcionamento e feitiços de Artefatos Selados de Grau 1 e 2 na área por 2 turnos.", dx: 0, dy: -95, branchId: "calamidade" },

    { id: "tir_1_b7", label: "O Colapso Gravitacional de Ventos", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Bônus | Custo: 8 PE. Esfera hiperbárica causa 7d10+18 Dano Contundente e vácuo. Silencia magos e extingue fogos.", dx: 230, dy: 20, branchId: "calamidade" },
    { id: "tir_1_s13", label: "Lâminas de Vácuo", tier: "support", cost: 35, requires: ["tir_1_b7"], description: "Passiva. Movimento, conjuração ou gasto de Fúria na área de vácuo causa 4d8+15 Dano Letal Fixo no alvo.", dx: -85, dy: -55, branchId: "calamidade" },
    { id: "tir_1_s14", label: "Disparo Balístico Aliado", tier: "support", cost: 35, requires: ["tir_1_b7"], description: "Modificador. Impulsiona aliado como torpedo: primeiro ataque ganha +4 Sucessos e +15 Dano Fixo.", dx: 0, dy: -95, branchId: "calamidade" },

    { id: "tir_1_b8", label: "Condutividade Apocalíptica (Storm Link)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Passiva | Custo: 0 PE. Inimigo úmido ou sangrando tem Absorção Elétrica zerada e sofre +15 Dano. Aliados próximos sofrem arco voltaico.", dx: 180, dy: -100, branchId: "calamidade" },
    { id: "tir_1_s15", label: "Explosão Sináptica", tier: "support", cost: 35, requires: ["tir_1_b8"], description: "Modificador. Conectando golpe de energia eletrificada contra alvo com condutividade causa Atordoado inesquivavelmente.", dx: -85, dy: -55, branchId: "calamidade" },
    { id: "tir_1_s16", label: "Cadeia Corrosiva", tier: "support", cost: 35, requires: ["tir_1_b8"], description: "Passiva. Dano elétrico final contra o Boss ricocheteia como cópia integral em inimigo a até 15m.", dx: 0, dy: -95, branchId: "calamidade" },

    // RAMO 3: O DEUS DA INFORMAÇÃO E DA MASSA
    { id: "tir_1_b9", label: "O Corte Relativístico (Lightspeed Severance)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Principal | Custo: 10 PE. Ataque causa 8d12 Dano de Inércia (Contundente) e Time Lag: alvo age por último, perde reações e tem desvantagem.", dx: 170, dy: 145, branchId: "informacao" },
    { id: "tir_1_s17", label: "Dilatação do Tempo", tier: "support", cost: 35, requires: ["tir_1_b9"], description: "Passiva. Dissipa buffs e feitiços contínuos do alvo sob Time Lag devido à distorção temporal.", dx: -85, dy: -55, branchId: "informacao" },
    { id: "tir_1_s18", label: "Fenda no Vácuo", tier: "support", cost: 35, requires: ["tir_1_b9"], description: "Modificador. Suga inimigos em 10m para o mesmo hexágono do Chefe atingido, agrupando-os.", dx: 0, dy: -95, branchId: "informacao" },

    { id: "tir_1_b10", label: "Dissolução Simbólica (Symbolic Disintegration)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Bônus | Custo: 8 PE. Desativa formas incorpóreas e transformações físicas na cena. Força retorno ao estado material base.", dx: 45, dy: 220, branchId: "informacao" },
    { id: "tir_1_s19", label: "Corrupção do Código-Fonte", tier: "support", cost: 35, requires: ["tir_1_b10"], description: "Modificador. Causa 4d10 Dano Psíquico e faz o alvo esquecer como usar Artefatos Selados por 3r.", dx: -85, dy: -55, branchId: "informacao" },
    { id: "tir_1_s20", label: "Cegueira de Videntes", tier: "support", cost: 35, requires: ["tir_1_b10"], description: "Passiva. Torna a party zona morta para magias de premonição, leitura de destino e vidência.", dx: 0, dy: -95, branchId: "informacao" },

    { id: "tir_1_b11", label: "Fúria Eletromagnética Condensada (Magnetic Black Hole)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ação Principal | Custo: 12 PE. Gravidade esmagadora causa 6d10 Dano e destrói armaduras/escudos. Limpa debuffs de aliados na área.", dx: 110, dy: 300, branchId: "informacao" },
    { id: "tir_1_s21", label: "O Olho de Estática", tier: "support", cost: 35, requires: ["tir_1_b11"], description: "Modificador. Alvos sofrem Silenciado e penalidade de -4 dados em testes de defesa mágica/mental.", dx: -85, dy: -55, branchId: "informacao" },
    { id: "tir_1_s22", label: "Repulsão Planetária", tier: "support", cost: 35, requires: ["tir_1_b11"], description: "Modificador. Ejeta alvos a 50m aos céus, causando dano de queda letal ao caírem na rodada seguinte.", dx: 0, dy: -95, branchId: "informacao" },

    { id: "tir_1_b12", label: "O Trono do Oceano Morto (The Calm Before)", tier: "base", cost: 50, requires: ["tir_1_core"], description: "Ritual | Custo: 10 PE + 2 Pontos de Fúria Máxima. Vácuo barométrico em 1km causa Amedrontado. Ataques causam 3d12 Dano Sônico ao próprio atacante.", dx: 100, dy: 80, branchId: "informacao" },
    { id: "tir_1_s23", label: "Supressão de Evasão", tier: "support", cost: 35, requires: ["tir_1_b12"], description: "Passiva. Esquiva (Defesa Base) dos inimigos na área cai para zero.", dx: -85, dy: -55, branchId: "informacao" },
    { id: "tir_1_s24", label: "O Rompimento", tier: "support", cost: 35, requires: ["tir_1_b12"], description: "Ação Livre. Cancela o Trono liberando onda de choque que causa 5d10 Dano Mágico e empurra inimigos.", dx: 0, dy: -95, branchId: "informacao" }
  ]
};

export const tyrantSequences: Sequence[] = [
  // ── SEQ 9: MARINHEIRO ───────────────────────────────────────────────────────────────
  {
    id: "tir_9", seqNum: 9,
    label: "Marinheiro",
    focus: "Armadura do Leviatã · Brigão do Convés · Predador",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"tir_9_core", label:"O Corpo da Maré", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Você encarna a fluidez e força do oceano. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Armadura do Leviatã
      { id:"tir_9_b1", label:"Escamas Fantasmas", tier:"base", cost: 15, requires:["tir_9_core"],
        description:"Reação (2 PE). +3 na Defesa contra ataque físico/agarrão e desliza 1m. Escapa de algemas mundanas.", dx: -220, dy: -150, branchId: "armadura" },
      { id:"tir_9_s1", label:"Escamas Rígidas", tier:"support", cost: 10, requires:["tir_9_b1"],
        description:"Enche-se de fúria: ganha +5 Absorção em vez de deslizar. Gera 1 Ponto de Fúria por dano absorvido.", dx: -85, dy: -55, branchId: "armadura" },
      { id:"tir_9_s2", label:"Banho de Óleo", tier:"support", cost: 10, requires:["tir_9_b1"],
        description:"Gaste +1 PE para dar efeito 'Escorregadio' a aliado adjacente por 1 rodada (+1 Defesa, imune agarrão).", dx: 0, dy: -95, branchId: "armadura" },

      { id:"tir_9_b2", label:"Arremetida Submersa", tier:"base", cost: 15, requires:["tir_9_core"],
        description:"Movimento (2 PE). Mergulho rasante de 6m no seco. Ignora ataques de oportunidade; atravessa inimigos.", dx: -130, dy: -230, branchId: "armadura" },
      { id:"tir_9_s3", label:"Impacto do Tubarão", tier:"support", cost: 10, requires:["tir_9_b2"],
        description:"Se terminar Arremetida adjacente a inimigo, ganha +2 dados no próximo ataque contra ele.", dx: -85, dy: -55, branchId: "armadura" },
      { id:"tir_9_s4", label:"Esteira da Maré", tier:"support", cost: 10, requires:["tir_9_b2"],
        description:"Deixa rastro escorregadio. Aliados que seguirem a linha ganham +3m de deslocamento gratuito.", dx: 0, dy: -95, branchId: "armadura" },

      // Ramo 2: O Brigão do Convés
      { id:"tir_9_b3", label:"Força da Tempestade", tier:"base", cost: 15, requires:["tir_9_core"],
        description:"Bônus (2 PE). Por 3 turnos: Força +2 para quebrar/levantar e ataques causam +2 dano fixo.", dx: -10, dy: -225, branchId: "brigao" },
      { id:"tir_9_s5", label:"Fúria Alimentada", tier:"support", cost: 10, requires:["tir_9_b3"],
        description:"Ativar Força da Tempestade ou causar Crítico com ela gera 1 Ponto de Fúria imediatamente.", dx: -85, dy: -55, branchId: "brigao" },
      { id:"tir_9_s6", label:"Arremesso Titânico", tier:"support", cost: 10, requires:["tir_9_b3"],
        description:"Padrão: Arranca objeto grande (cadeira, barril) e arremessa (10m), causando 2d6 dano contusão.", dx: 0, dy: -95, branchId: "brigao" },

      { id:"tir_9_b4", label:"Agarrão do Polvo", tier:"base", cost: 15, requires:["tir_9_core"],
        description:"Padrão (3 PE). Imobiliza inimigo (Força+Briga). Bônus p/ esmagar a cada turno causando dano fixo.", dx: 120, dy: -210, branchId: "brigao" },
      { id:"tir_9_s7", label:"Abraço Esmagador", tier:"support", cost: 10, requires:["tir_9_b4"],
        description:"O dano de esmagamento com a Ação Bônus agora também ignora a armadura do alvo.", dx: -85, dy: -55, branchId: "brigao" },
      { id:"tir_9_s8", label:"Escudo de Carne", tier:"support", cost: 10, requires:["tir_9_b4"],
        description:"Usa corpo do inimigo agarrado como cobertura contra ataques à distância, transferindo o dano.", dx: 0, dy: -95, branchId: "brigao" },

      // Ramo 3: O Predador das Profundezas
      { id:"tir_9_b5", label:"Adaptação Abissal", tier:"base", cost: 15, requires:["tir_9_core"],
        description:"Passivo. Respira em baixo d'água por 20min. Ignora penalidades de combate submerso.", dx: 220, dy: -145, branchId: "predador" },
      { id:"tir_9_s9", label:"Predador Silencioso", tier:"support", cost: 10, requires:["tir_9_b5"],
        description:"Na água/chuva: +2 dados em Furtividade. Ataques silenciados enquanto submerso.", dx: -85, dy: -55, branchId: "predador" },
      { id:"tir_9_s10", label:"Curar nas Ondas", tier:"support", cost: 10, requires:["tir_9_b5"],
        description:"10min de imersão/chuva lava ferimentos: recupera 1d6 + Vigor em PV (1x por cena).", dx: 0, dy: -95, branchId: "predador" },

      { id:"tir_9_b6", label:"Sentir o Clima", tier:"base", cost: 15, requires:["tir_9_core"],
        description:"Passivo. Alma pressente mudanças barométricas. Nunca é surpreendido por eventos climáticos.", dx: 230, dy: 20, branchId: "predador" },
      { id:"sol_9_s11", label:"Olho da Tempestade", tier:"support", cost: 10, requires:["tir_9_b6"],
        description:"Ignora penalidades de visão/ataque causadas pelo clima (chuva, neblina, ventos fortes).", dx: -85, dy: -55, branchId: "predador" },
      { id:"sol_9_s12", label:"Intuição do Trovão", tier:"support", cost: 10, requires:["tir_9_b6"],
        description:"Com 1+ Fúria: ganha +1 Iniciativa (corpo reage à estática da batalha antes dela começar).", dx: 0, dy: -95, branchId: "predador" }
    ],
  },
  // ── SEQ 8: POVO DA FÚRIA ───────────────────────────────────────────────────────────
  {
    id: "tir_8", seqNum: 8,
    label: "Povo da Fúria",
    focus: "Barril de Pólvora · Vendaval de Sangue · Força da Natureza",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"tir_8_core", label:"O Coração da Fúria", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A raiva é seu combustível. Escudo do Ar desvia projéteis mundanos.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Barril de Pólvora
      { id:"tir_8_b1", label:"Metabolismo Arruaceiro", tier:"base", cost: 15, requires:["tir_8_core"],
        description:"Bônus (1 PE). Ingestão de Álcool: cura 1d6 PV, ignora dor (3 turnos) e gera 2 Pontos de Fúria.", dx: -220, dy: -150, branchId: "polvora" },
      { id:"tir_8_s1", label:"Sopro do Dragão", tier:"support", cost: 10, requires:["tir_8_b1"],
        description:"Padrão (+2 PE) após beber: cone 5m causa 2d6 Dano Fogo. Requer faísca/atrito.", dx: -85, dy: -55, branchId: "polvora" },
      { id:"tir_8_s2", label:"Impacto de Boliche", tier:"support", cost: 10, requires:["tir_8_b1"],
        description:"Descarregar Tormenta (3+ Fúria): arremessa alvo 5m. Inimigos atingidos no caminho sofrem o dano.", dx: 0, dy: -95, branchId: "polvora" },

      { id:"tir_8_b2", label:"Provocar a Tempestade", tier:"base", cost: 15, requires:["tir_8_core"],
        description:"Movimento (1 PE). Força inimigos (10m) a focar ataques em você. Ganha 1 Fúria p/ ataque sofrido.", dx: -130, dy: -230, branchId: "polvora" },
      { id:"tir_8_s3", label:"Pele Entorpecida", tier:"support", cost: 10, requires:["tir_8_b2"],
        description:"Inimigos provocados sofrem -2 no dano físico causado contra você (tensão muscular automática).", dx: -85, dy: -55, branchId: "polvora" },
      { id:"tir_8_s4", label:"Contra-Ataque do Trovão", tier:"support", cost: 10, requires:["tir_8_b2"],
        description:"Reação: Se provocado errar ataque corpo a corpo, desfere um ataque básico gratuito.", dx: 0, dy: -95, branchId: "polvora" },

      // Ramo 2: O Vendaval de Sangue e Aço
      { id:"tir_8_b3", label:"Estado de Ira (Wrath)", tier:"base", cost: 15, requires:["tir_8_core"],
        description:"Bônus (3 PE). Por 3 turnos: +1 Ação de Ataque extra. Ignora penalidades de armas 'Lentas/Pesadas'.", dx: -10, dy: -225, branchId: "vendaval" },
      { id:"tir_8_s5", label:"Furacão de Lâminas", tier:"support", cost: 10, requires:["tir_8_b3"],
        description:"Ao derrotar inimigo em Wrath: realiza imediatamente um ataque básico gratuito em alvo adjacente.", dx: -85, dy: -55, branchId: "vendaval" },
      { id:"tir_8_s6", label:"Trovão Surdo", tier:"support", cost: 10, requires:["tir_8_b3"],
        description:"Acertar mesmo alvo 2x no turno impõe Atordoado (perde Reação e Movimento no próximo turno).", dx: 0, dy: -95, branchId: "vendaval" },

      { id:"tir_8_b4", label:"Investida do Tufão", tier:"base", cost: 15, requires:["tir_8_core"],
        description:"Padrão (2 PE). Corre 15m em linha reta. Inimigos no rastro sofrem 1d6+Força e são empurrados.", dx: 120, dy: -210, branchId: "vendaval" },
      { id:"tir_8_s7", label:"Esteira de Vácuo", tier:"support", cost: 10, requires:["tir_8_b4"],
        description:"Aliados seguindo o rastro no turno dobram velocidade e ignoram ataques de oportunidade.", dx: -85, dy: -55, branchId: "vendaval" },
      { id:"tir_8_s8", label:"Impacto Devastador", tier:"support", cost: 10, requires:["tir_8_b4"],
        description:"Empurrar inimigo contra parede causa +2d6 dano esmagamento e retira 1 ponto de Armadura.", dx: 0, dy: -95, branchId: "vendaval" },

      // Ramo 3: A Força da Natureza
      { id:"tir_8_b5", label:"Canhão de Vento", tier:"base", cost: 15, requires:["tir_8_core"],
        description:"Padrão (2 PE). Soco atmosférico (10m). Dano 1d6 + Força. Pode apagar fogueiras ou ventilar fumaça.", dx: 220, dy: -145, branchId: "natureza" },
      { id:"tir_8_s9", label:"Rajada Ampla", tier:"support", cost: 10, requires:["tir_8_b5"],
        description:"Usa aplauso violento: muda p/ Cone 5m. Dano do Canhão e arrasta alvos 2m p/ trás.", dx: -85, dy: -55, branchId: "natureza" },
      { id:"tir_8_s10", label:"Vento Condutor", tier:"support", cost: 10, requires:["tir_8_b5"],
        description:"Gaste +1 PE no soco 'através' de feitiço aliado p/ dobrar alcance e somar dano de contusão.", dx: 0, dy: -95, branchId: "natureza" },

      { id:"tir_8_b6", label:"Postura de Choque", tier:"base", cost: 15, requires:["tir_8_core"],
        description:"Bônus (2 PE). Tenciona aura: usa Força p/ Intimidação. Inimigos de Vontade fraca ficam abalados.", dx: 230, dy: 20, branchId: "natureza" },
      { id:"tir_8_s11", label:"Pisão Sísmico", tier:"support", cost: 10, requires:["tir_8_b6"],
        description:"Movimento: faz o chão tremer (3m), criando Terreno Difícil (racha o solo).", dx: -85, dy: -55, branchId: "natureza" },
      { id:"tir_8_s12", label:"Grito de Interrupção", tier:"support", cost: 10, requires:["tir_8_b6"],
        description:"Reação: Rugido ensurdecedor cancela magia inimiga a 10m (alvo falhando em Vontade).", dx: 0, dy: -95, branchId: "natureza" }
    ],
  },
  // ── SEQ 7: MARÍTIMO ───────────────────────────────────────────────────────────────
  {
    id: "tir_7", seqNum: 7,
    label: "Marítimo",
    focus: "Artilharia Abissal · Astrolábio Vivo · Domínio da Maré",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"tir_7_core", label:"O Filho da Tempestade", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Para os homens da terra o oceano é fronteira; para você é arma e estrada.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Artilharia Abissal
      { id:"tir_7_b1", label:"Beijo do Afogado", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Padrão (3 PE). Filme de água no rosto (10m). Alvo (DT 2 Vigor) fica silenciado e sufoca (1d6+Vig).", dx: -220, dy: -150, branchId: "artilharia" },
      { id:"tir_7_s1", label:"Pressão Gelada", tier:"support", cost: 10, requires:["tir_7_b1"],
        description:"Alvo sufocando sofre Desvantagem em testes Físicos e +1d6 Dano Frio p/ turno.", dx: -85, dy: -55, branchId: "artilharia" },
      { id:"tir_7_s2", label:"Prisão Condutora", tier:"support", cost: 10, requires:["tir_7_b1"],
        description:"Gasto 5 Fúria: aplica em 3 alvos. Dano Elétrico aliado causa explosão e dano em área.", dx: 0, dy: -95, branchId: "artilharia" },

      { id:"tir_7_b2", label:"Maré Crescente", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Padrão (4 PE). Onda massiva (Cone 10m) causa 2d8 + Vigor e empurra alvos 3m p/ trás.", dx: -130, dy: -230, branchId: "artilharia" },
      { id:"tir_7_s3", label:"Ressaca Brutal", tier:"support", cost: 10, requires:["tir_7_b2"],
        description:"Em vez de empurrar, a onda axialmente 'puxa' inimigos p/ sua frente (agrupamento).", dx: -85, dy: -55, branchId: "artilharia" },
      { id:"tir_7_s4", label:"Dissipação Tática", tier:"support", cost: 10, requires:["tir_7_b2"],
        description:"Cerra mãos p/ dissipar água em qualquer ponto, poupando aliados na mesma área da onda.", dx: 0, dy: -95, branchId: "artilharia" },

      { id:"tir_7_b3", label:"Jato Pressurizado", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Padrão (2 PE). Disparo de mãos (15m). Causa 2d8 Dano Contusão e empurra 3m.", dx: -10, dy: -225, branchId: "artilharia" },
      { id:"tir_7_s5", label:"Torrente de Fúria", tier:"support", cost: 10, requires:["tir_7_b3"],
        description:"Cada Ponto de Fúria acumulado adiciona +1 Dano Fixo ao Jato Pressurizado.", dx: -85, dy: -55, branchId: "artilharia" },

      // Ramo 2: O Astrolábio Vivo
      { id:"tir_7_b4", label:"Arremesso Perfeito", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Bônus/Padrão (1 PE). Mente calcula física em milissegundo. Ignora alcance e cobertura (exceto total).", dx: 120, dy: -210, branchId: "astrolabio" },
      { id:"tir_7_s6", label:"Ricochete Geométrico", tier:"support", cost: 10, requires:["tir_7_b4"],
        description:"Pode atingir inimigo invisível. Projétil quica em superfície p/ acertar 2º alvo a 5m.", dx: -85, dy: -55, branchId: "astrolabio" },
      { id:"tir_7_s7", label:"Marca do Navegador", tier:"support", cost: 10, requires:["tir_7_b4"],
        description:"Grita correção p/ aliado: próximo ataque à distância dele tem Vantagem e ignora cobertura.", dx: 0, dy: -95, branchId: "astrolabio" },

      { id:"tir_7_b5", label:"Radar Magnético", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Padrão (2 PE). Sintoniza campos em 30m. Detecta invisíveis e massas metálicas (armas/cofres).", dx: 220, dy: -145, branchId: "astrolabio" },
      { id:"tir_7_s8", label:"Deflexão Magnética", tier:"support", cost: 10, requires:["tir_7_b5"],
        description:"Reação: Antecipa e desvia trajetória de bala/lâmina metálica. Ganha +3 na Esquiva.", dx: -85, dy: -55, branchId: "astrolabio" },
      { id:"tir_7_s9", label:"Arquivo Mental", tier:"support", cost: 10, requires:["tir_7_b5"],
        description:"Foco mnemônico: Uma vez p/ sessão permite lembrar perfeitamente diálogo ou fraqueza de monstro.", dx: 0, dy: -95, branchId: "astrolabio" },

      // Ramo 3: O Domínio da Maré
      { id:"tir_7_b6", label:"Água Restauradora", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Padrão (2 PE). Luz aquosa restaura 1d10+Vig PV. Limpa Sangramento, Queimadura ou Veneno.", dx: 230, dy: 20, branchId: "dominio" },
      { id:"tir_7_s10", label:"Vapor Revigorante", tier:"support", cost: 10, requires:["tir_7_b6"],
        description:"Cria névoa (3m). Aliados curam-se aos poucos e recebem bônus contra frio extremo.", dx: -85, dy: -55, branchId: "dominio" },
      { id:"tir_7_s11", label:"Compartilhar Maré", tier:"support", cost: 10, requires:["tir_7_b6"],
        description:"Com 1+ Fúria: aliado ganha 10 PV Temp. Limpa assinatura do sangue (imprime rastreio 1h).", dx: 0, dy: -95, branchId: "dominio" },

      { id:"tir_7_b7", label:"Domínio Anfíbio", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Padrão (3 PE). Inunda área de 10m com fluxo constante (Terreno Difícil p/ inimigos).", dx: 170, dy: 145, branchId: "dominio" },
      { id:"tir_7_s12", label:"Predador do Fosso", tier:"support", cost: 10, requires:["tir_7_b7"],
        description:"No Domínio: Furtividade com Vantagem e +3m deslocamento gratuito.", dx: -85, dy: -55, branchId: "dominio" },
      { id:"tir_7_s13", label:"Correnteza Direcional", tier:"support", cost: 10, requires:["tir_7_b7"],
        description:"Bônus: Dita direção da correnteza (aliados dobram movimento; inimigos zeram).", dx: 0, dy: -95, branchId: "dominio" },

      { id:"tir_7_b8", label:"Caminho Correntes", tier:"base", cost: 15, requires:["tir_7_core"],
        description:"Passivo. Mestre da mobilidade. Pode usar Desengajar ou Correr (Dash) como Bônus em todos os turnos.", dx: 45, dy: 220, branchId: "dominio" },
      { id:"tir_7_s14", label:"Ataque Relâmpago", tier:"support", cost: 10, requires:["tir_7_b8"],
        description:"Mover 6m em linha antes de atacar causa +1d6 dano. +1 Armadura Natural (escamas ilusórias).", dx: -85, dy: -55, branchId: "dominio" },
      { id:"tir_7_s15", label:"Fúria da Perseguição", tier:"support", cost: 10, requires:["tir_7_b8"],
        description:"Usar Ação Bônus p/ Correr na direção de um inimigo gera 1 Ponto de Fúria.", dx: 0, dy: -95, branchId: "dominio" }
    ],
  },
  // ── SEQ 6: O ABENÇOADO PELO VENTO ──────────────────────────────────────────────────
  {
    id: "tir_6", seqNum: 6,
    label: "O Abençoado pelo Vento",
    focus: "O Fôlego do Furacão · Fúria do Ciclone · Olho da Tempestade",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"tir_6_core", label:"O Fôlego do Furacão", tier:"core", cost: 0, requires:[],
        description: "Poder Inato. Regra de Ouro: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A FÚRIA DO CICLONE
      { id:"tir_6_b1", label:"Lâminas de Vento", tier:"base", cost: 15, requires:["tir_6_core"],
        description: "Principal (2 PE). Ataque mágico à distância (20m) usando Instinto (Força) + Briga/Armas Brancas. Causa 2d8 Dano Letal (Cortante Mágico). Alvo rola Defesa com -2 Dados.", dx: -220, dy: -150, branchId: "ciclone" },
      { id:"tir_6_s1", label:"Rajada de Lâminas", tier:"support", cost: 10, requires:["tir_6_b1"],
        description: "Modificador (4 PE). Dispara cone de 5m: alvos testam Instinto (Esquiva) DT 4 ou sofrem 2d6 Dano Letal (metade se sucesso).", dx: -85, dy: -55, branchId: "ciclone" },
      { id:"tir_6_s2", label:"Vento Condutor", tier:"support", cost: 10, requires:["tir_6_b1"],
        description: "Modificador (Nenhum). Se a lâmina atravessar feitiço de área aliado, absorve e aplica sua condição secundária no acerto.", dx: 0, dy: -95, branchId: "ciclone" },

      { id:"tir_6_b2", label:"Investida do Tufão", tier:"base", cost: 15, requires:["tir_6_core"],
        description: "Principal (2 PE). Voa até 15m em linha reta através de inimigos; causa 1d6 + Instinto (Força) Dano de Impacto Mágico e empurra 3m.", dx: -130, dy: -230, branchId: "ciclone" },
      { id:"tir_6_s3", label:"Impacto Devastador", tier:"support", cost: 10, requires:["tir_6_b2"],
        description: "Modificador (Nenhum). Empurrar contra objeto sólido causa +2d6 Dano de Contusão e impõe a condição Atordoado por 1 rodada.", dx: -85, dy: -55, branchId: "ciclone" },
      { id:"tir_6_s4", label:"Esteira de Vácuo", tier:"support", cost: 10, requires:["tir_6_b2"],
        description: "Modificador (Nenhum). Rastro do voo dobra velocidade de movimento de aliados que o seguirem no mesmo turno.", dx: 0, dy: -95, branchId: "ciclone" },

      // Ramo 2: O OLHO DA TEMPESTADE
      { id:"tir_6_b3", label:"Barreira de Vento Uivante", tier:"base", cost: 15, requires:["tir_6_core"],
        description: "Reação (2 PE). Concede +4 Dados na Defesa contra ataque físico iminente a você ou aliado adjacente. Desvia projéteis.", dx: -10, dy: -225, branchId: "olho" },
      { id:"tir_6_s5", label:"Vento Repulsor", tier:"support", cost: 10, requires:["tir_6_b3"],
        description: "Modificador (Nenhum). Bloquear com sucesso ataque corpo a corpo joga o atacante 3m para trás, correndo o risco de cair.", dx: -85, dy: -55, branchId: "olho" },
      { id:"tir_6_s6", label:"Almofada de Ar", tier:"support", cost: 10, requires:["tir_6_b3"],
        description: "Modificador (Nenhum). Reação: anula 100% de Dano de Queda de aliado, garantindo aterrissagem segura de pé.", dx: 0, dy: -95, branchId: "olho" },

      { id:"tir_6_b4", label:"Vórtice de Sucção", tier:"base", cost: 15, requires:["tir_6_core"],
        description: "Principal (3 PE). Mini-tornado a até 20m puxa alvos em 3m de raio. Teste Instinto (Força) DT 4 ou fica Imobilizado.", dx: 120, dy: -210, branchId: "olho" },
      { id:"tir_6_s7", label:"Chuva de Detritos", tier:"support", cost: 10, requires:["tir_6_b4"],
        description: "Modificador (Nenhum). Inimigos presos no vórtice sofrem 2d6 Dano Letal (Cortante/Perfurante) no início de seus turnos.", dx: -85, dy: -55, branchId: "olho" },
      { id:"tir_6_s8", label:"Prisão de Vento", tier:"support", cost: 10, requires:["tir_6_b4"],
        description: "Modificador (Nenhum). Consolida-se em prisão de vento cilíndrica de 3r que bloqueia linha de visão e impede qualquer travessia de ataques ou magias.", dx: 0, dy: -95, branchId: "olho" },

      // Ramo 3: O XAMÃ ATMOSFÉRICO
      { id:"tir_6_b5", label:"Invocar Tempestade Local", tier:"base", cost: 15, requires:["tir_6_core"],
        description: "Completa (4 PE). Chuva torrencial ou nevasca (30m). Terreno Difícil; -2 Dados em Percepção e ataques à distância para inimigos.", dx: 220, dy: -145, branchId: "xama" },
      { id:"tir_6_s9", label:"Relâmpago Oportunista", tier:"support", cost: 10, requires:["tir_6_b5"],
        description: "Modificador (Reação). 1x/rodada: atinge inimigo na tempestade que tentou atacar aliado com 2d8 Dano Elétrico.", dx: -85, dy: -55, branchId: "xama" },
      { id:"tir_6_s10", label:"Silêncio da Neve", tier:"support", cost: 10, requires:["tir_6_b5"],
        description: "Modificador (Nenhum). A nevasca impõe efeito Silêncio na área de 30m, impedindo componentes verbais e sussurros.", dx: 0, dy: -95, branchId: "xama" },

      { id:"tir_6_b6", label:"Corpo Etéreo", tier:"base", cost: 15, requires:["tir_6_core"],
        description: "Bônus (3 PE). Corpo semi-transparente por 1min. Resistência a Dano Físico Não-Mágico (metade); não provoca Ataques de Oportunidade.", dx: 230, dy: 20, branchId: "xama" },
      { id:"tir_6_s11", label:"Incorpóreo", tier:"support", cost: 10, requires:["tir_6_b6"],
        description: "Modificador (Nenhum). Atravessa paredes finas (wood/gesso/vidro) e portas trancadas não-mágicas como brisa.", dx: -85, dy: -55, branchId: "xama" },
      { id:"tir_6_s12", label:"Abraço da Tempestade", tier:"support", cost: 10, requires:["tir_6_b6"],
        description: "Modificador (Nenhum). Imunidade a Dano Elétrico. Ser atingido por Dano Elétrico cura seus PVs no exato valor do dano.", dx: 0, dy: -95, branchId: "xama" }
    ]
  },
  // ── SEQ 5: O CANTOR DO OCEANO ──────────────────────────────────────────────────────
  {
    id: "tir_5", seqNum: 5,
    label: "O Cantor do Oceano",
    focus: "A Harmonia do Caos · Arauto do Relâmpago · Cântico da Calamidade",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"tir_5_core", label:"A Harmonia do Caos", tier:"core", cost: 0, requires:[],
        description: "Poder Inato. Regra de Custo de Semideus: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O ARAUTO DO RELÂMPAGO
      { id:"tir_5_b1", label:"O Arco da Tempestade", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Principal (4 PE). Acerto Perfeito (inadulterável por esquiva). Flecha de relâmpago sólido causa 3d10 Dano Elétrico/Sagrado.", dx: -220, dy: -150, branchId: "arauto_relampago" },
      { id:"tir_5_s1", label:"Fúria Conduzida", tier:"support", cost: 20, requires:["tir_5_b1"],
        description: "Modificador (Nenhum). Para cada Ponto de Fúria atual, o arco ignora 1 ponto de Armadura (RD) do alvo.", dx: -85, dy: -55, branchId: "arauto_relampago" },
      { id:"tir_5_s2", label:"Estilhaço Estático", tier:"support", cost: 20, requires:["tir_5_b1"],
        description: "Modificador (Nenhum). Ao atingir o alvo, explode causando 1d8 Dano Elétrico a inimigos a até 3 metros.", dx: 0, dy: -95, branchId: "arauto_relampago" },

      { id:"tir_5_b2", label:"Julgamento Celeste", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Bônus (3 PE). Relâmpago cai no alvo (20m): 2d8 Dano Elétrico (inadequado para esquiva). Vigor DT 4 ou Atordoado por 1 rodada.", dx: -130, dy: -230, branchId: "arauto_relampago" },
      { id:"tir_5_s3", label:"Teia Condutora", tier:"support", cost: 20, requires:["tir_5_b2"],
        description: "Modificador (Nenhum). Ao errar ou atingir condutor (água, metal), eletrifica área de 5m: causa 1d6 Dano Elétrico contínuo.", dx: -85, dy: -55, branchId: "arauto_relampago" },

      { id:"tir_5_b3", label:"Arma de Tempestade", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Bônus (2 PE). Imbui arma por 3 turnos: ganha Purificação (+1d6 Dano Elétrico) e Vantagem no próximo ataque.", dx: -10, dy: -225, branchId: "arauto_relampago" },
      { id:"tir_5_s4", label:"Cobras Elétricas", tier:"support", cost: 20, requires:["tir_5_b3"],
        description: "Modificador (Nenhum). Ao errar, dispersa energia e causa 1d4 Dano Elétrico garantido a todos a até 3 metros.", dx: -85, dy: -55, branchId: "arauto_relampago" },
      { id:"tir_5_s5", label:"O Telégrafo do Trovão", tier:"support", cost: 20, requires:["tir_5_b3"],
        description: "Modificador (+3 PE). Força de combate: infunde mensagem vocal em raio que viaja milhas até aliado/NPC e ressoa.", dx: 0, dy: -95, branchId: "arauto_relampago" },

      // Ramo 2: O CÂNTICO DA CALAMIDADE
      { id:"tir_5_b4", label:"A Canção da Devoção", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Principal Sustentada (3 PE/turno). Melodia hipnótica em 15m. Inimigos testam Vontade vs Performance/Ocultismo ou ficam Confusos e Fascinados.", dx: 120, dy: -210, branchId: "cantico" },
      { id:"tir_5_s6", label:"Fúria Harmoniosa", tier:"support", cost: 20, requires:["tir_5_b4"],
        description: "Modificador (Nenhum). Aliados dentro da área ganham +1 Dado em suas rolagens de Ataque e Dano.", dx: -85, dy: -55, branchId: "cantico" },
      { id:"tir_5_s7", label:"Afogamento Espiritual", tier:"support", cost: 20, requires:["tir_5_b4"],
        description: "Modificador (Nenhum). Alvos sob transe por mais de 1r começam a Sufocar (dano de asfixia contínuo) mesmo em terra seca.", dx: 0, dy: -95, branchId: "cantico" },

      { id:"tir_5_b5", label:"O Réquiem do Desespero", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Livre (4 PE, 1x/cena). Grito rasga sanidade em cone 10m: 2d10 Dano Psíquico. Vontade DT 4 ou adquire a condição Frenesi.", dx: 220, dy: -145, branchId: "cantico" },
      { id:"tir_5_s8", label:"Eco do Trovão", tier:"support", cost: 20, requires:["tir_5_b5"],
        description: "Modificador (Nenhum). Onda de choque derruba inimigos médios/pequenos (Caído) e estilhaça objetos de vidro.", dx: -85, dy: -55, branchId: "cantico" },

      { id:"tir_5_b6", label:"O Hino da Fúria", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Livre (3 PE). Por 2 rodadas, dobra Força para peso e ataques causam Dano Máximo automático. Ativar gera 1 Fúria.", dx: 230, dy: 20, branchId: "cantico" },
      { id:"tir_5_s9", label:"Canto Ininterrupto", tier:"support", cost: 20, requires:["tir_5_b6"],
        description: "Modificador (Nenhum). Ganha +2 de Armadura contra projéteis e torna-se imune à condição Atordoado.", dx: -85, dy: -55, branchId: "cantico" },
      { id:"tir_5_s10", label:"Eco da Violência", tier:"support", cost: 20, requires:["tir_5_b6"],
        description: "Modificador (+2 PE). Até 2 aliados a 10m ganham +3m de deslocamento e propriedade Destruidora nos ataques corpo a corpo.", dx: 0, dy: -95, branchId: "cantico" },

      // Ramo 3: O ESCULTOR DE TSUNAMIS
      { id:"tir_5_b7", label:"Prisão do Furacão", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Bônus (2 PE). Ventos imobilizam inimigo (15m). Instinto (Força) DT 4 ou Imobilizado e levitado a 1m do chão.", dx: 170, dy: 145, branchId: "escultor" },
      { id:"tir_5_s11", label:"Fúria Centrífuga", tier:"support", cost: 20, requires:["tir_5_b7"],
        description: "Modificador (Nenhum). Inimigo imobilizado sofre 1d8 Dano Letal (Cortante) no início do turno se tentar se soltar.", dx: -85, dy: -55, branchId: "escultor" },
      { id:"tir_5_s12", label:"Zona de Vácuo Protetor", tier:"support", cost: 20, requires:["tir_5_b7"],
        description: "Modificador (Nenhum). Cria escudo de tornados ao seu redor, defletindo automaticamente projéteis e balas comuns.", dx: 0, dy: -95, branchId: "escultor" },

      { id:"tir_5_b8", label:"Cortina do Oceano", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Principal (3 PE). Escudo/Muralha de água (30 PV). Bloqueia linha de visão. Evapora e anula ataques de Fogo/calor.", dx: 45, dy: 220, branchId: "escultor" },
      { id:"tir_5_s13", label:"Chuva Corrosiva", tier:"support", cost: 20, requires:["tir_5_b8"],
        description: "Modificador (Nenhum). Água torna-se ácida: inimigos que atravessarem sofrem 2d8 Dano Corrosão e perdem 1 Armadura permanentemente.", dx: -85, dy: -55, branchId: "escultor" },
      { id:"tir_5_s14", label:"Lubrificação Tática", tier:"support", cost: 20, requires:["tir_5_b8"],
        description: "Modificador (Nenhum). Água se espalha em área 5x5m como óleo: inimigo que correr cai (Caído) e desliza.", dx: 0, dy: -95, branchId: "escultor" },

      { id:"tir_5_b9", label:"Esfera de Afogamento", tier:"base", cost: 30, requires:["tir_5_core"],
        description: "Principal (4 PE). Engolfa alvo em bolha de água (3m). Instinto (Destreza) DT 4 ou fica Imobilizado e Sufocando. Anula magias de Fogo/Elétricas dele.", dx: -90, dy: 300, branchId: "escultor" },
      { id:"tir_5_s15", label:"Prisão de Fervura", tier:"support", cost: 20, requires:["tir_5_b9"],
        description: "Modificador (Nenhum). Feitiço de Fogo ou Eletricidade atinge a esfera: ela explode causando o dobro do dano de forma inesquivável.", dx: -85, dy: -55, branchId: "escultor" }
    ]
  },
  // ── SEQ 4: SACERDOTE DA CATÁSTROFE ──────────────────────────────────────────────────
  {
    id: "tir_4", seqNum: 4,
    label: "Sacerdote da Catástrofe",
    focus: "O Senhor da Tormenta · Arauto da Extinção · Senhor da Atmosfera",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"tir_4_core", label:"O Senhor da Tormenta", tier:"core", cost: 0, requires:[],
        description: "Poder Inato. Regra de Ouro: O jogador escolhe UM Nodo Base de qualquer Ramo gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O ARAUTO DA EXTINÇÃO
      { id:"tir_4_b1", label:"O Grande Terremoto", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal (5 PE). Bate no chão; em 20m raio inimigos testam Instinto (Esquiva) ou ficam Caídos e sofrem 2d10 Dano Impacto. Terreno difícil; magma causa 1d8 Fogo/turno.", dx: -220, dy: -150, branchId: "extincao" },
      { id:"tir_4_s1", label:"Fenda Prisional", tier:"support", cost: 20, requires:["tir_4_b1"],
        description: "Modificador (Nenhum). Abre vala exata sob inimigo; se falhar no reflexo, soterra (Imobilizado) e exige teste Força DT 4 para sair.", dx: -85, dy: -55, branchId: "extincao" },
      { id:"tir_4_s2", label:"Muralha de Fogo Negro", tier:"support", cost: 20, requires:["tir_4_b1"],
        description: "Modificador (1 Ponto de Fúria). Lava cria barreira (10m) que bloqueia linha de visão e restringe passivamente avanço de entidades das Trevas.", dx: 0, dy: -95, branchId: "extincao" },

      { id:"tir_4_b2", label:"Tsunami", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal (6 PE). Onda colossal (10m) varre linha de 30m x 10m. Alvos testam Instinto (Força) ou sofrem 3d10 Dano de Impacto e são Arrastados. Cúpula suporta 50 Dano.", dx: -130, dy: -230, branchId: "extincao" },
      { id:"tir_4_s3", label:"Gaiola Elétrica", tier:"support", cost: 20, requires:["tir_4_b2"],
        description: "Modificador (2 Pontos de Fúria). Injeta raios na cúpula; inimigo que tentar atravessar sofre 2d8 Dano Elétrico automático e perde Movimento.", dx: -85, dy: -55, branchId: "extincao" },
      { id:"tir_4_s4", label:"Erosão Silenciosa", tier:"support", cost: 20, requires:["tir_4_b2"],
        description: "Modificador (Nenhum). Emite fluxo de água rasteiro que dissolve matéria orgânica e rocha por 3r, causando Dano de Ácido severo.", dx: 0, dy: -95, branchId: "extincao" },

      { id:"tir_4_b3", label:"Domínio das Calamidades", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Completa (6 PE). Bioma desastre (50m): Inundação Severa (arrasta e afunda) ou Nevasca Absoluta (1d6 Dano Frio/turno, impede cura).", dx: -10, dy: -225, branchId: "extincao" },
      { id:"tir_4_s5", label:"Frio Repentino", tier:"support", cost: 20, requires:["tir_4_b3"],
        description: "Modificador (1 Ponto de Fúria). Congela a água instantaneamente: inimigos molhados ficam Congelados (Paralisados).", dx: -85, dy: -55, branchId: "extincao" },
      { id:"tir_4_s6", label:"Chuva de Granizo Férreo", tier:"support", cost: 20, requires:["tir_4_b3"],
        description: "Modificador (Nenhum). Granizo de gelo impõe -2 Dados em rolagens de Concentração e causa 1d4 Dano Impacto a cada ação iniciada.", dx: 0, dy: -95, branchId: "extincao" },

      { id:"tir_4_b4", label:"Fluxo Erosivo Silencioso", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal (3 PE). Água pressurizada (15m) ignora Armadura e causa 2d8 Dano Ácido/Erosão. Cura aliado de Paralisia/Petrificação/Lentidão.", dx: 120, dy: -210, branchId: "extincao" },
      { id:"tir_4_s7", label:"Infiltração Fluida", tier:"support", cost: 20, requires:["tir_4_b4"],
        description: "Modificador (Nenhum). Água silenciosa passa sob portas; ganha propriedade Surpresa e Vantagem no ataque.", dx: -85, dy: -55, branchId: "extincao" },
      { id:"tir_4_s8", label:"Erosão Estrutural", tier:"support", cost: 20, requires:["tir_4_b4"],
        description: "Modificador (1 Ponto de Fúria). Direciona água para fundações de construções; colapsam completamente no turno seguinte.", dx: 0, dy: -95, branchId: "extincao" },

      // Ramo 2: O SENHOR DA ATMOSFERA
      { id:"tir_4_b5", label:"O Furacão", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal Sustentada (5 PE + 1 PE/t). Tornado móvel (5m r): Instinto (Força) DT 5 ou 3d8 Dano Contusão e Caído. Corta linha de visão.", dx: 220, dy: -145, branchId: "atmosfera" },
      { id:"tir_4_s9", label:"O Caos Livre", tier:"support", cost: 20, requires:["tir_4_b5"],
        description: "Modificador (Nenhum). Solta sustentação: tornado move-se aleatoriamente. Dano sobe para 4d8, mas atinge aliados e inimigos.", dx: -85, dy: -55, branchId: "atmosfera" },
      { id:"tir_4_s10", label:"Barreira de Pássaros", tier:"support", cost: 20, requires:["tir_4_b5"],
        description: "Modificador (2 Pontos de Fúria). Acelera micro-lâminas dentro do tornado; inimigos na área sofrem Sangramento Severo (1d6 PV/turno).", dx: 0, dy: -95, branchId: "atmosfera" },

      { id:"tir_4_b6", label:"Legião de Lâminas de Vento", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal (5 PE + 1 Fúria). Foices esféricas (10m): impossível Bloqueio/Escudo. Instinto (Esquiva) ou sofre 4d8 Dano Cortante Mágico.", dx: 230, dy: 20, branchId: "atmosfera" },
      { id:"tir_4_s11", label:"Vácuo Cortante", tier:"support", cost: 20, requires:["tir_4_b6"],
        description: "Modificador (Nenhum). Corta oxigênio local: sobreviventes adquirem a condição Silenciado por 1 rodada.", dx: -85, dy: -55, branchId: "atmosfera" },
      { id:"tir_4_s12", label:"Foco do Executor", tier:"support", cost: 20, requires:["tir_4_b6"],
        description: "Modificador (+2 Pontos de Fúria). Direciona lâminas a alvo único: dano base salta para 6d8, rasgando escudos e carne.", dx: 0, dy: -95, branchId: "atmosfera" },

      { id:"tir_4_b7", label:"O Dilúvio", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Completa (6 PE). Chuva torrencial/nevasca (100m). Visão cai para 3m; apaga auras mágicas e rastros. Sua visão é perfeita na área.", dx: 170, dy: 145, branchId: "atmosfera" },
      { id:"tir_4_s13", label:"Frio Paralisante", tier:"support", cost: 20, requires:["tir_4_b7"],
        description: "Modificador (Nenhum). Alvos na área por 2+ turnos ficam Lentos e com +1 DT em testes de Vontade/Concentração.", dx: -85, dy: -55, branchId: "atmosfera" },
      { id:"tir_4_s14", label:"O Grito do Tufão", tier:"support", cost: 20, requires:["tir_4_b7"],
        description: "Modificador (Ação Bônus). 1x/dilúvio: rugido sônico a 10m exige Vontade DT 4 ou sofre dano sônico, Caído e Surdo.", dx: 0, dy: -95, branchId: "atmosfera" },

      { id:"tir_4_b8", label:"O Filho do Vento", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Movimento (3 PE). Bolha aerodinâmica move-se 20m verticalmente ou sobre água. Sem oportuno; causa 1d6 Dano Sônico ao passar.", dx: 45, dy: 220, branchId: "atmosfera" },
      { id:"tir_4_s15", label:"Estrondo Sônico", tier:"support", cost: 20, requires:["tir_4_b8"],
        description: "Modificador (Nenhum). Quebra barreira do som na saída ou chegada: inimigos in 3m testam Instinto (Vigor) DT 4 ou ficam Atordoados.", dx: -85, dy: -55, branchId: "atmosfera" },
      { id:"tir_4_s16", label:"Escudo de Turbulência", tier:"support", cost: 20, requires:["tir_4_b8"],
        description: "Modificador (1 Ponto de Fúria). 50% de chance de defletir e rebater qualquer projétil físico ou bala de volta ao atirador.", dx: 0, dy: -95, branchId: "atmosfera" },

      // Ramo 3: O CÓDICE DA TEMPESTADE
      { id:"tir_4_b9", label:"O Trovão em Cadeia", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal (4 PE). Raio de 3d10 Dano Elétrico salta p/ alvo secundário (2d10) e terciário (1d10). Dano Dobrado vs mortos-vivos.", dx: -90, dy: 300, branchId: "codice" },
      { id:"tir_4_s17", label:"Foco Único", tier:"support", cost: 20, requires:["tir_4_b9"],
        description: "Modificador (1 Ponto de Fúria). Concentra toda voltagem: causa 6d10 dano e impõe condição Carbonizado (-1 Armadura permanentemente).", dx: -85, dy: -55, branchId: "codice" },
      { id:"tir_4_s18", label:"Arco Paralisante", tier:"support", cost: 20, requires:["tir_4_b9"],
        description: "Modificador (Nenhum). Todos os inimigos atingidos testam Instinto (Vigor) DT 4 ou perdem Ação de Movimento no próximo turno.", dx: 0, dy: -95, branchId: "codice" },

      { id:"tir_4_b10", label:"Muralha Abissal", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal/Reação (4 PE). Muralha de água (10m x 5m) corta dano de projéteis/magias pela metade e concede +3 Dados contra maldições.", dx: 110, dy: 300, branchId: "codice" },
      { id:"tir_4_s19", label:"Muralha Eletrificada", tier:"support", cost: 20, requires:["tir_4_b10"],
        description: "Modificador (1 Ponto de Fúria). Injeta raios: inimigos que tocarem sofrem 2d10 Dano Elétrico inesquivável e ficam Lentos por 1r.", dx: -85, dy: -55, branchId: "codice" },
      { id:"tir_4_s20", label:"Colapso Esmagador", tier:"support", cost: 20, requires:["tir_4_b10"],
        description: "Modificador (Ação Bônus). Desfaz muralha e dezenas de toneladas de água despencam: causa 2d8 Dano Contusão e impõe Caído.", dx: 0, dy: -95, branchId: "codice" },

      { id:"tir_4_b11", label:"A Melodia da Morte", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal Sustentada (5 PE). Sinfonia anula funcionamento de Artefatos Selados Grau 2/3 (50% de chance de falha ao usar na área).", dx: 0, dy: 380, branchId: "codice" },
      { id:"tir_4_s21", label:"Choque de Interferência", tier:"support", cost: 20, requires:["tir_4_b11"],
        description: "Modificador (Nenhum). Falha do artefato causa feedback mental de 2d6 Dano Psíquico (Sanidade) no usuário do item.", dx: -85, dy: -55, branchId: "codice" },
      { id:"tir_4_s22", label:"Fúria Melódica", tier:"support", cost: 20, requires:["tir_4_b11"],
        description: "Modificador (2 Pontos de Fúria). A melodia desintegra circles rituais e barreiras mágicas contínuas após 1 rodada de exposição.", dx: 0, dy: -95, branchId: "codice" },

      { id:"tir_4_b12", label:"Rugido do Cataclismo", tier:"base", cost: 30, requires:["tir_4_core"],
        description: "Principal (5 PE + 2 Fúria). Rugido em cone 15m: Instinto (Força) DT 5 ou 3d10 Dano Sônico/Impacto e arremessado 5-10m; destroça estruturas.", dx: 60, dy: 450, branchId: "codice" },
      { id:"tir_4_s23", label:"Rompedor de Mares", tier:"support", cost: 20, requires:["tir_4_b12"],
        description: "Modificador (Nenhum). Abre mar temporariamente por 1min criando trincheira seca; ou limpa fumaça/névoa/gás em raio de 50m.", dx: -85, dy: -55, branchId: "codice" },
      { id:"tir_4_s24", label:"Traumatismo Craniano", tier:"support", cost: 20, requires:["tir_4_b12"],
        description: "Modificador (Nenhum). Estoura tímpanos: aplica Sangramento Contínuo e impede magias que exijam Concentração ou verbais por 1 rodada.", dx: 0, dy: -95, branchId: "codice" }
    ]
  },
  SEQ3,
  SEQ2,
  SEQ1
];

// ── KEYSTONES TIRANO ────────────────────────
export const tyrantKeystones: Keystone[] = [
  // SEQ 9
  { id: "tir_key1", label: "O Titã do Convés", cost: 20,
    requires: ["tir_9_b3", "tir_9_b1"],
    description: "Conexão Pétrea: Ativar Força da Tempestade manifesta Escamas sem custo. Ganha Armadura 2 e imortalidade a empurrões." },
  { id: "tir_key2", label: "O Habitat do Leviatã", cost: 20,
    requires: ["tir_9_b2", "tir_9_b5"],
    description: "Rei da Água: Vantagem em Esquiva em locais molhados. Submerso ganha Invisibilidade e Regeneração 2 PV." },
  { id: "tir_key3", label: "Fúria do Predador Alfa", cost: 20,
    requires: ["tir_9_b4", "tir_9_b6"],
    description: "Sede de Sangue: Ataques desarmados Cruéis. Descarregar Tormenta cura 2 PV por Ponto de Fúria gasto." },

  // SEQ 8
  { id: "tir_key4", label: "Masoquismo da Ira", cost: 20,
    requires: ["tir_8_b1", "tir_8_b2"],
    description: "Catalisador de Dor: Retirar 20%+ de Vida Máxima em um golpe maximiza sua Fúria (5 BR) instantaneamente." },
  { id: "tir_key5", label: "Fúria Inesgotável", cost: 20,
    requires: ["tir_8_b3", "tir_8_b4"],
    description: "Quebra de Limite: Em Wrath pode sofrer 1d6 Dano Letal p/ comprar +1 Ação Padrão extra (sem limite)." },
  { id: "tir_key6", label: "Epicentro", cost: 20,
    requires: ["tir_8_b5", "tir_8_b6"],
    description: "Furacão Humano: Com 3+ Fúria cria vácuo (2m). Projéteis -2 dados. Inimigos agem em terreno difícil." },

  // SEQ 7 Superiores
  { id: "tir_key7", label: "Fúria de Tsunami", cost: 20,
    requires: ["tir_7_b2", "tir_8_core"],
    description: "Com 3+ Fúria: Magias de água custam metade. Gastar Fúria em Maré Crescente aumenta cone em 2m por ponto." },
  { id: "tir_key8", label: "O Veredito do Horizonte", cost: 20,
    requires: ["tir_7_b4"],
    description: "Foco Letal: Se não se mover, Arremesso Perfeito gera 2 Fúria e ignora bloqueio/aparar físico." },
  { id: "tir_key9", label: "O Coração do Oceano", cost: 20,
    requires: ["tir_7_b7", "tir_8_core"],
    description: "Simbiose Aquática: Iniciar turno em água gera 1 Fúria. Maré Crescente em terreno molhado sobe dado (d8->d10)." },
  { id: "tir_key10", label: "O Olho do Furacão", cost: 20,
    requires: ["tir_7_b8", "tir_8_b5"],
    description: "Tanque de Controle: Correr gasta 1 Fúria p/ arrastar ventos (3m). Inimigos em terreno difícil e projéteis com Desvantagem." },
  { id: "tir_key11", label: "A Vingança do Leviatã", cost: 20,
    requires: ["tir_7_b3", "tir_8_b3"],
    description: "Retaliação: Acertar inimigo com Golpe Violento (S8) + 2 Fúria: aplica Afogamento Silencioso (S7) automático." },
  { id: "tir_key12", label: "O Capitão Fantasma", cost: 20,
    requires: ["tir_7_b4", "tir_7_b2"],
    description: "Aura de Capitão (4 PE): Por 3 turnos aliados (20m) ignoram cobertura e causam dano massivo." },

  // SEQ 6
  { id: "tir_key13", label: "A Ira de Zeus", cost: 20,
    requires: ["tir_6_b5", "tir_6_s9"],
    description: "O Conjurador de Tempestades Supremo: Enquanto a Tempestade Local estiver ativa, você pode invocar um relâmpago de 2d8 Dano Elétrico gratuito e automático sobre um inimigo no início de seu turno." },
  { id: "tir_key14", label: "O Olho do Furacão", cost: 20,
    requires: ["tir_6_b2", "tir_6_b4"],
    description: "O Epicentro da Calamidade: Ao usar a Investida do Tufão, você arrasta o Vórtice de Sucção com você. Inimigos a até 3m do voo sofrem o dano de impacto e dilaceração e terminam atordoados ao seu redor." },
  { id: "tir_key15", label: "A Carga do Deus do Trovão", cost: 20,
    requires: ["tir_6_b2", "tir_8_core"],
    description: "O Ataque Devastador Linear: Ação Completa (5 PE e 2 Fúria): voa 60m em linha reta através de corpos. Inimigos na rota testam Instinto (Esquiva) DT 5 ou sofrem 6d10 Dano Sônico/Impacto e ficam Atordoados." },
  { id: "tir_key16", label: "A Prisão de Vácuo", cost: 20,
    requires: ["tir_6_b3", "tir_6_b4"],
    description: "O Controle de Asfixia Supremo: Ação Completa (6 PE e 3 Fúria): cria prisão cilíndrica a vácuo ao redor de um inimigo. Alvo fica Silenciado, Cego e sofre Dano de Asfixia progressivo por rodada." },

  // SEQ 5
  { id: "tir_key17", label: "O Coro da Destruição", cost: 40,
    requires: ["tir_5_b4", "tir_5_b1"],
    description: "Symphony of Calamity: Ação Completa (8 PE, gasta toda Fúria, mín 3): para cada Fúria gasta, invoca automaticamente um Julgamento Celeste (2d8 dano + Atordoar) contra inimigos no campo." },
  { id: "tir_key18", label: "O Abraço do Leviatã", cost: 40,
    requires: ["tir_5_b7", "tir_5_b8"],
    description: "Pressure Zone: Gaste 6 PE e 2 Fúria. Ar em 15m vira denso como água abissal por 3r: inimigos sofrem -4 dados nos ataques e não podem voar/pular. Suas magias ganham Vantagem." },
  { id: "tir_key19", label: "O Passo do Relâmpago", cost: 40,
    requires: ["tir_5_core", "tir_5_b5"],
    description: "Storm Flash: Reação (5 PE) ao ser atacado: desfaz-se em relâmpago, esquivando e teleportando-se a 30m. O estrondo causa efeito do Réquiem do Desespero a até 3m da chegada." },
  { id: "tir_key20", label: "A Tempestade Condutiva", cost: 40,
    requires: ["tir_5_b3", "tir_5_s15"],
    description: "O Combo de Área Absoluto: Ao atacar água ou chuva corrosiva com arma eletrificada por Arma de Tempestade, todos tocando o líquido sofrem 3d10 Dano Elétrico irredutível e Vigor DT 5 ou paralisados." },

  // SEQ 4
  { id: "tir_key21", label: "O Fim do Mundo Visível", cost: 40,
    requires: ["tir_4_b1", "tir_4_b7"],
    description: "Apocalyptic Domain: Ação Completa (8 PE e 4 Fúria): funde terremoto e dilúvio em área de 50m. Água do dilúvio escorre para as fendas de lava gerando vapor superaquecido (Geysers). Todos os inimigos sofrem dano de impacto e fogo (vapor) e ficam Cegos por cinzas/névoa." },
  { id: "tir_key22", label: "O Exército do Vento Cortante", cost: 40,
    requires: ["tir_4_s10", "tir_4_core"],
    description: "Son of the Wind Supremo: Ação Livre (2 Fúria): funde o corpo a voo, tornando-se intangível a projéteis mundanos durante o voo. Qualquer inimigo sobre o qual voar por cima sofre 2d8 Dano Cortante inesquivável." },
  { id: "tir_key23", label: "O Silêncio do Leviatã", cost: 40,
    requires: ["tir_4_b11", "tir_4_s14"],
    description: "Nullification Roar: Reação (6 PE e toda Fúria, 1x/combate) contra feitiço letal, invocação de Semideus ou Artefato Grau 1: apaga a magia com rugido sônico, empurra o inimigo 5m para trás e faz ele perder a próxima Ação Principal." },
  { id: "tir_key24", label: "A Ira de Atlântida", cost: 40,
    requires: ["tir_4_b2", "tir_4_b5"],
    description: "The Leviathan's Grasp: Ação Completa (8 PE e 4 Fúria): cria Tromba D'água Colossal (Maelstrom) em cilindro de 10m r e 20m h. Alvos sofrem 5d10 Dano Impacto/Asfixia, viram Submersos/Em Queda Livre e caem sofrendo dano." },
  { id: "tir_key25", label: "O Domínio da Falha Tectônica", cost: 40,
    requires: ["tir_4_b1", "tir_4_b4"],
    description: "Fault Line Sovereign: O Grande Terremoto cria fenda de lava permanente. Ação Livre (1 Fúria): comanda lava a cuspir jatos de magma (2d8 Dano Fogo) em até 5m. Fenda bloqueia e corta eficácia de Trevas/Sombras pela metade." },
  { id: "tir_key26", label: "A Tempestade Neural", cost: 40,
    requires: ["tir_4_b9", "tir_4_b12"],
    description: "Synaptic Overload: Ação Padrão (6 PE e 3 Fúria, 1x/combate): sincroniza pulso elétrico e sônico no crânio do alvo (20m). Causa 4d10 Dano Elétrico/Sônico ignorando Armadura/Escudos. Se sobreviver, testa Vigor DT 5 ou fica Surdo, sem Concentração e Atordoado." },
  { id: "tir_key27", label: "A Canção do Silêncio", cost: 40,
    requires: ["tir_4_b11", "tir_4_b7"],
    description: "The Abyssal Requiem: Ação Completa (8 PE e 5 Fúria): conjura Dilúvio e Melodia em área de 50m. Cria Zona Morta mágica: Artefatos Grau 2/3 hibernam por 3r; corta auras/adivinhação/telepatia/fios; magias de fogo sofrem +3 DT e metade do dano." },

  // SEQ 3
  { id: "tir_key28", label: "O Senhor da Topografia", cost: 40,
    requires: ["tir_9_b5", "tir_4_b3", "tir_3_core"],
    description: "A Vantagem do Território Absoluto: Converte o cenário no Leito Sombrio do Oceano Profundo. Dobra vitalidade e mobilidade da passiva inata. Inimigos lutam sob pressão colossal de Marianas (movimento e golpes reduzidos)." },
  { id: "tir_key29", label: "O Vácuo Espiritual", cost: 40,
    requires: ["tir_4_b5", "tir_4_b9"],
    description: "A Tempestade E.M.P.: Ritual que desativa toda a Espiritualidade, feitiços pendentes e Artefatos por 3 rodadas na área de 50m. Combate vira pura força física." },
  { id: "tir_key30", label: "O Buraco Negro Conceitual", cost: 40,
    requires: ["tir_3_b3", "tir_6_b4", "tir_7_b3"],
    description: "O Roubo pelo Vórtice: Suga qualidades divinas e buffs ativos do inimigo (invisibilidade absoluta, velocidade do raio) e os concede a aliados." },
  { id: "tir_key31", label: "A Repulsão da Maré", cost: 40,
    requires: ["tir_3_b1", "tir_9_b1"],
    description: "A Lei da Intocabilidade: O inimigo marcado não pode se aproximar a menos de 10m de você ou de seus aliados, cancelando ataques corpo a corpo." },
  { id: "tir_key32", label: "A Cegueira do Deus do Trovão", cost: 40,
    requires: ["tir_3_b6", "tir_7_s7"],
    description: "A Ruptura do Fio Místico: Rompe o elo espiritual do Boss no plano astral. Ele é impedido de clamar curas, bênçãos, reforços e receber comandos telepatas do Mestre." },
  { id: "tir_key33", label: "A Inteligência Artificial do Caos", cost: 40,
    requires: ["tir_6_b5", "tir_3_core"],
    description: "A Tempestade Senciente: Tempestade adquire centelha de senciência autônoma e ganha turno de iniciativa próprio para atacar ou proteger." },

  // SEQ 2
  { id: "tir_key34", label: "A Frequência do Fim do Mundo", cost: 40,
    requires: ["tir_2_b1", "tir_2_b5", "tir_3_core"],
    description: "O Terror Transmitido: Transmite luto a todos os inimigos em 100km via rede neural da vida marinha. Dissipa buffs e paralisa alvos por 24h." },
  { id: "tir_key35", label: "A Punição do Leviatã", cost: 40,
    requires: ["tir_2_b2", "tir_2_core", "tir_7_b7"],
    description: "A Prisão Magnética: Inverte polaridade magnética de um Deus Inimigo em relação à Terra, cravando-o no chão sem que ele possa se teletransportar ou fugir." },
  { id: "tir_key36", label: "O Abismo no Céu", cost: 40,
    requires: ["tir_2_b8", "tir_2_b10"],
    description: "A Inversão do Eixo Terrestre: Face nas nuvens vomita o oceano de ponta-cabeça. Causa 8d12 Dano de Contusão e inverte gravidade da água, sugando inimigos." },
  { id: "tir_key37", label: "O Silêncio dos Deuses", cost: 40,
    requires: ["tir_2_b3", "tir_2_b7"],
    description: "Isolamento Cósmico Absoluto: Confinamento corta o elo de prata do Chefe com suas divindades, proibindo orações e intervenções divinas." },
  { id: "tir_key38", label: "Fissão de Zero Absoluto", cost: 40,
    requires: ["tir_2_b9", "tir_3_b2"],
    description: "A Congelação Atômica: Supernova fria em 20m zera calor celular. PV Máximo do Boss é permanentemente cortado pela metade se sobreviver." },
  { id: "tir_key39", label: "A Queda da Atlântida", cost: 40,
    requires: ["tir_2_b11", "tir_2_b10", "tir_3_b11"],
    description: "O Apagamento Geográfico: Afunda ilhas e cidades no mar. Deleta permanentemente o cenário e obriga o combate a ser submerso." },

  // SEQ 1
  { id: "tir_key40", label: "O Julgamento de Sintonia", cost: 65,
    requires: ["tir_1_b1", "tir_4_b9"],
    description: "O Raio Que Oblitera a Causa: Punição Celestial atinge projeções ou marionetes e viaja pelo fio de prata, acertando o corpo verdadeiro do invocador." },
  { id: "tir_key41", label: "A Destruição do Código Fonte", cost: 65,
    requires: ["tir_1_b2", "tir_1_b6", "tir_5_b5"],
    description: "A Canção do Apagamento: Causa wipe de memória curta em 50m. Inimigos esquecem da party, resetando Aggro e garantindo ataque surpresa." },
  { id: "tir_key42", label: "O Inferno de Faraday", cost: 65,
    requires: ["tir_1_b5", "tir_2_b3"],
    description: "A Prisão Geográfica Absoluta: Lacre isola cidade ou ilha com grades elétricas. Impede qualquer entrada de reforço ou audição de preces externas." },
  { id: "tir_key43", label: "Apoteose do Meteoro Divino", cost: 65,
    requires: ["tir_3_b8", "tir_1_b9"],
    description: "O Colapso da Estratosfera: Soco com velocidade relativística causa 20d12 Dano e destrói 100% da Armadura (RD) do alvo." },
  { id: "tir_key44", label: "Leviatã de Relâmpagos", cost: 65,
    requires: ["tir_1_b3", "tir_2_core", "tir_2_b10"],
    description: "A Tempestade Perfeita: Transforma seu corpo no terreno do combate. Imune a paralisias temporais e time-stops." },
  { id: "tir_key45", label: "O Rugido da Gênese", cost: 65,
    requires: ["tir_1_b4", "tir_3_b12"],
    description: "O Reinício pela Ira: Reação de morte restaura 100% de PV dos aliados e aumenta temporariamente o nível de sequência deles em 1." }
];

export const TYRANT_PATH: Path = {
  id: "tyrant",
  label: "O Tirano",
  god: "Calamity of Destruction",
  color: "#3b82f6", // Azul oceano
  dimColor: "#1d4ed8",
  description: "A magia da Tempestade Indomável e do Poder Esmagador. O Marinheiro não pede ao mar; ele se torna o próprio oceano em fúria.",
  sequences: tyrantSequences,
  keystones: tyrantKeystones,
};

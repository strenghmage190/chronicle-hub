import type { Path, Sequence } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const patriarcaData: PathwayData = {
    category: "The Abyssal Depths",
    pathway: "CAMINHO DO PATRIARCA",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 0,
    sanidade: 8,
    description: "A mente de qualquer ser vivo é um palco frágil, e os desejos mais sombrios são as cordas que controlam as marionetes. O seguidor do Caminho do Patriarca é o diretor profano desta peça. Este Caminho é feito para os manipuladores, os teatrais e os horrores parasitas que enxergam a moralidade como uma piada e se alimentam das fraquezas alheias. Seus seguidores começam operando nas sombras dos vícios, induzindo paixões doentias, ganância cega e desespero em seus inimigos.",

    mecanicaUnica: {
        titulo: "A FLORESTA DOS DESEJOS E A TAGARELICE PROFANA",
        recurso: {
            nome: "Sementes da Árvore-Mãe (Seeds of Desire)",
            descricao: "O universo inteiro é movido por Desejos. A cura é o desejo de não morrer. O ataque é o desejo de dominar. A esquiva é o desejo de escapar. Eu não tenho magias de dano vulgares; eu tenho a chave para a sua psique. Eu pego o seu desejo, o alimento até ele apodrecer o seu cérebro, e assisto você se devorar. A carnificina exige cultivo. Você não gasta o seu turno conjurando aprimoramentos prévios; as suas Sementes brotam organicamente quando a ameaça inimiga comete o erro de demonstrar 'Desejos' na arena, punindo a eficiência adversária.",
            calculoMaximo: "Inteligência + Manipulação"
        },
        habilidades: [
            {
                titulo: "A Colheita (Gerando Sementes)",
                items: [
                    { nome: "Desejo de Sobreviver (Medo)", desc: "Passiva: Inimigo usa Cura, Escudo ou Esquiva = gera 1 Semente." },
                    { nome: "Desejo de Matar (Fúria)", desc: "Passiva: Inimigo tira múltiplos Críticos em um ataque = gera 1 Semente." },
                    { nome: "Tagarelice Perpétua (Risco)", desc: "Ao usar d12, aceite Corrupção [C] voluntária. Ganhe 2 Sementes por cada [C] aceito." }
                ]
            },
            {
                titulo: "Domínio da Loucura Orgânica (Gastando)",
                items: [
                    { nome: "Autoridade da Indulgência", desc: "Ação (2 Sementes): Alvo não freia impulso. Força inimigo a repetir Ação de Ataque contra próprio aliado." },
                    { nome: "Autoridade da Inveja", desc: "Ação (2 Sementes): Parasita o alvo. Rouba 50% dos bônus e RD ativados pelo inimigo para você." },
                    { nome: "Autoridade da Razão", desc: "Ação (4 Sementes): Aura (20m/2 rodadas). Inimigos não podem usar Dado de Razão (d10), apenas d6 ou d12." },
                    { nome: "Contágio Senciente", desc: "Ação (2 Sementes): Dá 'fome'/'medo' ao cenário. Parede morde alvo em cobertura, armadura se solta sozinha, poça tenta afogar." }
                ]
            }
        ]
    },

    poderesInatos: [
        {
            seq: "9",
            nome: "Scrooge (O Avarento)",
            bonus: "A Gravidade da Cobiça. Furto sem teste. Objetos pequenos até 5m gravitam para você. Em combate, pegar item caído é Ação Livre.",
            burden: "O Fardo da Usura. Suporte gratuito gera 1 Corrupção [C] e Dano de Sanidade. Aliados devem 'pagar' (Ouro, Atuação ou Corrupção) para receber sua ajuda em segurança."
        },
        {
            seq: "8",
            nome: "Sex Addict (O Ladrão de Foco)",
            bonus: "O Ladrão de Foco. Aura passiva 10m. Inimigos que não mirem em você sofrem -1 Dado em ataques à distância.",
            burden: "A Solidão do Palco. Necessidade de ser centro da atenção emocional de 1 pessoa/dia. Se não saciar, sofre 1d4 de Dano Psíquico e não recupera PE em descansos."
        },
        {
            seq: "7",
            nome: "Actor (O Ator)",
            bonus: "Bypass Mecânico: O Nascimento do Personagem. Cria identidades completas com rosto, voz, histórias falsas que enganam até leitura mental.",
            burden: "A Plateia Interna. Cada identidade deixa fantasma senciente na mente. Personagens sussurram conselhos; teste Vontade diária para não perder controle."
        },
        {
            seq: "6",
            nome: "Recipiente (O Receptor)",
            bonus: "Alteração Biológica: A Imitação Parasitária. Observa habilidade de Seq. 9-7 sendo usada; como Reação, seu corpo a copia biologicamente 1x.",
            burden: "A Cicatriz do Plágio. Copiar poder deixa marca. Adquire uma estranheza da Sequência original por 24 horas (fraquezas do copiado)."
        },
        {
            seq: "5",
            nome: "Espírito da Árvore Caído (Fallen Tree Spirit)",
            bonus: "Bypass Mecânico e Alteração Biológica: A Raiz na Carne. Toque se funde a criatura viva maior. Corpo se liquefaz em seiva escura, entrando no fluxo sanguíneo.",
            burden: "A Fome Simbiótica. Consciência influenciada pelos instintos do hospedeiro. Risco real de esquecer como se separar, virando tumor consciente para sempre."
        },
        {
            seq: "4",
            nome: "Suplicante da Árvore (Tree Supplicant)",
            bonus: "Alteração de Campo: A Praga do Desejo Induzido. NPCs com baixa Vontade em 10m que ouvem voz por 1min+, não precisam rolar testes para resistir ao Roteiro Imposto.",
            burden: "A Perda da Agência Pessoal. Mente alinhada com desejo alheio. Perde capacidade de tomar decisões por iniciativa própria. Sem roteiro, entra em torpor."
        },
        {
            seq: "3",
            nome: "Sacerdote do Desejo (Desire Priest)",
            bonus: "Alteração Biológica: A Execução do Desejo. Ao impor Desejo Roteirizado, manifesta Aura de Comando forçando corpo físico do alvo agir sem consentimento da mente.",
            burden: "A Perda da Humanidade: Início da Metamorfose Arbórea. Pele se torna casca de árvore. Cabelos parecem musgo escuro. Sangue é seiva negra. Incapaz de recuperar PV com Medicina/cura comum."
        },
        {
            seq: "2",
            nome: "Cupido (Cupid)",
            bonus: "Alteração Conceitual: O Casamento Forçado. Toca dois conceitos/objetos/seres e força Simbiose Permanente. Ex: Cavaleiro e armadura compartilham PV; Fogo e Escuridão se anulam mutuamente.",
            burden: "A Inveja Universal. Elos perfeitos despertam inveja cósmica. Forças opostas conspiraram contra o laço, tornando-o ponto de instabilidade narrativa e perigoso."
        },
        {
            seq: "1",
            nome: "Leviatã (Leviathan)",
            bonus: "Alteração da Realidade: A Ressonância Coletiva da Loucura. Tagarelice Incessante em toda uma cidade por 1 semana. Todos seus poderes amplificados. Pode invocar Leviathan Psíquico (monstro do subconsciente coletivo da população).",
            burden: "A Sombra da Árvore-Mãe. Conexão atingiu auge. Você é candidato perfeito para ser avatar dela. Vê mundo através de múltiplos ângulos. Pensamentos não mais seus. Corpo anseia se enraizar e iniciar apoteose."
        }
    ],

    formaMitica: {
        nome: "Encarnação da Árvore-Mãe",
        disponivel: "(Sequência 3)",
        ativacao: "Requer uma ação completa.",
        descricao: "Seu corpo se transforma em uma abominação botânica viva. Pele grossa como casca, raízes astrais e físicas brotam do corpo em tentáculos de carne e madeira entrelançados. Uma face de nó retorcido flutua onde olhos devem estar.",
        bonus: "Manipulação + Inteligência aumentam em +3. Imune a dano de perfuração mundana.",
        poderes: [
            { tipo: "Passivo", nome: "Ramificação Infinita (Seq. 5)", desc: "Controle simultâneo de até 5 raízes parasitárias em hospedeiros diferentes, cada uma drenando separadamente." },
            { tipo: "Ação", nome: "Floresta de Murmúrios (Seq. 4)", desc: "Gaste 12 PE. Crie dúzia de raízes coletivas em área 15m. Inimigos imobilizados; raízes drenam 1d6 PE/turno de cada um simultaneamente." },
            { tipo: "Reação", nome: "Defesa Arbórea (Seq. 3)", desc: "Gaste 6 PE. Raízes emergem da terra/corpo, absorvendo dano de ataque (reduz 1d10 do dano total)." }
        ]
    },

    mythicalForm: {
        incomplete: { tempHpBonus: 25, attributeBoosts: { manipulacao: 2, inteligencia: 2 }, abilities: [] },
        complete: { tempHpBonus: 50, attributeBoosts: { manipulacao: 3, inteligencia: 3 }, abilities: [] }
    },

    domain: {
        description: "A magia do Parasitismo, da Identidade Falsa e do Desejo Corrompido. O Patriarca não destrói através da força bruta; ele corrói através da Persuasão Absoluta.",
        particulas: [
            {
                name: "Persona",
                translation: "Máscara / Papel",
                type: "Objeto",
                conceito: "A identidade falsa, o papel teatral, a mentira que se sobrepõe à verdade. Permite manipular quem as pessoas acham que são ou ocultar a verdadeira natureza do conjurador.",
                exemplo: "Al Ivi Persona (Alterar Pessoa com Máscara) — Muda temporariamente aparência física e aura de um alvo para que pareça outra pessoa.",
                uso: "Ev Persona (Invocar Máscara) — Cria identidade do zero com história e tiques falsos. O universo aceita como real, bloqueando magias de adivinhação de nível inferior."
            },
            {
                name: "Parasitus",
                translation: "Parasita / Raiz",
                type: "Característica",
                conceito: "A essência da invasão, da simbiose forçada e da drenagem vital. Magia que transforma biologia alheia em fertilizante para os propósitos do conjurador.",
                exemplo: "Un Ivi Parasitus (Conectar Pessoa com Parasita) — Cria elo de raízes físicas/astrais com alvo. Conjurador drena PV ou PE para curar a si mesmo.",
                uso: "Ar Locus Parasitus (Aprisionar Lugar com Parasita) — Infesta área com raízes que agarram inimigos. Condição Imobilizado + Dano de Corrosão lento."
            },
            {
                name: "Absurdum",
                translation: "Dissonância / Irracionalidade",
                type: "Função",
                conceito: "O poder de destruir a lógica, induzir delírios e fazer impossível parecer normal. Antítese de Logos (Razão).",
                exemplo: "Absurdum Imu (Dissonância na Mente) — Alvo esquece temporariamente como lógica funciona. Condição Confuso. Não consegue usar habilidades de Inteligência/Raciocínio por 1 rodada.",
                uso: "Absurdum Lex (Dissonância na Lei) — Subverte lei física em alcance curto (gravidade puxa para lado, fogo cura em vez de queimar). Testemunhas sofrem 1d4 de Dano Psíquico."
            }
        ]
    },

    sequences: {},
    isSecret: true
};

const SEQ9: Sequence = {
    id: "s9-patriarca",
    seqNum: 9,
    label: "Scrooge (O Avarento)",
    focus: "Cobica e Acumulacao",
    cx: SEQ_X[0],
    cy: SEQ_CY[0],
    nodes: [
        { id: "pat_core_9", label: "Scrooge", tier: "core", cost: 0, requires: [], description: "Nucleo: A Gravidade da Cobica e A Prisao do Bolso.", dx: 0, dy: 0, branchId: "core" },

        { id: "pat9-r1-1", label: "Induzir Ganancia", tier: "base", cost: 15, requires: ["pat_core_9"], description: "Inflama cobica e compele alvo a acao mais lucrativa.", dx: -220, dy: -150, branchId: "injetor" },
        { id: "pat9-r1-1a", label: "Foco Tangivel", tier: "support", cost: 10, requires: ["pat9-r1-1"], description: "Catalisador valioso impõe desvantagem no teste de Vontade.", dx: -85, dy: -55, branchId: "injetor" },
        { id: "pat9-r1-1b", label: "Divida Mental", tier: "support", cost: 10, requires: ["pat9-r1-1"], description: "Interrupcao da compulsao causa dano psiquico instantaneo.", dx: 0, dy: -95, branchId: "injetor" },
        { id: "pat9-r1-2", label: "Induzir Gula", tier: "base", cost: 15, requires: ["pat_core_9"], description: "Fome compulsiva forcando acao para consumir algo proximo.", dx: -130, dy: -230, branchId: "injetor" },
        { id: "pat9-r1-2a", label: "Fome Putrida", tier: "support", cost: 10, requires: ["pat9-r1-2"], description: "Compulsao grotesca quebra moral e formacao inimiga.", dx: -85, dy: -55, branchId: "injetor" },
        { id: "pat9-r1-2b", label: "Combustivel Gastrico", tier: "support", cost: 10, requires: ["pat9-r1-2"], description: "Uso consensual em aliado converte refeicao forcada em cura tatica.", dx: 0, dy: -95, branchId: "injetor" },

        { id: "pat9-r2-1", label: "Laco de Propriedade", tier: "base", cost: 15, requires: ["pat_core_9"], description: "Rastreia ecos espirituais de itens considerados seus.", dx: -10, dy: -225, branchId: "rastreador" },
        { id: "pat9-r2-1a", label: "Marca do Ladrao", tier: "support", cost: 10, requires: ["pat9-r2-1"], description: "Dono atual fica marcado e sofre debuff social por culpa.", dx: -85, dy: -55, branchId: "rastreador" },
        { id: "pat9-r2-1b", label: "Reivindicacao Telecinetica", tier: "support", cost: 10, requires: ["pat9-r2-1"], description: "Com linha de visao, puxa item rastreado de volta para a mao.", dx: 0, dy: -95, branchId: "rastreador" },
        { id: "pat9-r2-2", label: "O Olho do Avarento", tier: "base", cost: 15, requires: ["pat_core_9"], description: "Le preco oculto, funcao principal e risco de maldicao.", dx: 120, dy: -210, branchId: "rastreador" },
        { id: "pat9-r2-2a", label: "Leiloeiro Social", tier: "support", cost: 10, requires: ["pat9-r2-2"], description: "Vantagem em negociacoes envolvendo dinheiro e dividas.", dx: -85, dy: -55, branchId: "rastreador" },
        { id: "pat9-r2-2b", label: "Detectar Pobreza/Riqueza", tier: "support", cost: 10, requires: ["pat9-r2-2"], description: "Le classe social e riqueza oculta sem revista fisica.", dx: 0, dy: -95, branchId: "rastreador" }
    ]
};

const SEQ8: Sequence = {
    id: "s8-patriarca",
    seqNum: 8,
    label: "Sex Addict (O Ladrao de Foco)",
    focus: "Instintos e Controle Biologico",
    cx: SEQ_X[1],
    cy: SEQ_CY[1],
    nodes: [
        { id: "pat_core_8", label: "Sex Addict", tier: "core", cost: 0, requires: [], description: "Nucleo: O Ladrao de Foco e A Solidao do Palco.", dx: 0, dy: 0, branchId: "core" },

        { id: "pat8-r1-1", label: "O Folego do Torpor", tier: "base", cost: 15, requires: ["pat_core_8"], description: "Gas sedativo em cone enfraquece e reduz deslocamento.", dx: -220, dy: -150, branchId: "alquimista" },
        { id: "pat8-r1-1a", label: "Colapso Nervoso", tier: "support", cost: 10, requires: ["pat8-r1-1"], description: "Falha severa pode derrubar alvo em inconsciencia.", dx: -85, dy: -55, branchId: "alquimista" },
        { id: "pat8-r1-1b", label: "Gas Estimulante Fetido", tier: "support", cost: 10, requires: ["pat8-r1-1"], description: "Reverte torpor em aliados e concede vantagem de Vigor.", dx: 0, dy: -95, branchId: "alquimista" },
        { id: "pat8-r1-1c", label: "Nevoa Persistente", tier: "support", cost: 10, requires: ["pat8-r1-1"], description: "Nuvem persiste em area e reaplica teste de Vigor.", dx: 85, dy: -55, branchId: "alquimista" },
        { id: "pat8-r1-2", label: "O Soro da Verdade Profano", tier: "base", cost: 15, requires: ["pat_core_8"], description: "Forca confissao de desejos e impede mentira temporariamente.", dx: -130, dy: -230, branchId: "alquimista" },
        { id: "pat8-r1-2a", label: "Injecao de Roteiro", tier: "support", cost: 10, requires: ["pat8-r1-2"], description: "Planta ordem subconsciente para execucao posterior.", dx: -85, dy: -55, branchId: "alquimista" },
        { id: "pat8-r1-2b", label: "Lamina Envenenada", tier: "support", cost: 10, requires: ["pat8-r1-2"], description: "Arma revestida pelo soro causa debuff tatico por Vontade.", dx: 0, dy: -95, branchId: "alquimista" },
        { id: "pat8-r1-2c", label: "Contagio do Segredo", tier: "support", cost: 10, requires: ["pat8-r1-2"], description: "Revelacao vergonhosa contamina proximos e gera confusao.", dx: 85, dy: -55, branchId: "alquimista" },

        { id: "pat8-r2-1", label: "Induzir Luxuria", tier: "base", cost: 15, requires: ["pat_core_8"], description: "Encantamento compulsivo por paixao/submissao em alvo.", dx: -10, dy: -225, branchId: "diretor" },
        { id: "pat8-r2-1a", label: "Foco Obsessivo", tier: "support", cost: 10, requires: ["pat8-r2-1"], description: "Redireciona desejo para alvo/objeto e distorce combate.", dx: -85, dy: -55, branchId: "diretor" },
        { id: "pat8-r2-1b", label: "Quebra de Mente", tier: "support", cost: 10, requires: ["pat8-r2-1"], description: "Falha critica gera dano psiquico elevado e confusao.", dx: 0, dy: -95, branchId: "diretor" },
        { id: "pat8-r2-1c", label: "Transferencia de Afeicao", tier: "support", cost: 10, requires: ["pat8-r2-1"], description: "Encanto pode proteger aliado fragil como guarda-costas.", dx: 85, dy: -55, branchId: "diretor" },
        { id: "pat8-r2-2", label: "Analise Hormonal", tier: "base", cost: 15, requires: ["pat_core_8"], description: "Leitura quimica e rastreio perfeito de alvos recentes.", dx: 120, dy: -210, branchId: "diretor" },
        { id: "pat8-r2-2a", label: "Cheiro do Medo", tier: "support", cost: 10, requires: ["pat8-r2-2"], description: "Condicao negativa no alvo aumenta potencia ofensiva.", dx: -85, dy: -55, branchId: "diretor" },
        { id: "pat8-r2-2b", label: "Identidade Quimica", tier: "support", cost: 10, requires: ["pat8-r2-2"], description: "Detecta infiltracao/ilusao por assinatura hormonal.", dx: 0, dy: -95, branchId: "diretor" },
        { id: "pat8-r2-2c", label: "Diagnostico de Combate", tier: "support", cost: 10, requires: ["pat8-r2-2"], description: "Leitura de aliados melhora eficiencia de cura estrategica.", dx: 85, dy: -55, branchId: "diretor" },

        { id: "pat8-r3-1", label: "Sobrecarga Adrenal", tier: "base", cost: 15, requires: ["pat_core_8"], description: "Ansiedade vira explosao fisica de mobilidade e potencia.", dx: 220, dy: -145, branchId: "motor" },
        { id: "pat8-r3-1a", label: "Reflexo Espasmodico", tier: "support", cost: 10, requires: ["pat8-r3-1"], description: "Reacao espasmodica amplia defesa por esquiva.", dx: -85, dy: -55, branchId: "motor" },
        { id: "pat8-r3-1b", label: "Potencia Desesperada", tier: "support", cost: 10, requires: ["pat8-r3-1"], description: "Sobrecarga reforca ataque corpo a corpo com penetracao e dano.", dx: 0, dy: -95, branchId: "motor" },
        { id: "pat8-r3-1c", label: "Metabolismo Imparavel", tier: "support", cost: 10, requires: ["pat8-r3-1"], description: "Queima condicoes de mobilidade e restaura ritmo de combate.", dx: 85, dy: -55, branchId: "motor" },
        { id: "pat8-r3-2", label: "Absorcao de Atencao", tier: "base", cost: 15, requires: ["pat_core_8"], description: "Erros inimigos contra voce viram cura de PV ou PE.", dx: 230, dy: 20, branchId: "motor" },
        { id: "pat8-r3-2a", label: "Brilho Ofuscante", tier: "support", cost: 10, requires: ["pat8-r3-2"], description: "Intensifica aggro e pune ataques contra aliados.", dx: -85, dy: -55, branchId: "motor" },
        { id: "pat8-r3-2b", label: "Drenagem Psiquica", tier: "support", cost: 10, requires: ["pat8-r3-2"], description: "Troca cura por retalhacao mental em ataques errados.", dx: 0, dy: -95, branchId: "motor" },
        { id: "pat8-r3-2c", label: "O Palco Ensanguentado", tier: "support", cost: 10, requires: ["pat8-r3-2"], description: "Foco massivo em voce gera acao padrao extra no turno seguinte.", dx: 85, dy: -55, branchId: "motor" }
    ]
};

const SEQ7: Sequence = {
    id: "s7-patriarca",
    seqNum: 7,
    label: "Actor (O Ator)",
    focus: "Teatro, Metamorfose e Bastidores",
    cx: SEQ_X[2],
    cy: SEQ_CY[2],
    nodes: [
        { id: "pat_core_7", label: "Actor", tier: "core", cost: 0, requires: [], description: "Nucleo: Controle Muscular e Osseo, Mestre dos Aderecos e Plateia Interna.", dx: 0, dy: 0, branchId: "core" },

        { id: "pat7-r1-1", label: "Induzir a Cena", tier: "base", cost: 15, requires: ["pat_core_7"], description: "Compulsao teatral para monologo e perda da acao ofensiva.", dx: -220, dy: -150, branchId: "diretor" },
        { id: "pat7-r1-1a", label: "Critica Destrutiva", tier: "support", cost: 10, requires: ["pat7-r1-1"], description: "Reacao de vaia causa dano psiquico no ego do alvo.", dx: -85, dy: -55, branchId: "diretor" },
        { id: "pat7-r1-1b", label: "Palco Compartilhado", tier: "support", cost: 10, requires: ["pat7-r1-1"], description: "Compulsao escala para varios inimigos na mesma area.", dx: 0, dy: -95, branchId: "diretor" },
        { id: "pat7-r1-1c", label: "O Ato Final", tier: "support", cost: 10, requires: ["pat7-r1-1"], description: "Monologo forcado abre vulnerabilidade critica de execucao.", dx: 85, dy: -55, branchId: "diretor" },
        { id: "pat7-r1-2", label: "O Roteiro Invertido", tier: "base", cost: 15, requires: ["pat_core_7"], description: "Inverte intencao emocional de acao hostil/suporte.", dx: -130, dy: -230, branchId: "diretor" },
        { id: "pat7-r1-2a", label: "Falso Heroismo", tier: "support", cost: 10, requires: ["pat7-r1-2"], description: "Alvo invertido vira cobertura humana para defender voce.", dx: -85, dy: -55, branchId: "diretor" },
        { id: "pat7-r1-2b", label: "Comedia de Erros", tier: "support", cost: 10, requires: ["pat7-r1-2"], description: "Sabotagem gera desarme ou queda por erro comico.", dx: 0, dy: -95, branchId: "diretor" },
        { id: "pat7-r1-2c", label: "Dissonancia Estendida", tier: "support", cost: 10, requires: ["pat7-r1-2"], description: "Instabilidade persiste e pode cancelar acoes por turnos.", dx: 85, dy: -55, branchId: "diretor" },

        { id: "pat7-r2-1", label: "O Ator Feroz", tier: "base", cost: 15, requires: ["pat_core_7"], description: "Metamorfose animal em arquétipos de combate.", dx: -10, dy: -225, branchId: "metodo" },
        { id: "pat7-r2-1a", label: "Fome Bestial", tier: "support", cost: 10, requires: ["pat7-r2-1"], description: "Ataques no modo animal curam PV por frenesi.", dx: -85, dy: -55, branchId: "metodo" },
        { id: "pat7-r2-1b", label: "Transicao de Cena", tier: "support", cost: 10, requires: ["pat7-r2-1"], description: "Troca arquétipo no meio do efeito para adaptacao tatica.", dx: 0, dy: -95, branchId: "metodo" },
        { id: "pat7-r2-1c", label: "A Fera Descontrolada", tier: "support", cost: 10, requires: ["pat7-r2-1"], description: "Brutalidade maxima com risco de foco agressivo indiscriminado.", dx: 85, dy: -55, branchId: "metodo" },
        { id: "pat7-r2-2", label: "O Profissional de Metodo", tier: "base", cost: 15, requires: ["pat_core_7"], description: "Encarnacao de profissao com memoria muscular total.", dx: 120, dy: -210, branchId: "metodo" },
        { id: "pat7-r2-2a", label: "Equipamento Ilusorio", tier: "support", cost: 10, requires: ["pat7-r2-2"], description: "Conjura aderecos funcionais ligados ao papel encenado.", dx: -85, dy: -55, branchId: "metodo" },
        { id: "pat7-r2-2b", label: "Adaptacao de Combate", tier: "support", cost: 10, requires: ["pat7-r2-2"], description: "Ativa papel marcial no meio da luta para vantagem ofensiva.", dx: 0, dy: -95, branchId: "metodo" },
        { id: "pat7-r2-2c", label: "Sobrecarga do Papel", tier: "support", cost: 10, requires: ["pat7-r2-2"], description: "Profissao assume resistencia tematica contra ameacas especificas.", dx: 85, dy: -55, branchId: "metodo" },

        { id: "pat7-r3-1", label: "O Assassinato das Sombras", tier: "base", cost: 15, requires: ["pat_core_7"], description: "Infiltra em sombra alvo e emerge com execucao surpresa.", dx: 220, dy: -145, branchId: "bastidores" },
        { id: "pat7-r3-1a", label: "Parasita Noturno", tier: "support", cost: 10, requires: ["pat7-r3-1"], description: "No modo sombra, drena PE continuo do hospedeiro.", dx: -85, dy: -55, branchId: "bastidores" },
        { id: "pat7-r3-1b", label: "Troca Silenciosa", tier: "support", cost: 10, requires: ["pat7-r3-1"], description: "Execucao letal permite assumir forma e vestes da vitima.", dx: 0, dy: -95, branchId: "bastidores" },
        { id: "pat7-r3-1c", label: "O Reflexo Amaldicoado", tier: "support", cost: 10, requires: ["pat7-r3-1"], description: "Intercepta ataque a aliado via reflexo e contra-ataca.", dx: 85, dy: -55, branchId: "bastidores" },
        { id: "pat7-r3-2", label: "O Plagio do Estudioso", tier: "base", cost: 15, requires: ["pat_core_7"], description: "Copia habilidades base de outros Caminhos com ajuste.", dx: 230, dy: 20, branchId: "bastidores" },
        { id: "pat7-r3-2a", label: "Fumaca e Espelhos", tier: "support", cost: 10, requires: ["pat7-r3-2"], description: "Copia ilusoria converte dano em impacto psiquico.", dx: -85, dy: -55, branchId: "bastidores" },
        { id: "pat7-r3-2b", label: "Imersao Perigosa", tier: "support", cost: 10, requires: ["pat7-r3-2"], description: "Eleva copia a 100% com risco de compulsao residual.", dx: 0, dy: -95, branchId: "bastidores" },
        { id: "pat7-r3-2c", label: "Amuleto de Atuacao", tier: "support", cost: 10, requires: ["pat7-r3-2"], description: "Encapsula copia em adereco para uso de aliado.", dx: 85, dy: -55, branchId: "bastidores" }
    ]
};

export const PATRIARCA_PATH: Path = {
    id: "patriarca",
    label: "Caminho do Patriarca",
    god: "The Abyssal Depths",
    description: "O caminho da manipulacao parasita, da identidade falsa e do desejo corrompido.",
    color: "#2d5016",
    dimColor: "rgba(45, 80, 22, 0.2)",
    sequences: [SEQ9, SEQ8, SEQ7],
    keystones: [
        {
            id: "kpat-key1",
            label: "O COFRE DE MURMURIOS",
            cost: 20,
            requires: ["pat9-r1-1", "pat9-r2-2"],
            description: "Amplia reserva de Murmurios e recompensa acumulacao com uso gratuito inicial."
        },
        {
            id: "kpat-key2",
            label: "A DIVIDA DE SANGUE",
            cost: 20,
            requires: ["pat9-r2-1", "pat9-r1-2"],
            description: "Objeto-isca vira armadilha de retaliacao com drenagem vital."
        },
        {
            id: "kpat-key3",
            label: "O MONOPOLIO DA ATENCAO",
            cost: 20,
            requires: ["pat9-r1-1", "pat9-r2-1"],
            description: "Atuacao Bizarra passa a gerar aura de fascinio cobicoso e foco hostil em voce."
        },
        {
            id: "kpat-key4",
            label: "O DIRETOR DO VICIO",
            cost: 20,
            requires: ["pat8-r2-1", "pat9-r1-2"],
            description: "Funde luxuria e gula em onda instintiva de controle e drenagem em cadeia."
        },
        {
            id: "kpat-key5",
            label: "A QUIMICA DO ROTEIRO",
            cost: 20,
            requires: ["pat8-r1-2", "pat9-r1-1"],
            description: "Ganancia abre brecha para injecao quimica e falha automatica ao Roteiro."
        },
        {
            id: "kpat-key6",
            label: "O HOSPICIO DE VAPOR",
            cost: 20,
            requires: ["pat8-r1-1c", "pat9-r1-1b"],
            description: "Nuvem de torpor com tormento onirico e dano psiquico ao despertar."
        },
        {
            id: "kpat-key7",
            label: "O PACIENTE ZERO",
            cost: 20,
            requires: ["pat8-r3-1c", "pat9-r2-1"],
            description: "Converte condicoes biologicas recebidas em retaliacao aumentada."
        },
        {
            id: "kpat-key8",
            label: "O DIRETOR DO FIM DO MUNDO",
            cost: 20,
            requires: ["pat7-r1-1", "pat9-r1-1", "pat9-r2-1"],
            description: "Converte todo o campo em palco sob generos de tragédia, comedia ou horror."
        },
        {
            id: "kpat-key9",
            label: "A QUIMERA DA PERSONA",
            cost: 20,
            requires: ["pat7-r2-1", "pat8-r1-2b"],
            description: "Funde arquétipos bestiais e veneno em pico ofensivo de curta duracao."
        },
        {
            id: "kpat-key10",
            label: "O MONOLOGO DE SHAKESPEARE",
            cost: 20,
            requires: ["pat7-r1-1", "pat9-r2-2"],
            description: "Interrompe acao inimiga, podendo cancelar e atordoar sob teste de Vontade."
        },
        {
            id: "kpat-key11",
            label: "A ULTIMA MASCARA",
            cost: 20,
            requires: ["pat7-r3-1", "pat8-r1-2", "pat9-r1-1"],
            description: "Ao cair, encena morte falsa e retorna das sombras com critico surpresa."
        }
    ]
};

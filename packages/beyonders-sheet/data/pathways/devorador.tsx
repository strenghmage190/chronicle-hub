import type { Path, Sequence } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const devoradorData: PathwayData = {
  category: 'Fome Primordial',
  pathway: 'CAMINHO DO DEVORADOR',
  pvBase: 15,
  pvPorAvanço: 5,
  peBase: 15,
  pePorAvanço: 5,
  vontadeBonus: 0,
  sanidade: 7,
  description:
    'Para o seguidor do Devorador, o universo inteiro e suas leis sao um cardapio. O caminho dos sobreviventes extremos, alquimistas grotescos e da fome que transcende a sanidade.',
  keyAttributes: 'Vigor, Inteligencia ou Percepcao',
  mecanicaUnica: {
    titulo: 'A GASTRONOMIA DO ABISMO (O CICLO DA FOME)',
    recurso: {
      nome: 'Fosso Gastrico',
      descricao:
        'Estomago conceitual que armazena ingredientes arrancados da realidade. Capacidade: Vigor + fator de sequencia.',
      calculoMaximo: 'Vigor + 10-Sequência'
    },
    habilidades: [
      {
        titulo: 'Fase 1 - Colher',
        items: [
          {
            nome: 'Mordida Abissal',
            desc: 'Ataque sobrenatural que arranca um pedaco conceitual do alvo e ocupa 1 slot do Fosso Gastrico.'
          },
          {
            nome: 'Fagocitose Reativa',
            desc: 'Reacao que engole magia, disparo ou habilidade. Se zerar a potencia, vira Ingrediente Magico.'
          }
        ]
      },
      {
        titulo: 'Fase 2 - Processar',
        items: [
          {
            nome: 'Privacao Sadica',
            desc: 'Enquanto o ingrediente estiver retido, o dono original nao pode reutilizar aquela habilidade.'
          },
          {
            nome: 'Fermentacao Acida',
            desc: 'Cada ingrediente guardado exige PE de contencao por turno ou causa Dano Agravado interno.'
          }
        ]
      },
      {
        titulo: 'Fase 3 - Servir o Banquete',
        items: [
          {
            nome: 'Metabolismo Quimerico',
            desc: 'Gasta ingredientes para mutacoes adaptativas temporarias e buffs de combate.'
          },
          {
            nome: 'Convergencia Gastrica',
            desc: 'Mistura dois ingredientes para regurgitar efeitos hibridos ofensivos ou consumiveis para aliados.'
          }
        ]
      }
    ]
  },
  poderesInatos: [
    {
      seq: '9',
      nome: 'Vagabundo (Tramp)',
      bonus:
        'Fornalha Biologica: imune a venenos ingeridos comuns, lixo e materia podre podem restaurar PV.',
      burden:
        'Desespero do Faminto: comida desperdicada pode disparar compulsao e ruptura social.'
    },
    {
      seq: '8',
      nome: 'Glutao (Glutton)',
      bonus:
        'Mandibulas do Abismo: tritura materiais duros com a boca e ignora testes de Forca para destruir.',
      burden:
        'Excesso Grotesco: em tensao, precisa mastigar algo ou se auto-fere.'
    },
    {
      seq: '7',
      nome: 'Gourmet (Gourmet)',
      bonus:
        'Paladar do Oculto: provar sangue, seiva ou magia revela fraqueza mistica sem rolagem.',
      burden:
        'Fome Toxica: comida mundana nao sustenta o Fosso Gastrico.'
    },
    {
      seq: '6',
      nome: 'Chef (Chef)',
      bonus:
        'Caldeirao Abissal: transforma ingredientes devorados em pratos e pocoes profanas sem teste de oficio.',
      burden:
        'Tempero Profano: falta de essencias inimigas causa compulsao violenta por materia viva.'
    },
    {
      seq: '5',
      nome: 'Deprivador (Depriver)',
      bonus:
        'Extirpacao Analogica: habilidades engolidas ficam indisponiveis ao dono no combate.',
      burden:
        'Indigestao Ontologica: essencias divinas queimam por dentro ate serem neutralizadas.'
    },
    {
      seq: '4',
      nome: 'Monstro Marinho (Sea Monster)',
      bonus:
        'Vortex Colossal: pode engolir magia de area massiva e proteger aliados no raio.',
      burden:
        'Letargia Entropica: apos devorar grande area, fica Lento por varias rodadas.'
    },
    {
      seq: '3',
      nome: 'Hidra (Hydra)',
      bonus:
        'Mandibulas Multiplas: pode reagir contra ate 3 ameacas magicas no mesmo turno.',
      burden:
        'Cacofonia Gastrica: ecos mentais do que foi devorado perturbam foco e descanso.'
    },
    {
      seq: '2',
      nome: 'Anjo do Devorar (Angel of Devouring)',
      bonus:
        'Fome Cosmica: morde leis, selos e campos absolutos para reescrever regras locais.',
      burden:
        'Canibalismo Eterico: no vazio narrativo, a fome exige artefatos, carne ou sacrificio.'
    },
    {
      seq: '1',
      nome: 'Suco Gastrico Caotico (Chaos Gastric Juices)',
      bonus:
        'Apagamento Absoluto: apaga conceito e presenca da vitima da linha temporal do conflito.',
      burden:
        'Esgoto Original do Cosmos: sua mera presenca causa terror psiquico e perseguicao cosmica.'
    }
  ],
  formaMitica: {
    nome: 'Vortice de Dentes e Suco Gastrico Arcano',
    disponivel: '(Sequencia 4)',
    ativacao: 'Acao completa.',
    descricao:
      'O corpo se abre em um fosso vivo, com dentes astrais, acido conceitual e tracao dimensional.',
    bonus: '+2 Vigor, +2 Inteligencia.',
    poderes: [
      {
        tipo: 'Passivo',
        nome: 'Digestao Implacavel',
        desc: 'Converte contaminacao e toxina em combustivel biologico.'
      },
      {
        tipo: 'Acao',
        nome: 'Vortice de Fome',
        desc: 'Aspira ataques e fragmentos do terreno para preencher slots do Fosso Gastrico.'
      },
      {
        tipo: 'Reacao',
        nome: 'Mastigacao do Milagre',
        desc: 'Engole um efeito ofensivo e o devolve regurgitado como poder bruto.'
      }
    ]
  },
  domain: {
    description:
      'Brosis, Chasma e Limos: consumo, cavidade e fome como forcas que dissolvem materia, magia e conceito.',
    particulas: [
      {
        name: 'Brosis',
        translation: 'Devorar/Consumo',
        type: 'Funcao',
        conceito:
          'Ato primordial de quebrar, dissolver e assimilar materia e conceito para o conjurador.',
        exemplo: 'Brosis Magia - absorve um feitico em andamento para o estomago arcano.',
        uso: 'Lues Brosis - corrompe cura e transforma restauracao em dano de corrosao.'
      },
      {
        name: 'Chasma',
        translation: 'A Gorja/O Fosso',
        type: 'Objeto/Caracteristica',
        conceito:
          'Anomalia espacial biologica do estomago infinito, com atracao e mastigacao dimensional.',
        exemplo:
          'Ar Ivi Chasma - aprisiona o alvo em distorcao com dentes astrais e suco gastrico.',
        uso:
          'It Exa Chasma - engole a distancia e teleporta objeto inanimado para dentro da boca.'
      },
      {
        name: 'Limos',
        translation: 'A Fome',
        type: 'Caracteristica',
        conceito:
          'Privacao absoluta que drena reservas vitais e espiritualidade, impondo exaustao e fraqueza.',
        exemplo: 'In Ani Limos - maldicao de fome que drena PE e enfraquece mente e corpo.',
        uso:
          'Ev Locus Limos - terreno faminto drena vitalidade e aumenta custo de PE para conjuracao.'
      }
    ]
  },
  sequences: {},
  isSecret: true,
  allowedAgentIds: [],
  allowedUserIds: []
};

const SEQ9: Sequence = {
  id: 's9-devorador',
  seqNum: 9,
  label: 'Vagabundo',
  focus: 'Sobrevivencia brutal e consumo de sarjeta',
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: 'dev_core_9', label: 'Fome Primordial', tier: 'core', cost: 0, requires: [], description: 'Imunidade estrutural a ingestao extrema; o corpo sobrevive com o impensavel.', dx: 0, dy: 0, branchId: 'core' },

    { id: 'dev9-r1-1', label: 'Instinto do Faminto', tier: 'base', cost: 15, requires: ['dev_core_9'], description: 'Ataques desarmados/improvisados usam Vigor + Briga; abaixo de metade dos PV ganha +1d4 de Dano Letal.', dx: -220, dy: -150, branchId: 'predador' },
    { id: 'dev9-r1-1a', label: 'Agarrao de Vira-Lata', tier: 'support', cost: 10, requires: ['dev9-r1-1'], description: 'Ao acertar ataque desarmado, pode agarrar como acao livre e aplicar Imobilizado.', dx: -85, dy: -55, branchId: 'predador' },
    { id: 'dev9-r1-1b', label: 'Mordida de Abate', tier: 'support', cost: 10, requires: ['dev9-r1-1'], description: 'Se estiver agarrando o alvo, a mordida tem acerto automatico e causa 1d8 de Dano de Sangramento irredutivel.', dx: 0, dy: -95, branchId: 'predador' },
    { id: 'dev9-r1-2', label: 'Consumo Regenerativo', tier: 'base', cost: 15, requires: ['dev_core_9'], description: 'Devora cadaver/resto a 1m para recuperar 1d6 + Vigor PV instantaneamente.', dx: -130, dy: -230, branchId: 'predador' },
    { id: 'dev9-r1-2a', label: 'Digestao de Armadura', tier: 'support', cost: 10, requires: ['dev9-r1-2'], description: 'Se consumir escamas/couro/materia dura, ganha +1 RD Fisica pela cena.', dx: -85, dy: -55, branchId: 'predador' },
    { id: 'dev9-r1-2b', label: 'Metabolismo Envenenado', tier: 'support', cost: 10, requires: ['dev9-r1-2'], description: 'Se ingeriu toxina, inimigos que acertarem corpo a corpo no proximo turno sofrem 1d4 de Dano de Corrosao.', dx: 0, dy: -95, branchId: 'predador' },

    { id: 'dev9-r2-1', label: 'Anatomia de Sarjeta', tier: 'base', cost: 15, requires: ['dev_core_9'], description: 'Apos 1 minuto em ambiente extremo, anula penalidades climaticas e ganha Resistencia ao dano ambiental local.', dx: -10, dy: -225, branchId: 'barata' },
    { id: 'dev9-r2-1a', label: 'Ossos Deslocaveis', tier: 'support', cost: 10, requires: ['dev9-r2-1'], description: 'Escapa de restricao e atravessa passagens minimas.', dx: -85, dy: -55, branchId: 'barata' },
    { id: 'dev9-r2-1b', label: 'Sonolencia Reparadora', tier: 'support', cost: 10, requires: ['dev9-r2-1'], description: 'Descanso curto em qualquer lugar recupera PE extra.', dx: 0, dy: -95, branchId: 'barata' },
    { id: 'dev9-r2-2', label: 'O Olhar do Faminto', tier: 'base', cost: 15, requires: ['dev_core_9'], description: 'O Mestre aponta o objeto mundano menos obvio que vira arma improvisada letal ou rota de fuga.', dx: 120, dy: -210, branchId: 'barata' },
    { id: 'dev9-r2-2a', label: 'Furtividade Despercebida', tier: 'support', cost: 10, requires: ['dev9-r2-2'], description: 'Vantagem alta para desaparecer no fluxo urbano.', dx: -85, dy: -55, branchId: 'barata' },
    { id: 'dev9-r2-2b', label: 'Saqueador Rapido', tier: 'support', cost: 10, requires: ['dev9-r2-2'], description: 'Reacao para coletar item e reposicionar.', dx: 0, dy: -95, branchId: 'barata' },

    { id: 'dev9-r3-1', label: 'O Escudo da Repulsa', tier: 'base', cost: 15, requires: ['dev_core_9'], description: '1x por cena, aura de 3m aplica Desvantagem (-2 dados) no primeiro ataque corpo a corpo inimigo contra voce.', dx: 220, dy: -145, branchId: 'paria' },
    { id: 'dev9-r3-1a', label: 'Contagio de Nausea', tier: 'support', cost: 10, requires: ['dev9-r3-1'], description: 'Primeiro inimigo que acertar corpo a corpo testa Vigor (DT 2) ou fica Enjoado no proximo turno.', dx: -85, dy: -55, branchId: 'paria' },
    { id: 'dev9-r3-1b', label: 'Farsa do Louco Inofensivo', tier: 'support', cost: 10, requires: ['dev9-r3-1'], description: 'Mascara social de mendigo para infiltracao e escuta.', dx: 0, dy: -95, branchId: 'paria' },
    { id: 'dev9-r3-2', label: 'Faro de Ratazana', tier: 'base', cost: 15, requires: ['dev_core_9'], description: 'Revela direcao exata de agua, comida ou item curativo/erva mais proximo em 50m.', dx: 230, dy: 20, branchId: 'paria' },
    { id: 'dev9-r3-2a', label: 'Farejar a Podridao', tier: 'support', cost: 10, requires: ['dev9-r3-2'], description: 'Detecta cadaveres, venenos e trilhas do Abismo/Morte.', dx: -85, dy: -55, branchId: 'paria' },
    { id: 'dev9-r3-2b', label: 'Fome Focada', tier: 'support', cost: 10, requires: ['dev9-r3-2'], description: 'Marca alvo rastreado e ganha vantagem ofensiva.', dx: 0, dy: -95, branchId: 'paria' }
  ]
};

const SEQ8: Sequence = {
  id: 's8-devorador',
  seqNum: 8,
  label: 'Glutao',
  focus: 'Trituracao, assimilacao e sucao de campo',
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: 'dev_core_8', label: 'Fornalha Biologica', tier: 'core', cost: 0, requires: [], description: 'Mandibulas titanicas e digestao extrema de toxina e materia hostil.', dx: 0, dy: 0, branchId: 'core' },

    { id: 'dev8-r1-1', label: 'Mordida Quebra-Ferro', tier: 'base', cost: 15, requires: ['dev_core_8'], description: 'Ataque causa 1d10 + Vigor de Dano Letal; contra armadura/escudo reduz RD em 1 e gera slot de Sucata.', dx: -220, dy: -150, branchId: 'triturador' },
    { id: 'dev8-r1-1a', label: 'Fome de Armas', tier: 'support', cost: 10, requires: ['dev8-r1-1'], description: 'Desarma mordendo e quebrando a arma do oponente.', dx: -85, dy: -55, branchId: 'triturador' },
    { id: 'dev8-r1-1b', label: 'Mandibulas Serrilhadas', tier: 'support', cost: 10, requires: ['dev8-r1-1'], description: 'Mordida no corpo aplica Sangramento continuo (1d4 PV por turno).', dx: 0, dy: -95, branchId: 'triturador' },
    { id: 'dev8-r1-2', label: 'Cuspe Acido', tier: 'base', cost: 15, requires: ['dev_core_8'], description: 'Jato a 10m causa 2d8 de Corrosao, ignora 2 RD; com Sucata ganha +1d6 perfurante.', dx: -130, dy: -230, branchId: 'triturador' },
    { id: 'dev8-r1-2a', label: 'Nuvem de Miasma', tier: 'support', cost: 10, requires: ['dev8-r1-2'], description: 'Troca o jato por cone de 5m; inimigos testam Vigor (DT 3) ou ficam Cegos e Enjoados por 1 turno.', dx: -85, dy: -55, branchId: 'triturador' },
    { id: 'dev8-r1-2b', label: 'Recarga Gastrica', tier: 'support', cost: 10, requires: ['dev8-r1-2'], description: 'Permite cuspir no mesmo turno da mordida bem-sucedida.', dx: 0, dy: -95, branchId: 'triturador' },

    { id: 'dev8-r2-1', label: 'Assimilacao Predatoria', tier: 'base', cost: 15, requires: ['dev_core_8'], description: 'Devora orgao de alvo morto, preenche 1 slot e copia uma passiva da criatura por 1 hora.', dx: -10, dy: -225, branchId: 'degustador' },
    { id: 'dev8-r2-1a', label: 'Extracao de Sangue', tier: 'support', cost: 10, requires: ['dev8-r2-1'], description: 'A assimilacao tambem cura 1d8 + Vigor PV; se o alvo tinha Regeneracao, a cura dobra.', dx: -85, dy: -55, branchId: 'degustador' },
    { id: 'dev8-r2-1b', label: 'Quimera Temporaria', tier: 'support', cost: 10, requires: ['dev8-r2-1'], description: 'Mutacao visivel melhora intimidacao e amplifica passiva roubada.', dx: 0, dy: -95, branchId: 'degustador' },
    { id: 'dev8-r2-2', label: 'Digestao de Impacto', tier: 'base', cost: 15, requires: ['dev_core_8'], description: 'Engole choque cinetico e converte em energia pura.', dx: 120, dy: -210, branchId: 'degustador' },
    { id: 'dev8-r2-2a', label: 'Arroto de Choque', tier: 'support', cost: 10, requires: ['dev8-r2-2'], description: 'Gasta Energia Pura para cone de 3m; falha em Forca (DT 3) derruba alvo e causa 1d6 Contusao.', dx: -85, dy: -55, branchId: 'degustador' },
    { id: 'dev8-r2-2b', label: 'Defesa de Orgaos', tier: 'support', cost: 10, requires: ['dev8-r2-2'], description: 'Converte acerto critico absorvido em dano normal.', dx: 0, dy: -95, branchId: 'degustador' },

    { id: 'dev8-r3-1', label: 'Inalacao do Vazio', tier: 'base', cost: 15, requires: ['dev_core_8'], description: 'Cone de 10m puxa inimigos/objetos; falha em Forca (DT 3) arrasta 5m ate alcance de Mordida.', dx: 220, dy: -145, branchId: 'buraco' },
    { id: 'dev8-r3-1a', label: 'Pulmoes de Chumbo', tier: 'support', cost: 10, requires: ['dev8-r3-1'], description: 'Purifica gas inalado e limpa area contaminada.', dx: -85, dy: -55, branchId: 'buraco' },
    { id: 'dev8-r3-1b', label: 'Arrancada Fatal', tier: 'support', cost: 10, requires: ['dev8-r3-1'], description: 'Alvos puxados podem perder deslocamento no turno seguinte.', dx: 0, dy: -95, branchId: 'buraco' },
    { id: 'dev8-r3-2', label: 'Engolir Feitico Menor', tier: 'base', cost: 15, requires: ['dev_core_8'], description: 'Reacao contra magia alvo unico/projetil (Seq 7 ou menor); ao vencer, anula e gera Mana Fervente.', dx: 230, dy: 20, branchId: 'buraco' },
    { id: 'dev8-r3-2a', label: 'Estomago Revestido', tier: 'support', cost: 10, requires: ['dev8-r3-2'], description: 'Indigestao da Mana Fervente so comeca no segundo turno apos engolir o feitico.', dx: -85, dy: -55, branchId: 'buraco' },
    { id: 'dev8-r3-2b', label: 'Regurgitar o Milagre', tier: 'support', cost: 10, requires: ['dev8-r3-2'], description: 'Vomita o mesmo feitico capturado de volta ao atacante.', dx: 0, dy: -95, branchId: 'buraco' }
  ]
};

const SEQ7: Sequence = {
  id: 's7-devorador',
  seqNum: 7,
  label: 'Gourmet',
  focus: 'Paladar oculto, acougue arcano e cozinha profana',
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: 'dev_core_7', label: 'Ciencia do Paladar', tier: 'core', cost: 0, requires: [], description: 'Le a natureza mistica de tudo pela degustacao e transforma restos em recurso.', dx: 0, dy: 0, branchId: 'core' },

    { id: 'dev7-r1-1', label: 'Tecnicas de Empratamento', tier: 'base', cost: 15, requires: ['dev_core_7'], description: 'Converte ingredientes em Pilula (buff dobrado/3 turnos), Bebida (buff longo/50%) ou Pasta toxica.', dx: -220, dy: -150, branchId: 'cozinha' },
    { id: 'dev7-r1-1a', label: 'Conservante Mistico', tier: 'support', cost: 10, requires: ['dev7-r1-1'], description: 'Pratos podem ser selados e mantidos sem apodrecer rapidamente.', dx: -85, dy: -55, branchId: 'cozinha' },
    { id: 'dev7-r1-1b', label: 'Gastronomia Oculta', tier: 'support', cost: 10, requires: ['dev7-r1-1'], description: 'Disfarca veneno/prato mistico como comida normal.', dx: 0, dy: -95, branchId: 'cozinha' },
    { id: 'dev7-r1-2', label: 'Temperos Paradoxais', tier: 'base', cost: 15, requires: ['dev_core_7'], description: 'Modifica buff e fardo dos pratos para vicio, explosao ou purificacao.', dx: -130, dy: -230, branchId: 'cozinha' },
    { id: 'dev7-r1-2a', label: 'Tempero Exotermico', tier: 'support', cost: 10, requires: ['dev7-r1-2'], description: 'Arremessa prato ate 15m como granada biologica, causando 3d8 de dano em area dos ingredientes.', dx: -85, dy: -55, branchId: 'cozinha' },
    { id: 'dev7-r1-2b', label: 'Filtro de Purificacao', tier: 'support', cost: 10, requires: ['dev7-r1-2'], description: 'Cria prato sem maldicao em uso limitado diario.', dx: 0, dy: -95, branchId: 'cozinha' },

    { id: 'dev7-r2-1', label: 'Degustacao Forense', tier: 'base', cost: 15, requires: ['dev_core_7'], description: 'Lambe vestigios para revelar sequencia/estado/trilha; em combate, sangue do alvo da +2 dados de Defesa.', dx: -10, dy: -225, branchId: 'degustador' },
    { id: 'dev7-r2-1a', label: 'Eco Somatico', tier: 'support', cost: 10, requires: ['dev7-r2-1'], description: 'Rouba memoria motora e proficiencia de combate temporaria.', dx: -85, dy: -55, branchId: 'degustador' },
    { id: 'dev7-r2-1b', label: 'Identificar o Chef', tier: 'support', cost: 10, requires: ['dev7-r2-1'], description: 'Rastreia o autor de feitico persistente ou veneno.', dx: 0, dy: -95, branchId: 'degustador' },
    { id: 'dev7-r2-2', label: 'Paladar do Cirurgiao', tier: 'base', cost: 15, requires: ['dev_core_7'], description: 'Ao acertar mordida, aplica Exposto: o proximo ataque no alvo ignora armadura, resistencias e imunidades.', dx: 120, dy: -210, branchId: 'degustador' },
    { id: 'dev7-r2-2a', label: 'Imunizacao Instantanea', tier: 'support', cost: 10, requires: ['dev7-r2-2'], description: 'Sangue provado reescreve imunidade elementar temporaria.', dx: -85, dy: -55, branchId: 'degustador' },
    { id: 'dev7-r2-2b', label: 'Gosto do Medo', tier: 'support', cost: 10, requires: ['dev7-r2-2'], description: 'Feromonio de fome pode aplicar Amedrontado.', dx: 0, dy: -95, branchId: 'degustador' },

    { id: 'dev7-r3-1', label: 'Cutelo do Abismo', tier: 'base', cost: 15, requires: ['dev_core_7'], description: 'Ataque de Forca + Armas Brancas causa 2d10 Cortante e extrai Ingrediente de Alta Qualidade.', dx: 220, dy: -145, branchId: 'acougueiro' },
    { id: 'dev7-r3-1a', label: 'Desossa', tier: 'support', cost: 10, requires: ['dev7-r3-1'], description: 'Reduz RD e corta eficiencia de cura do alvo.', dx: -85, dy: -55, branchId: 'acougueiro' },
    { id: 'dev7-r3-1b', label: 'Filetar a Magia', tier: 'support', cost: 10, requires: ['dev7-r3-1'], description: 'Abre buraco seguro em area magica e engole o recorte.', dx: 0, dy: -95, branchId: 'acougueiro' },
    { id: 'dev7-r3-2', label: 'Engolir o Cenario', tier: 'base', cost: 15, requires: ['dev_core_7'], description: 'Devora materia do ambiente para gerar essencia utilitaria.', dx: 230, dy: 20, branchId: 'acougueiro' },
    { id: 'dev7-r3-2a', label: 'Reciclagem Cinetica', tier: 'support', cost: 10, requires: ['dev7-r3-2'], description: 'Mastigar estrutura pesada converte em recuperacao de PE.', dx: -85, dy: -55, branchId: 'acougueiro' },
    { id: 'dev7-r3-2b', label: 'Cuspe de Metralhadora', tier: 'support', cost: 10, requires: ['dev7-r3-2'], description: 'No mesmo turno de Engolir o Cenario, dispara cone de 5m com 3d6 de Dano Perfurante.', dx: 0, dy: -95, branchId: 'acougueiro' }
  ]
};

export const DEVORADOR_PATH: Path = {
  id: 'devorador',
  label: 'Caminho do Devorador',
  god: 'Fome Primordial',
  description: 'O caminho da fome cosmica, da digestao arcana e da convergencia gastrica.',
  color: '#7c2d12',
  dimColor: 'rgba(124, 45, 18, 0.2)',
  sequences: [SEQ9, SEQ8, SEQ7],
  keystones: [
    { id: 'kdev-1', label: 'O INSTINTO DO RATO-REI', cost: 20, requires: ['dev9-r2-1', 'dev9-r1-1'], description: 'Quando seria abatido, sobrevive com 1 PV e ganha resposta tatica imediata.' },
    { id: 'kdev-2', label: 'A FESTA DO ABUTRE', cost: 20, requires: ['dev9-r1-2', 'dev9-r1-1b'], description: 'Mordida em alvo vivo aciona consumo regenerativo e converte dano em cura.' },
    { id: 'kdev-3', label: 'O FRENESI DO DESPERDICIO', cost: 20, requires: ['dev9-r3-1', 'dev_core_9'], description: 'Falhar de proposito na fome libera surto com acao extra e dano agravado.' },

    { id: 'kdev-4', label: 'O CARNICEIRO DO APOCALIPSE', cost: 20, requires: ['dev8-r1-1', 'dev9-r1-2'], description: 'Execucao por mordida limpa debuffs, gera slots extras e abre combo imediato.' },
    { id: 'kdev-5', label: 'O BURACO NEGRO AMBULANTE', cost: 20, requires: ['dev8-r3-1', 'dev9-r2-1'], description: 'Sucao ampliada arranca o cenario e preenche slots vazios em massa.' },
    { id: 'kdev-6', label: 'O GOURMET PROFANO', cost: 20, requires: ['dev8-r3-2', 'dev8-r2-2'], description: 'Absorve magia e impacto no mesmo turno para criar gema espiritual hibrida.' },

    { id: 'kdev-7', label: 'O BANQUETE DE BABEL', cost: 20, requires: ['dev7-r1-1', 'dev8-r2-1b'], description: 'Obra-prima culinaria combina tres ingredientes para buff coletivo prolongado.' },
    { id: 'kdev-8', label: 'A ULTIMA CEIA', cost: 20, requires: ['dev7-r3-1', 'dev9-r1-1b'], description: 'Abate final permite devorar caracteristica principal e armazenar poder supremo.' },
    { id: 'kdev-9', label: 'O PALADAR DO HEREGE', cost: 20, requires: ['dev7-r2-1', 'dev8-r3-2'], description: 'Engole dominio persistente e o regurgita sob seu controle tatico.' },
    { id: 'kdev-10', label: 'A PRISAO GASTRICA', cost: 20, requires: ['dev7-r3-2', 'dev_core_8'], description: 'Engole alvo inteiro e o remove do tabuleiro para digestao agravada por turno.' },
    { id: 'kdev-11', label: 'A CEIA DOS AMALDICOADOS', cost: 20, requires: ['dev_core_7', 'dev9-r1-2b'], description: 'Absorve condicoes de aliados e converte tudo em toxina ofensiva no proximo golpe.' }
  ]
};

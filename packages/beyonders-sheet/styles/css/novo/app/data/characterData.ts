export const characterData = {
  name: "Cris",
  pathway: "CAMINHO DO PARAGON",
  sequence: 1,
  avatarUrl:
    "",
  color: "#dc2626",

  vitality: { current: 56, max: 56 },
  spirituality: { current: 47, max: 67 },
  humanity: 8,
  divinity: 2,
  willpower: { current: 6, max: 8 },
  corruption: { stage: "Sussurros", test: "1 Sucesso" },

  attributes: {
    fisicos: [
      { name: "Forca", value: 5 },
      { name: "Destreza", value: 4 },
      { name: "Vigor", value: 9 },
    ],
    sociais: [
      { name: "Carisma", value: 4 },
      { name: "Manipulacao", value: 4 },
      { name: "Autocontrole", value: 1 },
    ],
    mentais: [
      { name: "Percepcao", value: 5 },
      { name: "Inteligencia", value: 11 },
      { name: "Raciocinio", value: 8 },
    ],
    espiritual: [
      { name: "Espiritualidade", value: 5 },
    ],
  },

  // ===== HABILIDADES GERAIS (FÍSICAS) =====
  // Resolvidas com rolagem de dados: Atributo(d6) + Habilidade(d10)
  // "pts" = pontos investidos na habilidade (d10), "attr" = atributo associado (d6)
  // "total" = attr.value + pts (pool total para referencia)
  skillsGerais: [
    { name: "Acrobacia", attr: "DES", pts: 0, total: 4 },
    { name: "Armas Brancas", attr: "FOR", pts: 0, total: 5 },
    { name: "Armas de Fogo", attr: "DES", pts: 1, total: 5 },
    { name: "Atletismo", attr: "FOR", pts: 0, total: 5 },
    { name: "Briga", attr: "FOR", pts: 3, total: 8 },
    { name: "Condução", attr: "DES", pts: 0, total: 4 },
    { name: "Furtividade", attr: "DES", pts: 0, total: 4 },
    { name: "Ladinagem (Mãos Leves)", attr: "DES", pts: 0, total: 4 },
    { name: "Montaria", attr: "DES", pts: 0, total: 4 },
    { name: "Prontidão", attr: "RAC", pts: 0, total: 8 },
    { name: "Sobrevivência", attr: "RAC", pts: 0, total: 8 },
  ],

  // ===== HABILIDADES SOCIAIS =====
  // Roladas com dados; o fracasso fecha portas, ofende nobres ou inicia combates.
  skillsSociais: [
    { name: "Diplomacia", attr: "CAR", pts: 0, total: 4 },
    { name: "Etiqueta", attr: "CAR", pts: 1, total: 5 },
    { name: "Empatia com Animais", attr: "MAN", pts: 0, total: 4 },
    { name: "Enganação (Lábia)", attr: "MAN", pts: 0, total: 4 },
    { name: "Intimidação", attr: "AUT", pts: 0, total: 1 },
    { name: "Liderança", attr: "CAR", pts: 3, total: 7 },
    { name: "Manha (Submundo)", attr: "MAN", pts: 0, total: 4 },
    { name: "Performance", attr: "CAR", pts: 0, total: 4 },
    { name: "Provocação", attr: "MAN", pts: 0, total: 4 },
    { name: "Sedução", attr: "CAR", pts: 0, total: 4 },
  ],

  // ===== HABILIDADES INVESTIGATIVAS =====
  // Reserva de pontos — gastos para obter vantagens/insights
  // Pistas essenciais sao automaticas (sem rolagem)
  // "pts" = reserva atual de pontos, "maxPts" = reserva maxima
  skillsInvestigativas: [
    { name: "Acadêmicos", attr: "INT", pts: 2, maxPts: 3, total: 13 },
    { name: "Arrombamento", attr: "DES", pts: 0, maxPts: 0, total: 4 },
    { name: "Política", attr: "MAN", pts: 0, maxPts: 1, total: 4 },
    { name: "Ciências", attr: "INT", pts: 2, maxPts: 2, total: 13 },
    { name: "Direito", attr: "INT", pts: 0, maxPts: 1, total: 11 },
    { name: "Engenharia e Maquinaria", attr: "INT", pts: 4, maxPts: 4, total: 15 },
    { name: "Finanças", attr: "INT", pts: 1, maxPts: 1, total: 12 },
    { name: "Investigação (Dedução)", attr: "PER", pts: 3, maxPts: 4, total: 8 },
    { name: "Medicina", attr: "INT", pts: 2, maxPts: 2, total: 13 },
    { name: "Navegação e Astronomia", attr: "RAC", pts: 0, maxPts: 0, total: 8 },
    { name: "Ofícios", attr: "INT", pts: 0, maxPts: 0, total: 11 },
    { name: "Ocultismo", attr: "INT", pts: 3, maxPts: 3, total: 14 },
    { name: "Psicologia", attr: "PER", pts: 0, maxPts: 0, total: 5 },
    { name: "Religião", attr: "INT", pts: 0, maxPts: 0, total: 11 },
    { name: "Disfarce", attr: "MAN", pts: 0, maxPts: 0, total: 4 },
  ],

  // ===== OCULTISMO (Hibrido) =====
  // Funciona como Investigativa (reserva) E como Geral (rolagem: INT d6 + Ocultismo d10)
  ocultismo: {
    pts: 3,
    maxPts: 3,
    attr: "INT",
    especializacao: null as string | null,
  },

  pa: { available: 881, spent: 50 },
  digestion: { current: 931, target: 1200, sequence: 1 },

  innateAbilities: [
    {
      name: "Memoria Fotografica",
      seq: 9,
      desc: "Voce nunca esquece um detalhe, diagrama ou fato que tenha visto ou lido.",
    },
    {
      name: "Especialista em Reconstrucao",
      seq: 8,
      desc: "Voce ganha +2 dados em testes para consertar itens quebrados, mundanos ou misticos.",
    },
    {
      name: "Olhar Afiado",
      seq: 7,
      desc: "Voce pode avaliar a qualidade de um item e suas falhas estruturais com um simples olhar. A dificuldade para voce sabotar um objeto diminui em 1.",
    },
    {
      name: "Sintese Complexa",
      seq: 6,
      desc: "Ao criar um artefato, voce pode tentar adicionar uma funcao extra ou remover um efeito colateral negativo com um aumento moderado na dificuldade do teste de criacao.",
    },
    {
      name: "Afinidade Estelar",
      seq: 5,
      desc: "Sua compreensao do cosmos se aprofunda. Voce ganha +2 dados em testes relacionados a astrologia, navegacao e materiais cosmicos.",
    },
    {
      name: "Crianca de Da Vinci",
      seq: 4,
      desc: "Voce e um polimata. Uma vez por sessao, voce pode rolar um teste usando sua Inteligencia no lugar de qualquer outro atributo, justificando com uma solucao engenhosa e logica.",
    },
    {
      name: "Exploracao de Ruinas",
      seq: 2,
      desc: "Seu senso de perigo se aplica a estruturas. Voce pode detectar instintivamente armadilhas mecanicas, pontos fracos em edificios e passagens secretas com um teste de Percepcao + Investigacao.",
    },
    {
      name: "Maestria Arcana",
      seq: "2 - Anjo",
      desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequencia) e permanentemente reduzido pela metade (arredondado para cima).",
    },
  ],

  corruptionStages: [
    { stage: 0, name: "Estavel", desc: "Indistinguivel de um humano normal", active: true },
    { stage: 1, name: "Os Sussurros", desc: "Anomalia Menor, -1 dado Empatia/Autocontrole", active: false },
    { stage: 2, name: "A Intrusao", desc: "Compulsao Maior, Dado do Arcano instavel", active: false },
    { stage: 3, name: "A Metamorfose", desc: "Agir contra Compulsao custa 1 Vontade", active: false },
    { stage: 4, name: "Beira do Abismo", desc: "Teste requer 3 Sucessos, queda iminente", active: false },
  ],

  // Mythical Form data
  mythicalForm: {
    name: "Forma do Paragon Estelar",
    tempHpBonus: 20,
    sanityCostPerTurn: 1,
    attributeBoosts: {
      forca: 3,
      vigor: 4,
      inteligencia: 2,
      espiritualidade: 3,
    } as Record<string, number>,
    abilities: [
      { name: "Forja Cósmica", desc: "Pode transmutar qualquer material em outro de igual ou menor valor alquímico, ignorando restrições mundanas." },
      { name: "Escudo de Éter", desc: "Projeta um campo de força etérea que absorve os próximos 15 pontos de dano antes de se dissipar." },
      { name: "Olhar do Criador", desc: "Pode desconstruir visualmente qualquer objeto ou construção num raio de 30m, identificando cada componente e ponto fraco." },
      { name: "Maestria Absoluta", desc: "Todos os testes de criação e reparo ganham +4 dados. Artefatos criados nesta forma têm qualidade automaticamente Superior." },
    ],
  },

  // Combat data
  combat: {
    initiativePool: 5,
    absorptionPool: 9,
    protections: [
      { id: 1, name: "Armadura de Couro Reforjado", armorBonus: 2, qualities: "Leve, Resistente ao Fogo", isEquipped: true },
    ],
    attacks: [
      { id: "a1", name: "Soco Ingles / Manopla", damageFormula: "1d6", attribute: "Forca", skill: "Briga", pool: 10, quality: "Comum" },
      { id: "a2", name: "Arma Astral (Forja)", damageFormula: "1d8", attribute: "Forca", skill: "Armas Brancas", pool: 5, quality: "Superior" },
    ],
  },

  // Magic data
  magic: {
    rituais: [
      { id: 1, name: "Ritual de Purificacao", description: "Remove maldicoes menores e impurezas de artefatos." },
    ],
    particles: {
      innate: [
        { id: 1, name: "Khemia", type: "Caracteristica", palavra: "Alquimia", desc: "Essencia da transmutacao e perfeicao material." },
        { id: 2, name: "Sophrosyne", type: "Funcao", palavra: "Moderacao", desc: "Poder de balancear, estabilizar e purificar energias." },
        { id: 3, name: "Schema", type: "Objeto", palavra: "Diagrama", desc: "Projeto perfeito, compreensao absoluta de estrutura." },
      ],
      universal: [
        { id: 4, name: "Cogitatio", type: "Funcao", palavra: "Pensamento", desc: "Ligada a investigacao academica." },
      ],
      studied: [],
      revelation: [],
    },
  },

  // Inventory data
  inventory: {
    items: [
      { id: 1, name: "Pocao de Cura Menor", quantity: 3, category: "Consumivel", description: "Restaura 1d6 de Vitalidade." },
      { id: 2, name: "Kit de Ferramentas Avancado", quantity: 1, category: "Ferramenta", description: "+1 dado em testes de criacao." },
      { id: 3, name: "Cristal de Resonancia", quantity: 2, category: "Recurso de Criacao", description: "Componente raro para artefatos." },
      { id: 4, name: "Diario de Pesquisa", quantity: 1, category: "Geral", description: "Anotacoes de todas as descobertas." },
    ],
    diagrams: [
      { id: 10, name: "Diagrama: Lamina Estelar", integrity: 87, level: 1, xp: 45, maxXp: 100 },
      { id: 11, name: "Diagrama: Elixir de Vigor", integrity: 92, level: 2, xp: 80, maxXp: 100 },
    ],
    artifacts: [
      { id: 1, name: "Lente do Arquiteto", grau: 2, poder: "Revela estruturas ocultas e armadilhas num raio de 15m.", maldicao: "Apos uso, visao fica turva por 1 hora." },
    ],
    money: { libras: 12, soli: 8, pennies: 4 },
  },

  // Notes data
  notes: {
    aparencia: "Homem de meia-idade com cabelos grisalhos e olhos perspicazes. Veste sempre um avental de couro com ferramentas penduradas e luvas de trabalho.",
    personalidade: "Meticuloso, obsessivo com detalhes e perfeicao. Tende a analisar tudo de forma logica, o que pode parecer frio. No fundo, se importa profundamente com suas criacoes.",
    historico: "Nascido numa familia de relojoeiros, Cris demonstrou talento extraordinario desde jovem. Apos um incidente com um artefato amaldicoado que destruiu a oficina de seu pai, jurou entender e dominar o poder dos Beyonders.",
    objetivo: "Criar o artefato perfeito - uma obra que transcenda as limitacoes humanas e divinas. Acredita que a engenhosidade pode superar qualquer poder bruto.",
    ancoras: "Seu irmao mais novo (Marco), a Oficina herdada, e o Relogio de Bolso do pai.",
    anotacoes: "Investigar o fragmento encontrado na Ruina de Ashford. Possivel conexao com o Diagrama Perdido mencionado pelo Mentor.",
  },

  // Resources / Dice system data
  resources: {
    assimilationDice: 3,
    sequence: 1,
  },

  // Antecedentes data
  antecedentes: {
    backgrounds: [
      { id: "mentor", name: "Mentor", points: 3, description: "O Relojoeiro Cego - um mestre artesao aposentado." },
      { id: "recursos", name: "Recursos", points: 2, description: "Oficina propria com ferramentas raras." },
    ],
    afiliacoes: [
      { id: "aff1", name: "Guilda dos Artesaos", description: "Membro respeitado com acesso ao mercado exclusivo." },
    ],
    pointsAvailable: 0,
    pointsTotal: 5,
  },
};

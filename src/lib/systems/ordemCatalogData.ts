import type { OrdemClass, OrdemItemCategory, OrdemSkillName } from "./ordem";

export type OrdemOriginCollection = "livro_base" | "sobrevivendo_ao_horror";

export interface OrdemOriginDetail {
  collection: OrdemOriginCollection;
  skills: OrdemSkillName[];
  powerName: string;
  powerDesc: string;
  summary: string;
}

export const ORDEM_ORIGIN_DETAILS: Record<string, OrdemOriginDetail> = {
  // === LIVRO BASE (26) ===
  Acadêmico: {
    collection: "livro_base",
    skills: ["Ciências", "Investigação"],
    powerName: "Saber é Poder",
    powerDesc: "Pode gastar 2 PE para receber +5 em testes de Intelecto.",
    summary: "Pesquisador ou professor que dedicou a vida ao estudo antes de cruzar com o Paranormal.",
  },
  "Agente de Saúde": {
    collection: "livro_base",
    skills: ["Intuição", "Medicina"],
    powerName: "Técnica Medicinal",
    powerDesc: "Adiciona seu Intelecto ao total de PV curados por habilidades e itens.",
    summary: "Médico, socorrista ou enfermeiro acostumado a manter pessoas vivas sob pressão extrema.",
  },
  Amnésico: {
    collection: "livro_base",
    skills: [],
    powerName: "Vislumbres do Passado",
    powerDesc: "Uma vez por sessão, teste Intelecto (DT 10) para reconhecer algo do seu passado; se passar, ganha 1d4 PE temporários e uma pista.",
    summary: "Você não se lembra de quem era antes do encontro com o Outro Lado — apenas fragmentos retornam.",
  },
  Artista: {
    collection: "livro_base",
    skills: ["Artes", "Enganação"],
    powerName: "Magnum Opus",
    powerDesc: "Recebe +5 em testes de Diplomacia, Enganação ou Intimidação com fãs e admiradores.",
    summary: "Músico, ator, pintor ou criador cujo trabalho despertou sensibilidade incomum à Membrana.",
  },
  Atleta: {
    collection: "livro_base",
    skills: ["Acrobacia", "Atletismo"],
    powerName: "110%",
    powerDesc: "Pode gastar 2 PE para receber +5 em testes de Força ou Agilidade.",
    summary: "Competidor de alto rendimento habituado a levar o corpo humano ao limite físico.",
  },
  Chef: {
    collection: "livro_base",
    skills: ["Fortitude", "Profissão"],
    powerName: "Ingrediente Secreto",
    powerDesc: "Prepara refeições especiais em interlúdio que concedem bônus de recuperação aos aliados.",
    summary: "Cozinheiro experiente que transforma rigor, improviso e técnica em sustento para a equipe.",
  },
  Criminoso: {
    collection: "livro_base",
    skills: ["Crime", "Furtividade"],
    powerName: "O Crime Compensa",
    powerDesc: "No fim da missão, pode escolher um item encontrado em campo para manter na próxima operação.",
    summary: "Ex-ladrão, contrabandista ou infiltrador recrutado pela Ordem por habilidades difíceis de achar.",
  },
  "Cultista Arrependido": {
    collection: "livro_base",
    skills: ["Ocultismo", "Religião"],
    powerName: "Traços do Outro Lado",
    powerDesc: "Começa com 1 poder paranormal adicional (reduz Sanidade inicial pela metade).",
    summary: "Sobreviveu a um culto ocultista e agora usa o conhecimento proibido contra seus antigos mestres.",
  },
  Desgarrado: {
    collection: "livro_base",
    skills: ["Fortitude", "Sobrevivência"],
    powerName: "Calejado",
    powerDesc: "Recebe +1 PV adicional por 5% de NEX.",
    summary: "Alguém que viveu à margem da sociedade e aprendeu a suportar fome, frio e violência.",
  },
  Engenheiro: {
    collection: "livro_base",
    skills: ["Profissão", "Tecnologia"],
    powerName: "Ferramentas Favoritas",
    powerDesc: "Reduz em I a categoria de um equipamento escolhido (mínimo 0).",
    summary: "Especialista em mecânica, eletrônica ou estruturas capaz de adaptar equipamentos em campo.",
  },
  Executivo: {
    collection: "livro_base",
    skills: ["Diplomacia", "Profissão"],
    powerName: "Processo Otimizado",
    powerDesc: "Pode gastar 2 PE para receber +5 em testes estendidos ou burocráticos.",
    summary: "Gestor, advogado ou executivo que domina logística, contratos e negociações de alto risco.",
  },
  Investigador: {
    collection: "livro_base",
    skills: ["Investigação", "Percepção"],
    powerName: "Faro para Pistas",
    powerDesc: "Pode gastar 1 PE para refazer um teste de Investigação ou Percepção.",
    summary: "Detetive particular ou perito criminal habituado a seguir rastros onde outros não veem nada.",
  },
  Lutador: {
    collection: "livro_base",
    skills: ["Luta", "Reflexos"],
    powerName: "Mão Pesada",
    powerDesc: "Recebe +2 em rolagens de dano corpo a corpo.",
    summary: "Praticante de artes marciais ou brigão de rua que confia nos próprios punhos.",
  },
  Magnata: {
    collection: "livro_base",
    skills: ["Diplomacia", "Pilotagem"],
    powerName: "Patrocinador da Ordem",
    powerDesc: "Seu limite de crédito é considerado sempre um nível acima.",
    summary: "Herdeiro ou empresário influente que financia operações e abre portas inacessíveis.",
  },
  Mercenário: {
    collection: "livro_base",
    skills: ["Iniciativa", "Intimidação"],
    powerName: "Posição de Combate",
    powerDesc: "No primeiro turno de combate, pode gastar 2 PE para ganhar 1 ação de movimento adicional.",
    summary: "Combatente contratado que atua com precisão fria desde os primeiros segundos de confronto.",
  },
  Militar: {
    collection: "livro_base",
    skills: ["Pontaria", "Tática"],
    powerName: "Para Bellum",
    powerDesc: "Recebe +2 em rolagens de dano com armas de fogo.",
    summary: "Veterano das forças armadas treinado em disciplina tática e armamento pesado.",
  },
  Operário: {
    collection: "livro_base",
    skills: ["Fortitude", "Profissão"],
    powerName: "Ferramenta de Trabalho",
    powerDesc: "Escolhe uma arma simples ou tática como ferramenta e recebe +1 em ataque e dano.",
    summary: "Trabalhador industrial ou da construção que conhece o peso real de suas ferramentas.",
  },
  Policial: {
    collection: "livro_base",
    skills: ["Percepção", "Pontaria"],
    powerName: "Patrulha",
    powerDesc: "Recebe +2 na Defesa.",
    summary: "Agente da lei acostumado a rondas noturnas, abordagens e situações de emergência.",
  },
  Religioso: {
    collection: "livro_base",
    skills: ["Religião", "Vontade"],
    powerName: "Acalentar",
    powerDesc: "Recebe +5 em testes de Religião para acalmar aliados e pode restaurar Sanidade.",
    summary: "Líder espiritual ou devoto cuja fé serve de âncora contra o horror do Outro Lado.",
  },
  "Servidor Público": {
    collection: "livro_base",
    skills: ["Intuição", "Vontade"],
    powerName: "Espírito Cívico",
    powerDesc: "Pode gastar 1 PE para aumentar o bônus da ação Ajudar para +2.",
    summary: "Funcionário público que conhece os labirintos do Estado e sabe coordenar esforços.",
  },
  "Teórico da Conspiração": {
    collection: "livro_base",
    skills: ["Investigação", "Ocultismo"],
    powerName: "Eu Já Sabia",
    powerDesc: "Recebe resistência a dano mental igual ao seu Intelecto.",
    summary: "Pesquisador obsessivo de casos ocultos que sempre suspeitou que a verdade era pior.",
  },
  "T.I.": {
    collection: "livro_base",
    skills: ["Investigação", "Tecnologia"],
    powerName: "Motor de Busca",
    powerDesc: "Pode usar Tecnologia no lugar de outras perícias quando tiver acesso à internet.",
    summary: "Programador ou especialista em segurança digital capaz de rastrear rastros invisíveis na rede.",
  },
  "Trabalhador Rural": {
    collection: "livro_base",
    skills: ["Adestramento", "Sobrevivência"],
    powerName: "Desbravador",
    powerDesc: "Não sofre penalidade de deslocamento por terreno difícil natural.",
    summary: "Morador de áreas isoladas acostumado a matas fechadas, trilhas e fenômenos rurais.",
  },
  Trambiqueiro: {
    collection: "livro_base",
    skills: ["Crime", "Enganação"],
    powerName: "Impostor",
    powerDesc: "Pode gastar 2 PE para usar Enganação no lugar de outra perícia social.",
    summary: "Golpista carismático que sobrevive na base da lábia, identidades falsas e improviso.",
  },
  Universitário: {
    collection: "livro_base",
    skills: ["Atualidades", "Investigação"],
    powerName: "Dedicação",
    powerDesc: "Recebe +1 PE adicional e +1 no limite de PE por turno em níveis ímpares.",
    summary: "Estudante curioso cuja pesquisa ou trote universitário terminou em contato paranormal.",
  },
  Vítima: {
    collection: "livro_base",
    skills: ["Reflexos", "Vontade"],
    powerName: "Cicatrizes Psicológicas",
    powerDesc: "Recebe +1 de Sanidade adicional por 5% de NEX.",
    summary: "Sobrevivente de um evento traumático que desenvolveu resistência fria ao pânico.",
  },

  // === SOBREVIVENDO AO HORROR (20) ===
  "Amigo dos Animais": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Adestramento", "Percepção"],
    powerName: "Companheiro Fiel",
    powerDesc: "Possui um animal treinado que atua como aliado, oferecendo bônus em Percepção e alerta contra perigos.",
    summary: "Vínculo profundo com animais que frequentemente pressentem distorções da Membrana antes dos humanos.",
  },
  Astronauta: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Ciências", "Fortitude"],
    powerName: "Acostumado ao Vácuo",
    powerDesc: "Recebe resistência contra sufocamento, desorientação e ambientes extremos, além de manter calma sob isolamento.",
    summary: "Treinado para sobreviver no isolamento absoluto e em condições hostis à vida humana.",
  },
  "Chef do Outro Lado": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Ocultismo", "Profissão"],
    powerName: "Fome do Paranormal",
    powerDesc: "Sabe preparar iguarias anômalas que concedem efeitos temporários ao custo de exposição controlada.",
    summary: "Cozinheiro excêntrico que descobriu ingredientes ligados a manifestações paranormais.",
  },
  Colegial: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Atualidades", "Iniciativa"],
    powerName: "Poder da Amizade",
    powerDesc: "Pode gastar 2 PE para conceder bônus cooperativo a aliados próximos em momentos críticos.",
    summary: "Jovem estudante arrastado cedo demais para os segredos sombrios da cidade.",
  },
  Cosplayer: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Artes", "Enganação"],
    powerName: "Identidade Alternativa",
    powerDesc: "Recebe bônus ao confeccionar disfarces improvisados e assumir personas convincentes.",
    summary: "Criador de figurinos e adereços que domina camuflagem, atuação e manufatura rápida.",
  },
  Diplomata: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Atualidades", "Diplomacia"],
    powerName: "Conexões",
    powerDesc: "Consegue favores, salvo-condutos e informações sensíveis através de contatos oficiais.",
    summary: "Negociador institucional acostumado a lidar com crises políticas e protocolos sigilosos.",
  },
  Experimento: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Atletismo", "Fortitude"],
    powerName: "Mutação",
    powerDesc: "Submetido a testes clandestinos, exibe resistência física incomum ou traço corporal alterado.",
    summary: "Cobaia que escapou de instalações obscuras carregando marcas biológicas irreversíveis.",
  },
  Explorador: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Atletismo", "Sobrevivência"],
    powerName: "Manual do Sobrevivente",
    powerDesc: "Improvisa equipamentos de campo, abriga-se melhor e reduz riscos em expedições hostis.",
    summary: "Desbravador de ruínas, cavernas e regiões inóspitas onde a Membrana costuma ser fina.",
  },
  "Fanático por Criaturas": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Investigação", "Ocultismo"],
    powerName: "Conhecimento Oculto",
    powerDesc: "Recebe bônus para identificar fraquezas, hábitos e enigmas de criaturas paranormais.",
    summary: "Colecionador de relatos criptídeos e dossiês de monstros que finalmente encontrou o que procurava.",
  },
  Fotógrafo: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Artes", "Percepção"],
    powerName: "Através da Lente",
    powerDesc: "Captura detalhes ocultos em fotos e gravações e resiste melhor ao observar anomalias pela lente.",
    summary: "Documentarista que aprendeu a registrar o impossível antes que desapareça.",
  },
  "Inventor Paranormal": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Profissão", "Tecnologia"],
    powerName: "Invenção Paranormal",
    powerDesc: "Cria engenhocas experimentais combinando tecnologia comum e componentes anômalos.",
    summary: "Engenhoqueiro obcecado em medir e conter fenômenos do Outro Lado com protótipos instáveis.",
  },
  "Jovem Místico": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Ocultismo", "Religião"],
    powerName: "A Culpa é das Estrelas",
    powerDesc: "Uma vez por cena, consulta presságios e cartas para ajustar uma rolagem ou pressentir perigos.",
    summary: "Praticante de tarô, astrologia e esoterismo popular que descobriu que os sinais respondem de volta.",
  },
  "Legista do Turno da Noite": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Ciências", "Medicina"],
    powerName: "Luto Habitual",
    powerDesc: "Acostumado a necrotérios e cenas macabras, sofre menos abalo mental ao examinar cadáveres e mutilações.",
    summary: "Perito de IML que viu mais anomalias em mesas de autópsia do que qualquer relatório admite.",
  },
  Mateiro: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Percepção", "Sobrevivência"],
    powerName: "Bússola Natural",
    powerDesc: "Nunca se perde em ambientes naturais e encontra rastros mesmo sob chuva ou escuridão.",
    summary: "Guia florestal que conhece os silêncios anormais da mata.",
  },
  Mergulhador: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Atletismo", "Fortitude"],
    powerName: "Fôlego de Nadador",
    powerDesc: "Prende a respiração por muito mais tempo e desloca-se sem penalidade em ambientes submersos.",
    summary: "Especialista em mergulho profundo que já encontrou o que não deveria existir sob a água.",
  },
  Motorista: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Pilotagem", "Reflexos"],
    powerName: "Mãos no Volante",
    powerDesc: "Executa manobras arriscadas com veículos recebendo bônus em Pilotagem e proteção contra colisões.",
    summary: "Piloto de fuga, caminhoneiro ou motorista de aplicativo que sobreviveu a perseguições impossíveis.",
  },
  "Nerd Entusiasta": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Ciências", "Tecnologia"],
    powerName: "O Que Eu Sei...",
    powerDesc: "Pode gastar PE para recordar curiosidades obscuras e referências úteis em testes de Intelecto.",
    summary: "Enciclopédia ambulante de cultura pop, fóruns anônimos e teorias científicas.",
  },
  Profetizado: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Ocultismo", "Vontade"],
    powerName: "Luta ou Fuga",
    powerDesc: "Marcado por visões recorrentes do próprio destino, ganha bônus decisivo em momentos de morte iminente.",
    summary: "Alguém assombrado por um presságio que parece guiá-lo inevitavelmente até a Membrana.",
  },
  Psicólogo: {
    collection: "sobrevivendo_ao_horror",
    skills: ["Intuição", "Profissão"],
    powerName: "Terapia",
    powerDesc: "Ajuda aliados a recuperar Sanidade ou Pontos de Determinação com conversas e sessões de apoio.",
    summary: "Terapeuta clínico que acolhe mentes fraturadas pelo contato com o Outro Lado.",
  },
  "Repórter Investigativo": {
    collection: "sobrevivendo_ao_horror",
    skills: ["Atualidades", "Investigação"],
    powerName: "Encontrar a Verdade",
    powerDesc: "Recebe bônus ao pressionar testemunhas, cruzar arquivos públicos e descobrir acobertamentos.",
    summary: "Jornalista que seguiu uma matéria arquivada fundo demais e acabou recrutado pela Ordem.",
  },
};

export interface OrdemClassMeta {
  title: string;
  tagline: string;
  pvFormula: string;
  peFormula: string;
  sanFormula: string;
  pdFormula: string;
  skillsFormula: string;
  proficiencies: string;
  abilities: Array<{ name: string; nex: string; description: string }>;
  progression: Array<{ level: string; nexValue: number; features: string }>;
}

export const ORDEM_CLASS_METADATA: Record<OrdemClass, OrdemClassMeta> = {
  Combatente: {
    title: "COMBATENTE",
    tagline: "Linha de frente armada para neutralizar ameaças físicas e proteger a equipe.",
    pvFormula: "20 + VIG (+4 + VIG por NEX)",
    peFormula: "2 + PRE (+2 + PRE por NEX)",
    sanFormula: "12 (+3 por NEX)",
    pdFormula: "6 + PRE (+3 + PRE por NEX)",
    skillsFormula: "Luta ou Pontaria + Fortitude ou Reflexos + 1 + INT",
    proficiencies: "Armas simples, armas táticas e proteções leves.",
    abilities: [
      { name: "Ataque Especial", nex: "5%", description: "Gaste 2 PE para receber +5 no teste de ataque ou na rolagem de dano (escala em NEX 25%, 55%, 85%)." },
      { name: "Poder de Combatente", nex: "15%+", description: "A cada 15% de NEX, escolhe um poder de combatente ou transcende." },
      { name: "Aumento de Atributo", nex: "20%+", description: "Aumenta um atributo em +1 (em 20%, 50%, 80%, 95%)." },
      { name: "Grau de Treinamento", nex: "35% / 70%", description: "Evolui perícias treinadas para Veterano (+10) e Expert (+15)." },
    ],
    progression: [
      { level: "5%", nexValue: 5, features: "Ataque Especial (2 PE, +5)" },
      { level: "10%", nexValue: 10, features: "Habilidade de Trilha" },
      { level: "15%", nexValue: 15, features: "Poder de Combatente" },
      { level: "20%", nexValue: 20, features: "Aumento de Atributo" },
      { level: "25%", nexValue: 25, features: "Ataque Especial (3 PE, +10)" },
      { level: "30%", nexValue: 30, features: "Poder de Combatente" },
      { level: "35%", nexValue: 35, features: "Grau de Treinamento" },
      { level: "40%", nexValue: 40, features: "Habilidade de Trilha" },
      { level: "45%", nexValue: 45, features: "Poder de Combatente" },
      { level: "50%", nexValue: 50, features: "Aumento de Atributo · Versatilidade / Afinidade" },
      { level: "55%", nexValue: 55, features: "Ataque Especial (4 PE, +15)" },
      { level: "60%", nexValue: 60, features: "Poder de Combatente" },
      { level: "65%", nexValue: 65, features: "Habilidade de Trilha" },
      { level: "70%", nexValue: 70, features: "Grau de Treinamento" },
      { level: "75%", nexValue: 75, features: "Poder de Combatente" },
      { level: "80%", nexValue: 80, features: "Aumento de Atributo" },
      { level: "85%", nexValue: 85, features: "Ataque Especial (5 PE, +20)" },
      { level: "90%", nexValue: 90, features: "Poder de Combatente" },
      { level: "95%", nexValue: 95, features: "Aumento de Atributo" },
      { level: "99%", nexValue: 99, features: "Habilidade de Trilha (Ápice)" },
    ],
  },
  Especialista: {
    title: "ESPECIALISTA",
    tagline: "Versatilidade técnica, perícia investigativa e precisão sob pressão.",
    pvFormula: "16 + VIG (+3 + VIG por NEX)",
    peFormula: "3 + PRE (+3 + PRE por NEX)",
    sanFormula: "16 (+4 por NEX)",
    pdFormula: "8 + PRE (+4 + PRE por NEX)",
    skillsFormula: "7 + INT à escolha",
    proficiencies: "Armas simples e proteções leves.",
    abilities: [
      { name: "Eclético", nex: "5%", description: "Gaste 2 PE para receber os benefícios de ser treinado em uma perícia durante um teste." },
      { name: "Perito", nex: "5%", description: "Escolha 2 perícias; gaste 2 PE para somar +1d6 (escala até +1d12) no teste." },
      { name: "Engenhosidade", nex: "40%", description: "Amplia o uso de Perito e permite superar falhas críticas técnicas." },
      { name: "Grau de Treinamento", nex: "35% / 70%", description: "Evolui perícias treinadas para Veterano (+10) e Expert (+15)." },
    ],
    progression: [
      { level: "5%", nexValue: 5, features: "Eclético · Perito (2 PE, +1d6)" },
      { level: "10%", nexValue: 10, features: "Habilidade de Trilha" },
      { level: "15%", nexValue: 15, features: "Poder de Especialista" },
      { level: "20%", nexValue: 20, features: "Aumento de Atributo" },
      { level: "25%", nexValue: 25, features: "Perito (3 PE, +1d8)" },
      { level: "30%", nexValue: 30, features: "Poder de Especialista" },
      { level: "35%", nexValue: 35, features: "Grau de Treinamento" },
      { level: "40%", nexValue: 40, features: "Engenhosidade · Habilidade de Trilha" },
      { level: "45%", nexValue: 45, features: "Poder de Especialista" },
      { level: "50%", nexValue: 50, features: "Aumento de Atributo · Versatilidade / Afinidade" },
      { level: "55%", nexValue: 55, features: "Perito (4 PE, +1d10)" },
      { level: "60%", nexValue: 60, features: "Poder de Especialista" },
      { level: "65%", nexValue: 65, features: "Habilidade de Trilha" },
      { level: "70%", nexValue: 70, features: "Grau de Treinamento" },
      { level: "75%", nexValue: 75, features: "Poder de Especialista" },
      { level: "80%", nexValue: 80, features: "Aumento de Atributo" },
      { level: "85%", nexValue: 85, features: "Perito (5 PE, +1d12)" },
      { level: "90%", nexValue: 90, features: "Poder de Especialista" },
      { level: "95%", nexValue: 95, features: "Aumento de Atributo" },
      { level: "99%", nexValue: 99, features: "Habilidade de Trilha (Ápice)" },
    ],
  },
  Ocultista: {
    title: "OCULTISTA",
    tagline: "Estudioso do Outro Lado capaz de dobrar a Membrana com rituais.",
    pvFormula: "12 + VIG (+2 + VIG por NEX)",
    peFormula: "4 + PRE (+4 + PRE por NEX)",
    sanFormula: "20 (+5 por NEX)",
    pdFormula: "10 + PRE (+5 + PRE por NEX)",
    skillsFormula: "Ocultismo + Vontade + 3 + INT",
    proficiencies: "Armas simples.",
    abilities: [
      { name: "Escolhido pelo Outro Lado", nex: "5%", description: "Começa com 3 rituais de 1º círculo e aprende +1 ritual a cada novo nível de NEX." },
      { name: "Círculos Superiores", nex: "25% / 55% / 85%", description: "Desbloqueia acesso ao 2º, 3º e 4º círculos de rituais." },
      { name: "Afinidade Elemental", nex: "50%", description: "Conecta-se definitivamente a um dos 5 Elementos, alterando presença e poderes." },
      { name: "Grau de Treinamento", nex: "35% / 70%", description: "Evolui perícias treinadas para Veterano (+10) e Expert (+15)." },
    ],
    progression: [
      { level: "5%", nexValue: 5, features: "Escolhido pelo Outro Lado (1º Círculo)" },
      { level: "10%", nexValue: 10, features: "Habilidade de Trilha" },
      { level: "15%", nexValue: 15, features: "Poder de Ocultista" },
      { level: "20%", nexValue: 20, features: "Aumento de Atributo" },
      { level: "25%", nexValue: 25, features: "Rituais de 2º Círculo" },
      { level: "30%", nexValue: 30, features: "Poder de Ocultista" },
      { level: "35%", nexValue: 35, features: "Grau de Treinamento" },
      { level: "40%", nexValue: 40, features: "Habilidade de Trilha" },
      { level: "45%", nexValue: 45, features: "Poder de Ocultista" },
      { level: "50%", nexValue: 50, features: "Aumento de Atributo · Afinidade Elemental" },
      { level: "55%", nexValue: 55, features: "Rituais de 3º Círculo" },
      { level: "60%", nexValue: 60, features: "Poder de Ocultista" },
      { level: "65%", nexValue: 65, features: "Habilidade de Trilha" },
      { level: "70%", nexValue: 70, features: "Grau de Treinamento" },
      { level: "75%", nexValue: 75, features: "Poder de Ocultista" },
      { level: "80%", nexValue: 80, features: "Aumento de Atributo" },
      { level: "85%", nexValue: 85, features: "Rituais de 4º Círculo" },
      { level: "90%", nexValue: 90, features: "Poder de Ocultista" },
      { level: "95%", nexValue: 95, features: "Aumento de Atributo" },
      { level: "99%", nexValue: 99, features: "Habilidade de Trilha (Ápice)" },
    ],
  },
  Sobrevivente: {
    title: "SOBREVIVENTE",
    tagline: "Civil comum (NEX 0%) lutando para escapar vivo do primeiro contato com o horror.",
    pvFormula: "8 + VIG (+2 + VIG por Estágio)",
    peFormula: "2 + PRE (+2 + PRE por Estágio)",
    sanFormula: "8 (+2 por Estágio)",
    pdFormula: "4 + PRE (+2 + PRE por Estágio)",
    skillsFormula: "1 + INT à escolha",
    proficiencies: "Armas simples.",
    abilities: [
      { name: "Empenho", nex: "Estágio 1", description: "Gaste 1 PE/PD para receber +2 em um teste de perícia quando estiver em perigo real." },
      { name: "Trilha de Sobrevivência", nex: "Estágio 2", description: "Define seu instinto predominante: Indomável, Esperto ou Esotérico." },
      { name: "Cicatriz ou Fuga", nex: "Estágio 3–5", description: "Desenvolve resiliência extrema ou compreensão rudimentar do medo antes do recrutamento." },
    ],
    progression: [
      { level: "Estágio 1", nexValue: 1, features: "Empenho (+2 por 1 PE/PD)" },
      { level: "Estágio 2", nexValue: 2, features: "Habilidade de Trilha (Indomável / Esperto / Esotérico)" },
      { level: "Estágio 3", nexValue: 3, features: "Resistência ao Horror / Poder de Sobrevivente" },
      { level: "Estágio 4", nexValue: 4, features: "Habilidade de Trilha" },
      { level: "Estágio 5", nexValue: 5, features: "Ápice do Sobrevivente (Pronto para Recrutamento)" },
    ],
  },
};

export interface OrdemStarterGearTemplate {
  id: string;
  name: string;
  prestigeCategory: OrdemItemCategory;
  spaces: number;
  notes: string;
  group: "Armas" | "Proteções" | "Equipamentos";
}

export const ORDEM_STARTER_GEAR: OrdemStarterGearTemplate[] = [
  { id: "gear-faca", name: "Faca", prestigeCategory: "0", spaces: 1, notes: "Arma leve · 1d4 corte (19/x2)", group: "Armas" },
  { id: "gear-bastao", name: "Bastão", prestigeCategory: "0", spaces: 1, notes: "Arma uma mão · 1d6/1d8 impacto", group: "Armas" },
  { id: "gear-pistola", name: "Pistola", prestigeCategory: "I", spaces: 1, notes: "Arma de fogo leve · 1d12 balístico (18/x2)", group: "Armas" },
  { id: "gear-revolver", name: "Revólver", prestigeCategory: "I", spaces: 1, notes: "Arma de fogo leve · 2d6 balístico (19/x3)", group: "Armas" },
  { id: "gear-katana", name: "Katana", prestigeCategory: "I", spaces: 2, notes: "Arma tática · 1d10 corte (19/x2)", group: "Armas" },
  { id: "gear-espingarda", name: "Espingarda", prestigeCategory: "I", spaces: 2, notes: "Arma de fogo longa · 4d6 balístico (x3)", group: "Armas" },
  { id: "gear-fuzil", name: "Fuzil de Assalto", prestigeCategory: "II", spaces: 2, notes: "Arma tática automática · 2d10 balístico (19/x3)", group: "Armas" },
  { id: "gear-prot-leve", name: "Proteção Leve", prestigeCategory: "I", spaces: 2, notes: "+5 na Defesa", group: "Proteções" },
  { id: "gear-prot-pesada", name: "Proteção Pesada", prestigeCategory: "II", spaces: 5, notes: "+10 na Defesa, penalidade de carga", group: "Proteções" },
  { id: "gear-lanterna", name: "Lanterna Tática", prestigeCategory: "I", spaces: 1, notes: "Ilumina cone de 9m; pode ofuscar", group: "Equipamentos" },
  { id: "gear-kit-medico", name: "Kit de Medicina", prestigeCategory: "0", spaces: 1, notes: "Necessário para Medicina sem penalidade", group: "Equipamentos" },
  { id: "gear-kit-crime", name: "Kit de Crime", prestigeCategory: "0", spaces: 1, notes: "Necessário para arrombamento e Crime", group: "Equipamentos" },
  { id: "gear-cicatrizante", name: "Cicatrizante", prestigeCategory: "I", spaces: 1, notes: "Cura 2d8+2 PV (1 uso)", group: "Equipamentos" },
  { id: "gear-bandoleira", name: "Bandoleira", prestigeCategory: "I", spaces: 1, notes: "Saque rápido como ação livre", group: "Equipamentos" },
  { id: "gear-mochila", name: "Mochila Militar", prestigeCategory: "I", spaces: 0, notes: "Concede +2 espaços de carga", group: "Equipamentos" },
];

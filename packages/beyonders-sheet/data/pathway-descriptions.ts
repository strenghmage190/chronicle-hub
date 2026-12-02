/**
 * Descrições básicas dos Caminhos Beyonder para ajudar jogadores na seleção
 * durante a criação de personagem
 */

export const PATHWAY_DESCRIPTIONS: Record<string, {
    shortDescription: string;
    themeName: string;
    archetype: string;
    mainThemes: string[];
}> = {
    'CAMINHO DO TOLO': {
        shortDescription: 'Oculto na fraude, você reescreve a história rindo da realidade.',
        themeName: 'Mistério, Fraude e História',
        archetype: 'O Enganador / O Manipulador de Destino',
        mainThemes: ['Ilusões', 'Controle Mental', 'Manipulação de Tempo', 'Disfarce']
    },
    'CAMINHO DA PORTA': {
        shortDescription: 'Dono do espaço, você carrega a chave para qualquer fronteira.',
        themeName: 'Espaço e Viagem',
        archetype: 'O Viajante / O Explorador',
        mainThemes: ['Teleportação', 'Portais', 'Dimensões', 'Navegação']
    },
    'CAMINHO DO ERRO': {
        shortDescription: 'Senhor dos paradoxos, você rouba poder nas fendas da ordem.',
        themeName: 'Falha e Paradoxo',
        archetype: 'O Parasita / O Ladrão',
        mainThemes: ['Roubo de Poderes', 'Exploração de Falhas', 'Parasitismo', 'Sabotagem']
    },
    'CAMINHO DO VISIONÁRIO': {
        shortDescription: 'Soberano dos sonhos, sua mente molda e aprisiona o subconsciente.',
        themeName: 'Mente e Sonho',
        archetype: 'O Telepata / O Manipulador Mental',
        mainThemes: ['Telepatia', 'Sonhos', 'Manipulação Mental', 'Ilusões Psíquicas']
    },
    'CAMINHO DO SOL': {
        shortDescription: 'Fogo sagrado vivo; sua luz erradica segredos e incinera mentiras.',
        themeName: 'Luz e Revelação',
        archetype: 'O Herói Solar / O Revelador',
        mainThemes: ['Ataques Radiantes', 'Verdade e Revelação', 'Poder Solar', 'Cura']
    },
    'CAMINHO DO TIRANO': {
        shortDescription: 'A tempestade encarnada. Seu comando subjuga céus, mares e vontades.',
        themeName: 'Comando e Tempestade',
        archetype: 'O Tirano / O Senhor do Clima',
        mainThemes: ['Controle do Clima', 'Raios e Trovões', 'Domínio', 'Autoridade']
    },
    'CAMINHO DA TORRE BRANCA': {
        shortDescription: 'Arquiteto do caos, sua lógica absoluta disseca e reconstrói mundos.',
        themeName: 'Lógica e Razão',
        archetype: 'O Erudito / O Arquiteto',
        mainThemes: ['Conhecimento', 'Construção', 'Análise', 'Lógica Pura']
    },
    'CAMINHO DO ENFORCADO': {
        shortDescription: 'Mártir das sombras; seu sacrifício acorrenta e redime o caos.',
        themeName: 'Âncora e Sacrifício',
        archetype: 'O Mártir / O Ancião Sábio',
        mainThemes: ['Sacrifício', 'Âncoras Místicas', 'Redenção', 'Sabedoria']
    },
    'CAMINHO DAS TREVAS': {
        shortDescription: 'Predador silencioso. A própria noite curva-se ao seu manto gélido.',
        themeName: 'Noite e Sombra',
        archetype: 'O Predador Noturno / O Senhor das Sombras',
        mainThemes: ['Escuridão', 'Sombras', 'Visão Noturna', 'Mistério']
    },
    'CAMINHO DA MORTE': {
        shortDescription: 'Guardião do fim; você conduz os mortos pelo véu eterno.',
        themeName: 'Morte e Transição',
        archetype: 'O Psicopompo / O Senhor da Morte',
        mainThemes: ['Necromancia', 'Espíritos', 'Morte', 'Ressurreição']
    },
    'CAMINHO DO GIGANTE DO CREPÚSCULO': {
        shortDescription: 'Guerreiro do crepúsculo. Força brutal imortal que encerra as eras.',
        themeName: 'Combate e Força',
        archetype: 'O Campeão / O Guerreiro Divino',
        mainThemes: ['Combate Corpo-a-Corpo', 'Força Extrema', 'Resistência', 'Habilidades de Guerra']
    },
    'CAMINHO DO DEMÔNIO': {
        shortDescription: 'A tentação em carne; seu toque corrompe a alma alheia.',
        themeName: 'Desejo e Corrupção',
        archetype: 'O Tentador / O Corruptor',
        mainThemes: ['Corrupção', 'Tentação', 'Desejo Desenfreado', 'Poder Obscuro']
    },
    'CAMINHO DO PADRE VERMELHO': {
        shortDescription: 'Mestre da guerra, orquestrando massacres através de intriga e ardil.',
        themeName: 'Ardil e Estratégia',
        archetype: 'O Estrategista / O Manipulador de Conflito',
        mainThemes: ['Estratégia', 'Ardis', 'Manipulação', 'Intriga']
    },
    'CAMINHO DO EREMITA': {
        shortDescription: 'Sábio recluso guardião das chaves sombrias dos segredos do cosmos.',
        themeName: 'Segredo e Ocultismo',
        archetype: 'O Mago / O Eremita Sábio',
        mainThemes: ['Magia Oculta', 'Segredos', 'Ritual', 'Conhecimento Arcano']
    },
    'CAMINHO DO PARAGON': {
        shortDescription: 'O construtor perfeito; forjando milagres mecânicos através do padrão ideal.',
        themeName: 'Diagrama e Perfeição',
        archetype: 'O Construtor / O Artesão Perfeito',
        mainThemes: ['Construção', 'Padrões', 'Aperfeiçoamento', 'Harmonia']
    },
    'CAMINHO DA MÃE': {
        shortDescription: 'Força primordial da vida; gerando milagres e tecendo a fertilidade.',
        themeName: 'Vida e Fertilidade',
        archetype: 'A Criadora / A Mãe Protetora',
        mainThemes: ['Cura', 'Crescimento', 'Vida', 'Proteção Maternal']
    },
    'CAMINHO DA LUA': {
        shortDescription: 'Senhor dos ciclos e ilusões, flutuando letal entre dois mundos.',
        themeName: 'Lua e Ciclo',
        archetype: 'O Ilusionista / O Navegador Lunar',
        mainThemes: ['Ilusão', 'Ciclos', 'Maré e Gravidade', 'Visão Alterada']
    },
    'CAMINHO DO ABISMO': {
        shortDescription: 'Corrompido pela queda. Você encarna o terror do abismo primordial.',
        themeName: 'Corrupção e Abismo',
        archetype: 'O Portador da Queda / O Corrompido',
        mainThemes: ['Corrupção', 'Abismo', 'Escuridão Primordial', 'Mutação']
    },
    'CAMINHO DO ACORRENTADO': {
        shortDescription: 'Besta mutante; quebrando correntes físicas para dilacerar espírito e carne.',
        themeName: 'Mutação e Transformação',
        archetype: 'O Transformista / O Mutante',
        mainThemes: ['Transformação', 'Mutação', 'Forma Selvagem', 'Transmutação']
    },
    'CAMINHO DO JUSTICEIRO': {
        shortDescription: 'O executor. A própria lei universal manifestada em julgamento impiedoso.',
        themeName: 'Lei e Justiça',
        archetype: 'O Juiz / O Executor de Justiça',
        mainThemes: ['Lei', 'Julgamento', 'Punição', 'Ordem Cósmica']
    },
    'CAMINHO DO IMPERADOR NEGRO': {
        shortDescription: 'Tirano do nada; dominando lacunas para apagar alvos da existência.',
        themeName: 'Lacuna e Domínio',
        archetype: 'O Imperador / O Apagador',
        mainThemes: ['Deleção', 'Domínio Absoluto', 'Lacunas', 'Poder Destrutivo']
    },
    'CAMINHO DA RODA DA FORTUNA': {
        shortDescription: 'Jogador do caos; a sorte e o destino obedecem você.',
        themeName: 'Destino e Sorte',
        archetype: 'O Destino / O Jogador de Azar',
        mainThemes: ['Sorte', 'Destino', 'Probabilidade', 'Manipulação de Acaso']
    },
    'CAMINHO DO ÉON ETERNO': {
        shortDescription: 'Viajante do infinito; sua existência anula o fluxo do tempo.',
        themeName: 'Tempo Eterno e Transcendência',
        archetype: 'O Eterno / O Transcendente',
        mainThemes: ['Viagem no Tempo', 'Eternidade', 'Manipulação Temporal', 'Transcendência']
    },
    'CAMINHO DO VÉU': {
        shortDescription: 'Espectro fronteiriço caminhando furtivo pelas fendas esquecidas da nossa realidade.',
        themeName: 'Névoa e Fronteira',
        archetype: 'O Espectro / O Andarilho da Fronteira',
        mainThemes: ['Invisibilidade', 'Furtividade', 'Fronteiras', 'Dimensões Paralelas']
    }
};

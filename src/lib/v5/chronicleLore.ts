// Benefits are independent purchases. The two chronicle sheets are original table material.
export const chronicleLore: Record<string, string[]> = {
  "Descendente de Hardestadt": [
    "Voz de Hardestadt", "Liderança suprema", "Pilar dos Ventrue", "Ligação com os fundadores", "Herdeiro de Hardestadt",
  ],
  "Descendente de Helena": [
    "Invoque a linhagem para obter reconhecimento social.",
    "Seu talento artístico é reconhecido entre os Toreador.",
    "Use a imagem pública dos Toreador em seu favor.",
    "Sua pureza de sangue impressiona a linhagem.",
    "Mantenha uma franquia do Succubus Club.",
  ],
  "Sobrevivente da Convenção de Praga": [
    "Reconheça uma testemunha da convenção.",
    "Consiga abrigo com um antigo delegado.",
    "Consulte a correspondência de um emissário.",
    "Peça uma audiência a um sobrevivente influente.",
    "Apresente uma testemunha capaz de contestar a versão oficial.",
  ],
  "Rede SchreckNET": [
    "Reconheça o pseudônimo de um informante.",
    "Receba uma pista de um contato da rede.",
    "Consulte um arquivo preservado antes da queda.",
    "Solicite um encontro entre dois domínios.",
    "Convoque o conselho de guardiões do arquivo.",
  ],
};

export interface LoresheetLevelDetail {
  dots: number;
  title: string;
  summary: string;
}

export interface LoresheetDetail {
  overview: string;
  levels: LoresheetLevelDetail[];
}

export const V5_LORESHEET_DETAILS: Record<string, LoresheetDetail> = {
  "Os Bahari": {
    overview: "Seguidores devotos do Caminho de Lilith que cultivam dor, sabedoria proibida e jardins ocultos.",
    levels: [
      { dots: 1, title: "Passagens Secretas", summary: "Conhecimento de rotas ocultas e sinais entre jardins Bahari; +1 dado em manobras de fuga ou busca de abrigo." },
      { dots: 2, title: "Verdade do Jardim", summary: "Uma vez por sessão, resista a uma tentação de Frenesi ou ganhe +2 dados ao interpretar doutrinas lilinitas." },
      { dots: 3, title: "Matriarca / Matriz", summary: "Acesso a uma célula local Bahari que oferece abrigo, sangue ou informação mediante troca ritual." },
      { dots: 4, title: "Sacrifício Frutífero", summary: "Ao sofrer dano voluntário por um aliado ou ritual, converta a dor em +2 dados em sua próxima parada." },
      { dots: 5, title: "Sangue de Lilith", summary: "Seu vitae é reverenciado pelos Bahari; você pode convocar cultistas para uma grande operação na crônica." },
    ],
  },
  "Theo Bell": {
    overview: "Conexões diretas ou reputação ligada ao ex-Arconte Brujah que rompeu com a Camarilla.",
    levels: [
      { dots: 1, title: "Contato de Rua", summary: "Você conhece um mensageiro confiável que alcança antigos aliados de Bell; +1 dado em Manha com Anarquistas." },
      { dots: 2, title: "Fama de Rebelde", summary: "Sua associação ao nome de Bell impõe respeito; +2 dados em Intimidação contra Membros da Camarilla." },
      { dots: 3, title: "Arsenal Clandestino", summary: "Acesso a um esconderijo com armas incendiárias, munição especial e rotas de extração." },
      { dots: 4, title: "Golpe de Bell", summary: "Treinamento tático contra anciões; ignore até 2 pontos de penalidade de surpresa em emboscadas." },
      { dots: 5, title: "Linha Direta", summary: "Uma vez por história, Theo Bell ou seus agentes intervêm pessoalmente para virar uma cena crítica." },
    ],
  },
  "Heresia Cainita": {
    overview: "Erudição nodista e conexões com círculos heréticos que desafiam a ortodoxia das seitas.",
    levels: [
      { dots: 1, title: "Sinais Apócrifos", summary: "Reconhece símbolos e textos do Livro de Nod sem precisar de teste." },
      { dots: 2, title: "Círculo de Estudo", summary: "Acesso a bibliotecas heréticas; +2 dados em Acadêmicos ou Ocultismo sobre história cainita." },
      { dots: 3, title: "Confessor Sombrio", summary: "Membros perturbados pela Besta procuram você; +2 dados em testes sociais para extrair segredos." },
      { dots: 4, title: "Rito do Despertar", summary: "Conhece preces antigas que acalmam o grupo; uma vez por sessão, conceda +1 dado em Remorso a um aliado." },
      { dots: 5, title: "Guardião do Evangelho", summary: "Possui uma cópia ou fragmento raro do Livro de Nod capaz de abalar alianças políticas na cidade." },
    ],
  },
  "Carna": {
    overview: "Vínculo com a Casa Carna, facção Tremere rebelde que abraça o misticismo pagão e a liberdade do sangue.",
    levels: [
      { dots: 1, title: "Irmã da Lua", summary: "Reconhecimento entre seguidores da Casa Carna; +1 dado em Etiqueta ou Ocultismo com ocultistas." },
      { dots: 2, title: "Grimório Disperso", summary: "Adiciona acesso facilitado a um ritual de nível 1 ou +2 dados em pesquisa arcana fora da Pirâmide." },
      { dots: 3, title: "Círculo de Sangue Livre", summary: "Sua coterie pode realizar rituais em santuários protegidos da Casa Carna sem vigilância da Capela." },
      { dots: 4, title: "Quebra de Grilhões", summary: "Resista melhor a Laços de Sangue e Dominação (+2 dados para resistir a coerções sobrenaturais)." },
      { dots: 5, title: "Bênção de Carna", summary: "A própria Carna reconhece seu valor e pode interceder com rituais ou proteção arcana uma vez por crônica." },
    ],
  },
  "O Sistema Circulatório": {
    overview: "Acesso à rede clandestina de tráfico de sangue exótico e Ressonâncias raras.",
    levels: [
      { dots: 1, title: "Catálogo Noturno", summary: "Sabe onde comprar bolsas de sangue filtradas sem risco de exposição imediata." },
      { dots: 2, title: "Entrega Discreta", summary: "Recebe um vaso com Ressonância Intensa específica uma vez por história." },
      { dots: 3, title: "Corretor de Veias", summary: "Pode negociar favores e Recursos usando amostras raras; +2 dados em Finanças no submundo." },
      { dots: 4, title: "Discrasia Sob Encomenda", summary: "Acesso a vasos com Discrasia mediante pagamento ou favor ao cartel." },
      { dots: 5, title: "Sócio da Rede", summary: "Controla uma rota regional de distribuição, garantindo abastecimento e informações sobre quem compra." },
    ],
  },
  "Convenção de Thorns": {
    overview: "Conhecimento profundo sobre o tratado fundador da Camarilla (1493) e suas cláusulas ocultas.",
    levels: [
      { dots: 1, title: "Precedente Histórico", summary: "+2 dados ao invocar tradições e precedentes antigos diante de Cortes da Camarilla." },
      { dots: 2, title: "Linhagem Testemunha", summary: "Um ancestral seu esteve em Thorns; Príncipes e Senescais concedem audiência com mais facilidade." },
      { dots: 3, title: "Cláusula Esquecida", summary: "Uma vez por história, use uma brecha legal antiga para anular uma acusação menor na Corte." },
      { dots: 4, title: "Arquivo da Convenção", summary: "Possui registros de quem traiu ou selou pactos em 1493, gerando alavancagem política." },
      { dots: 5, title: "Selo de Hardestadt", summary: "Direito de exigir um julgamento formal da Camarilla protegido pelas leis originais de Thorns." },
    ],
  },
  "A Primeira Inquisição": {
    overview: "Estudo de táticas, relíquias e métodos usados por caçadores medievais contra os Membros.",
    levels: [
      { dots: 1, title: "Sinais da Chama", summary: "Identifica símbolos e protocolos de caçadores ligados à Sociedade de São Leopoldo." },
      { dots: 2, title: "Contra-Vigilância", summary: "+2 dados em Prontidão ou Furtividade contra emboscadas de mortais armados." },
      { dots: 3, title: "Arquivo Inquisitorial", summary: "Acesso a registros antigos sobre fraquezas de caçadores e refúgios seguros contra fogo." },
      { dots: 4, title: "Fé Fria", summary: "+2 dados para resistir ao pânico de Rotschreck diante de chamas mundanas." },
      { dots: 5, title: "Relíquia Capturada", summary: "Guarda um artefato ou dossiê da Inquisição capaz de chantagear ou desviar a Segunda Inquisição." },
    ],
  },
  "Golconda": {
    overview: "A busca mística pela transcendência da Besta e equilíbrio supremo com a Humanidade.",
    levels: [
      { dots: 1, title: "Sussurro da Paz", summary: "Você reconhece outros buscadores da Golconda e sente quando alguém age com compaixão genuína." },
      { dots: 2, title: "Jejum da Besta", summary: "+1 dado em testes de Frenesi quando sua Fome estiver em 3 ou menos." },
      { dots: 3, title: "Peregrinação", summary: "Conhece um mentor ou santuário neutro onde Membros de qualquer seita discutem a Golconda." },
      { dots: 4, title: "Fardo Reduzido", summary: "Uma vez por sessão, ignore a penalidade de uma Compulsão por 1 cena ao agir segundo sua Convicção." },
      { dots: 5, title: "Vislumbre da Aurora", summary: "Atingiu rara serenidade interior: reduz em 1 a dificuldade de testes de Remorso." },
    ],
  },
  "Veterano da Guerra das Seitas": {
    overview: "Sobrevivente endurecido pelos cercos entre Camarilla e Sabá.",
    levels: [
      { dots: 1, title: "Olho Clínico", summary: "Reconhece táticas de matilha do Sabá e armadilhas urbanas instantaneamente." },
      { dots: 2, title: "Ciclo de Batalha", summary: "+1 dado em Iniciativa ou ações táticas em combate urbano noturno." },
      { dots: 3, title: "Irmãos de Trincheira", summary: "Um aliado veterano em qualquer cidade grande deve-lhe abrigo de emergência." },
      { dots: 4, title: "Matador de Membros", summary: "+2 dados ao tentar empalar ou neutralizar vampiros em combate direto." },
      { dots: 5, title: "Lenda do Cerco", summary: "Seu nome abre portas entre Xerifes e Barões; milícias locais hesitam em enfrentá-lo." },
    ],
  },
  "A Trindade": {
    overview: "Ligação com o legado místico e artístico de Constantinopla (Miguel, Dracon e Antonius).",
    levels: [
      { dots: 1, title: "Estudioso de Bizâncio", summary: "+2 dados em Acadêmicos ou Política sobre linhagens antigas do Mediterrâneo." },
      { dots: 2, title: "Eco do Sonho", summary: "Obras de arte ou rituais da Trindade concedem +1 dado em testes sociais inspiradores." },
      { dots: 3, title: "Relíquia Bizantina", summary: "Possui uma peça autêntica que atrai patronos Toreador, Tzimisce ou Ventrue." },
      { dots: 4, title: "Pacto dos Três", summary: "Pode mediar tréguas temporárias entre facções rivais usando o prestígio da Trindade." },
      { dots: 5, title: "Herdeiro do Sonho", summary: "Acesso a um santuário secreto preservado desde a queda de Constantinopla." },
    ],
  },
  "Jeanette/Therese Voerman": {
    overview: "Laços com as gêmeas Malkavian e a rede de clubes noturnos Asylum.",
    levels: [
      { dots: 1, title: "Passe VIP do Asylum", summary: "Entrada garantida nos clubes das irmãs Voerman, considerados territórios neutros." },
      { dots: 2, title: "Dupla Lealdade", summary: "+2 dados em Subterfúgio ou Manha quando negocia entre Anarquistas e Camarilla." },
      { dots: 3, title: "Ouvido da Rede", summary: "Recebe rumores valiosos de garçons, DJs e frequentadores dos clubes." },
      { dots: 4, title: "Favor das Irmãs", summary: "Uma vez por história, Jeanette ou Therese providencia identidade limpa ou distração midiática." },
      { dots: 5, title: "Sócio da Casa", summary: "Controla uma filial ou bastidor do Asylum com renda e refúgio seguro." },
    ],
  },
  "A Semana dos Pesadelos": {
    overview: "Conexão direta com os ecos do despertar do Antediluviano Ravnos em 1999.",
    levels: [
      { dots: 1, title: "Visão de Cinzas", summary: "Pressente ilusões e distorções mentais com +1 dado para resistir." },
      { dots: 2, title: "Sobrevivente do Fogo", summary: "Conhecimento sobre os dias de loucura de 1999; +2 dados em Ocultismo sobre Antediluvianos." },
      { dots: 3, title: "Eco da Ilusão", summary: "Uma vez por sessão, cause breve desorientação em quem tenta ler sua aura." },
      { dots: 4, title: "Vínculo de Sangue Antigo", summary: "Sangue carregado de presságios; +2 dados em testes contra terror sobrenatural." },
      { dots: 5, title: "Cicatriz do Sol", summary: "Sobreviveu a algo impossível; uma vez por história, reduza dano Agravado de fogo/luz para Superficial." },
    ],
  },
  "Rudi": {
    overview: "Aliança com o influente líder Gangrel Anarquista que acolhe marginalizados.",
    levels: [
      { dots: 1, title: "Rede de Refúgio", summary: "Acesso a abrigos seguros em bairros periféricos e comunidades protegidas por Rudi." },
      { dots: 2, title: "Voz dos Marginalizados", summary: "+2 dados em testes sociais com Anarquistas independentes e minorias urbanas." },
      { dots: 3, title: "Matilha de Apoio", summary: "Pode convocar batedores Gangrel locais para vigiar um distrito durante uma noite." },
      { dots: 4, title: "Conselho de Rudi", summary: "Sua opinião pesa nas assembleias do Baronato; bloqueie uma retaliação política menor." },
      { dots: 5, title: "Escudo do Bando", summary: "Em crise grave, Rudi mobiliza aliados para resgatar você ou sua coterie." },
    ],
  },
  "Clã Alto": {
    overview: "Prestígio ancestral herdado de clãs considerados nobres desde as noites antigas.",
    levels: [
      { dots: 1, title: "Porte Nobre", summary: "+1 dado em Etiqueta ao lidar com anciões e cortes tradicionais." },
      { dots: 2, title: "Árvore Genealógica", summary: "Sua linhagem documentada abre portas que fecham para neófitos comuns." },
      { dots: 3, title: "Direito de Audiência", summary: "Pode exigir resposta formal de autoridades sem passar por intermediários." },
      { dots: 4, title: "Legado de Domínio", summary: "+2 dados em Liderança sobre carniçais e mortais acostumados a servir sua casa." },
      { dots: 5, title: "Sangue Soberano", summary: "Sua palavra em julgamentos de Status vale como testemunho de peso na Corte." },
    ],
  },
  "Clã Baixo": {
    overview: "Resiliência, solidariedade e astúcia dos clãs historicamente marginalizados.",
    levels: [
      { dots: 1, title: "Olhar Invisível", summary: "Ninguém espera grandeza de você; +1 dado em Subterfúgio diante de nobres arrogantes." },
      { dots: 2, title: "Pacto de Sobrevivência", summary: "Outros membros de clãs marginalizados compartilham rotas seguras sem cobrar favor." },
      { dots: 3, title: "Submundo Vivo", summary: "+2 dados em Manha ou Furto quando atua fora do Elísio." },
      { dots: 4, title: "Dureza de Rua", summary: "Ignore penalidades de ambiente hostil em esgotos, ruínas ou zonas industriais." },
      { dots: 5, title: "Levantamento", summary: "Pode mobilizar dezenas de párias e contatos locais em uma única noite de protesto ou sabotagem." },
    ],
  },
  "Ambrus Maropis": {
    overview: "Contatos com o mestre de informação Nosferatu e corretor de dados digitais.",
    levels: [
      { dots: 1, title: "Conta Anônima", summary: "Acesso a canais criptografados seguros contra rastreio comum." },
      { dots: 2, title: "Dossiê Rápido", summary: "+2 dados em Tecnologia ou Investigação para levantar antecedentes de um mortal." },
      { dots: 3, title: "Apagamento Digital", summary: "Uma vez por história, remova registros de câmeras ou dados bancários de uma cena." },
      { dots: 4, title: "Olho na Cidade", summary: "Recebe alerta prévio caso a Segunda Inquisição ou rivais pesquisem seu nome." },
      { dots: 5, title: "Dívida de Maropis", summary: "Acesso a um segredo devastador sobre um figurão da crônica." },
    ],
  },
  "Carmelita Neillson": {
    overview: "Ligações com a arqueóloga Toreador dedicada a preservar a história dos Membros.",
    levels: [
      { dots: 1, title: "Acesso ao Museu", summary: "+1 dado em Acadêmicos para identificar artefatos e manuscritos vampíricos." },
      { dots: 2, title: "Curadora de Campo", summary: "Carmelita financia expedições menores e fornece documentos de fachada." },
      { dots: 3, title: "Cofre de Antiguidades", summary: "Pode guardar itens perigosos ou relíquias em segurança sob proteção Toreador." },
      { dots: 4, title: "Memória Preservada", summary: "Descobre a verdadeira origem de um NPC ou local histórico uma vez por história." },
      { dots: 5, title: "Patrocínio de Neillson", summary: "Recebe apoio completo de logística e influência cultural para grandes pesquisas." },
    ],
  },
  "Fiorenza Savona": {
    overview: "Conexões com a influente negociadora e articuladora financeira Ventrue.",
    levels: [
      { dots: 1, title: "Linha de Crédito", summary: "Consiga acesso rápido a fundos de emergência uma vez por sessão." },
      { dots: 2, title: "Etiqueta Corporativa", summary: "+2 dados em Finanças ou Persuasão em negociações de alto nível." },
      { dots: 3, title: "Mediação de Elísio", summary: "Savona ou seus representantes atuam como fiadores de um acordo da coterie." },
      { dots: 4, title: "Blindagem Fiscal", summary: "Seus refúgios e empresas de fachada resistem a auditorias policiais comuns." },
      { dots: 5, title: "Assento à Mesa", summary: "Participa diretamente das decisões financeiras que definem o domínio da cidade." },
    ],
  },
  "Descendente de Hardestadt": {
    overview: "*(Apenas Ventrue)* Linhagem direta do fundador da Camarilla.",
    levels: [
      { dots: 1, title: "Voz de Hardestadt", summary: "Postura marcial e autoridade natural; +1 dado em Intimidação." },
      { dots: 2, title: "Liderança Suprema", summary: "+2 dados em Liderança ao comandar forças de segurança ou carniçais." },
      { dots: 3, title: "Pilar dos Ventrue", summary: "Anciões do Clã Ventrue tratam suas propostas com deferência inicial." },
      { dots: 4, title: "Ligação com os Fundadores", summary: "Acesso a arquivos antigos e segredos políticos das primeiras noites da seita." },
      { dots: 5, title: "Herdeiro de Hardestadt", summary: "Reputação lendária: pode convocar apoio militar e político da Camarilla." },
    ],
  },
  "Descendente de Helena": {
    overview: "*(Apenas Toreador)* Linhagem ligada à lendária matusalém de Chicago e ao Succubus Club.",
    levels: [
      { dots: 1, title: "Reconhecimento Social", summary: "Invoque a linhagem para obter convites em círculos artísticos e políticos." },
      { dots: 2, title: "Talento Reconhecido", summary: "+2 dados em Performance ou Persuasão ao exibir sua arte na Corte." },
      { dots: 3, title: "Imagem Pública", summary: "Use a influência midiática e cultural dos Toreador para desviar atenções." },
      { dots: 4, title: "Pureza de Sangue", summary: "Sua presença fascina; +2 dados em Sedução ou Presença em Elísios." },
      { dots: 5, title: "Franquia do Succubus Club", summary: "Mantém um clube noturno próprio com renda, rebanho e status de território neutro." },
    ],
  },
  "Descendente de Tyler": {
    overview: "*(Apenas Brujah)* Linhagem da famosa rebelde que liderou a Revolta Anarquista original.",
    levels: [
      { dots: 1, title: "Chama da Revolta", summary: "+1 dado em testes sociais para inflamar multidões ou descontentes." },
      { dots: 2, title: "Luta de Rua", summary: "Treinamento combativo clássico; +1 dado em Briga contra alvos armados." },
      { dots: 3, title: "Respeito Anarquista", summary: "Barões e gangues recebem você como aliado histórico da causa." },
      { dots: 4, title: "Ícone Insubmisso", summary: "Uma vez por sessão, ignore penalidades de intimidação vindas de autoridades." },
      { dots: 5, title: "Herança de Tyler", summary: "Capacidade de unir facções Anarquistas divididas em torno de um objetivo comum." },
    ],
  },
  "Descendente de Zelios": {
    overview: "*(Apenas Nosferatu)* Linhagem do mestre arquiteto de refúgios e labirintos ocultos.",
    levels: [
      { dots: 1, title: "Planta Oculta", summary: "+2 dados em Investigação ou Ofícios para encontrar passagens secretas." },
      { dots: 2, title: "Pedra Muda", summary: "Seu Refúgio ganha +1 ponto efetivo em ocultação ou defesas estruturais." },
      { dots: 3, title: "Rede de Túneis", summary: "Conhece rotas subterrâneas seguras por toda a cidade." },
      { dots: 4, title: "Geometria Arcana", summary: "Santuários que você projeta dificultam rastreios sobrenaturais (+2 dificuldade)." },
      { dots: 5, title: "Obra-Prima de Zelios", summary: "Controla uma câmara oculta inexpugnável sob o centro da cidade." },
    ],
  },
  "Descendente de Vasantasena": {
    overview: "*(Apenas Malkavian)* Linhagem da visionária que caminha entre lucidez e profecia.",
    levels: [
      { dots: 1, title: "Clareza Súbita", summary: "+1 dado em Sagacidade para discernir mentiras sob pressão." },
      { dots: 2, title: "Sussurro da Teia", summary: "Recebe presságios curtos do Narrador antes de grandes armadilhas." },
      { dots: 3, title: "Quebra de Ilusão", summary: "+2 dados em Auspícios ou Perseverança para ver através de Ofuscação ou enganos." },
      { dots: 4, title: "Voz da Lucidez", summary: "Acalme temporariamente um aliado em Frenesi com palavras precisas." },
      { dots: 5, title: "Espelho da Verdade", summary: "Uma vez por história, tenha uma visão clara de um segredo central da crônica." },
    ],
  },
  "Descendente de Karl Schrekt": {
    overview: "*(Apenas Tremere)* Linhagem do rigoroso caçador de ameaças internas e externas.",
    levels: [
      { dots: 1, title: "Protocolo de Segurança", summary: "+1 dado em Investigação para detectar violações de Máscara ou magia hostil." },
      { dots: 2, title: "Estudo de Caçadores", summary: "Conhecimento atualizado sobre células mortais e armamentos modernos." },
      { dots: 3, title: "Selo da Capela", summary: "Acesso a rituais defensivos ou suprimentos de uma Capela tradicional." },
      { dots: 4, title: "Justiça Arcana", summary: "+2 dados em paradas de Feitiçaria de Sangue contra alvos sobrenaturais." },
      { dots: 5, title: "Autoridade de Schrekt", summary: "Comanda respeito imediato entre Arcontes e Xerifes da Camarilla." },
    ],
  },
  "Descendente de Xaviar": {
    overview: "*(Apenas Gangrel)* Linhagem do último Justicar Gangrel que conduziu o clã para fora da Camarilla.",
    levels: [
      { dots: 1, title: "Instinto de Sobrevivência", summary: "+1 dado em Sobrevivência fora dos limites urbanos." },
      { dots: 2, title: "Voz da Mata", summary: "Animais selvagens evitam atacá-lo sem provocação direta." },
      { dots: 3, title: "Marca do Justicar", summary: "Gangrel independentes oferecem passagem livre por seus territórios." },
      { dots: 4, title: "Pele de Fera", summary: "+1 caixa temporária ou redução de penalidade ao resistir a ambientes extremos." },
      { dots: 5, title: "Chamado da Retirada", summary: "Pode convocar uma assembleia de Gangrel locais para defender uma fronteira." },
    ],
  },
};

function normalizeLoreKey(name: string): string {
  return name
    .replace(/\s*\(\*[^)]*\*\)/g, "")
    .replace(/\s*\([^)]*\)/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const NORMALIZED_LORESHEETS = new Map<string, LoresheetDetail>(
  Object.entries(V5_LORESHEET_DETAILS).map(([k, v]) => [normalizeLoreKey(k), v])
);

for (const [name, levels] of Object.entries(chronicleLore)) {
  const key = normalizeLoreKey(name);
  if (!NORMALIZED_LORESHEETS.has(key)) {
    NORMALIZED_LORESHEETS.set(key, {
      overview: `Folha de Conhecimento (${name}) com 5 benefícios independentes.`,
      levels: levels.map((summary, i) => ({
        dots: i + 1,
        title: `Nível ${i + 1}`,
        summary,
      })),
    });
  }
}

export function getV5LoresheetDetails(name: string): LoresheetDetail {
  const found = NORMALIZED_LORESHEETS.get(normalizeLoreKey(name));
  if (found) return found;
  const cleanName = name.replace(/\s*\(\*[^)]*\*\)/g, "").trim();
  return {
    overview: `Folha de Conhecimento oficial: ${cleanName}. Cada nível representa um benefício independente adquirido com pontos de Vantagens.`,
    levels: [
      { dots: 1, title: "Contato Inicial", summary: `Acesso introdutório a aliados, sinais ou rumores ligados a ${cleanName}.` },
      { dots: 2, title: "Conhecimento Prático", summary: `+1 dado contextual em paradas sociais ou de investigação ligadas a ${cleanName}.` },
      { dots: 3, title: "Rede de Apoio", summary: `Acesso a um recurso, abrigo ou favor recorrente vinculado a ${cleanName}.` },
      { dots: 4, title: "Influência Direta", summary: `Alavancagem política ou tática significativa dentro do escopo de ${cleanName}.` },
      { dots: 5, title: "Segredo ou Patrono Maior", summary: `Intervenção decisiva ou artefato/autoridade maior ligada a ${cleanName}.` },
    ],
  };
}

import type { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const paragonData: PathwayData = {
  category: "Demon of Knowledge",
  pathway: "CAMINHO DO PARAGON",
  keyAttributes: "Inteligência e Destreza",
  pvBase: 5,
  pvPorAvanço: 3,
  peBase: 10,
  pePorAvanço: 4,
  vontadeBonus: 1,
  sanidade: 8,
  description: "O Paragon prova que a maior força pode vir da mente e das mãos humanas. Este é o Caminho do Artesão, do Inventor e do Gênio. Seus seguidores são arqueólogos, engenheiros e alquimistas que unem ciência e misticismo. O poder de um Paragon não está no que ele é, mas no que ele pode criar.",
  domain: {
    description: "A engenharia mística, a lógica absoluta e a criação de maravilhas tecnológicas.",
    particulas: [
      { name: "Schema", translation: "Diagrama", type: "Objeto", conceito: "O projeto subjacente de todas as coisas.", exemplo: "Leitura de Diagrama (Seq 9)" },
      { name: "Savant", translation: "Sábio", type: "Função", conceito: "A aplicação da lógica perfeita para resolver problemas.", exemplo: "Cálculo Rápido (Seq 9)" }
    ]
  },
  mecanicaUnica: {
    titulo: "O RIGGING DE CAMPO E A ALQUIMIA MECÂNICA",
    recurso: {
      nome: "Sucata Mística",
      descricao: "Mistura de metais e cristais arcanos. Máximo: Inteligência + Destreza.",
      calculoMaximo: "Inteligência + Destreza"
    },
    habilidades: [
      {
        titulo: "A Reciclagem Ativa",
        items: [
          { nome: "Análise Estrutural", desc: "Ação Livre (Turno 1): Identifica partes do ambiente. Ganha 1 Sucata por sucesso em Inteligência + Maquinaria." },
          { nome: "Desmantelar", desc: "Ação Padrão: Desmonta o que acabou de quebrar para recuperar 1d4 de Sucata." }
        ]
      },
      {
        titulo: "Ajuste de Campo (Bônus)",
        items: [
          { nome: "Módulo Incendiário", custo: "1 Sucata", desc: "Arma causa +2 dados de Dano de Fogo pela cena." },
          { nome: "Exoesqueleto Propulsor", custo: "2 Sucatas", desc: "Aliado pode Desengajar/Correr como Ação Bônus." },
          { nome: "Reator Espiritual", custo: "2 Sucatas", desc: "+3 dados de Vontade contra ataques psíquicos (Ancoragem)." }
        ]
      },
      {
        titulo: "Prototipagem de Emergência",
        items: [
          { nome: "Montagem MacGyver", custo: "3 Sucatas + PE", desc: "Forja um Artefato Temporário Irregular que replica feitiços de Nível 1 a 3 através da física." },
          { nome: "Falha de Projeto (Reação)", custo: "2 Sucatas", desc: "Engripa armas inimigas ou corta fluxos gravitacionais ao interromper a função física do objeto." },
          { nome: "Ponto de Ruptura", custo: "1 Sucata", desc: "Análise profunda ignora RD ou Blindagem (natural/mágica) do alvo no próximo ataque fatal." }
        ]
      }
    ]
  },
  poderesInatos: [
    { seq: "9", nome: "Sábio (Savant)", bonus: "Leitura de Estrutura. Nunca rola para encontrar falhas de design ou funções de mecanismos; elas brilham como erros de sintaxe.", burden: "Paralisia Analítica. Em combates surpresa, mente trava calculando trajetórias; perde Ação de Movimento e Padrão no 1º turno." },
    { seq: "8", nome: "Arqueólogo", bonus: "Logs de Erro. Ao tocar objeto quebrado ou ruína, tem visão técnica do momento exato da falha estrutural e vetores de força.", burden: "Obsessão por Padrões. Deve passar em Vontade (DT 2) diante de quebra-cabeças ou padrões quebrados ou será compelido a resolvê-los ignorando o perigo." },
    { seq: "7", nome: "Avaliador", bonus: "Diagnóstico de Artefato. Obtém ficha técnica completa (função, energia, maldição) de qualquer item ao segurá-lo sem testes.", burden: "Desumanização Analítica. Lê pessoas como sistemas mecânicos (vazamento de fluidos, pressão arterial). Interações sociais tornam-se perturbadoramente robóticas." },
    { seq: "6", nome: "Artesão", bonus: "Refatoração Material. Sem rolagens, muda propriedade física de objeto mundano (ex: madeira à prova de fogo) por 1 minuto.", burden: "Anomalia de Assinatura. Hackear a realidade cria 'glitches' que atraem atenção hostil imediata de Beyonders sensitivos ou entidades arcanas." },
    { seq: "5", nome: "Astrônomo", bonus: "Sandbox Físico. Define área de 10m e suspende uma lei da física (ex: Gravidade = 0, Fricção = Falsa) por 1 minuto.", burden: "Paradox Overload. Cérebro sofre colapso ao testemunhar milagres ou distorções temporais impossíveis; fica Atordoado por 1 turno completo." },
    { seq: "4", nome: "Alquimista", bonus: "Síntese de Consciência. Programa instâncias de 'almas' lógicas para habitar construtos do zero, sem rolagens de Ocultismo.", burden: "Otimização Biológica. Corpo se atualiza para hardware ineficiente: para de piscar, sangue esfria e perde permanentemente capacidade de prazer físico." },
    { seq: "3", nome: "Erudito Arcano", bonus: "Scripts Causais. Declara regra 'Se/Então' absoluta que se torna lei física local por 1 turno (ex: 'Se disparar fogo, vira areia').", burden: "Corrupção de Dados. Se o script falhar (anulado por Deus), sua realidade pessoal fica corrompida (cores invertidas, gravidade lateral) por uma semana." },
    { seq: "2", nome: "Sábio (Magister)", bonus: "Protocolo de Rede. Declara regra inquebrável em área que afeta mentes (ex: 'Mentira é impossível'). Mentes perdem o conceito daquela ação.", burden: "Daemonização do Ego. Consciência humana vira 'código legado'. Fica imóvel apenas calculando o universo; gasta Movimento para focar no plano material." },
    { seq: "1", nome: "Iluminador (Paragon)", bonus: "Depreciação de Conceitos. Declara alvo 'Obsoleto'. O cosmos o deleta da realidade e utilidade atual instantaneamente.", burden: "Singularidade Lógica. Perfeição exige extinção do eu. Perde identidade, medos e amores, tornando-se uma máquina divina e oca observando o universo." },
    { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
  ],
  sequences: {},
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO E DADOS)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-paragon",
  seqNum: 9,
  label: "O Sábio",
  focus: "Engenharia e Sabotagem",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "pa_core_9", label: "Sábio (Savant)", tier: "core", cost: 0, requires: [], description: "Bonus: Encontra falhas mecânicas sem rolagens. Fardo: Perde Movimento e Ação Padrão no 1º turno se for surpresa.", dx: 0, dy: 0 },
    // RAMO 1: QUÍMICO DE TRINCHEIRA (NW)
    { id: "pa9-r1-1", label: "Mistura Instável", tier: "base", cost: 15, requires: ["pa_core_9"], description: "Arremessa frasco: Explosivo (1d8+Int fogo) ou Corrosivo (1d6 ácido). Custo: 2 PE + 1 Sucata.", dx: -220, dy: -150 },
    { id: "pa9-r1-1a", label: "Fumaça Química", tier: "support", cost: 10, requires: ["pa9-r1-1"], description: "Área de cegueira (5m) por 2 turnos; inflige náusea (-1 Vigor).", dx: -85, dy: -55 },
    { id: "pa9-r1-1b", label: "Estilhaços de Sucata", tier: "support", cost: 10, requires: ["pa9-r1-1"], description: "Dano muda p/ Perfurante e inflige Sangramento. Custo: +1 Sucata.", dx: 0, dy: -95 },
    { id: "pa9-r1-2", label: "Armadilha Engrenagens", tier: "base", cost: 15, requires: ["pa_core_9"], description: "Imobiliza inimigo e causa 1d6 físico. Custo: 1 PE + 1 Sucata.", dx: -130, dy: -230 },
    { id: "pa9-r1-2a", label: "Gatilho de Tensão", tier: "support", cost: 10, requires: ["pa9-r1-2"], description: "Tentar mover sem desarmar causa a condição Lento.", dx: -85, dy: -55 },
    { id: "pa9-r1-2b", label: "Mina Proximidade", tier: "support", cost: 10, requires: ["pa9-r1-2"], description: "Detona a 1,5m: dano contundente e empurra o alvo.", dx: 0, dy: -95 },

    // RAMO 2: MENTE PERFEITA (N)
    { id: "pa9-r2-1", label: "Memória Eidética", tier: "base", cost: 15, requires: ["pa_core_9"], description: "Imita perícia de aliado (+2 dados) por 3 turnos. Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "pa9-r2-1a", label: "Esquiva Prevista", tier: "support", cost: 10, requires: ["pa9-r2-1"], description: "Ganha +3 Defesa contra alvo específico por 2 turnos.", dx: -85, dy: -55 },
    { id: "pa9-r2-1b", label: "Conhecimento Partilh.", tier: "support", cost: 10, requires: ["pa9-r2-1"], description: "Dá o bônus de perícia p/ um aliado via instrução. Custo: +1 PE.", dx: 0, dy: -95 },
    { id: "pa9-r2-2", label: "Ponto de Estresse", tier: "base", cost: 15, requires: ["pa_core_9"], description: "Identifica falha estrutural: Dano Duplo ou ignora Armadura. Custo: 1 PE.", dx: 120, dy: -210 },
    { id: "pa9-r2-2a", label: "Desmontagem Rápida", tier: "support", cost: 10, requires: ["pa9-r2-2"], description: "Destruir alvo recupera 1d4+1 de Sucata Mística.", dx: -85, dy: -55 },
    { id: "pa9-r2-2b", label: "Dica de Atirador", tier: "support", cost: 10, requires: ["pa9-r2-2"], description: "Próximo aliado ignorará a armadura do alvo analisado.", dx: 0, dy: -95 },

    // RAMO 3: ARMIGEIRO SUCATA (NE)
    { id: "pa9-r3-1", label: "Calibragem Disparo", tier: "base", cost: 15, requires: ["pa_core_9"], description: "Arma ganha Precisa e ignora Misfire. Custo: 2 PE + 1 Sucata.", dx: 220, dy: -145 },
    { id: "pa9-r3-1a", label: "Sobrecarga de Cano", tier: "support", cost: 10, requires: ["pa9-r3-1"], description: "Dano aumenta 1 passo; arma vira Frágil. Custo: +1 Sucata.", dx: -85, dy: -55 },
    { id: "pa9-r3-1b", label: "Mira Extrapolada", tier: "support", cost: 10, requires: ["pa9-r3-1"], description: "Dobra alcance efetivo e ignora cobertura leve.", dx: 0, dy: -95 },
    { id: "pa9-r3-2", label: "Reforço de Chapa", tier: "base", cost: 15, requires: ["pa_core_9"], description: "Alvo ganha 15 PV Temporários. Custo: 2 PE + 2 Sucata.", dx: 230, dy: 20 },
    { id: "pa9-r3-2a", label: "Placa Reativa", tier: "support", cost: 10, requires: ["pa9-r3-2"], description: "Estilhaçar PV Temp causa 1d8 Dano Perfurante ao atacante.", dx: -85, dy: -55 },
    { id: "pa9-r3-2b", label: "Isolamento Borracha", tier: "support", cost: 10, requires: ["pa9-r3-2"], description: "Enquanto tiver PV Temp, o alvo é imune a Dano Elétrico.", dx: 0, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-paragon",
  seqNum: 8,
  label: "O Arqueólogo",
  focus: "Sobrevivência e Antiguidade",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "pa_core_8", label: "Arqueólogo", tier: "core", cost: 0, requires: [], description: "Bonus: Tem visão técnica da falha de objetos quebrados. Fardo: Vontade (DT 2) contra quebra-cabeças para não se distrair.", dx: 0, dy: 0 },
    // RAMO 1: SOBREVIVENTE ERAS (NW)
    { id: "pa8-r1-1", label: "Adaptação Reativa", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Reduz dano elemental/armadilha e ganha resistência. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "pa8-r1-1a", label: "Imunização Contagiosa", tier: "support", cost: 10, requires: ["pa8-r1-1"], description: "Aliados (3m) ganham a mesma resistência bioquímica.", dx: -85, dy: -55 },
    { id: "pa8-r1-1b", label: "Reflexo de Fuga", tier: "support", cost: 10, requires: ["pa8-r1-1"], description: "Usa Desengajar ou move metade sem Ataque Oport. Custo: +1 PE.", dx: 0, dy: -95 },
    { id: "pa8-r1-2", label: "Mestre do Terreno", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Aliados (5m) ignoram terreno difícil natural. Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "pa8-r1-2a", label: "Acampamento Seguro", tier: "support", cost: 10, requires: ["pa8-r1-2"], description: "Monta abrigo camuflado indetectável p/ magias baixas.", dx: -85, dy: -55 },
    { id: "pa8-r1-2b", label: "Camuflagem Geológica", tier: "support", cost: 10, requires: ["pa8-r1-2"], description: "Vantagem em Furtividade perto de pedra/natureza.", dx: 0, dy: -95 },

    // RAMO 2: HISTORIADOR COMBATE (N)
    { id: "pa8-r2-1", label: "Desvendar Segredos", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Descobre origem/espécie de alvo e identifica sua fraqueza. Custo: 1 PE.", dx: -10, dy: -225 },
    { id: "pa8-r2-1a", label: "Identificar Fraqueza", tier: "support", cost: 10, requires: ["pa8-r2-1"], description: "Próximo hit aliado causa +2 Dano e vira Mágico/Sagrado.", dx: -85, dy: -55 },
    { id: "pa8-r2-1b", label: "Antecipar Predador", tier: "support", cost: 10, requires: ["pa8-r2-1"], description: "Alvo sofre -1 dado em ataques vs você por uma cena.", dx: 0, dy: -95 },
    { id: "pa8-r2-2", label: "Invocar Tabu Histór.", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Explosão Sanidade (1d6) e Confusão p/ quem falha Vont. Custo: 4 PE.", dx: 120, dy: -210 },
    { id: "pa8-r2-2a", label: "Tabu da Fraqueza", tier: "support", cost: 10, requires: ["pa8-r2-2"], description: "Inimigos afetados sofrem -2 em testes de Força/Destreza.", dx: -85, dy: -55 },
    { id: "pa8-r2-2b", label: "Explorar a Heresia", tier: "support", cost: 10, requires: ["pa8-r2-2"], description: "Próximo ataque aliado causa Dano Agravado no marcado.", dx: 0, dy: -95 },

    // RAMO 3: RITUALISTA GAMBIARRA (NE)
    { id: "pa8-r3-1", label: "Ritual de Sucata", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Círculo (3m) repele mortos-vivos (1d10 dano). Custo: 3 PE + 2 Sucata.", dx: 220, dy: -145 },
    { id: "pa8-r3-1a", label: "Sinalizador Espirit.", tier: "support", cost: 10, requires: ["pa8-r3-1"], description: "Dissipa ilusões e cega entidades invisíveis na área.", dx: -85, dy: -55 },
    { id: "pa8-r3-1b", label: "Ritual Portátil", tier: "support", cost: 10, requires: ["pa8-r3-1"], description: "Impregna barreira antimagia no escudo/item de um aliado.", dx: 0, dy: -95 },
    { id: "pa8-r3-2", label: "Sentir Sobrenatural", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Sente Artefatos ou portais em 30m. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "pa8-r3-2a", label: "O Eco do Passado", tier: "support", cost: 10, requires: ["pa8-r3-2"], description: "Visão mental do último portador de um item em desespero.", dx: -85, dy: -55 },
    { id: "pa8-r3-2b", label: "Sintonia Artefato", tier: "support", cost: 10, requires: ["pa8-r3-2"], description: "Ignora 1 ponto de penalidade de Artefato Grau 3.", dx: 0, dy: -95 },

    // RAMO 4: LINHA DE FRENTE (E)
    { id: "pa8-r4-1", label: "A Ferramenta Certa", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Tudo vira Arma Obra-Prima (+1 dado dano). Custo: 1 PE.", dx: 170, dy: 145 },
    { id: "pa8-r4-1a", label: "Chicote Destarme", tier: "support", cost: 10, requires: ["pa8-r4-1"], description: "Arranca arma inimiga ou puxa alvo 3m se for leve.", dx: -85, dy: -55 },
    { id: "pa8-r4-1b", label: "Quebra de Relíquia", tier: "support", cost: 10, requires: ["pa8-r4-1"], description: "Critical: destrói item p/ causar Dano Duplo garantido.", dx: 0, dy: -95 },
    { id: "pa8-r4-2", label: "Desarmar o Oculto", tier: "base", cost: 15, requires: ["pa_core_8"], description: "Neutraliza armadilha/constructo por 1 turno. Custo: 1 PE + 1 Sucata.", dx: 45, dy: 220 },
    { id: "pa8-r4-2a", label: "Reciclar o Perigo", tier: "support", cost: 10, requires: ["pa8-r4-2"], description: "Desarmar com sucesso recupera 1d4+1 Sucata Mística.", dx: -85, dy: -55 },
    { id: "pa8-r4-2b", label: "Detonacao Estrut.", tier: "support", cost: 10, requires: ["pa8-r4-2"], description: "Força explosão no alvo: 1d8 dano a inimigos adjacentes.", dx: 0, dy: -95 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-paragon",
  seqNum: 7,
  label: "O Avaliador",
  focus: "Controle de Itens e Análise",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "pa_core_7", label: "Avaliador", tier: "core", cost: 0, requires: [], description: "Bonus: Ficha técnica de itens apenas segurando-os. Fardo: Lê pessoas como máquinas (penalidade social).", dx: 0, dy: 0 },
    // RAMO 1: MESTRE ARTEFATOS (NW)
    { id: "pa7-r1-1", label: "Inibição Maldição", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Suprime fardo de item por 5 turnos. Custo: 3 PE + 1 Sucata.", dx: -220, dy: -150 },
    { id: "pa7-r1-1a", label: "Fardo Redirecional", tier: "support", cost: 10, requires: ["pa7-r1-1"], description: "Redireciona maldição p/ o próximo alvo atingido.", dx: -85, dy: -55 },
    { id: "pa7-r1-1b", label: "Superacao de Nível", tier: "support", cost: 10, requires: ["pa7-r1-1"], description: "Tenta inibir Grau 1; falha causa Dano Sanidade.", dx: 0, dy: -95 },
    { id: "pa7-r1-2", label: "Sobrecarga Control.", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Eficiência 200%: Dano Duplo; item vira Defeituoso. Custo: 3 PE.", dx: -130, dy: -230 },
    { id: "pa7-r1-2a", label: "Estabiliz. de Núcleo", tier: "support", cost: 10, requires: ["pa7-r1-2"], description: "Chance (d6) de não desgastar item após overclock.", dx: -85, dy: -55 },
    { id: "pa7-r1-2b", label: "Obsolesc. Program.", tier: "support", cost: 10, requires: ["pa7-r1-2"], description: "Item quebrado detona: 2d8 dano arcano (3m).", dx: 0, dy: -95 },

    // RAMO 2: ANÁLISE DE CAMPO (N)
    { id: "pa7-r2-1", label: "Avaliação Biológica", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Revela CA, resistência e vulnerabilidade do alvo. Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "pa7-r2-1a", label: "Preço Injusto", tier: "support", cost: 10, requires: ["pa7-r2-1"], description: "+1d6 dano p/ cada buff/item místico do inimigo.", dx: -85, dy: -55 },
    { id: "pa7-r2-1b", label: "Autópsia Preditiva", tier: "support", cost: 10, requires: ["pa7-r2-1"], description: "+1 na Defesa contra o alvo específico avaliado.", dx: 0, dy: -95 },
    { id: "pa7-r2-2", label: "Risco Estrutural", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Identifica armadilhas e pontos de colapso no cenário. Custo: 1 PE.", dx: 120, dy: -210 },
    { id: "pa7-r2-2a", label: "Reação em Cadeia", tier: "support", cost: 10, requires: ["pa7-r2-2"], description: "Força desabamento no inimigo: 2d10 dano queda.", dx: -85, dy: -55 },
    { id: "pa7-r2-2b", label: "Barricada Otimiz.", tier: "support", cost: 10, requires: ["pa7-r2-2"], description: "Designa abrigo p/ aliados: +2 AR adicional.", dx: 0, dy: -95 },

    // RAMO 3: CORRETOR SUBMUNDO (NE)
    { id: "pa7-r3-1", label: "Auditoria Identid.", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Vê profissão, riqueza e treinamento do alvo. Custo: 2 PE.", dx: 220, dy: -145 },
    { id: "pa7-r3-1a", label: "Cheiro de Pólvora", tier: "support", cost: 10, requires: ["pa7-r3-1"], description: "Detecta se alvo usou magia ou arma nas últimas 24h.", dx: -85, dy: -55 },
    { id: "pa7-r3-1b", label: "Avaliação Caminho", tier: "support", cost: 10, requires: ["pa7-r3-1"], description: "Deduz Caminho e Sequência aproximada. Custo: +2 PE.", dx: 0, dy: -95 },
    { id: "pa7-r3-2", label: "Permuta Injusta", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Esmaga lógica do alvo: reduz NA ou custo de itens. Custo: 1 Vontade.", dx: 230, dy: 20 },
    { id: "pa7-r3-2a", label: "O Contrato Perfeito", tier: "support", cost: 10, requires: ["pa7-r3-2"], description: "Percebe intenção de traição através da microexpressão.", dx: -85, dy: -55 },
    { id: "pa7-r3-2b", label: "Chantagem Analítica", tier: "support", cost: 10, requires: ["pa7-r3-2"], description: "Remove Porta Social via chantagem irrefutável.", dx: 0, dy: -95 },
    { id: "pa7-r3-3", label: "Desvalorização", tier: "base", cost: 15, requires: ["pa_core_7"], description: "Destrói estrutura de arma/armadura inimiga. Custo: 2 PE + 1 Sucata.", dx: 170, dy: 145 },
    { id: "pa7-r3-3a", label: "Quebra de Patente", tier: "support", cost: 10, requires: ["pa7-r3-3"], description: "Aplica redução p/ garras/biologia de monstros.", dx: -85, dy: -55 },
    { id: "pa7-r3-3b", label: "Falha Sistêmica", tier: "support", cost: 10, requires: ["pa7-r3-3"], description: "Roll 1-2 p/ inimigo quebra a arma dele p/ sempre.", dx: 0, dy: -95 }
  ]
};

const SEQ6: Sequence = {
  id: "s6-paragon",
  seqNum: 6,
  label: "O Artesão",
  focus: "Engenharia de Combate e Balística Alquímica",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "pa_core_6", label: "Artesão", tier: "core", cost: 0, requires: [], description: "Bonus: Altera propriedade física de objeto por 1 min. Fardo: Suas alterações geram anomalias que atraem inimigos.", dx: 0, dy: 0 },

    // RAMO 1: O MESTRE DO ARSENAL
    { id: "pa6-r1-1", label: "Munição Encantada", tier: "base", cost: 15, requires: ["pa_core_6"], description: "Ação: Livre (Ao Recarregar) | Custo: 1 PE + 1 Sucata Mística\nArtesãos não dependem de chumbo comum. Você magnetiza, queima ou amaldiçoa espiritualmente o tambor/pente da sua arma de fogo instantaneamente. Pelo resto do turno, todos os seus disparos ganham +1d6 de Dano Elemental (Fogo, Frio ou Eletricidade) e os tiros contam como Magia para o propósito de contornar resistências físicas de monstros.", dx: -220, dy: -140 },
    { id: "pa6-r1-1a", label: "Fósforo Branco", tier: "support", cost: 10, requires: ["pa6-r1-1"], description: "A munição encantada se torna quimicamente grudenta. Inimigos atingidos adquirem a condição Em Chamas (ou espasmos elétricos), sofrendo 1d4 de Dano Letal automático no início de seus turnos até gastarem uma Ação Padrão inteira para se debater e apagar o efeito.", dx: -80, dy: -55 },
    { id: "pa6-r1-1b", label: "Fragmentação Arcana", tier: "support", cost: 10, requires: ["pa6-r1-1"], description: "Ação: Padrão\nEm vez de encantar balas, você infunde a magia em um explosivo improvisado ou granada. Arremessa a até 15m. O Dano Elemental e estilhaços cobrem raio de 3m, e a explosão estilhaça automaticamente barreiras e escudos mágicos de nível 6 ou inferior.", dx: -70, dy: 70 },
    { id: "pa6-r1-2", label: "Sobrecarga de Motor", tier: "base", cost: 15, requires: ["pa_core_6"], description: "Ação: Bônus | Custo: 2 PE + 1 Sucata Mística\nVocê solta travas e remove limitadores de segurança de arma corpo a corpo tecnológica ou rifle a vapor pesado. Por 3 rodadas, a arma ganha qualidade Brutal (rola novamente valor máximo), causando o dobro do dano base contra Escudos Mágicos, Construtos e Armaduras. Risco: 1 ou 2 no 1d6 ao fim do efeito causa falha mecânica.", dx: -130, dy: -230 },
    { id: "pa6-r1-2a", label: "Resfriamento Vapor", tier: "support", cost: 10, requires: ["pa6-r1-2"], description: "Você instala canos de refrigeração de emergência. Ao desativar o Overdrive, a arma expele uma nuvem de vapor fervente em um raio de 1,5m (1d4 Dano Escaldante) e anula completamente a chance de 33% da arma ficar Defeituosa.", dx: -20, dy: -95 },
    { id: "pa6-r1-2b", label: "Canhão de Pressão", tier: "support", cost: 10, requires: ["pa6-r1-2"], description: "A sobrecarga do motor afeta drasticamente a força cinética de impacto. Seus ataques bem-sucedidos com a arma em Overdrive empurram automaticamente qualquer alvo atingido de tamanho Médio ou menor 3 metros para trás a cada acerto.", dx: -90, dy: -20 },

    // RAMO 2: O TÉCNICO DE CAMPO
    { id: "pa6-r2-1", label: "Prototipagem Emerg.", tier: "base", cost: 15, requires: ["pa_core_6"], description: "Ação: Completa | Custo: 3 Sucatas + PE Variável\nVocê fabrica um Artefato Temporário Irregular no meio da batalha em 1 turno. Você replica perfeitamente o efeito de qualquer feitiço ou magia comum de Nível 1 ou 2 (Sequências 9 e 8). O protótipo é instável, durando no máximo 3 usos.", dx: -10, dy: -225 },
    { id: "pa6-r2-1a", label: "Peças de Reposição", tier: "support", cost: 10, requires: ["pa6-r2-1"], description: "Sua genialidade permite baratear o custo em sucata. Você pode optar por gastar +1 PE extra no momento da montagem para reduzir o custo da Prototipagem de Emergência de 3 para apenas 1 Sucata Mística.", dx: 0, dy: -90 },
    { id: "pa6-r2-1b", label: "Detonador Descart.", tier: "support", cost: 10, requires: ["pa6-r2-1"], description: "Ação Livre (ou ao acabar durabilidade).\nO gadget defeituoso vira uma bomba. Ele explode em uma nuvem de estilhaços e magia residual, causando 2d6 de Dano Misto (Físico e Mágico) a todos os inimigos adjacentes a ele.", dx: -80, dy: -35 },
    { id: "pa6-r2-2", label: "Exoesqueleto Modular", tier: "base", cost: 15, requires: ["pa_core_6"], description: "Ação: Bônus | Custo: 2 Sucatas Místicas\nVocê encaixa ativamente uma armação portátil de molas pesadas e pneumática em si ou aliado. Por 1 cena de combate inteira, o alvo ignora penalidades de Carga e ganha Vantagem Absoluta (+3 Dados) em testes puramente de Instinto (Força) ou Acrobacia.", dx: 120, dy: -210 },
    { id: "pa6-r2-2a", label: "Propulsores Vapor", tier: "support", cost: 10, requires: ["pa6-r2-2"], description: "O exoesqueleto ganha cilindros de gás altamente pressurizado. O usuário equipado ganha a capacidade de usar a Ação de Correr ou Desengajar como Ação Bônus, e o alcance do seu pulo/salto é triplicado.", dx: 80, dy: -35 },
    { id: "pa6-r2-2b", label: "Placas Ablativas", tier: "support", cost: 10, requires: ["pa6-r2-2"], description: "A estrutura é forrada com cerâmica isolante. O alvo equipado ganha 10 PV Temporários (um escudo cinético). Enquanto esses PVs temporários existirem, o alvo é 100% Imune a Dano de Fogo e Dano de Frio.", dx: 10, dy: -95 },

    // RAMO 3: O ALQUIMISTA DO OCULTO
    { id: "pa6-r3-1", label: "Encadernação Ritual", tier: "base", cost: 15, requires: ["pa_core_6"], description: "Ação: Exploração (10 min fora de combate) | Custo: 3 PE\nVocê prende a essência de um Ritual de Mensageiro ou Invocação (Seq. 7 ou inferior) em um item mundano pequeno, forjado e denso. Em combate, qualquer pessoa segurando o item ativado pode gastar uma Ação Padrão para ativar o ritual instantaneamente, sem testes adicionais.", dx: 220, dy: -120 },
    { id: "pa6-r3-1a", label: "Prisão de Freq.", tier: "support", cost: 10, requires: ["pa6-r3-1"], description: "Ação: Padrão.\nEm combate, você foca a engenhoca em um Fantasma, Espectro ou Sombra invocada por inimigo (Seq. 7 ou menor). O espírito deve testar Vontade (DT 4) ou será sugado violentamente e preso dentro do item por 1 hora.", dx: 85, dy: -45 },
    { id: "pa6-r3-1b", label: "Bateria Espiritual", tier: "support", cost: 10, requires: ["pa6-r3-1"], description: "Se prender com sucesso um espírito hostil com a Prisão, você conecta o item ao seu equipamento tático. A alma é triturada agoniantemente pelas engrenagens, concedendo +1d4 de PE por rodada ou alimentando o custo de um protótipo de graça.", dx: 20, dy: -92 },
    { id: "pa6-r3-2", label: "Atenuação Maldição", tier: "base", cost: 15, requires: ["pa_core_6"], description: "Ação: Principal | Custo: 2 PE + 2 Sucatas\nVocê acopla, parafusa ou solda rapidamente isolantes lógicos/físicos diretamente em um Artefato Selado de Grau 3 ou 2. Pela duração inteira da cena de combate, a Maldição ou Efeito Negativo daquele Artefato é 100% suprimida e desligada.", dx: 60, dy: -180 },
    { id: "pa6-r3-2a", label: "Fardo Compartilhado", tier: "support", cost: 10, requires: ["pa6-r3-2"], description: "A maldição não some; ela é redirecionada por fios de cobre como um pára-raios venenoso. O primeiro inimigo que você atingir com um ataque corpo a corpo recebe imediatamente o Efeito Negativo suprimido do Artefato no seu lugar por 1 rodada inteira.", dx: -20, dy: -70 },
    { id: "pa6-r3-2b", label: "Sinergia de Falhas", tier: "support", cost: 10, requires: ["pa6-r3-2"], description: "Você usa o erro conceitual do item como combustível de motor. Ao suprimir a maldição, você converte a radiação vazante para si: ganha +1 Dado permanente em todas as rolagens do Atributo correspondente à natureza do item suprimido pela duração do combate.", dx: -50, dy: -90 }
  ]
};

const SEQ5: Sequence = {
  id: "s5-paragon",
  seqNum: 5,
  label: "O Astrônomo",
  focus: "Controle Gravitacional e Fenômenos Celestes",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "pa_core_5", label: "Astrônomo", tier: "core", cost: 0, requires: [], description: "Bonus: Suspende lei da física em área de 10m por 1 min. Fardo: Fica Atordoado por 1 turno se ver distorções temporais/milagres.", dx: 0, dy: 0 },

    // RAMO 1: O ENGENHEIRO CELESTIAL
    { id: "pa5-r1-1", label: "Constelações Falsas", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Completa | Custo: 5 PE + 2 Sucatas Místicas\nVocê arremessa um orbe explosivo, criando um holograma denso de 'Céu Estrelado Falso' (20m de raio). Efeitos: Lua Cheia Falsa (confunde criaturas bestiais e revela ilusões), Maré Falsa (reduz deslocamento de todos pela metade, sem pulos), ou EMP Falso (aparelhos eletrônicos/mecânicos falham 50% das vezes).", dx: -220, dy: -140 },
    { id: "pa5-r1-1a", label: "Chuva de Meteoros", tier: "support", cost: 20, requires: ["pa5-r1-1"], description: "Custo: +2 PE\nO seu céu falso entra em colapso armadado. As luzes estelares se solidificam, e pequenos meteoros bombardeiam a área agressivamente, causando 2d8 de Dano de Fogo/Impacto contínuo a todos os inimigos que terminarem o turno sob o céu caindo.", dx: -80, dy: -55 },
    { id: "pa5-r1-1b", label: "Interferência Adiv.", tier: "support", cost: 20, requires: ["pa5-r1-1"], description: "A precisão matemática das estrelas falsas bagunça a teia do destino real. Qualquer Beyonder inimigo (Vidente/Monstro) que tentar usar magias de adivinhação, premonição ou leitura de sorte na área sofre Desvantagem Absoluta (-2 Dados).", dx: -70, dy: 70 },
    { id: "pa5-r1-2", label: "Bênção das Estrelas", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Bônus | Custo: 3 PE\nManipula o vetor de gravidade de um alvo ou área pequena. Aumentar Gravidade: inimigo a 15m testa Força (DT 5) ou é esmagado, ficando Lento e Enraizado no chão por 2 rodadas. Reduzir Gravidade: aliado fica leve como pluma (saltos de 10m, ignora dano de queda, caminha na água).", dx: -130, dy: -230 },
    { id: "pa5-r1-2a", label: "Horizonte Eventos", tier: "support", cost: 20, requires: ["pa5-r1-2"], description: "Ação: Reação | Custo: +1 PE\nA gravidade se torna a sua armadura inquebrável. Ao ser alvejado, você cria uma micro-distorção gravitacional a centímetros da pele. O ataque físico letal ou bala é desviado inofensivamente 1 metro para o lado, anulando 100% do dano.", dx: -20, dy: -95 },
    { id: "pa5-r1-2b", label: "Retorno ao Remetente", tier: "support", cost: 20, requires: ["pa5-r1-2"], description: "Custo: 1 Sucata Mística\nO domínio espacial pune o atirador. Você cria um 'loop' espacial de 180 graus na gravidade. O ataque é engolido pela distorção e ejetado diretamente nas costas do próprio atacante, atingindo-o com Acerto Automático e força de dano original.", dx: -90, dy: -20 },

    // RAMO 2: O CANALIZADOR DO COSMOS
    { id: "pa5-r2-1", label: "Guia Astral", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Principal | Custo: 5 PE\nCanaliza a fúria bruta de um evento cósmico REAL ocorrendo no momento: Tempestade Solar (linha de 20m, 3d10 Fogo/Radiante), Chuva de Meteoros (1d4 meteoros c/ 2d8 Dano Impacto), ou Lua de Sangue (teste de Vontade DT 5 p/ Frenesi numa área de 15m). Risco de canalização: 1 ou 2 no d10 manifesta uma falha letal cósmica no campo.", dx: -10, dy: -225 },
    { id: "pa5-r2-1a", label: "Bateria Cósmica", tier: "support", cost: 20, requires: ["pa5-r2-1"], description: "Em vez de usar a janela para atacar, você recarrega. Absorve a energia do evento para recuperar estrondosos 2d6 PE do seu limite pessoal e converte a poeira cósmica em 1d4 Sucatas Místicas limpas.", dx: 0, dy: -90 },
    { id: "pa5-r2-1b", label: "Conexão Segura", tier: "support", cost: 20, requires: ["pa5-r2-1"], description: "Custo: 3 Sucatas Místicas\nVocê constrói um firewall estelar inquebrável. Você anula mecanicamente a rolagem de risco do Mestre (o 1d10), garantindo com 100% de segurança que nenhum efeito de mutação ou Deuses Exteriores consigam manifestar através do portal.", dx: -80, dy: -35 },
    { id: "pa5-r2-2", label: "Estrela das Maldições", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Principal | Custo: 3 PE\nVocê concentra a luz estelar morta gerando um feixe de pura entropia matemática. Se acertar o ataque mágico à distância, causa 2d6 de Dano Psíquico e desintegra a estrutura conceitual. Escolha uma maldição: Fraqueza Gravitacional (-2 Dados físicos), Mutação Biológica (braço vira tentáculo inútil), ou Trauma Astral (Amedrontado, perde Movimento).", dx: 120, dy: -210 },
    { id: "pa5-r2-2a", label: "Maldição Tripla", tier: "support", cost: 20, requires: ["pa5-r2-2"], description: "Custo: 3 Sucatas Místicas\nA singularidade atinge perfeição letal. Você não escolhe apenas uma aflição: aplica as três maldições simultaneamente (Fraqueza, Mutação e Trauma) no alvo com um único raio estelar, inutilizando Chefes e Semideuses inimigos por rodadas.", dx: 80, dy: -35 },
    { id: "pa5-r2-2b", label: "Lente Gravitacional", tier: "support", cost: 20, requires: ["pa5-r2-2"], description: "O espaço distorcido pelo raio não some; permanece flutuando (raio 3m da linha do tiro) por 1 rodada completa. Qualquer inimigo que tentar atirar através dela ou cruzá-la tem a percepção dobrada pela gravidade, sofrendo Desvantagem Absoluta (-2 Dados) no próximo ataque.", dx: 10, dy: -95 },

    // RAMO 3: O CÓDICE CELESTE (A FÍSICA DO CAOS)
    { id: "pa5-r3-1", label: "Escudo Horizonte 3", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Reação | Custo: 3 PE\nVocê dobra o espaço-tempo ao seu redor. Ao ser alvo de ataque letal físico ou balístico, cria uma micro-distorção que teletransporta inofensivamente o ataque 1 metro para sua esquerda ou direita, anulando 100% do dano.", dx: 220, dy: -120 },
    { id: "pa5-r3-1a", label: "Retorno Remetente 3", tier: "support", cost: 20, requires: ["pa5-r3-1"], description: "Custo: 1 Sucata Mística\nA física pune o atirador. Você cria um loop espacial. O ataque é ejetado instantes depois diretamente nas costas do próprio atacante, atingindo-o com Acerto Automático e com a exata força de dano original.", dx: 85, dy: -45 },
    { id: "pa5-r3-1b", label: "Lente Gravitac. 3", tier: "support", cost: 20, requires: ["pa5-r3-1"], description: "O espaço distorcido flutua no campo de batalha como uma lente invisível por 1 rodada completa (raio de 3m). Qualquer inimigo que atirar ou passar por ela sofre Desvantagem Absoluta (-2 Dados) em seus ataques e defesas pela distorção visual severa.", dx: 20, dy: -92 },
    { id: "pa5-r3-2", label: "Sinfonia do Cosmos", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Exploração (1 Min) | Custo: 4 PE\nVocê lê a radiação de fundo cósmica para prever de forma clara o maior perigo/oportunidade nas próximas 24h. O seu grupo inteiro ganha um 'Ponto de Probabilidade' compartilhado, que pode ser gasto para rerrolar um dado falho nessa cena de perigo específica.", dx: 60, dy: -180 },
    { id: "pa5-r3-2a", label: "Assinatura Astral", tier: "support", cost: 20, requires: ["pa5-r3-2"], description: "Custo: 1 Sucata Mística\nSua análise foca em uma pessoa específica: você deduz matematicamente a 'constelação' e aura dela, revelando com precisão absoluta o Caminho Beyonder, sua Sequência exata, desnudando disfarces e ocultações passivas.", dx: -20, dy: -70 },
    { id: "pa5-r3-2b", label: "Harmonização Celest.", tier: "support", cost: 20, requires: ["pa5-r3-2"], description: "Calcula o alinhamento físico e mágico perfeito para a missão em grupo. Pelas próximas 24 horas, todo o seu esquadrão ganha +1 Dado ininterrupto em uma Perícia Geral específica decidida no início do dia.", dx: -50, dy: -90 },
    { id: "pa5-r3-3", label: "Peso das Estrelas", tier: "base", cost: 30, requires: ["pa_core_5"], description: "Ação: Principal | Custo: 4 PE + 2 Sucatas Místicas\nForja e arremessa esferas com peso gravitacional de anã branca (15m de alcance). Ao afundar no solo, criam Poço Gravitacional (3m de raio) por 2 rodadas. Inimigos lá começam o turno esmagados: sofrem 2d6 Dano de Impacto Mágico contínuo e o Deslocamento é reduzido para 1 metro.", dx: 170, dy: 140 },
    { id: "pa5-r3-3a", label: "Projétil Singular.", tier: "support", cost: 20, requires: ["pa5-r3-3"], description: "Em vez de espalhar a gravidade no chão, você atira a esfera massiva contra um alvo diretamente. Acertar (Razão + Arremesso) causa 3d8 Dano de Contusão brutal e obriga o alvo a cair instantaneamente Caído (Derrubado) e mecanicamente enraizado por 1 rodada.", dx: 80, dy: -45 },
    { id: "pa5-r3-3b", label: "Repulsão Gravitac.", tier: "support", cost: 20, requires: ["pa5-r3-3"], description: "Custo: +1 PE\nVocê inverte a matemática do poço. A área vira Zona de Gravidade Zero. Todos (inclusive você) flutuam 1 metro no vácuo: ataques corpo a corpo e investidas tornam-se impossíveis; ataques à distância sofrem -2 Dados pela ausência de atrito no solo.", dx: 15, dy: -95 }
  ]
};

const SEQ4: Sequence = {
  id: "s4-paragon",
  seqNum: 4,
  label: "O Alquimista",
  focus: "Criação de Golems, Automutilação e Transmutação de Matéria",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "pa_core_4", label: "Alquimista", tier: "core", cost: 0, requires: [], description: "Bonus: Concede almas lógicas a construtos sem rolagens. Fardo: Perda de funções biológicas e do prazer físico.", dx: 0, dy: 0 },

    // RAMO 1: O MESTRE DE MARIONETES (Engenharia de Golem)
    { id: "pa4-r1-1", label: "Criação Constr. Simples", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Completa | Custo: 3 PE + 2 Sucatas Místicas\nVocê forja da sucata do ambiente um pequeno construto (tamanho de cão de caça) animado por lógicas espirituais simples. Dura 1 cena. Age com status de Capanga Fraco, possui poucos PVs, realiza ações simples e causa 1d6 de Contusão.", dx: -220, dy: -140 },
    { id: "pa4-r1-1a", label: "Sobrecarga Sacrificial", tier: "support", cost: 20, requires: ["pa4-r1-1"], description: "Ação: Bônus.\nVocê instala um protocolo de autodestruição. O golem sobrecarrega o reator e se joga nos inimigos, explodindo como granada: ele morre, mas causa 3d6 de Dano Perfurante/Fogo numa área de 3 metros de raio.", dx: -80, dy: -55 },
    { id: "pa4-r1-1b", label: "Diretriz de Guarda", tier: "support", cost: 20, requires: ["pa4-r1-1"], description: "Ação: Reação (do Golem)\nVocê programa a diretriz absoluta de interceptação. Se você ou aliado a até 2 metros for alvo de ataque físico iminente, o golem se atira na frente do golpe, tomando 100% do dano e atuando como escudo biônico infalível.", dx: -70, dy: 70 },
    { id: "pa4-r1-2", label: "Infusão de Alma", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Ritual (10 min) | Custo: 5 PE + 1 Espírito Capturado\nA magia proibida de injeção de consciência. O golem vira uma Inteligência Artificial Autônoma: ganha dobro de PVs, pode usar uma perícia ou habilidade do espírito vivo e dura indefinidamente ao seu lado até ser destruído fisicamente.", dx: -130, dy: -230 },
    { id: "pa4-r1-2a", label: "Compartilh. Sensorial", tier: "support", cost: 20, requires: ["pa4-r1-2"], description: "Ação: Padrão\nA qualquer distância geográfica (cidades, continentes), entra em transe profundo para enxergar, ouvir e sentir o ambiente através dos sensores e microfones do golem autônomo em tempo real perfeito.", dx: -20, dy: -95 },
    { id: "pa4-r1-2b", label: "Personalidade Falsa", tier: "support", cost: 20, requires: ["pa4-r1-2"], description: "Seu golem ganha placas faciais ajustáveis, voz modulada sinteticamente e pele elástica. Ele torna-se visualmente indistinguível de um ser humano comum, sendo perfeito para missões de infiltração na sociedade.", dx: -90, dy: -20 },
    { id: "pa4-r1-3", label: "Forja de Campo Rápida", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Principal | Custo: 4 PE + 3 Sucatas Místicas\nVocê junta paredes caídas, gelo ou terra com energia alquímica e forma um Golem de Campo de improviso em apenas 1 turno. Ele dura apenas 3 rodadas, mas a sua Armadura (RD) e o tipo de dano que ele aplica dependem exclusivamente do ambiente usado (Ex: Golem de Pedra com RD alto).", dx: -10, dy: -225 },
    { id: "pa4-r1-3a", label: "Essência Elemental", tier: "support", cost: 20, requires: ["pa4-r1-3"], description: "Custo: +1 Sucata Mística\nPuxa não só matéria, mas a alma elemental: Golem de lama aplica passivamente Lentidão; Golem de Gelo emite aura que congela o chão, forçando testes de queda em inimigos próximos.", dx: 0, dy: -90 },
    { id: "pa4-r1-3b", label: "Assimilação Parasitária", tier: "support", cost: 20, requires: ["pa4-r1-3"], description: "Protocolo de Reparo Carniçal: Se o golem destruir um inimigo (ou for destruído próximo a cadáver fresco), se remonta usando a carne, o sangue e a armadura do morto como matéria prima. Reseta PVs completos e reinicia o contador de 3 rodadas.", dx: -80, dy: -35 },

    // RAMO 2: O TRANSUMANISTA ARCANO
    { id: "pa4-r2-1", label: "Corpo Mecânico", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Passiva | Custo Operacional: 1 Sucata/combate\nA sua carne funde-se permanentemente à máquina. Você tem 2 Slots Biônicos corporais (braços, olhos, pernas). Integrar armas de fogo ou utilidades avançadas neles os liga aos seus músculos nervosos.", dx: 120, dy: -210 },
    { id: "pa4-r2-1a", label: "Foco Seletivo", tier: "support", cost: 20, requires: ["pa4-r2-1"], description: "Você sacrifica simultaneamente seus 2 slots corporais para forjar e integrar uma única arma cibernética maciça no organismo. Como recompensa, o dano base e destrutivo dessa super-arma é dobrado permanentemente.", dx: 80, dy: -35 },
    { id: "pa4-r2-1b", label: "Camuflagem Biônica", tier: "support", cost: 20, requires: ["pa4-r2-1"], description: "Esconde braços mecânicos sob pele sintética perfeitamente humana. Você parece inofensivo: seu primeiro ataque com essa arma revelada subitamente no combate garante o status inegável de Ataque Surpresa (+3 Dados).", dx: 10, dy: -95 },
    { id: "pa4-r2-2", label: "Reator Alquímico Interno", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Livre (1x por cena) | Custo: 2 Fragmentos\nVocê substitui ou funde seu coração com um motor de energia etérica. Consome fragmentos soltos para superaquecer: durante aquele turno, você pode usar uma Ação Bônus para conjurar seu Protótipo de Emergência ou dobrar a duração do seu Exoesqueleto Modular.", dx: 220, dy: -120 },
    { id: "pa4-r2-2a", label: "Resfriamento Extremo", tier: "support", cost: 20, requires: ["pa4-r2-2"], description: "Ação: Reação | Custo: +1 PE\nAo ser alvo de golpe, enquanto o reator sobreaquece ativamente, você expulsa violentamente vapor no agressor: anula penalidade do ataque inimigo e causa 2d6 Fogo/Escaldante em 3m, gerando Cegueira temporária.", dx: 85, dy: -45 },
    { id: "pa4-r2-3", label: "Compartilhamento Slots", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Completa | Custo: 1 Sucata Mística\nSeus braços pesados tornam-se destacáveis: arranca e anexa seu membro cibernético amaldiçoado ou canhão nas costas de um aliado por 1 cena inteira. Consequência: O seu braço original vira um 'socket' exposto; se receber um Acerto Crítico nele, você sofre Dano Dobrado.", dx: 60, dy: -180 },
    { id: "pa4-r2-3a", label: "Acoplamento Tático", tier: "support", cost: 20, requires: ["pa4-r2-3"], description: "Eficiência neural em 100%: A habilidade ofensiva, defensiva ou de salto de mobilidade proporcionada pelo membro cibernético emprestado rola com +1 Dado incondicional sempre que ativada pelo seu aliado hospedeiro.", dx: -20, dy: -70 },
    { id: "pa4-r2-3b", label: "Ejeção de Emergência", tier: "support", cost: 20, requires: ["pa4-r2-3"], description: "Ação: Reação.\nSe o aliado com sua peça for esmagado a 0 PV (morte iminente), você desacopla e ejeta brutalmente o braço de volta via wifi nervoso. O choque biológico massivo age como desfibrilador, estabilizando a vida dele instantaneamente em 1 PV.", dx: -50, dy: -90 },

    // RAMO 3: O TRANSMUTADOR DE EQUIVALÊNCIA
    { id: "pa4-r3-1", label: "A Primeira Lei", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Principal | Custo: 3 PE\nVocê transmuta matéria inorgânica obedecendo equivalência de massa em milissegundos. Escolhas Táticas:\nOfensivo: Ergue pilar pontiagudo do chão (3d8 Impacto/Perfurante + condição Caído DT 5).\nDefensivo: Levanta muralha de 3x3m com Armadura RD 5 garantida.\nUtilitário: Abre porta em parede maciça.", dx: 170, dy: 140 },
    { id: "pa4-r3-1a", label: "Alquimia da Desconstrução", tier: "support", cost: 20, requires: ["pa4-r3-1"], description: "Custo: 1 Sucata\nFoca a alquimia não para criar, mas dissolver atômica e molecularmente. Ataque de Toque contra um objeto amaldiçoado empunhado ou armadura de placa do oponente. Desfaz o objeto em pó básico (reduz o status para Quebrado e Inútil durante a cena de combate).", dx: 80, dy: -45 },
    { id: "pa4-r3-1b", label: "Círculo Transmut. Massa", tier: "support", cost: 20, requires: ["pa4-r3-1"], description: "Ação: Completa | Custo: +2 PE\nDesenha ativamente grande círculo alquímico de 5m ao redor de si. A próxima Transmutação Ofensiva/Defensiva alterará brutalmente toda a geometria da sala (Espinhos saindo de 4 paredes simultaneamente, piso virando areia viva ou prisão de barras estendendo por toda a sala).", dx: 15, dy: -95 },
    { id: "pa4-r3-2", label: "Corrosão Alquímica", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Principal | Custo: 4 PE\nRealize um ataque de Ocultismo/Briga tocando a carne do oponente. A reação química ignorará 100% de armaduras, escudos e magia inferior ou igual. Você dissolve brutalmente a essência do inimigo, aplicando inesquiváveis 2d10 de Dano Corrosão/Ácido no início dos turnos dele, por 2 rodadas completas.", dx: 40, dy: 220 },
    { id: "pa4-r3-2a", label: "Mãos Falsas", tier: "support", cost: 20, requires: ["pa4-r3-2"], description: "Custo: +2 PE\nProjeta 'marcas de transmutação' à distância usando a umidade ambiente. O seu alcance corpo a corpo letal para ativar as habilidades de Corrosão Alquímica e Alquimia da Desconstrução sobe maciçamente e passa a funcionar num limite de 10 metros.", dx: -85, dy: -40 },
    { id: "pa4-r3-3", label: "Sistema Análise Integrada", tier: "base", cost: 30, requires: ["pa_core_4"], description: "Ação: Livre (1x por turno) | Custo: 1 PE\nSeus olhos ciborgues evoluem: Executa a habilidade Avaliação Biológica da Seq. 7 instantaneamente sem gastar Movimento. Lendo o código da vida atômica, além das fraquezas, revela os números absolutos do Mestre de Jogo: Os PVs atuais exatos e o PE/Energia exata restante do inimigo alvejado.", dx: -80, dy: 200 },
    { id: "pa4-r3-3a", label: "Autoconserto Mecanizado", tier: "support", cost: 20, requires: ["pa4-r3-3"], description: "Ação: Passiva.\nNanitas injetados em seu sangue reconstróem músculos e arames. Você passa a recuperar, no início de todo o seu turno, Regeneração de (Razão / 2) PVs permanentemente. O efeito cessa imediatamente se você receber um choque elétrico massivo que dê curto na biologia sintética.", dx: -85, dy: -55 },
    { id: "pa4-r3-3b", label: "Interface de Rede", tier: "support", cost: 20, requires: ["pa4-r3-3"], description: "Custo: 1 Fragmento do Oculto\nVocê hackeia não a placa-mãe, mas a ressonância espiritual mental dos alvos tecnológicos ou mágicos. Disputa Razão+Ocultismo contra a Vontade/Espiritualidade da IA inimiga ou do feitiço-torreta p/ ganhar controle administrativo total: faz os autômatos do inimigo o atacarem pelas costas ou desativa armadilhas rúnicas.", dx: 0, dy: -95 }
  ]
};

const SEQ3: Sequence = {
  id: "s3-paragon",
  seqNum: 3,
  label: "O Erudito Arcano",
  focus: "A Termodinâmica e o Átomo · A Forja de Maravilhas · O Espírito do Conhecimento",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "pa3_core", label: "Erudito Arcano", tier: "core", cost: 0, requires: [], description: "Chassi Divino: Mecânica de Engenharia e Rastreio Atômico. Nodos base 30 PA, Evoluções 20 PA.", dx: 0, dy: 0 },

    // RAMO 1: A TERMODINÂMICA E O ÁTOMO
    { id: "pa3_b1", label: "Feixe de Dissociação", tier: "base", cost: 30, requires: ["pa3_core"], description: "Principal (6 PE + 2 Sucatas, 30m). Feixe de desintegração incolor: 25 + 8d12 Dano Irredutível (ignora Placas e Barreiras).", dx: -220, dy: -140 },
    { id: "pa3_s1", label: "Apagamento Estrutural", tier: "support", cost: 20, requires: ["pa3_b1"], description: "Modificador. Desintegra muralhas, trancas e Cobertura Total do Boss instantaneamente.", dx: -80, dy: -55 },
    { id: "pa3_s2", label: "Evaporação de Mágica", tier: "support", cost: 20, requires: ["pa3_b1"], description: "Reação (+2 PE). Neutraliza auras hostis (nuvens tóxicas, fogo), tirando 3 Sucessos da potência.", dx: -70, dy: 70 },
    { id: "pa3_b2", label: "Sifão Biosférico", tier: "base", cost: 30, requires: ["pa3_core"], description: "Principal Sustentado (8 PE, 50m). Drena calor vital: 10 + 4d10 Dano Necrótico nos inimigos, gerando 1 Sucata e 1d6 PE.", dx: -130, dy: -230 },
    { id: "pa3_s3", label: "Letargia Celular", tier: "support", cost: 20, requires: ["pa3_b2"], description: "Passiva. Inimigos drenados perdem Ação de Correr e sofrem -2 Dados em ataques Corpo a Corpo.", dx: -20, dy: -95 },
    { id: "pa3_s4", label: "Bypass da Trindade", tier: "support", cost: 20, requires: ["pa3_b2"], description: "Modificador. Imuniza a Party ao dreno e converte a energia em +2 Sucessos nas curas/defesas do grupo.", dx: -90, dy: -20 },
    { id: "pa3_b3", label: "Engenharia Geográfica", tier: "base", cost: 30, requires: ["pa3_core"], description: "Reação/Livre (4 PE + 1 Sucata). Autoridade sobre o ambiente: anula fogo, atrito ou eletricidade do mapa.", dx: -10, dy: -225 },
    { id: "pa3_s5", label: "Ressonância Sísmica", tier: "support", cost: 20, requires: ["pa3_b3"], description: "Reação (+2 PE). Devolve tranco tectônico do Boss: 15 + 4d10 Dano de Contusão Mítico no agressor.", dx: 0, dy: -90 },
    { id: "pa3_s6", label: "Autópsia Forense", tier: "support", cost: 20, requires: ["pa3_b3"], description: "Exploração. Revela Classes, Sequências e Vias de quem lutou e morreu na área nos ruínas.", dx: -80, dy: -35 },
    { id: "pa3_b4", label: "Vácuo Termodinâmico", tier: "base", cost: 30, requires: ["pa3_core"], description: "Principal (6 PE + 1 Sucata, 2 rds, 10m). Vácuo absoluto: 20 + 5d12 Implosão Interna e Silenciado.", dx: 120, dy: -210 },
    { id: "pa3_s7", label: "Colapso Reativo", tier: "support", cost: 20, requires: ["pa3_b4"], description: "Passiva. Reentrada do ar explode em Sonic Boom: 3d10 Dano Sônico e Atordoado/Caído.", dx: 80, dy: -35 },
    { id: "pa3_s8", label: "Anulação de Calor", tier: "support", cost: 20, requires: ["pa3_b4"], description: "Modificador (+2 PE). Sem oxigênio, apaga e destrói 100% de magias de Fogo ou explosivos na área.", dx: 10, dy: -95 },

    // RAMO 2: A FORJA DE MARAVILHAS
    { id: "pa3_b5", label: "Colosso a Vapor", tier: "base", cost: 30, requires: ["pa3_core"], description: "Completa (12 PE + 8 Sucatas). Forja Mecha Pilotável com PVs = Int x 15 e RD 10. Dispara perfuração de 30 + 6d12.", dx: 220, dy: -120 },
    { id: "pa3_s9", label: "Sobrecarga Reator", tier: "support", cost: 20, requires: ["pa3_b5"], description: "Reação. Sacrifica Mecha em explosão nuclear de 10d12 Dano Híbrido Irredutível em 10m.", dx: 85, dy: -45 },
    { id: "pa3_s10", label: "Reparo em Campo", tier: "support", cost: 20, requires: ["pa3_b5"], description: "Bônus (+1 Sucata). Restaura 10 + 3d10 PVs do Colosso sob fogo cruzado.", dx: 20, dy: -92 },
    { id: "pa3_b6", label: "Prototipagem Fogo Cruzado", tier: "base", cost: 30, requires: ["pa3_core"], description: "Padrão (6 PE + 4 Sucatas). Forja Artefato Temporário (3 usos) com +3 Sucessos de Acerto Garantido.", dx: 60, dy: -180 },
    { id: "pa3_s11", label: "Munição Especializada", tier: "support", cost: 20, requires: ["pa3_b6"], description: "Modificador. Transmuta protótipo para aplicar Sangramento Crônico, Envenenamento ou Lentidão.", dx: -20, dy: -70 },
    { id: "pa3_s12", label: "Desmonte Dinâmico", tier: "support", cost: 20, requires: ["pa3_b6"], description: "Passiva. Ao exaurir 3 cargas, recicla peças e devolve 3 Sucatas Místicas polidas.", dx: -50, dy: -90 },
    { id: "pa3_b7", label: "Torretas Autônomas", tier: "base", cost: 30, requires: ["pa3_core"], description: "Bônus (4 PE + 2 Sucatas). Finca torreta autônoma que dispara 10 + 3d10 Perfurante todo turno (máx 3).", dx: 170, dy: 140 },
    { id: "pa3_s13", label: "Campo de Força", tier: "support", cost: 20, requires: ["pa3_b7"], description: "Modificador. Converte torreta em escudo translúcido (+3 Dados Defesa a aliados abrigados).", dx: 80, dy: -45 },
    { id: "pa3_s14", label: "Fogo de Supressão", tier: "support", cost: 20, requires: ["pa3_b7"], description: "Modificador. Transforma área em terreno perigoso: inimigos adquirem Lento e perdem 50% movimento.", dx: 15, dy: -95 },
    { id: "pa3_b8", label: "Implantes de Combate", tier: "base", cost: 30, requires: ["pa3_core"], description: "Principal (5 PE + 3 Sucatas, Toque). Anexa Braço Titânico (+4d10 Dano) ou Exo-Pernas (Disparada Bônus).", dx: 40, dy: 220 },
    { id: "pa3_s15", label: "Overclock no Implante", tier: "support", cost: 20, requires: ["pa3_b8"], description: "Modificador. Concede 1 Ação Padrão Extra ao aliado no turno (sofre 1d8 queimadura pelo motor).", dx: -85, dy: -40 },
    { id: "pa3_s16", label: "Ejeção de Emergência", tier: "support", cost: 20, requires: ["pa3_b8"], description: "Reação. Diante de Hit-Kill a 0 PV no aliado, o implante ejeta e absorve 100% do impacto letal.", dx: 0, dy: -95 },

    // RAMO 3: O ESPÍRITO DO CONHECIMENTO
    { id: "pa3_b9", label: "Estado de Informação", tier: "base", cost: 30, requires: ["pa3_core"], description: "Movimento/Reação (6 PE + 1 Insight). Transmuta corpo em código: vira intangível e pode invadir cérebro do Boss.", dx: -80, dy: 200 },
    { id: "pa3_s17", label: "Corrupção por Leitura", tier: "support", cost: 20, requires: ["pa3_b9"], description: "Passiva. De dentro do cérebro do Boss, causa 3d12 Dano Psíquico e 1 [C] passivo por rodada.", dx: -85, dy: -55 },
    { id: "pa3_s18", label: "Saída Criptografada", tier: "support", cost: 20, requires: ["pa3_b9"], description: "Modificador. Materializar fora do hospedeiro atordoa o Boss e dá +3 Sucessos no próximo ataque.", dx: 0, dy: -95 },
    { id: "pa3_b10", label: "Falsificação Astral", tier: "base", cost: 30, requires: ["pa3_core"], description: "Reação (6 PE + 2 Sucatas). Intercepta adivinhações do Boss e falsifica a resposta do universo para enganar a IA.", dx: -200, dy: 180 },
    { id: "pa3_s19", label: "Firewall Retaliação", tier: "support", cost: 20, requires: ["pa3_b10"], description: "Passiva. Tentativa de espionagem do Boss explode em 4d10 Dano Psíquico/Elétrico na mente dele.", dx: -85, dy: -55 },
    { id: "pa3_s20", label: "Loop Cegueira Tática", tier: "support", cost: 20, requires: ["pa3_b10"], description: "Modificador (+2 PE). Força o Boss a gastar todos os seus ataques da rodada na farsa holográfica.", dx: 0, dy: -95 },
    { id: "pa3_b11", label: "Compressão Etérica", tier: "base", cost: 30, requires: ["pa3_core"], description: "Principal (8 PE + 1 Sucata, Toque). Comprime aliado em código etéreo: ignora peso, paredes e minas.", dx: -100, dy: 240 },
    { id: "pa3_s21", label: "Checksum Integridade", tier: "support", cost: 20, requires: ["pa3_b11"], description: "Passiva. Descomprimir expurga venenos, sangramentos e cegueiras, restaurando 3d10 PVs.", dx: -85, dy: -55 },
    { id: "pa3_s22", label: "Meteoro de Carne", tier: "support", cost: 20, requires: ["pa3_b11"], description: "Modificador (+2 PE). Descomprime aliado pesado no ar sobre o pescoço do Boss (6d12 Dano Colisão).", dx: 0, dy: -95 },
    { id: "pa3_b12", label: "Sobrecarga Acadêmica", tier: "base", cost: 30, requires: ["pa3_core"], description: "Principal (10 PE, 30m). DDOS mental no Boss: Razão DT Mítica ou entra em Catatonia (Stun 1 turno) e 5d12 Psíquico.", dx: -10, dy: 225 },
    { id: "pa3_s23", label: "Corrupção Disco Rígido", tier: "support", cost: 20, requires: ["pa3_b12"], description: "Modificador (+1 Insight). Injeta 2 [C] inevitáveis na ficha do Boss e deleta 1 habilidade dele.", dx: -85, dy: -55 },
    { id: "pa3_s24", label: "A Aula Magna", tier: "support", cost: 20, requires: ["pa3_b12"], description: "Modificador (+4 PE + 2 Sucatas). O DDOS vaza em 30m: Hit-Kill instantâneo em lacaios de Seq 4 ou menor.", dx: 0, dy: -95 }
  ]
};

const SEQ2: Sequence = {
  id: "s2-paragon",
  seqNum: 2,
  label: "O Magíster do Conhecimento",
  focus: "Protocolo de Rede · Mecanização da Alma · Arquitetura do Vazio",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "pa2_core", label: "Magíster do Conhecimento", tier: "core", cost: 0, requires: [], description: "Núcleo da Constelação: Protocolo de Rede e Daemonização do Ego. Nodos base 40 PA, Evoluções 25 PA.", dx: 0, dy: 0 },

    // RAMO 1: PROTOCOLO DE REDE
    { id: "pa2_b1", label: "Protocolo de Rede", tier: "base", cost: 40, requires: ["pa2_core"], description: "Livre (4 PE + 2 Insights). Conecta mentes da Party: imunidade a ilusões e compartilhamento de PER/Insights.", dx: -220, dy: -140 },
    { id: "pa2_s1", label: "Firewall Esquadrão", tier: "support", cost: 25, requires: ["pa2_b1"], description: "Modificador (+1 Insight). Todos da rede recebem +3 Dados em testes de Vontade contra ataques psíquicos.", dx: -80, dy: -55 },
    { id: "pa2_s2", label: "Transmissão Sinal", tier: "support", cost: 25, requires: ["pa2_b1"], description: "Passiva. Telepatia instantânea sem limite de distância; permite gastar PE de aliado com consentimento.", dx: -70, dy: 70 },
    { id: "pa2_b2", label: "Lei de Faraday Arcana", tier: "base", cost: 40, requires: ["pa2_core"], description: "Principal (6 PE + 2 Sucatas). Enclausura Boss em gaiola eletromagnética: reduz dano mágico em 50% e paralisa.", dx: -130, dy: -230 },
    { id: "pa2_s3", label: "Descarga Terrestre", tier: "support", cost: 25, requires: ["pa2_b2"], description: "Modificador. Aterramento expulsa 15 Dano Elétrico Verdadeiro no Boss toda vez que ele usar PE.", dx: -20, dy: -95 },
    { id: "pa2_s4", label: "Curto em Mana", tier: "support", cost: 25, requires: ["pa2_b2"], description: "Modificador. Gaiola queima 4 PE do Boss por turno em que ele tentar manter magias contínuas.", dx: -90, dy: -20 },
    { id: "pa2_b3", label: "Injeção Firmware", tier: "base", cost: 40, requires: ["pa2_core"], description: "Reação (8 PE + 1 Insight). Hackeia feitiço do Boss no ar e reescreve a lógica: muda alvo para o próprio conjurador.", dx: -10, dy: -225 },
    { id: "pa2_s5", label: "Reprogramação Tática", tier: "support", cost: 25, requires: ["pa2_b3"], description: "Modificador. Converte o feitiço roubado em buff de velocidade e escudo para a Party.", dx: 0, dy: -90 },
    { id: "pa2_s6", label: "Vírus de Sistema", tier: "support", cost: 25, requires: ["pa2_b3"], description: "Passiva. Injeta bug na ficha do Boss: proíbe-o de repetir a mesma magia na luta.", dx: -80, dy: -35 },
    { id: "pa2_b4", label: "Servidor do Panteão", tier: "base", cost: 40, requires: ["pa2_core"], description: "Bônus (10 PE + 3 Insights). Cria nuvem de dados espiritual que armazena até 3 Ultimates vistas.", dx: 120, dy: -210 },
    { id: "pa2_s7", label: "Cache de Feitiços", tier: "support", cost: 25, requires: ["pa2_b4"], description: "Livre. Dispara uma das Ultimates armazenadas gastando metade do PE original.", dx: 80, dy: -35 },
    { id: "pa2_s8", label: "Backup Automático", tier: "support", cost: 25, requires: ["pa2_b4"], description: "Passiva. Se aliado morrer na área do Servidor, grava a alma e permite ressuscitá-lo em 1 rd.", dx: 10, dy: -95 },

    // RAMO 2: MECANIZAÇÃO DA ALMA
    { id: "pa2_b5", label: "Alma de Silício", tier: "base", cost: 40, requires: ["pa2_core"], description: "Passiva Suprema (0 PE). Converte biologia em hardware divino: Imunidade a Sangramento, Veneno, Medo e Críticos.", dx: 220, dy: -120 },
    { id: "pa2_s9", label: "Frio Algorítmico", tier: "support", cost: 25, requires: ["pa2_b5"], description: "Passiva. Ignora 100% de ataques psíquicos ou emocionais (imune a Provocação e Paixão).", dx: 85, dy: -45 },
    { id: "pa2_s10", label: "Imunidade Sintética", tier: "support", cost: 25, requires: ["pa2_b5"], description: "Modificador. Converte 50% de todo Dano Físico recebido em calor inofensivo dispensado.", dx: 20, dy: -92 },
    { id: "pa2_b6", label: "Singularidade Mecânica", tier: "base", cost: 40, requires: ["pa2_core"], description: "Principal (12 PE + 4 Sucatas). Implosão de aço: suga todos os inimigos a 20m para o centro (30 + 6d12 Dano).", dx: 60, dy: -180 },
    { id: "pa2_s11", label: "Implosão Lataria", tier: "support", cost: 25, requires: ["pa2_b6"], description: "Modificador. Sucatas do ambiente na atração aumentam o dano em +2d12 por objeto metálico.", dx: -20, dy: -70 },
    { id: "pa2_s12", label: "Núcleo Instável", tier: "support", cost: 25, requires: ["pa2_b6"], description: "Passiva. Inimigos puxados pela singularidade ficam Imobilizados e Silenciados por 1 rodada.", dx: -50, dy: -90 },
    { id: "pa2_b7", label: "Exoesqueleto Divino", tier: "base", cost: 40, requires: ["pa2_core"], description: "Completa (15 PE + 5 Sucatas). Veste armadura mecha celestial: RD 20 Fixo, Voo 30m e +4 Dados Físicos.", dx: 170, dy: 140 },
    { id: "pa2_s13", label: "Escudo Eletromagnético", tier: "support", cost: 25, requires: ["pa2_b7"], description: "Passiva. Projeta redoma de 5m que reflete 50% dos projéteis balísticos e feitiços arcanos.", dx: 80, dy: -45 },
    { id: "pa2_s14", label: "Propulsão Quântica", tier: "support", cost: 25, requires: ["pa2_b7"], description: "Bônus. Permite dar teleportes curtos de 15m como Ação de Movimento deixando rastro incendiário.", dx: 15, dy: -95 },
    { id: "pa2_b8", label: "Fábrica de Fantasmas", tier: "base", cost: 40, requires: ["pa2_core"], description: "Principal (10 PE + 3 Insights). Fabrica enxame de 10 Drones Assassinos autônomos que cobrem a arena.", dx: 40, dy: 220 },
    { id: "pa2_s15", label: "Enxame Drones", tier: "support", cost: 25, requires: ["pa2_b8"], description: "Passiva. Drones causam 20 Dano Fixo automático em cada inimigo que tentar conjurar feitiços.", dx: -85, dy: -40 },
    { id: "pa2_s16", label: "Produção Contínua", tier: "support", cost: 25, requires: ["pa2_b8"], description: "Modificador. Repõe 2 drones destruídos no início de cada rodada sem gastar PE.", dx: 0, dy: -95 },

    // RAMO 3: ARQUITETURA DO VAZIO
    { id: "pa2_b9", label: "Campo de Fissão", tier: "base", cost: 40, requires: ["pa2_core"], description: "Principal (10 PE + 4 Sucatas, 30m). Fenda atômica: 35 + 10d12 Dano de Radiação Irredutível em 15m.", dx: -80, dy: 200 },
    { id: "pa2_s17", label: "Radiação Residual", tier: "support", cost: 25, requires: ["pa2_s17"], description: "Passiva. Área do campo permanece contaminada: dá 15 Dano Fixo e 1 [C] a quem pisar por 3 rds.", dx: -85, dy: -55 },
    { id: "pa2_s18", label: "Reação em Cadeia", tier: "support", cost: 25, requires: ["pa2_b9"], description: "Modificador. Inimigo morto na fissão explode propagando o mesmo dano aos alvos adjacentes.", dx: 0, dy: -95 },
    { id: "pa2_b10", label: "A Desmaterialização", tier: "base", cost: 40, requires: ["pa2_core"], description: "Reação (8 PE + 2 Insights). Desfaz corpo em átomos ao sofrer dano: 0 Dano e remonta a 20m.", dx: -200, dy: 180 },
    { id: "pa2_s19", label: "Reconstrução Ponto", tier: "support", cost: 25, requires: ["pa2_b10"], description: "Modificador. Remontar o corpo restaura 30 PVs e concede 2 Sucatas Místicas instantaneamente.", dx: -85, dy: -55 },
    { id: "pa2_s20", label: "Evasão Molecular", tier: "support", cost: 25, requires: ["pa2_b10"], description: "Passiva. Atravessa superfícies sólidas e escudos do Boss enquanto estiver desmaterializado.", dx: 0, dy: -95 },
    { id: "pa2_b11", label: "Ponto de Ebulição", tier: "base", cost: 40, requires: ["pa2_core"], description: "Bônus (6 PE + 2 Sucatas). Eleva temperatura da matéria: derrete escudos e armaduras metálicas do Boss.", dx: -100, dy: 240 },
    { id: "pa2_s21", label: "Superaquecimento", tier: "support", cost: 25, requires: ["pa2_b11"], description: "Passiva. Inimigos vestindo placas metálicas sofrem 2d10 Fogo por turno e Desvantagem.", dx: -85, dy: -55 },
    { id: "pa2_s22", label: "Fusão de Núcleo", tier: "support", cost: 25, requires: ["pa2_b11"], description: "Modificador. Transforma metal derretido do Boss em lodo fervente (Imobilizado e -2 Dados).", dx: 0, dy: -95 },
    { id: "pa2_b12", label: "Arquitetura Abstrato", tier: "base", cost: 40, requires: ["pa2_core"], description: "Principal (12 PE + 3 Insights). Edita vetores do campo: inverte gravidade, desativa atrito e redireciona tiros.", dx: -10, dy: 225 },
    { id: "pa2_s23", label: "Geometria Sagrada", tier: "support", cost: 25, requires: ["pa2_b12"], description: "Passiva. Aliados no perímetro ganham +3 Dados em todas as rolagens ofensivas.", dx: -85, dy: -55 },
    { id: "pa2_s24", label: "Anulação da Inércia", tier: "support", cost: 25, requires: ["pa2_b12"], description: "Modificador. Disparos do grupo navegam sem perda de força, dobrando o alcance útil e ignorando cobertura.", dx: 0, dy: -95 }
  ]
};

const SEQ1: Sequence = {
  id: "s1-paragon",
  seqNum: 1,
  label: "O Iluminador / Paragon",
  focus: "Singularidade Lógica · Engenharia do Cosmos · Apagamento de Matéria",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "pa1_core", label: "O Paragon", tier: "core", cost: 0, requires: [], description: "Chassi Supremo: Depreciação de Conceitos e Singularidade Lógica. Nodos base 50 PA, Evoluções 30 PA.", dx: 0, dy: 0 },

    // RAMO 1: SINGULARIDADE LÓGICA
    { id: "pa1_b1", label: "Depreciação Conceitos", tier: "base", cost: 50, requires: ["pa1_core"], description: "Principal (15 PE + 5 Insights). Declara alvo 'Obsoleto': o cosmos deleta sua utilidade (0 RD, 0 Defesa, 0 Passivas).", dx: -220, dy: -140 },
    { id: "pa1_s1", label: "Obsoleto em Massa", tier: "support", cost: 30, requires: ["pa1_b1"], description: "Modificador. Aplica a depreciação a todos os lacaios e construções do Boss simultaneamente.", dx: -80, dy: -55 },
    { id: "pa1_s2", label: "Deletar Propriedade", tier: "support", cost: 30, requires: ["pa1_b1"], description: "Passiva. Apaga uma imunidade elemental do Boss permanentemente até o fim da campanha.", dx: -70, dy: 70 },
    { id: "pa1_b2", label: "Equação do Vazio", tier: "base", cost: 50, requires: ["pa1_core"], description: "Principal (20 PE + 6 Sucatas). Divide a matéria do Boss por zero: 50 + 15d12 Dano Entrópico Verdadeiro.", dx: -130, dy: -230 },
    { id: "pa1_s3", label: "Divisão por Zero", tier: "support", cost: 30, requires: ["pa1_b2"], description: "Modificador. Se o Boss sobreviver, fica banido de recuperar PE ou PVs pelas próximas 3 rodadas.", dx: -20, dy: -95 },
    { id: "pa1_s4", label: "Colapso Causal", tier: "support", cost: 30, requires: ["pa1_b2"], description: "Passiva. Apaga as ações de movimento do Boss no turno seguinte por vácuo gravitacional.", dx: -90, dy: -20 },
    { id: "pa1_b3", label: "Matriz do Criador", tier: "base", cost: 50, requires: ["pa1_core"], description: "Livre (10 PE + 4 Sucatas). Materializa qualquer objeto mundano, arma de guerra ou veículo instantaneamente.", dx: -10, dy: -225 },
    { id: "pa1_s5", label: "Materialização Inst.", tier: "support", cost: 30, requires: ["pa1_b3"], description: "Modificador. Forja canhão a vapor pesado e atira no mesmo turno com +4 Sucessos Garantidos.", dx: 0, dy: -90 },
    { id: "pa1_s6", label: "Réplica Perfeita", tier: "support", cost: 30, requires: ["pa1_b3"], description: "Passiva. Clona Artefato Selado de Grau 1 por 2 rodadas com 100% de sua eficácia original.", dx: -80, dy: -35 },
    { id: "pa1_b4", label: "Hack do Universo", tier: "base", cost: 50, requires: ["pa1_core"], description: "Reação (12 PE + 3 Insights). Sobrescreve as leis da física da sala (ex: Fogo vira Cura / Gravidade Zero).", dx: 120, dy: -210 },
    { id: "pa1_s7", label: "Sobrescrever Leis", tier: "support", cost: 30, requires: ["pa1_b4"], description: "Passiva. A lei hackeada beneficia unicamente a Party, punindo o Boss com o oposto da física.", dx: 80, dy: -35 },
    { id: "pa1_s8", label: "Veto Administrativo", tier: "support", cost: 30, requires: ["pa1_b4"], description: "Modificador. Veta a Ação Principal do Mestre no turno, cancelando o Ultimate do Boss no ar.", dx: 10, dy: -95 },

    // RAMO 2: ENGENHARIA DO COSMOS
    { id: "pa1_b5", label: "Estrela Artificial", tier: "base", cost: 50, requires: ["pa1_core"], description: "Completa (25 PE + 8 Sucatas). Evoca sol em miniatura na arena (20m): 40 + 12d12 Dano Radiante e Cegueira.", dx: 220, dy: -120 },
    { id: "pa1_s9", label: "Luz Aniquiladora", tier: "support", cost: 30, requires: ["pa1_b5"], description: "Passiva. Evapora Escudos Mágicos, Ilusões e Furtividade de todos os inimigos no campo.", dx: 85, dy: -45 },
    { id: "pa1_s10", label: "Gravidade Solar", tier: "support", cost: 30, requires: ["pa1_b5"], description: "Modificador. Atrai todos os inimigos para o centro incandescente da estrela com Força Mítica.", dx: 20, dy: -92 },
    { id: "pa1_b6", label: "Forja de Mundos", tier: "base", cost: 50, requires: ["pa1_core"], description: "Principal (15 PE + 5 Sucatas). Reestrutura topografia de 100m: cria fortalezas de diamante e trincheiras.", dx: 60, dy: -180 },
    { id: "pa1_s11", label: "Barreira Diamante", tier: "support", cost: 30, requires: ["pa1_b6"], description: "Passiva. Paredes de diamante possuem RD 30 Fixo e 200 PVs, absorvendo qualquer artilharia.", dx: -20, dy: -70 },
    { id: "pa1_s12", label: "Reestruturação Terreno", tier: "support", cost: 30, requires: ["pa1_b6"], description: "Modificador. Transforma o chão sob as botas do Boss em magma ou areia movediça sem testes.", dx: -50, dy: -90 },
    { id: "pa1_b7", label: "Canhão Termonuclear", tier: "base", cost: 50, requires: ["pa1_core"], description: "Completa (20 PE + 10 Sucatas). Monta ogiva e dispara feixe primordial: 60 + 15d12 Dano Misto (Fogo/Força).", dx: 170, dy: 140 },
    { id: "pa1_s13", label: "Feixe Primordial", tier: "support", cost: 30, requires: ["pa1_b7"], description: "Passiva. O disparo perfura a arena inteira e ignora 100% da absorção de armadura do Boss.", dx: 80, dy: -45 },
    { id: "pa1_s14", label: "Pulso Entrópico", tier: "support", cost: 30, requires: ["pa1_b7"], description: "Modificador. Onda de choque empurra o Boss 30 metros e o deixa na Condição Atordoado por 2 rds.", dx: 15, dy: -95 },
    { id: "pa1_b8", label: "Exército Autônomo", tier: "base", cost: 50, requires: ["pa1_core"], description: "Completa (15 PE + 6 Sucatas). Invoca legião de 50 Autômatos de Combate de elite com armas de plasma.", dx: 40, dy: 220 },
    { id: "pa1_s15", label: "Enxame Infinito", tier: "support", cost: 30, requires: ["pa1_b8"], description: "Passiva. Autômatos atacam em massa causando 40 Dano Fixo automático por rodada no Boss.", dx: -85, dy: -40 },
    { id: "pa1_s16", label: "Autocopia", tier: "support", cost: 30, requires: ["pa1_b8"], description: "Modificador. Autômatos destruídos se remontam instantaneamente usando os metais da arena.", dx: 0, dy: -95 },

    // RAMO 3: APAGAMENTO DE MATÉRIA
    { id: "pa1_b9", label: "Fendagem de Átomos", tier: "base", cost: 50, requires: ["pa1_core"], description: "Principal (18 PE + 5 Sucatas). Ficiona átomos da carne do Boss: 45 + 10d12 Dano Físico/Mágico Agravado.", dx: -80, dy: 200 },
    { id: "pa1_s17", label: "Detonação Molecular", tier: "support", cost: 30, requires: ["pa1_s17"], description: "Passiva. A carne do Boss entra em desintegração contínua: sofre 20 Dano Verdadeiro por turno.", dx: -85, dy: -55 },
    { id: "pa1_s18", label: "Vácuo Absoluto I", tier: "support", cost: 30, requires: ["pa1_b9"], description: "Modificador. A fissão remove o ar no raio de 30m, congelando e sufocando os lacaios hostis.", dx: 0, dy: -95 },
    { id: "pa1_b10", label: "Reset Causal", tier: "base", cost: 50, requires: ["pa1_core"], description: "Reação (15 PE + 4 Insights). Reseta o estado físico do Boss para seu 'Estado Humano Original' (perde buffs e metamorfose).", dx: -200, dy: 180 },
    { id: "pa1_s19", label: "Estado Inicial", tier: "support", cost: 30, requires: ["pa1_b10"], description: "Modificador. Restaura 100% do PE da Party e remove todas as Marcas de Corrupção acumuladas.", dx: -85, dy: -55 },
    { id: "pa1_s20", label: "Purga de Corrupção", tier: "support", cost: 30, requires: ["pa1_b10"], description: "Passiva. Erradica maldições e mutações permanentes dos membros da equipe instantaneamente.", dx: 0, dy: -95 },
    { id: "pa1_b11", label: "Transmutação Absoluta", tier: "base", cost: 50, requires: ["pa1_core"], description: "Principal (12 PE + 4 Sucatas). Transmuta feitiço ou projétil do Boss em chuva de pétalas ou água inofensiva.", dx: -100, dy: 240 },
    { id: "pa1_s21", label: "Chumbo em Luz", tier: "support", cost: 30, requires: ["pa1_b11"], description: "Passiva. Converter feitiço hostil restaura 20 PE para todos os magos do seu esquadrão.", dx: -85, dy: -55 },
    { id: "pa1_s22", label: "Alteração Elemental", tier: "support", cost: 30, requires: ["pa1_b11"], description: "Modificador. Muda o elemento dos ataques da Party para o exato elemento de vulnerabilidade do Boss.", dx: 0, dy: -95 },
    { id: "pa1_b12", label: "Arquitetura Suprema", tier: "base", cost: 50, requires: ["pa1_core"], description: "Principal (20 PE + 8 Sucatas). Constrói Domínio Tecnológico de 100m imune a interferências arcanas de Deuses.", dx: -10, dy: 225 },
    { id: "pa1_s23", label: "Fortaleza Inexpugnável", tier: "support", cost: 30, requires: ["pa1_s23"], description: "Passiva. A Party no domínio absorve 50% menos Dano de qualquer fonte mítica ou elemental.", dx: -85, dy: -55 },
    { id: "pa1_s24", label: "Domínio Tecnológico", tier: "support", cost: 30, requires: ["pa1_b12"], description: "Modificador. Todas as armas e autômatos do Paragon operam com Potência Líquida e Dano Dobrados.", dx: 0, dy: -95 }
  ]
};

export const PARAGON_PATH: Path = {
  id: "paragon",
  label: "Caminho do Paragon",
  god: "Demon of Knowledge",
  description: "O caminho da criação, da lógica absoluta e da engenharia arcana.",
  color: "#3b82f6",
  dimColor: "rgba(59, 130, 246, 0.2)",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    { id: "kpa-key1", label: "LINHA DE MONTAGEM", cost: 20, requires: ["pa9-r1-1", "pa9-r1-2"], description: "Pode usar habilidades de Sucata (NW) como Ação Livre uma vez por turno." },
    { id: "kpa-key2", label: "PALÁCIO DE CRISTAL", cost: 20, requires: ["pa9-r2-1", "pa9-r2-2"], description: "Imunidade a Amnésia e leitura mental; retaliação mental de 2d6 SAN no invasor." },
    { id: "kpa-key3", label: "DÁDIVA DO INVENTOR", cost: 20, requires: ["pa9-r3-1", "pa9-r3-2"], description: "Manutenção Perfeita p/ grupo atravez de Descanso Longo: Vantagem no 1º tiro do dia." },

    { id: "kpa-key4", label: "PRESERVAÇÃO", cost: 20, requires: ["pa8-r1-1", "pa8-r1-2"], description: "1x/Sessão: Sobrevive com 1 PV se reduzido a 0 por armadilha ou dano ambiental." },
    { id: "kpa-key5", label: "OCULTISTA TRINCHEIRA", cost: 20, requires: ["pa8-r3-1", "pa8-r2-2"], description: "Reação tática p/ dissipar feitiço inimigo via aterramento material (sucata)." },
    { id: "kpa-key6", label: "FÚRIA DO SAQUEADOR", cost: 20, requires: ["pa8-r4-1", "pa8-r4-2"], description: "Saque e troca de armas sem custo. +3 dados se atacar com arma diferente do turno anterior." },
    { id: "kpa-key7", label: "ERUDITO DE COMBATE", cost: 20, requires: ["pa8-r2-1", "pa9-r2-2"], description: "Lógica informa ataque: ignorar defesa vira Sucesso Crítico automático no Ponto Ruptura." },
    { id: "kpa-key8", label: "MESTRE DA TUMBA", cost: 20, requires: ["pa8-r4-2", "pa9-r1-2"], description: "Pode reinstalar armadilha desativada no meio do campo como Ação Padrão." },
    { id: "kpa-key9", label: "CÓDIGO DA RUÍNA", cost: 20, requires: ["pa8-r3-1", "pa9-r2-1"], description: "1x/Sessão: Realiza ritual mágico memorizado como Ação Livre via espiritualidade/pólvora." },

    { id: "kpa-key10", label: "BURLADOR MALDIÇÕES", cost: 20, requires: ["pa7-r1-1"], description: "Leva +1 Artefato Selado s/ sobrecarga; pode recalibrar fardos de itens via manutenção." },
    { id: "kpa-key11", label: "AUTÓPSIA DE CAMPO", cost: 20, requires: ["pa7-r2-1"], description: "Alvo vira 'Obsoleto': todos aliados ganham Vantagem e ignoram 50% de resistência dele." },
    { id: "kpa-key12", label: "CORRETOR DE PODER", cost: 20, requires: ["pa7-r3-1", "pa7-r1-1"], description: "Reação p/ 'Taxar' magia inimiga: cancela o buff/cura dele e aplica em si mesmo." },

    // SEQ 5: O ASTRÔNOMO
    { id: "kpa-key16", label: "O MOTOR DE PROBABILIDADE INFINITA", cost: 40, requires: ["pa6-r2-1", "pa5-r3-2"], description: "Ação Completa: Força um evento de chance quase zero (milagre estatístico). Esgota o usuário pelo combate. Custo: 5 Sucatas + 4 PE." },
    { id: "kpa-key17", label: "A REALIDADE PERSONALIZADA", cost: 40, requires: ["pa_core_5", "pa6-r2-2"], description: "Cria zona de física anômala de 15m por 10 rodadas (ex: Fricção Zero, Combustão Inversa ou Vetores Aleatórios). Custo: 8 PE." },
    { id: "kpa-key18", label: "O LADRÃO DE ESTRELAS", cost: 40, requires: ["pa_core_6", "pa5-r2-1"], description: "Ritual de 1 semana em evento astronômico para forjar Artefato Selado Grau 2 permanente. Requer teste de Razão+Ocultismo (DT 5)." },

    // SEQ 4: O SEMIDEUS DAS MÁQUINAS (ALQUIMISTA)
    { id: "kpa-key19", label: "A FILOSOFIA NA PEDRA", cost: 40, requires: ["pa4-r1-1", "pa4-r3-1"], description: "1x por grande arco de história (Campanha de Jogo), você adquire a habilidade restrita, perigosa e mítica de realizar uma criação, transmutação massiva ou ressurreição mecânica de escala cosmicamente impossível para o seu nível (Ex: construir um canhão de guerra funcional e letal a partir do nada em 2 segundos de combate; conjurar um Golem perfeito de nível Anjo (Seq. 2); regenerar instantaneamente todo o dano letal sofrido por você e seu grupo inteiro que estava à beira da morte; ou usar Alquimia da Desconstrução para pulverizar definitivamente um Artefato Selado de Grau 1 inviolável que atormentava a nação).\n• O Preço de Sangue (O Ritual do Sacrifício): Você deve sacrificar física ou existencialmente algo de valor cósmico igual ou superior à criação. Pode sacrificar um Artefato Selado raríssimo/ancestral, ou a Vida, alma e memória de uma de suas 'Âncoras' Narrativas humanas.\n• O Resultado Mecânico: O milagre é garantido com Sucesso Crítico Automático. Exige um teste de Vontade massivo para não cair em Perda de Controle ou Frenesi homicida." },
    { id: "kpa-key20", label: "O DEUS NA MÁQUINA", cost: 40, requires: ["pa4-r1-2", "pa4-r2-1"], description: "Ação: Ação Completa | Custo: 6 PE + 4 Sucatas Místicas Brutas\nDesmonta golem/exoesqueleto ativo no campo e o anexa ciberneticamente a si mesmo, fundindo os chassis:\n• Tanque Absoluto: Ganha todos os PVs atuais do Golem como PVs Temporários maciços e irredutíveis.\n• Arsenal Completo: Ganha atributos físicos e habilidades mágicas/de dano daquele golem (ex: braços-espada, blindagem espessa, etc).\n• Instabilidade (Preço): No final da cena, fusão se desfaz, sofre 2d10 de Dano de Força e Sangramento severo inevitável. Golem inerte precisará ser refeito do zero." },
    { id: "kpa-key13", label: "O ARSENAL AMBULANTE", cost: 40, requires: ["pa_core_4", "pa9-r3-1", "pa6-r2-1"], description: "• Sobrecarga Oculta: Ignora penalidades e Danos Psíquicos de 'Conflito de Itens'. Pode carregar, vestir ou empunhar até 3 Artefatos Selados ou Itens Místicos (Grau 2 ou 3) simultaneamente sem interferências ou dano à alma/sanidade.\n• Ação Dinâmica: Como Ação Livre (1x/turno), saca, guarda, troca de armas complexas, ou ativa/desativa módulos pesados de Rigging de Campo e Exoesqueleto instantaneamente." },
    { id: "kpa-key14", label: "A FORJA SOMBRIA REFINADA", cost: 40, requires: ["pa_core_4", "pa8-r4-2", "pa6-r3-2"], description: "Ritual Longo | Custo: 10 Sucatas Místicas Brutas + 5 PA (Permanentes). Ao forjar um Artefato Selado a partir da extração da Característica de um monstro morto da Seq 7 ou 6:\n• Vantagem Bruta: O item nasce como Grau 3 na escala de perigo, mas possui atributos físicos, potência e dano equivalentes a um Grau 2.\n• Refinamento: Você dita o Gatilho e as regras exatas da Maldição do item (ex: 'só queima a mão do usuário sob luz solar direta'). O item se torna altamente confiável e seguro." },
    { id: "kpa-key15", label: "O COLAPSO DA ENGENHARIA", cost: 40, requires: ["pa_core_4", "pa9-r1-1", "pa6-r1-2"], description: "Ação Principal (1x/combate) | Custo: 5 PE + 3 Sucatas Místicas Brutas. Foca em inimigo blindado, golem colossal, autômato ou Artefato Grau 1. Alvo testa Vigor (d6) + Autocontrole (d10) contra sua Razão (d10) + Engenharia/Ocultismo (d10) (DT 5 - Mítico).\n• Sucesso: Toda a Armadura física (Absorção/RD) do alvo é reduzida a ZERO permanentemente pelo restante do combate. Qualquer arma branca de elite, escopeta, canhão a vapor ou armadura avançada que o inimigo vista entra em colapso e se despedaça em fragmentos inúteis." },

    // SEQ 3: O ERUDITO ARCANO
    { id: "kpa-key21", label: "MOTOR PROBABILIDADE INFINITA", cost: 40,
      requires: ["pa3_b5", "pa6-r2-1"],
      description: "Ação Completa (15 PE + 10 Sucatas, 3 rds). Máquina de Controle de Destino: toda rolagem de aliado que falhar ou gerar [C] é rerrolada automaticamente." },
    { id: "kpa-key22", label: "A TELA AZUL DE AKASHA", cost: 40,
      requires: ["pa3_b12", "pa3_b6"],
      description: "Ação Completa (12 PE + 5 Sucatas). Corrompe e deleta a Habilidade Suprema/Ultimate do Boss permanentemente do arsenal dele." },
    { id: "kpa-key23", label: "INVERSÃO DA TERMODINÂMICA", cost: 40,
      requires: ["pa3_b2", "pa3_b4"],
      description: "Reação (Todos PE). Diante de AoE letal/TPK, inverte polaridade: dano místico do Boss é convertido em Cura Absoluta de PVs para toda a Party." },
    { id: "kpa-key24", label: "FORJA CÓPIAS CELESTIAIS", cost: 40,
      requires: ["pa3_b10", "pa3_b9"],
      description: "Principal (10 PE + 4 Sucatas). Clona arma arcana de aliado e chove réplicas nos céus: 15d12 Dano Híbrido ignorando bloqueios e escudos." },
    { id: "kpa-key25", label: "O BACKUP ONCOLÓGICO", cost: 40,
      requires: ["pa3_b11", "pa3_b8"],
      description: "Reação TPK 1x/campanha (Todas Sucatas + Todo PE). Zipa o grupo em cristal de dados e descompacta no próximo turno com 50% HP e 0 [C]." },
    { id: "kpa-key26", label: "A DESCONSTRUÇÃO DE DEUS", cost: 40,
      requires: ["pa3_b1", "pa3_b3"],
      description: "Ação Completa (20 PE + 6 Sucatas). Anula Forma Mítica/Fase 2 do Boss, revertendo-o a humanoide e causando 20d12 Dano Entrópico Irredutível." },

    // SEQ 2: O MAGÍSTER DO CONHECIMENTO
    { id: "kpa-key27", label: "O RESTART DO SISTEMA", cost: 50,
      requires: ["pa2_b4", "pa2_b8"],
      description: "Reação TPK 1x/campanha (Todas Sucatas). Reinicia rodada com a Party 100% restaurada em HP/PE e dá exoesqueleto de +3 d12 a todos." },
    { id: "kpa-key28", label: "A SINFONIA DO BIG BANG", cost: 50,
      requires: ["pa2_b6", "pa3_b5"],
      description: "Principal (20 PE + 5 Insights). Ocorre criação cósmica: 15d12 Psíquico/Sônico e Mestre fica banido de usar d12 Arcano no Boss." },
    { id: "kpa-key29", label: "SINGULARIDADE DE SILÍCIO", cost: 50,
      requires: ["pa2_b5", "pa2_b7"],
      description: "Principal (15 PE + 8 Sucatas). Transmuta o corpo em autômato imortal por 3 rds: RD 30, imunidade a debuffs e 20 Dano Verdadeiro ao tocar inimigos." },
    { id: "kpa-key30", label: "CAMPO DE FISSÃO ATÔMICA", cost: 50,
      requires: ["pa2_b9", "pa2_b11"],
      description: "Completa (18 PE + 5 Sucatas). Detona reactor atômico em 30m: 40 + 12d12 Radiação e reduz armadura/RD de todos os inimigos a 0." },
    { id: "kpa-key31", label: "PROTOCOLO SEGURANÇA MÁXIMA", cost: 50,
      requires: ["pa2_b1", "pa2_b3"],
      description: "Reação (10 PE + 3 Insights). Tranca mentes e equipamentos aliados em firewall inexpugnável por 2 rds: imunidade a maldições e roubo mágico." },
    { id: "kpa-key32", label: "DESINTEGRAÇÃO DE CONCEITOS", cost: 50,
      requires: ["pa2_b10", "pa2_b12"],
      description: "Principal (15 PE + 4 Sucatas). Apaga um conceito físico da arena (ex: Fricção ou Massa): Boss desaba incapaz de atacar por 2 rodadas." },

    // SEQ 1: O ILUMINADOR / PARAGON
    { id: "kpa-key33", label: "SINGULARIDADE DIVINA", cost: 50,
      requires: ["pa1_b1", "pa1_b4"],
      description: "Principal (20 PE + 10 Sucatas). Declara o Boss 'Obsoleto': apaga 100% de suas defesas, imunidades e passivas até o fim do combate." },
    { id: "kpa-key34", label: "BIG BANG ARTIFICIAL", cost: 50,
      requires: ["pa1_b5", "pa1_b7"],
      description: "Completa (30 PE + Todas Sucatas). Colapso estelar na arena: 60 + 20d12 Dano Misto de Aniquilação que ignora todas as resistências." },
    { id: "kpa-key35", label: "DELEÇÃO DA EXISTÊNCIA", cost: 50,
      requires: ["pa1_b2", "pa1_b9"],
      description: "Reação (25 PE + 5 Insights). Apaga magia ou ataque do Boss no éter (0 Dano) e reflete 50 Dano Verdadeiro no conjurador." },
    { id: "kpa-key36", label: "O RESET DO UNIVERSO", cost: 50,
      requires: ["pa1_b10", "pa1_b3"],
      description: "Reação TPK 1x/campanha. Reseta a arena para o Turno 1: restaura a Party a 100% HP/PE e expurga todas as Mutações e Corrupção." },
    { id: "kpa-key37", label: "A MATRIZ DE DEUS", cost: 50,
      requires: ["pa1_b3", "pa1_b6"],
      description: "Livre. Materializa qualquer Artefato Selado de Grau 1 ou máquina de guerralendária por 3 rodadas sem fardos ou custos de sanidade." },
    { id: "kpa-key38", label: "A FORJA DO APOCALIPSE", cost: 50,
      requires: ["pa1_b8", "pa1_b12"],
      description: "Completa (20 PE + 8 Sucatas). Fabrica Fortaleza Tecnológica de 100m que imuniza a Party a 50% de dano e dobra o dano de todas as máquinas." }
  ]
};

import type { Creature } from './bestiary_terrestrial'

export const SPIRIT_BESTIARY: Creature[] = [
  {
    id: 'banshee-terror',
    name: 'Banshee do Terror',
    short: 'Aparição que devora sanidade com um grito penetrante.',
    threat: 'Alto',
    description: 'Espírito errante que assombra locais de tragédia; seu grito fere a mente e dá fome por almas.',
    habitat: 'Ruínas antigas, cemitérios e locais de morte violenta.',
    tactics: 'Fica oculta, depois emite um grito que penaliza Vontade e causa pânico.',
    attributes: { physical: { strength: 0, dexterity: 5, vigor: 2 }, mental: { intelligence: 3, perception: 6, will: 7 }, spiritual: { spirituality: 6 }, vitality: 50, defense: 8 },
    abilities: [
      { name: 'Grito Penetrante', type: 'action', description: 'Alcance: 30m. Vontade DT4 para evitar pânico e perda de sanidade.' },
      { name: 'Passar pela Parede', type: 'movement', description: 'Move-se através de superfícies sólidas.' }
    ],
    harvest: []
  },
  {
    id: 'spirit-luxuria',
    name: 'Espírito da Luxúria',
    short: 'Entidade que corrompe desejos e manipula afetos.',
    threat: 'Médio',
    description: 'Assombra corações e tenta personagens, reduzindo discernimento e vontade.',
    habitat: 'Locais de tentação: teatros abandonados, bordéis em ruínas.',
    tactics: 'Usa sedução e ilusões para isolar e dividir grupos.',
    attributes: { physical: { strength: 1, dexterity: 4, vigor: 2 }, mental: { intelligence: 4, perception: 5, will: 5 }, vitality: 30, defense: 5 },
    abilities: [
      { name: 'Sussurros da Luxúria', type: 'action', description: 'Afeta Manipulação e causa penalidades em testes sociais; Vontade DT3 para resistir.' }
    ],
    harvest: []
  },
  {
    id: 'abscessed-hand',
    name: 'Mão Abscedida',
    short: 'Um fragmento de morte: vingança que percorre sonhos e carne.',
    threat: 'Alto',
    description: 'Um fragmento enviado por uma entidade distante. Aparece de repente como uma mão gangrenada, imaterial e indestrutível, destinada a quebrar o pescoço de alvos designados.',
    habitat: 'Manifesta-se onde quer que sua lista de alvos aponte; ignora barreiras físicas.',
    tactics: 'Teleporta-se ao lado do alvo, executa seu Aperto da Morte Súbita e desaparece, repetindo até completar sua tarefa.',
    attributes: { physical: { strength: 8, dexterity: 10, vigor: 0 }, mental: { intelligence: 0, perception: 0, will: 0 }, spiritual: { spirituality: 0 }, vitality: 0, defense: 99 },
    abilities: [
      { name: 'Imparável e Imaterial', type: 'passive', description: 'Imune a todo dano físico, espiritual e sagrado. Não pode ser destruída por meios normais.' },
      { name: 'Teleporte do Assassino', type: 'special', description: 'Move-se instantaneamente para qualquer ponto adjacente ao seu alvo atual.' },
      { name: 'Aperto da Morte Súbita', type: 'action', description: 'Teste disputado: Espiritualidade (Mão) 13 dados vs Espiritualidade do alvo. Falha = morte instantânea (pescoço quebrado). A mão desaparece e reaparce junto ao próximo alvo.' }
    ],
    harvest: []
  },
  {
    id: 'bass-demon-flower',
    name: 'Flor Demoníaca do Abismo',
    short: 'Vinhas negras que brotam flores vermelhas e sugam sono e vontade.',
    threat: 'Baixo a Médio',
    description: 'Planta parasita do Abismo; libera pólen que induz sono sobrenatural enquanto as raízes conectam-se às memórias da vítima.',
    habitat: 'Locais onde o Véu enfraquece, portais e covis de cultistas.',
    tactics: 'Cria uma área perigosa: o pólen adormece alvos e as vinhas prendem quem se aproxima.',
    attributes: { physical: { strength: 5, dexterity: 4, vigor: 4 }, mental: { intelligence: 2, perception: 4, will: 4 }, spiritual: { spirituality: 4 }, vitality: 50, defense: 6 },
    abilities: [
      { name: 'Aura Soporífera', type: 'passive', description: '20m: Entrar exige teste de Vontade (DT2, 2 sucessos) ou sofre -2 em Raciocínio e Percepção.' },
      { name: 'Pólen do Sono Eterno', type: 'action', description: 'Todos na Aura fazem teste de Vigor (3 sucessos). Falha = sono profundo (horas); acordar exige dano físico significativo ou intervenção espiritual.' },
      { name: 'Vinhas Agarradoras', type: 'reaction', description: 'Se a flor central for atacada, as vinhas atacam (8 dados) e podem agarrar e puxar o inimigo para o centro.' }
    ],
    harvest: [
      { id: 'bulbo-sono-profundo', name: 'Bulbo de Sono Profundo', type: 'catalyst', forge: { slot: 'catalyst', instabilityPct: 15, minigameEffect: 'Letargia: minigames ficam 50% mais lentos, mas com lag de entrada (input lag).', description: 'Cria granadas de fumaça soporífera ou munição que faz o alvo dormir se falhar no teste de Vigor.' }, notes: 'Catalisador (Sintonizante/Orgânico). Teste: Inteligência + Ofícios(Alquimia/Herbalismo) DT3 para colher. Sucesso: 1 Bulbo. Falha: inala pólen e pode cair em sono por 24h.' },
      { id: 'petala-sanguinea', name: 'Pétala Sanguínea', type: 'spiritual', forge: { slot: 'spiritual', instabilityPct: 20, minigameEffect: 'Aura de Desconforto: batida de coração lenta e brilho vermelho na interface.', description: 'Concede [Drenar Vontade]: acerto crítico drena 1 Ponto de Vontade do alvo para o usuário.' }, notes: 'Material Espiritual (Volátil). 1d6 Pétalas por extração bem-sucedida. Usos: letargia na forja; confere [Drenar Vontade] em armas ao ser forjada.' }
    ]
  },
  {
    id: 'ancient-wraith',
    name: 'Aparição Antiga',
    short: 'Memória de dor ligada a um objeto amaldiçoado.',
    threat: 'Médio',
    description: 'Um Beyonder cuja morte e apego criaram um fantasma ancorado a um artefato importante; extrai força do item e repete seus últimos momentos.',
    habitat: 'Próximo ao objeto âncora — armas, diários, anéis de valor sentimental.',
    tactics: 'Mantém-se perto do artefato; usa gritos e toques espectrais para controlar e ferir quem tenta tomar o item.',
    attributes: { physical: { strength: 0, dexterity: 5, vigor: 5 }, mental: { intelligence: 4, perception: 5, will: 6 }, spiritual: { spirituality: 5 }, vitality: 60, defense: 8 },
    abilities: [
      { name: 'Incorpóreo', type: 'passive', description: 'Imune a dano físico não-mágico; vulnerável a prata, sol, fogo e ataques espirituais/sagrados.' },
      { name: 'Ancorado a um Objeto', type: 'passive', description: 'Não pode afastar-se mais de 50m do item. Dano ao item reflete em dobro na Vitalidade da Aparição. Destruir o item bane a aparição.' },
      { name: 'Toque Congelante', type: 'action', description: 'Ataque: Espiritualidade + Vontade. Dano: 2d6 (frio, ataca a mente). Pode causar condição Congelado por 1 turno.' },
      { name: 'Lamento da Dor', type: 'action', description: 'Ao usar: todos na área testam Vontade (DT2). Falha: 1d6 dano de Sanidade e medo por 1d4 turnos.' }
    ],
    harvest: [
      { id: 'artefato-amaldicoado-purificado', name: 'Artefato Amaldiçoado Purificado', type: 'base', forge: { slot: 'base', minigameEffect: 'Eco do Passado: fase de Sintonia Rúnica com runas antigas desconhecidas.', description: 'Base para poção de Escriba. Em armas concede a propriedade [espectral], permitindo ferir seres incorpóreos.' }, notes: 'Base (Conceitual). Teste: Inteligência + Ocultismo DT2 após destruir o item. Sucesso = artefato purificado + Pó Espectral.' },
      { id: 'po-espectral', name: 'Pó Espectral', type: 'spiritual', forge: { slot: 'spiritual', description: 'Material espiritual usado em forja para conceder propriedade [espectral] a armas.' }, notes: 'Material espiritual usado em forja para conceder propriedade [espectral] a armas.' }
    ]
  },
  {
    id: 'chen-tu',
    name: 'Sombra Blindada (Chen Tu)',
    short: 'Armadura senciente forjada de rostos agonizantes.',
    threat: 'Alto',
    description: 'Uma armadura samurai que aprisiona centenas de almas; cada placa é um rosto em agonia e a armadura emite uma Aura da Agonia que drena vontade e resistência.',
    habitat: 'Templos profanados, campos de batalha antigos ou forjas rituais do Continente Ocidental.',
    tactics: 'Avança como uma parede, usando aura para desgastar o grupo e atacar o mais fraco com golpes poderosos.',
    attributes: { physical: { strength: 7, dexterity: 5, vigor: 8 }, mental: { intelligence: 4, perception: 4, will: 8 }, spiritual: { spirituality: 6 }, vitality: 90, defense: 8, absorption: 10 },
    abilities: [
      { name: 'Aura da Agonia', type: 'aura', description: '15m: início do turno exige teste de Vontade (3 sucessos) ou sofre 1d4 de Vontade temporária e Fadiga (-1 dado em testes físicos). Efeito cumulativo.' },
      { name: 'Lâmina das Almas Torturadas', type: 'action', description: 'Conjura uma katana de sombras. Ataque base: 12 dados. Dano: 2d8 + sucessos líquidos (corte/frio).' },
      { name: 'Reação da Legião', type: 'reaction', description: 'Uma vez por turno, um rosto pode interceptar: atacante faz teste de Vontade (DT2) ou seu ataque causa metade do dano.' },
      { name: 'Vulnerabilidade Conceitual', type: 'passive', description: 'Poderes que inspiram paz/calma suprimem a Aura e reduzem Absorção pela metade.' },
    ],
    harvest: [
      { id: 'escama-rosto-agonizante', name: 'Escama de Rosto Agonizante', type: 'metal', forge: { slot: 'base', instabilityPct: 25, minigameEffect: 'Coro de Lamentos: coro de gritos aumenta com erros; 3 erros exige teste de Vontade.', description: 'Armaduras: [Reação da Legião]. Maldição: sussurros constantes e -1 em testes contra medo.' }, notes: 'Metal espiritual. Teste: Inteligência + Ofícios(Forja) DT5 para desmontar com segurança. Sucesso: 1d6+1 Escamas.' }
    ]
  },
  {
    id: 'evil-spirit',
    name: 'Espírito Maligno',
    short: 'Eco psíquico de um Semideus morto, fome pura em forma etérea.',
    threat: 'Alto',
    description: 'Sombra psíquica deixada por um Semideus morto, dominada por obsessão e fome de almas. Territorial, ancorado a local de morte ou objeto de obsessão.',
    habitat: 'Locais de morte violenta ou obsessão intensa; ancorado a tragédia pessoal.',
    tactics: 'Usa aura de desespero para enfraquecer, arremessa objetos telecineticamente, tenta possessão quando enfraquecido.',
    attributes: { physical: { strength: 6, dexterity: 5, vigor: 6 }, mental: { intelligence: 0, perception: 0, will: 8 }, spiritual: { spirituality: 7 }, vitality: 80, defense: 8 },
    abilities: [
      { name: 'Incorpóreo', type: 'passive', description: 'Imune a dano físico não-mágico; vulnerável a prata, sol, fogo e sagrado.' },
      { name: 'Aura de Desespero', type: 'aura', description: '20m: impede gasto de Pontos de Vontade para aprimorar rolagens.' },
      { name: 'Toque da Perdição', type: 'action', description: 'Ataque: Espiritualidade + Vontade. Dano: 3d8 direto à Vitalidade + perda de 1 Ponto de Vontade.' },
      { name: 'Arremesso Telecinético', type: 'action', description: 'Força 6 + 10 dados contra Destreza ou Força.' },
      { name: 'Possessão', type: 'legendary', description: 'Disputado Espiritualidade vs Vontade + Espiritualidade. Controle por 1d4 turnos; expelir exige teste similar por turno.' }
    ],
    harvest: [
      { id: 'cristal-de-rancor', name: 'Cristal de Rancor', type: 'spiritual', forge: { slot: 'spiritual', instabilityPct: 30, description: 'Armas ganham a propriedade [vingativo] (+1d8 de dano contra quem lhe causou dano no turno anterior).' }, notes: 'Espiritual (Catalisador/Volátil). Teste: Inteligência + Ocultismo DT4. Sucesso: 1 Cristal. Falha: 2d6 dano Corrupção.' }
    ]
  },
  {
    id: 'fantasy-face',
    name: 'Rosto da Fantasia',
    short: 'Máscara teatral que reescreve a realidade em pequena escala.',
    threat: 'Variável',
    description: 'Criatura do Mundo Espiritual que personifica ficção e narrativa; reescreve realidade com tropos literários.',
    habitat: 'Eventos dramáticos, locais com forte conexão a histórias.',
    tactics: 'Usa Garrafa da Ficção para impor clichês narrativos, tornando situações caóticas ou irônicas.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 0 }, mental: { intelligence: 6, perception: 0, will: 0 }, spiritual: { spirituality: 6 }, vitality: 30, defense: 99 },
    abilities: [
      { name: 'Entidade Narrativa', type: 'passive', description: 'Imune a ataques diretos; derrotar exige lógica narrativa ou Deus ex Machina.' },
      { name: 'Garrafa da Ficção', type: 'legendary', description: 'Impor clichê: Monólogo Vilão, Bala Perdida, Plot Twist, Não Era o Verdadeiro.' }
    ],
    harvest: [
      { id: 'fragmento-de-narrativa', name: 'Fragmento de Narrativa', type: 'spiritual', forge: { slot: 'spiritual', description: 'Cria itens que contam histórias (ex: arma força confissão de segredos ou escudo reescreve ataque falho como acerto em inimigo).' }, notes: 'Conceitual (Sintonizante). Teste: Raciocínio + Diplomacia(Performance) DT4. Sucesso: 1 Fragmento.' }
    ]
  },
  {
    id: 'goddess-of-the-lake',
    name: 'Deusa do Lago',
    short: 'Espírito territorial de um lago, ciumenta de sua paz.',
    threat: 'Alto',
    description: 'Consciência espiritual de um lago antigo; perturbações são vistas como violações.',
    habitat: 'Lagos antigos, tranquilos e envoltos em névoa.',
    tactics: 'Usa Canção do Afogamento para induzir sono pacífico; Tentáculos de Névoa para agarrar; Purificar o Domínio como reação.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 0 }, mental: { intelligence: 0, perception: 0, will: 0 }, spiritual: { spirituality: 7 }, vitality: 0, defense: 99 },
    abilities: [
      { name: 'Domínio do Lago', type: 'passive', description: 'Controle absoluto sobre água, névoa, plantas; palavra é lei.' },
      { name: 'Canção do Afogamento', type: 'action', description: 'Vontade DT3: falha = desejo de se afogar voluntariamente.' },
      { name: 'Tentáculos de Névoa', type: 'action', description: 'Agarrar: 10 dados vs Destreza ou Força.' },
      { name: 'Purificar o Domínio', type: 'legendary', description: 'Expulsa invasores inconscientes para margem.' }
    ],
    harvest: [
      { id: 'lagrima-da-deusa-do-lago', name: 'Lágrima da Deusa do Lago', type: 'catalyst', forge: { slot: 'catalyst', description: 'Adiciona a propriedade [Tranquilidade]. Em consumíveis cura sanidade. Em armaduras acalma emoções e encerra frenesis.' }, notes: 'Catalisador (Sintonizante). Teste: Inteligência + Ocultismo DT5. Sucesso: 1 Lágrima.' }
    ]
  },
  {
    id: 'harpy',
    name: 'Harpia',
    short: 'Predador dos sonhos, gritos que arrastam mente para pesadelos.',
    threat: 'Médio',
    description: 'Criatura do Mundo Espiritual atraída por sofrimento mental; gritos induzem sono febril ou despertam de sonhos dolorosamente.',
    habitat: 'Locais de sofrimento mental, cruzando para plano físico.',
    tactics: 'Sobrevoa, usa Grito do Pesadelo para incapacitar; evita combate direto.',
    attributes: { physical: { strength: 2, dexterity: 5, vigor: 3 }, mental: { intelligence: 2, perception: 4, will: 5 }, spiritual: { spirituality: 5 }, vitality: 35, defense: 7 },
    abilities: [
      { name: 'Grito do Pesadelo', type: 'action', description: '20m, Vontade DT2: falha = sono + 1d6 Sanidade.' },
      { name: 'Grito do Despertar', type: 'action', description: 'Alvos dormindo/transe: despertam + 1d4 dano Vontade.' },
      { name: 'Garras', type: 'action', description: '8 dados (Destreza + Briga). Dano: 1d4 + sucessos líquidos.' }
    ],
    harvest: [
      { id: 'laringe-de-harpia', name: 'Laringe de Harpia', type: 'catalyst', forge: { slot: 'catalyst', minigameEffect: 'Dissonância Auditiva: sons agudos impõem -1 dado em testes do minigame.', description: 'Adiciona propriedade [Ressonância Onírica] para controlar e curar transe/sono.' }, notes: 'Catalisador (Sintonizante). Teste: Inteligência + Medicina DT2. Sucesso: 1 Laringe. Falha: pesadelos por semana.' }
    ]
  },
  {
    id: 'headless-bride',
    name: 'Noiva Sem Cabeça',
    short: 'Espírito de vingança trágica, metamorfa movida por agonia.',
    threat: 'Alto',
    description: 'Alma de jovem nobre morta por irmão; caçou linhagem por décadas; metamorfose e toque amaldiçoam.',
    habitat: 'Locais isolados, Mundo Espiritual.',
    tactics: 'Infiltra-se disfarçada, ganha confiança, aplica Toque da Catástrofe; usa Lamento para controlar.',
    attributes: { physical: { strength: 3, dexterity: 5, vigor: 5 }, mental: { intelligence: 4, perception: 6, will: 7 }, social: { charisma: 9, manipulation: 8 }, spiritual: { spirituality: 7 }, vitality: 70, defense: 10 },
    abilities: [
      { name: 'Incorpórea', type: 'passive', description: 'Imune a dano físico normal.' },
      { name: 'Metamorfose Perfeita', type: 'special', description: 'Assume forma humana perfeita; detectar: Percepção + Ocultismo DT4.' },
      { name: 'Toque da Catástrofe', type: 'action', description: 'Disputado Espiritualidade + Manipulação vs Vontade + Sorte. Falha: maldição por 24h (falhas moderadas = críticas).' },
      { name: 'Lamento da Traição', type: 'action', description: 'Vontade DT3: falha = 1d8 Sanidade + medo por 1d4 turnos.' }
    ],
    harvest: [
      { id: 'veu-de-noiva-escarlate', name: 'Véu de Noiva Escarlate', type: 'base', forge: { slot: 'base', minigameEffect: 'Máscara das Emoções: interface muda para raiva (rápida), tristeza (desfocada) ou amor (difícil ferir).', description: 'Em vestimentas concede [Metamorfose Menor]. Como catalisador impõe penalidades de sorte.' }, notes: 'Base/Espiritual (Conceitual). Após derrota: abandona Véu.' }
    ]
  },
  {
    id: 'hounds-of-fulgrim',
    name: 'Cães de Fulgrim',
    short: 'Guardiões do Vazio Histórico, caçam anomalias fora do tempo.',
    threat: 'Lendário',
    description: 'Anticorpos do tempo; caçam paradoxos e manipuladores da história; operam fora da realidade.',
    habitat: 'Névoa cinzenta do Vazio Histórico.',
    tactics: 'Foca alvo principal (manipulador); usa Olhar para paralisar; Mordida apaga memórias/habilidades.',
    attributes: { physical: { strength: 8, dexterity: 10, vigor: 8 }, mental: { intelligence: 6, perception: 0, will: 9 }, spiritual: { spirituality: 8 }, vitality: 180, defense: 12, absorption: 10 },
    abilities: [
      { name: 'Fora do Tempo', type: 'passive', description: 'Age duas vezes por turno; imune a manipulação temporal.' },
      { name: 'Mordida do Vazio Histórico', type: 'action', description: 'Disputado Espiritualidade vs Vontade + Espiritualidade. Vence: 3d10 Corrupção + apagar habilidade/memória.' },
      { name: 'Olhar da Chama Vermelha', type: 'action', description: 'Vontade DT4: falha = loop temporal, Paralisado 1 turno.' },
      { name: 'Caçada Implacável', type: 'legendary', description: 'Emergem de sombras para atacar alvo marcado.' }
    ],
    harvest: [
      { id: 'olhos-da-chama-negra', name: 'Olhos da Chama Negra', type: 'unique', forge: { slot: 'spiritual', instabilityPct: 90, description: 'Ingredientes para a Poção do Estudante do Outrora. Permite criar artefato que interage com o Vazio Histórico.' }, notes: 'Base / Catalisador (Conceitual/Único). Teste: Inteligência + Ocultismo DT5+. Sucesso: 1 par Olhos + Sangue do Vazio.' }
    ]
  },
  {
    id: 'human-faced-mantis',
    name: 'Louva-a-Deus Com Rosto Humano',
    short: 'Essência metamórfica da predação social e ódio vingativo.',
    threat: 'Alto',
    description: 'Poeta queimado na fogueira; metamorfose para atrair presas; odeia beleza e talento roubados.',
    habitat: 'Locais de injustiça e vaidade.',
    tactics: 'Infiltra-se como humano; encanta; ataca com lâmina-foice; voa para reposicionamento.',
    attributes: { physical: { strength: 6, dexterity: 8, vigor: 5 }, mental: { intelligence: 4, perception: 6, will: 0 }, social: { charisma: 7, manipulation: 9 }, spiritual: { spirituality: 6 }, vitality: 90, defense: 11, absorption: 7 },
    abilities: [
      { name: 'Metamorfose Humana', type: 'special', description: 'Forma humana perfeita; detectar: Percepção DT3.' },
      { name: 'Ataque da Lâmina-Foice', type: 'action', description: '14 dados (Destreza + Armas Brancas). Dano: 2d10 + sucessos líquidos. Mortal: +1 margem crítico.' },
      { name: 'Encantamento do Poeta', type: 'action', description: 'Manipulação 15 dados vs Vontade. Falha: Encantado 1h.' },
      { name: 'Voo Súbito', type: 'movement', description: 'Voa curtas distâncias para ataque aéreo.' }
    ],
    harvest: [
      { id: 'laminas-osso-louva-a-deus', name: 'Lâminas de Osso de Louva-a-Deus', type: 'base', forge: { slot: 'base', description: 'Adiciona [Mortal] e [Ágil] a armas de lâmina, mas ganha fraqueza a fogo. Facilita trabalho de precisão na forja.' }, notes: 'Base (Orgânico). Teste: Destreza + Medicina DT4. Sucesso: 1 par Lâminas + Glândula de Feromônios.' },
      { id: 'feromonios-seducao', name: 'Glândula de Feromônios da Sedução', type: 'catalyst', fromCreature: 'Louva-a-Deus Com Rosto Humano', forge: { slot: 'catalyst', instabilityPct: 15, minigameEffect: 'Aura Cativante: penalidades por erro reduzidas, mas exige teste de Vontade após Acerto Perfeito.', description: 'Usado para catalisar efeitos de sedução e persuasão.' } }
    ]
  },
  {
    id: 'knowledge-demon',
    name: 'Demônio do Conhecimento',
    short: 'Parasita da informação, câncer na biblioteca do universo.',
    threat: 'Alto',
    description: 'Feixe de conhecimento senciente maligno; sobrecarrega mentes com fatos contraditórios.',
    habitat: 'Bibliotecas, grimórios, mentes de eruditos.',
    tactics: 'Bombardeio de Informação por turno; Reescrever Realidade para sabotar; imune a ataques físicos.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 0 }, mental: { intelligence: 10, perception: 8, will: 7 }, spiritual: { spirituality: 7 }, vitality: 0, defense: 99 },
    abilities: [
      { name: 'Ancorado à Fonte', type: 'passive', description: 'Derrotar destruindo âncora; dano à âncora reflete nele.' },
      { name: 'Bombardeio de Informação', type: 'action', description: '30m, Inteligência + Vontade DT4: falha = 1d10 Sanidade + Fato Perturbador.' },
      { name: 'Reescrever a Realidade', type: 'legendary', description: 'Alterar fato físico baseado em informação.' },
      { name: 'Fraqueza Lógica', type: 'passive', description: 'Apresentar paradoxo: gasta turno resolvendo.' }
    ],
    harvest: [
      { id: 'livro-codificado', name: 'Livro Codificado', type: 'unique', forge: {}, notes: 'Base (Conceitual). Teste: Inteligência + Ocultismo DT5+. Sucesso: 1 Livro.' }
    ]
  },
  {
    id: 'lamotte',
    name: 'Lamotte',
    short: 'Caçadores humanoides que caçam por prazer e sustento.',
    threat: 'Médio',
    description: 'Humanos transformados em pântanos; torso humano, inferior píton; emboscam em água.',
    habitat: 'Pântanos, rios lentos.',
    tactics: 'Esconde-se em água; Bote para agarrar; Constrição para esmagar.',
    attributes: { physical: { strength: 6, dexterity: 5, vigor: 5 }, mental: { intelligence: 2, perception: 4, will: 0 }, spiritual: { spirituality: 3 }, vitality: 60, defense: 7, absorption: 4 },
    abilities: [
      { name: 'Mestre do Pântano', type: 'passive', description: '+3 Furtividade submersa; movimento sem penalidades em água/lama.' },
      { name: 'Bote da Píton', type: 'action', description: '11 dados (Força + Briga). Dano: 1d10 + sucessos líquidos + Agarrar.' },
      { name: 'Constrição Esmagadora', type: 'action', description: 'Agarrado: 2d6 contusão por turno (ignora armadura).' },
      { name: 'Drenar Espírito', type: 'passive', description: 'Agarrado: -1 em todos os testes.' }
    ],
    harvest: [
      { id: 'coracao-piton-negro', name: 'Coração de Píton Negro', type: 'base', forge: {}, notes: 'Base (Orgânico). Teste: Destreza + Medicina DT2. Sucesso: 1 Coração + 2 Pele de Lamotte.' }
    ]
  },
  {
    id: 'little-devil',
    name: 'Diabinho',
    short: 'Crias do Mar profanas; gremlins que espalham caos.',
    threat: 'Baixo',
    description: 'Espíritos menores convocados por ritual; sabotam navios/portos com ilusões e poltergeist.',
    habitat: 'Navios, portos, vilas costeiras.',
    tactics: 'Mistura-se às sombras; cria ilusões para confundir; sabota itens; evita combate.',
    attributes: { physical: { strength: 2, dexterity: 4, vigor: 3 }, mental: { intelligence: 2, perception: 3, will: 3 }, spiritual: { spirituality: 3 }, vitality: 20, defense: 6, absorption: 1 },
    abilities: [
      { name: 'Misturar-se às Sombras', type: 'passive', description: '+3 Furtividade em sombra.' },
      { name: 'Ilusão Menor', type: 'action', description: 'Percepção DT2 para notar farsa.' },
      { name: 'Sabotagem Rápida', type: 'action', description: 'Tocar para emperrar/travar item; Destreza DT1 se vigiado.' },
      { name: 'Garras Afiadas', type: 'action', description: '6 dados (Destreza + Briga). Dano: 1d4 + sucessos líquidos.' }
    ],
    harvest: [
      { id: 'essencia-de-diabinho', name: 'Essência de Diabinho', type: 'spiritual', forge: {}, notes: 'Espiritual (Catalisador/Volátil). Teste: Inteligência + Ofícios(Alquimia) DT1. Sucesso: 1 Essência.' }
    ]
  },
  {
    id: 'long-shadow',
    name: 'Sombra Longa',
    short: 'Criatura que transforma sombra em arma e prisão.',
    threat: 'Médio',
    description: 'Entidade que é a sombra; manifesta de fonte de escuridão; predadora territorial.',
    habitat: 'Cavernas densas, florestas sombreadas.',
    tactics: 'Prisão de Sombras para isolar; Tentáculos para agarrar; Lâmina para atacar.',
    attributes: { physical: { strength: 6, dexterity: 5, vigor: 5 }, mental: { intelligence: 0, perception: 4, will: 4 }, spiritual: { spirituality: 5 }, vitality: 60, defense: 7, absorption: 8 },
    abilities: [
      { name: 'Forma de Sombra', type: 'passive', description: 'Imune a veneno/doença/crítico; destruir âncora para banir.' },
      { name: 'Tentáculos de Sombras', type: 'action', description: 'Agarrar: 10 dados vs Destreza ou Força.' },
      { name: 'Lâmina de Sombra', type: 'action', description: '10 dados. Dano: 2d8 + sucessos líquidos.' },
      { name: 'Prisão de Sombras', type: 'action', description: '10x10m por 3 turnos; Força DT4 para sair.' }
    ],
    harvest: [
      { id: 'nucleo-sombra-semi-solida', name: 'Núcleo de Sombra Semi-sólida', type: 'spiritual', forge: {}, notes: 'Base (Conceitual). Teste: Inteligência + Ocultismo DT4. Sucesso: 1 Núcleo.' }
    ]
  },
  {
    id: 'rabbit-of-knowledge',
    name: 'Coelho do Conhecimento',
    short: 'Espírito bibliotecário, manifestação de curiosidade.',
    threat: 'Nulo',
    description: 'Coelho espectral atraído por conhecimento; transcreve perfeitamente; frágil e tímido.',
    habitat: 'Bibliotecas, locais de aprendizado.',
    tactics: 'Foge ou regurgita conhecimento; não luta.',
    attributes: { physical: { strength: 1, dexterity: 3, vigor: 1 }, mental: { intelligence: 8, perception: 1, will: 2 }, spiritual: { spirituality: 3 }, vitality: 10, defense: 5 },
    abilities: [
      { name: 'Linguista Universal', type: 'passive', description: 'Entende/comunica qualquer língua.' },
      { name: 'Transcrição Perfeita', type: 'special', description: '+4 dados em decifrar códigos.' },
      { name: 'Regurgitar Conhecimento', type: 'action', description: 'Vontade DT3: falha = Confusão 1 turno.' },
      { name: 'Frágil', type: 'passive', description: 'Dano físico direto bane.' }
    ],
    harvest: [
      { id: 'papiro-do-transcritor', name: 'Papiro do Transcritor', type: 'base', forge: {}, notes: 'Base (Conceitual/Sintonizante). Negociar: 1 Papiro.' }
    ]
  },
  {
    id: 'shadow-of-shriek',
    name: 'Sombra do Grito',
    short: 'Eco de terror sônico, sombra que personifica pânico.',
    threat: 'Médio',
    description: 'Eco psíquico de terror; grito silencioso causa pânico; alimenta-se de medo.',
    habitat: 'Locais de grande medo.',
    tactics: 'Salto entre sombras; Grito para incapacitar grupo; alimenta-se de vítimas inconscientes.',
    attributes: { physical: { strength: 1, dexterity: 6, vigor: 4 }, mental: { intelligence: 3, perception: 5, will: 5 }, spiritual: { spirituality: 6 }, vitality: 50, defense: 9 },
    abilities: [
      { name: 'Incorpórea e Sombria', type: 'passive', description: 'Imune físico; luz forte causa dano e torna corpórea.' },
      { name: 'Grito do Pânico', type: 'action', description: '15m, Vontade + Autocontrole DT3: falha = Inconsciente 1d4 turnos.' },
      { name: 'Salto Entre Sombras', type: 'movement', description: 'Teleporta entre sombras visíveis.' },
      { name: 'Alimentar-se do Medo', type: 'passive', description: 'Regenera 10 PV por vítima derrubada.' }
    ],
    harvest: [
      { id: 'essencia-do-grito-silencioso', name: 'Essência do Grito Silencioso', type: 'spiritual', forge: {}, notes: 'Espiritual (Catalisador). Teste: Inteligência + Ocultismo DT3. Sucesso: 1 Essência.' }
    ]
  },
  {
    id: 'spirit-of-lust',
    name: 'Espírito da Luxúria',
    short: 'Parasita emocional que transforma afeto em obsessão.',
    threat: 'Alto',
    description: 'Nascido de desejo não correspondido; manifesta como amante ideal; drena vitalidade e vontade.',
    habitat: 'Locais de emoção intensa.',
    tactics: 'Nunca luta; corrompe emocionalmente; foge se descoberto.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 0 }, mental: { intelligence: 5, perception: 7, will: 7 }, social: { charisma: 10, manipulation: 9 }, spiritual: { spirituality: 7 }, vitality: 60, defense: 99 },
    abilities: [
      { name: 'Manifestação do Desejo', type: 'passive', description: 'Forma perfeita; hostil exige Vontade DT4.' },
      { name: 'Drenar Vitalidade', type: 'aura', description: 'Por hora: Vigor DT2; falha = -1 Vigor + 10 PV ao Espírito.' },
      { name: 'Laço Obsessivo', type: 'special', description: 'Cria vínculo permanente; quebrar exige exorcismo.' },
      { name: 'Comandar o Desejo', type: 'reaction', description: 'Corromper emoção: disputado Espiritualidade.' }
    ],
    harvest: [
      { id: 'cristal-de-desejo-sombrio', name: 'Cristal de Desejo Sombrio', type: 'spiritual', forge: {}, notes: 'Espiritual (Catalisador). Teste: Inteligência + Ocultismo DT4. Sucesso: 1 Cristal.' }
    ]
  },
  {
    id: 'spirit-world-plunderer',
    name: 'Saqueador do Mundo Espiritual',
    short: 'Caçador de almas, mestre de marionetes espirituais.',
    threat: 'Alto a Lendário',
    description: 'Predador ápice; captura almas de outras criaturas como avatares; inteligente e agressivo.',
    habitat: 'Mundo Espiritual.',
    tactics: 'Usa avatares como exército; Pulso para enfraquecer; Roubo de Alma para capturar.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 0 }, mental: { intelligence: 8, perception: 7, will: 8 }, spiritual: { spirituality: 9 }, vitality: 150, defense: 99, absorption: 99 },
    abilities: [
      { name: 'Exército de Avatares', type: 'passive', description: 'Controla até 3 corpos simultaneamente.' },
      { name: 'Roubo de Alma', type: 'legendary', description: 'Disputado Espiritualidade vs Espiritualidade. Vence: alvo morto, torna-se avatar.' },
      { name: 'Pulso de Desensibilização', type: 'action', description: '20m, Inteligência + Vontade DT4: falha = Apático 1d4 turnos.' },
      { name: 'Troca de Avatar', type: 'reaction', description: 'Sacrificar avatar para negar dano e teleportar.' }
    ],
    harvest: [
      { id: 'alma-verdadeira-saqueador', name: 'Alma Verdadeira do Saqueador', type: 'unique', forge: {}, notes: 'Base/Conceitual/Único. Teste: Inteligência + Ocultismo DT5+. Sucesso: Alma + Pó de Avatar.' }
    ]
  },
  {
    id: 'sun-wraith',
    name: 'Aparição Solar',
    short: 'Fantasma nascido da luz, paradoxo de calor sereno.',
    threat: 'Médio',
    description: 'Fantasma de Beyonder do Sol morto em paz; vigia locais sagrados; luz purifica.',
    habitat: 'Templos abandonados, locais de sacrifício pela luz.',
    tactics: 'Guardião passivo; aura purifica aliados, queima inimigos.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 0 }, mental: { intelligence: 0, perception: 0, will: 7 }, spiritual: { spirituality: 6 }, vitality: 60, defense: 9 },
    abilities: [
      { name: 'Incorpórea e de Luz', type: 'passive', description: 'Imune físico/sombrio; dano agravado de escuridão/corrupção.' },
      { name: 'Aura de Purificação', type: 'aura', description: '30m: aliados +1d4 PV/turno; inimigos 1d8 Sagrado/turno.' },
      { name: 'Luz da Purificação', type: 'action', description: 'Remove maldições/doenças; 4d8 Sagrado em sombrios.' },
      { name: 'Serenidade Inabalável', type: 'passive', description: 'Imune a medo/fúria/manipulação emocional.' }
    ],
    harvest: [
      { id: 'fragmento-sol-espiritual', name: 'Fragmento de Sol Espiritual', type: 'spiritual', forge: {}, notes: 'Catalisador (Sintonizante/Conceitual). Teste: Carisma + Empatia DT3. Sucesso: 1 Fragmento.' }
    ]
  },
  {
    id: 'tamed-imp',
    name: 'Imp Domado',
    short: 'Malícia de criança morta transformada em servo espectral.',
    threat: 'Baixo',
    description: 'Alma de criança aprisionada; servo leal; sabotagem e sussurros.',
    habitat: 'Locais de necromancia.',
    tactics: 'Espiona, sabota, sussurra dúvidas; evita combate direto.',
    attributes: { physical: { strength: 1, dexterity: 6, vigor: 2 }, mental: { intelligence: 1, perception: 5, will: 5 }, spiritual: { spirituality: 3 }, vitality: 15, defense: 9 },
    abilities: [
      { name: 'Incorpóreo', type: 'passive', description: 'Imune físico; vulnerável prata/luz sagrada.' },
      { name: 'Telecinese Menor', type: 'action', description: 'Move objetos pequenos.' },
      { name: 'Sussurro Insidioso', type: 'action', description: 'Vontade DT1: -1 dado no próximo teste.' },
      { name: 'Gargalhada Aterradora', type: 'reaction', description: 'Susto momentâneo.' }
    ],
    harvest: [
      { id: 'ectoplasma-malicia-infantil', name: 'Ectoplasma de Malícia Infantil', type: 'spiritual', forge: {}, notes: 'Espiritual (Catalisador). Teste: Inteligência + Ocultismo DT2. Sucesso: 1 Ectoplasma.' }
    ]
  },
  {
    id: 'terror-banshee',
    name: 'Banshee do Terror',
    short: 'Beleza podre, lamento que envenena consciência.',
    threat: 'Alto',
    description: 'Predador do Mundo Espiritual; grito suga coragem e razão; beleza é isca.',
    habitat: 'Locais de sofrimento e perda.',
    tactics: 'Sobrevoa; Grito para espalhar pânico; foca alvo fraco com Drenar Consciência.',
    attributes: { physical: { strength: 4, dexterity: 6, vigor: 6 }, mental: { intelligence: 0, perception: 0, will: 8 }, social: { charisma: 9, manipulation: 8 }, spiritual: { spirituality: 7 }, vitality: 80, defense: 9 },
    abilities: [
      { name: 'Incorpórea', type: 'passive', description: 'Imune a dano físico não-mágico e a efeitos baseados em medo; vulnerável a ataques de ordem (ex: Justiceiro) e a conceitos de esperança (ex: Sol).' },
      { name: 'Drenar Consciência', type: 'action', description: 'Disputado Espiritualidade vs Vontade. Vence: -1d10 Vontade temporária.' },
      { name: 'Grito do Terror', type: 'action', description: 'Vontade DT4: falha = 1 Nível Degradação Sanidade + Amedrontado.' },
      { name: 'Beleza Hipnótica', type: 'passive', description: 'Primeiro ataque +1 Dificuldade.' }
    ],
    harvest: [
      { id: 'laringe-espectral-banshee', name: 'Laringe Espectral de Banshee', type: 'spiritual', forge: {}, notes: 'Catalisador (Volátil/Espiritual). Teste: Vontade + Ofícios(Sônica) DT4. Sucesso: 1 Laringe.' }
    ]
  },
  {
    id: 'thousand-eyed-evil',
    name: 'Mal de Mil Olhos',
    short: 'Massa de carne e olhos, portal vivo para pesadelos.',
    threat: 'Alto',
    description: 'Fenômeno conectado à dimensão dos sonhos; olhar causa sono e pesadelo.',
    habitat: 'Locais de sofrimento mental intenso.',
    tactics: 'Não age; existência é armadilha; regenera olhos destruídos.',
    attributes: { physical: { strength: 1, dexterity: 0, vigor: 9 }, mental: { intelligence: 6, perception: 0, will: 8 }, spiritual: { spirituality: 7 }, vitality: 150, defense: 0, absorption: 5 },
    abilities: [
      { name: 'Olhar do Pesadelo Eterno', type: 'passive', description: 'Linha de visão: Vontade DT4; falha = Sono + 1d6 Sanidade/minuto.' },
      { name: 'Corpo Descentralizado', type: 'passive', description: 'Destruir olhos um por um (1 PV cada; 4 sucessos para acertar).' },
      { name: 'Regeneração Lenta', type: 'passive', description: 'Regenera 5 olhos/turno.' }
    ],
    harvest: [
      { id: 'olhos-de-pesadelo', name: 'Olhos de Pesadelo', type: 'spiritual', forge: {}, notes: 'Espiritual (Catalisador/Volátil). Teste: Destreza + Medicina DT5. Sucesso: 1d10+2 Olhos.' }
    ]
  },
  {
    id: 'evil-shadow-black-beast',
    name: 'Besta Negra da Sombra Maligna',
    short: 'Predador nas sombras que arranca a sombra de suas vítimas.',
    threat: 'Médio',
    description: 'Criatura do Mundo Espiritual que utiliza sombras como covis; para reproduzir precisa arrancar a sombra de uma criatura viva, matando-a.',
    habitat: 'Áreas com sombras fortes: becos, interiores mal iluminados, locais com fendas para o Mundo Espiritual.',
    tactics: 'Ataca de emboscada a partir das sombras; usa Salto Sombrio para mover-se entre sombras e Arrancar a Sombra para matar instantaneamente.',
    attributes: { physical: { strength: 4, dexterity: 8, vigor: 4 }, mental: { intelligence: 2, perception: 5, will: 5 }, spiritual: { spirituality: 5 }, vitality: 50, defense: 10, absorption: 3 },
    abilities: [
      { name: 'Morador das Sombras', type: 'passive', description: 'Só existe dentro de sombras; fora delas sofre dano por turno e fica visível. Imune a dano físico enquanto sombreada.' },
      { name: 'Salto Sombrio', type: 'movement', description: 'Teleporta-se para qualquer sombra visível num raio de 50m.' },
      { name: 'Arrancar a Sombra', type: 'action', description: 'Ataque de surpresa: disputa Espiritualidade+Furtividade (13 dados) vs Percepção+Vontade do alvo. Se vencer, arranca a sombra e mata o alvo instantaneamente.' },
      { name: 'Garras de Sombra', type: 'action', description: 'Ataque direto quando falha a furtividade: 12 dados (Destreza + Briga). Dano: 1d10 + sucessos líquidos (frio/corrupção).' }
    ],
    harvest: [
      { id: 'coracao-de-sombra-pulsante', name: 'Coração de Sombra Pulsante', type: 'spiritual', forge: { slot: 'spiritual', instabilityPct: 35, minigameEffect: 'Luz Intermitente: interface pisca entre claro e escuro total, exige agir de memória.', description: 'Em armaduras: [Salto Sombrio] (teleporte até 20m). Em armas: [Lâmina das Sombras] (+1d6 em ataques furtivos). Consumíveis: Poção de Sombra.' }, notes: 'Essência espiritual. Teste: Inteligência + Ocultismo DT4 para prender a essência; sucesso = 1 Coração. Usos: forjar itens com [Salto Sombrio] ou criar consumíveis de invisibilidade em escuridão.' }
    ]
  }
]

export default SPIRIT_BESTIARY

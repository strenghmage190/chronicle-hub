import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const giganteData: PathwayData = {
    category: "Eternal Darkness",
    pathway: "CAMINHO DO GIGANTE DO CREPÚSCULO",
    keyAttributes: "Força e Vigor",
    pvBase: 15,
    pvPorAvanço: 5,
    peBase: 10,
    pePorAvanço: 4,
    vontadeBonus: 2,
    sanidade: 7,
    mecanicaUnica: {
        titulo: "A Honra do Gigante e o Momentum do Titã",
        recurso: {
            nome: "Focos de Inércia",
            descricao: "Representam sua energia cinética e concentração no campo de batalha. O Gigante gerencia sua presença através do acúmulo e gasto de inércia para remodelar o campo e a batalha."
        },
        habilidades: [
            {
                titulo: "A Montanha em Movimento (Como Acumular)",
                items: [
                    {
                        nome: "Postura de Muralha",
                        desc: "Você ganha 1 FI ao gastar sua Ação de Movimento não para se mover, mas para se firmar no chão, preparando-se para o impacto inimigo."
                    },
                    {
                        nome: "Coração do Guerreiro",
                        desc: "Você ganha 1 FI ao se mover intencionalmente para ficar adjacente a um aliado que está sendo atacado."
                    },
                    {
                        nome: "Absorção Perfeita",
                        desc: "Você ganha 1 FI ao não esquivar de um ataque e, em vez disso, absorvê-lo (rolagem Vigor + Armadura) resistindo a todo o dano sem perder PV."
                    }
                ]
            },
            {
                titulo: "As Manobras de Quebra (Ataque)",
                items: [
                    {
                        nome: "Ataque: Terremoto Local",
                        desc: "Custo: 1 FI. Ao acertar um ataque corpo a corpo, todos os inimigos em um raio de 3m de você devem passar em um Teste de Vigor (DT 2) ou ficarão Derrubados."
                    },
                    {
                        nome: "Ataque: Golpe Perfurante",
                        desc: "Custo: 2 FI. Você foca toda a sua inércia em um único ponto. Seu ataque ignora completamente a Armadura/Resistência do alvo."
                    },
                    {
                        nome: "Ataque: Veredito do Crepúsculo",
                        desc: "Custo: 3 FI. Ocorre infusão mágica. Alvo recebe a condição 'Decadente' por 3 turnos: Regeneração de PV anulada, curas reduzidas pela metade e Armadura reduzida em -2."
                    }
                ]
            },
            {
                titulo: "O Engenheiro de Guerra (Interação)",
                items: [
                    {
                        nome: "Ação Padrão: Demolição Estratégica",
                        desc: "Custo: 3 FI. Você ataca e destrói instantaneamente parede, pilar ou estrutura de cobertura pesada inimiga usando a pura força bruta."
                    },
                    {
                        nome: "Reação: Quebra de Armas",
                        desc: "Custo: 2 FI. Quando atingido de perto por arma física, pode aparar e tentar quebrar a lâmina. Teste de Força vs Força. Se vencer, a arma inimiga quebra."
                    }
                ]
            },
            {
                titulo: "A Suprema Proteção (Exige Seq. 4+)",
                items: [
                    {
                        nome: "O Último Bastião",
                        desc: "Custo: Reação + TODOS os FI (mínimo de 3). 1x por sessão. Gatilho: Aliado a 10m sofreria dano para 0 PV. Você instantaneamente se põe na frente do parceiro e ganha Invulnerabilidade a este único ataque. Você é salvo e o ataque é anulado, mas pelo imenso impacto você é arremessado para trás e fica Atordoado por 1 turno."
                    }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Guerreiro", bonus: "Guerreiro. Se torna proficiente natural em armas improvisadas ou oficiais o corpo sabe.", burden: "Fúria do Desafio. Falhar num Teste (DT 3 Vontade) ao ser zombado faz seu sangue ferver, obrigando ação agressiva na mesma cena (suicídio de stealth)." },
        { seq: "8", nome: "Pugilista", bonus: "Pugilista. Vigor sem fim; imune a penalidades de feridas até os PV chegarem ao fim. O braço mutilado ainda soca igual pedra.", burden: "Toque Esmagador. Dificuldade esmagadora com gentilezas. Abraços machucam, beber em cumbucas as estilhaça." },
        { seq: "7", nome: "Mestre de Armas", bonus: "Mestre de Armas. Sua visão militar revela dados de armas com os olhos (Alcance, efeito, nome ou ponto de quebra tático).", burden: "Zonas de Matança. Seu olhar é binariamente combativo, aterrorizando aliados e civis normais nas tabernas com sua pura análise de homicídio letal." },
        { seq: "6", nome: "Paladino da Alvorada", bonus: "Paladino da Alvorada. Sua luz corporal dissipa magias de Invisibilidade ou Sombras simples em um raio de 5m.", burden: "Maldição do Gigante Mutado. Torna-se literalmente colossal (quase o dobro do peso) e denso. Impossível Furtividade normal; passos em pisos de madeira afundam chãos." },
        { seq: "5", nome: "Guardião", bonus: "Guardião. Uma vez por combate declara Guarda Absoluta. O ataque mais poderoso que você não esquivaria colide sem lhe dar um PV de dano por anulação física pura.", burden: "Instinto Mártir. Difícil conter o ímpeto suicida de pular na frente da bala por um companheiro se exposto num tiroteio iminente." },
        { seq: "4", nome: "Caçador de Demônios", bonus: "Caçador de Demônios. A Marca te abençoa pra furar barreiras. Fogo fere diabo imune à chama e soco físico amassa fantasma da Presa que você mirar.", burden: "Fome do Sabujo de Guerra. Seu cérebro perde traços empáticos e trava numa obsessão até matar a Presa. Sono será miserável antes dela acabar." },
        { seq: "3", nome: "Cavaleiro de Prata", bonus: "Cavaleiro de Prata. Absorve metais de armaduras do mundo, usa espadas na área como pontos de teletransporte instantâneo.", burden: "Apatia Metálica. Sangue vira prata; sentidos frios evaporam a maioria da humanidade emocional do Gigante decaindo amor em lógica mecânica." },
        { seq: "2", nome: "Glória (Anjo)", bonus: "Glória (Anjo). Uma vez por Cena: Duelo restrito. Tranca uma área invisível onde covardias como recuar ou teleporte cancelam a habilidade ou causam dano.", burden: "Orgulho Letal. Executar fracos rende danos massivos de SAN se ajoelhados em súplica, perdendo presas valiosas perante ideais cósmicos de Honra inumanas." },
        { seq: "1", nome: "Mão de Deus (Rei dos Anjos)", bonus: "Mão de Deus (Rei dos Anjos). Uma vez por Crônica pode manifestar 'O Fim' no golpe que envelhece matéria e deuses até a morte conceptual imediata.", burden: "O Rei do Decaimento. Causa corrosão/entropia perto de você até mesmo em repouso; você não deve e nem pode tentar tocar os entes queridos para não desfazê-los." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade (arredondado para cima)." }
    ],
    formaMitica: {
        nome: "Ciclope do Crepúsculo",
        disponivel: "(Habilidade disponível a partir da Sequência 4)",
        ativacao: "Requer uma ação completa e causa Degradação de Sanidade e acumula Pontos de Corrupção Mítica, conforme as regras gerais do sistema.",
        descricao: "Seu corpo se expande para quase 7 metros de altura. Sua pele se torna negra e azulada, marcada por veios luminosos que brilham com a luz do entardecer. Em seu rosto, todos os traços desaparecem, exceto por um único e enorme olho central que irradia uma luz âmbar, capaz de ver através de qualquer disfarce e revelar as fraquezas inimigas. Suas mãos se transformam em garras de metal líquido. Das suas costas, ergue-se uma armadura de placas de crepúsculo cristalizado.",
        bonus: "Sua Força e seu Vigor aumentam em +3.",
        poderes: [
            { tipo: "Passivo", nome: "Sangue do Crepúsculo - Seq. 4", desc: "Seu alcance de ataque corpo a corpo dobra. Testes para te intimidar ou te mover à força têm a dificuldade aumentada em 3." },
            { tipo: "Ação", nome: "Barreira do Ocaso - Seq. 4 Requisito", desc: "Gaste 4 PE para assumir uma postura defensiva total. Você ganha RD 25 (Redução de Dano) e reflete 30% do dano que sofreria de volta aos atacantes como luz crepuscular. Você não pode atacar nesta postura." },
            { tipo: "Ação", nome: "Martelo do Alvorecer - Seq. 3", desc: "Gaste 8 PE. Você forja um martelo de luz dourada e sombras que ataca com 2d8 de dano de impacto e pode atordoar o alvo. À noite, ele causa danos de decadência adicional." },
            { tipo: "Reação", nome: "Lâmina Mercurial - Seq. 2", desc: "Ao ser atacado corpo a corpo, seu braço se transforma em metal líquido e contra-ataca automaticamente. Custa 3 PE." }
        ]
    },
    mythicalForm: {
      incomplete: {
        tempHpBonus: 50,
        attributeBoosts: { forca: 3, vigor: 3 },
        sanityCostPerTurn: "1",
        abilities: [
          { name: "Pele de Rocha", desc: "Sua pele endurece como pedra, concedendo 5 pontos de armadura natural que se acumula with other armors." },
          { name: "Golpe Devastador", desc: "Seus ataques desarmados causam +1d8 de dano e podem quebrar objetos mundanos (portas de madeira, paredes de pedra) com facilidade." }
        ]
      },
      complete: {
        tempHpBonus: 100,
        attributeBoosts: { forca: 5, vigor: 5 },
        abilities: [
          { name: "Corpo Colossal", desc: "Você cresce para um tamanho imenso (até 10 metros). Seus ataques corpo a corpo ganham alcance e causam dano em área a alvos adjacentes." },
          { name: "Ira da Montanha", desc: "Uma vez por cena, você pode esmagar o chão, forçando todos os inimigos em um raio de 10m a fazerem um teste de Destreza (Requer 4 Sucessos — Difícil) ou cairão." }
        ]
      }
    },
    domain: {
        description: "A magia da Guerra como Força Bruta, da Honra e da inevitabilidade do Crepúsculo. Um Gigante é a personificação da muralha inabalável e da força que encerra todas as eras.",
        particulas: [
            { name: "Machē", translation: "Combate", type: "Objeto/Característica", conceito: "A essência do combate singular e da proeza marcial. Diferente de Polemos (Guerra estratégica), Machē é a arte do duelo e da força do guerreiro.", exemplo: "Am Ivi Machē (Proteger Pessoa com Combate) — Concede ao alvo um instinto de combate aprimorado, permitindo-lhe aparar um ataque que normalmente o atingiria.", uso: "Al Locus Machē (Alterar Lugar com Combate) — Imbui uma área com as 'regras de um duelo'. Fugir se torna psicologicamente difícil, e interferências externas são magicamente desencorajadas." },
            { name: "Dusk", translation: "Crepúsculo", type: "Característica", conceito: "A essência do fim de uma era, da decadência inevitável e da glória final. Não é a escuridão, mas a luz que morre, cheia de beleza e melancolia.", exemplo: "Im Exa Dusk (Atacar Inanimado com Crepúsculo) — Infunde um ataque com uma energia que acelera massivamente o envelhecimento de um objeto.", uso: "An Eva Dusk (Restaurar Cadáver with Crepúsculo) — Anima um guerreiro morto com um 'último momento de glória', permitindo que ele lute por mais uma cena." },
            { name: "Achelō", translation: "Guardião", type: "Função", conceito: "O ato de se tornar a defesa absoluta. Achelō é uma Função de proteção que anula completamente um ataque, em vez de apenas mitigá-lo, ao custo da própria imobilidade.", exemplo: "Achelō Ivi (Guardar Pessoa) — O Gigante assume uma postura inabalável e intercepta completamente um único ataque direcionado a um aliado próximo. Ele não pode se mover no seu próximo turno.", uso: "Achelō Locus (Guardar Lugar) — O Gigante se torna uno com um local (uma porta, uma ponte), tornando-o indestrutível enquanto ele permanecer ali." }
        ]
    },
    sequences: {}
};

export const giganteSequences: Sequence[] = [
  // ── SEQ 9: O GUERREIRO ─────────────────────────────────────────────────
  {
    id: "gig_9", seqNum: 9,
    label: "Guerreiro",
    focus: "Mestre da Lâmina · Demolidor · Veterano",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"gig_9_core", label:"O Guerreiro", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Seu corpo é a forja, seu martelo a vontade. Ganhe um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Mestre da Lâmina
      { id:"gig_9_b1", label:"Postura Ofensiva", tier:"base", cost: 15, requires:["gig_9_core"],
        description:"Bônus (1 PE). +2 Dados no próximo ataque corpo a corpo, mas -1 Defesa até o próximo turno.", dx: -220, dy: -150, branchId: "lamina" },
      { id:"gig_9_s1", label:"Fúria Crescente", tier:"support", cost: 10, requires:["gig_9_b1"],
        description:"Sinergia: Cada golpe certeiro na Postura Ofensiva concede 1 Foco de Inércia.", dx: -85, dy: -55, branchId: "lamina" },
      { id:"gig_9_s2", label:"Quebra de Defesa", tier:"support", cost: 10, requires:["gig_9_b1"],
        description: "Debuff: Se acertar na Postura Ofensiva, alvo perde bônus de escudo até o próximo turno dele.", dx: 0, dy: -95, branchId: "lamina" },

      { id:"gig_9_b2", label:"Aparar e Ripostar", tier:"base", cost: 15, requires:["gig_9_core"],
        description:"Reação. Quando um inimigo erra ataque corpo a corpo, realize ataque de oportunidade com arma leve.", dx: -130, dy: -230, branchId: "lamina" },
      { id:"gig_9_s3", label:"Desarmamento Tático", tier:"support", cost: 10, requires:["gig_9_b2"],
        description: "Controle: Se riposta acertar, pode forçar teste de Força p/ desarmar o inimigo.", dx: -85, dy: -55, branchId: "lamina" },
      { id:"gig_9_s4", label:"Mestre da Esquiva", tier:"support", cost: 10, requires:["gig_9_b2"],
        description: "Defesa: Ganha +1 Dado permanente em todos os testes de Defesa (Esquiva/Bloqueio).", dx: 0, dy: -95, branchId: "lamina" },

      // Ramo 2: O Demolidor
      { id:"gig_9_b3", label:"Golpe Pesado", tier:"base", cost: 15, requires:["gig_9_core"],
        description:"Principal (2 PE). Próximo ataque ganha Brutal (re-rola máximos) e Penetrante (ignora 2 Armadura).", dx: -10, dy: -225, branchId: "demolidor" },
      { id:"gig_9_s5", label:"Impacto Esmagador", tier:"support", cost: 10, requires:["gig_9_b3"],
        description: "Controle: Alvo atingido testa Vigor (DT 3) ou fica atordoado por 1 rodada.", dx: -85, dy: -55, branchId: "demolidor" },
      { id:"gig_9_s6", label:"Apetite Destruição", tier:"support", cost: 10, requires:["gig_9_b3"],
        description: "Sinergia: Destruir objeto significativo do cenário (porta, coluna) concede 1 FI.", dx: 0, dy: -95, branchId: "demolidor" },

      { id:"gig_9_b4", label:"Força Sobrenatural", tier:"base", cost: 15, requires:["gig_9_core"],
        description:"Passivo. +2 Dados em testes de Força p/ peso, quebrar objetos ou agarrar.", dx: 120, dy: -210, branchId: "demolidor" },
      { id:"gig_9_s7", label:"Arremessar Inimigo", tier:"support", cost: 10, requires:["gig_9_b4"],
        description: "Controle: Use Ação Principal p/ arremessar inimigo agarrado a 5m, causando dano de Contusão.", dx: -85, dy: -55, branchId: "demolidor" },
      { id:"gig_9_s8", label:"Muralha de Carne", tier:"support", cost: 10, requires:["gig_9_b4"],
        description: "Defesa: Adiciona sua Aptidão de Força à sua parada de dados em testes de Absorção.", dx: 0, dy: -95, branchId: "demolidor" },

      // Ramo 3: O Veterano
      { id:"gig_9_b5", label:"Salto Poderoso", tier:"base", cost: 15, requires:["gig_9_core"],
        description:"Movimento. Salta distância igual à Força x 2 metros (horizontal ou vertical).", dx: 220, dy: -145, branchId: "veterano" },
      { id:"gig_9_s9", label:"Ataque em Queda", tier:"support", cost: 10, requires:["gig_9_b5"],
        description: "Ofensivo: Se saltar 3m+ e atacar alvo abaixo, causa +1d8 Contusão e impõe Caído.", dx: -85, dy: -55, branchId: "veterano" },
      { id:"gig_9_s10", label:"Passo do Gigante", tier:"support", cost: 10, requires:["gig_9_b5"],
        description: "Mobilidade: Bônus (1 PE). Salto tático de 5m que não provoca ataques de oportunidade.", dx: 0, dy: -95, branchId: "veterano" },

      { id:"gig_9_b6", label:"Disparo Certeiro", tier:"base", cost: 15, requires:["gig_9_core"],
        description:"Principal (1 PE). Próximo ataque à distância ganha +2 Dados na rolagem de acerto.", dx: 230, dy: 20, branchId: "veterano" },
      { id:"gig_9_s11", label:"Tiro Perfurante", tier:"support", cost: 10, requires:["gig_9_b6"],
        description: "Potência: Disparo Certeiro ganha Penetrante (ignora 2 pontos de Armadura).", dx: -85, dy: -55, branchId: "veterano" },
      { id:"gig_9_s12", label:"Fogo Supressão", tier:"support", cost: 10, requires:["gig_9_b6"],
        description: "Controle: Alvo testa Vontade (DT 2) ou fica imobilizado por 1 rodada pelo medo.", dx: 0, dy: -95, branchId: "veterano" }
    ],
  },

  // ── SEQ 8: O PUGILISTA ─────────────────────────────────────────────────────────────────
  {
    id: "gig_8", seqNum: 8,
    label: "Pugilista",
    focus: "Fortaleza de Carne · Fúria do Ringue · Fisiologia do Titã",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"gig_8_core", label:"Motor Sangue e Aço", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Seus ossos não quebram, armas falham. Ganhe um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Fortaleza de Carne
      { id:"gig_8_b1", label:"Resistência Sobrenatural", tier:"base", cost: 15, requires:["gig_8_core"],
        description:"Reação (2 PE). Rola Vigor + Briga no lugar de Defesa/Vontade contra feitiços de dano/restrição.", dx: -220, dy: -150, branchId: "fortaleza" },
      { id:"gig_8_s1", label:"Pele de Ferro", tier:"support", cost: 10, requires:["gig_8_b1"],
        description: "Absorção: Próximo ataque ganha bônus de dano igual ao dano absorvido. Empurra atacante 3m.", dx: -85, dy: -55, branchId: "fortaleza" },
      { id:"gig_8_s2", label:"Grito de Desafio", tier:"support", cost: 10, requires:["gig_8_b1"],
        description: "Controle: Ao resistir, ataca Vontade (DT 3) p/ impor Amedrontado por 1 rodada.", dx: 0, dy: -95, branchId: "fortaleza" },

      { id:"gig_8_b2", label:"Blindagem Psíquica", tier:"base", cost: 15, requires:["gig_8_core"],
        description:"Bônus (1 FI). Limpa Exausto, ganha temporary PV (1d10+Vig) e bônus em Vontade.", dx: -130, dy: -230, branchId: "fortaleza" },
      { id:"gig_8_s3", label:"Âncora de Dor", tier:"support", cost: 10, requires:["gig_8_b2"],
        description: "Sinergia: Sempre que receber Dano Letal/Psíquico, ganha 1 FI extra no próximo turno.", dx: -85, dy: -55, branchId: "fortaleza" },
      { id:"gig_8_s4", label:"Ignorar o Vácuo", tier:"support", cost: 10, requires:["gig_8_b2"],
        description: "Sobrevivência: Prende respiração por horas; imune a gases/asfixia se tiver PE.", dx: 0, dy: -95, branchId: "fortaleza" },

      // Ramo 2: A Fúria do Ringue
      { id:"gig_8_b3", label:"Combo de Demolição", tier:"base", cost: 15, requires:["gig_8_core"],
        description:"Principal (2 PE). Faz dois ataques desarmados no mesmo alvo com +1 Dado total.", dx: -10, dy: -225, branchId: "furia" },
      { id:"gig_8_s5", label:"Gancho Desestabilizador", tier:"support", cost: 10, requires:["gig_8_b3"],
        description: "Debuff: Se causar dano, alvo testa Força (DT 3) p/ não ser arremessado e sofrer -2 Dados.", dx: -85, dy: -55, branchId: "furia" },
      { id:"gig_8_s6", label:"Quebra-Guarda Graça", tier:"support", cost: 10, requires:["gig_8_b3"],
        description: "Ofensivo: Alvo perde bônus de escudo/arma defensiva. +1d10 se alvo tiver condição.", dx: 0, dy: -95, branchId: "furia" },

      { id:"gig_8_b4", label:"Postura Gladiador", tier:"base", cost: 15, requires:["gig_8_core"],
        description:"Bônus. Ganha +2 Defesa e faz ataques de oportunidade automáticos em alcance (2m).", dx: 120, dy: -210, branchId: "furia" },
      { id:"gig_8_s7", label:"Derrubada em Cadeia", tier:"support", cost: 10, requires:["gig_8_b4"],
        description: "Controle: Se acertar riposta da postura, alvo testa Força (DT 3) ou cai.", dx: -85, dy: -55, branchId: "furia" },
      { id:"gig_8_s8", label:"Guarda de Aço", tier:"support", cost: 10, requires:["gig_8_b4"],
        description: "Defesa: Gasta 1 FI p/ aparar armas pesadas com os braços sem sofrer dano (Força+Briga).", dx: 0, dy: -95, branchId: "furia" },

      // Ramo 3: A Fisiologia do Titã
      { id:"gig_8_b5", label:"Agarrão do Titã", tier:"base", cost: 15, requires:["gig_8_core"],
        description:"Principal (1 PE). Prende alvo maior. Ganha Vantagem em ataques corpo a corpo contra ele.", dx: 220, dy: -145, branchId: "tita" },
      { id:"gig_8_s9", label:"Esmagamento Ossos", tier:"support", cost: 10, requires:["gig_8_b5"],
        description: "Dano: Bônus em turnos subsequentes causa 1d6 + Força Letal automático.", dx: -85, dy: -55, branchId: "tita" },
      { id:"gig_8_s10", label:"Escudo de Carne", tier:"support", cost: 10, requires:["gig_8_b5"],
        description: "Sobrevivência: Reação p/ fazer ataque à distância atingir o alvo agarrado no seu lugar.", dx: 0, dy: -95, branchId: "tita" },

      { id:"gig_8_b6", label:"Metabolismo Acelerado", tier:"base", cost: 15, requires:["gig_8_core"],
        description:"Livre (2 FI). Por 3 rodadas, dobra mod. Força p/ ataques/dano e recupera 1d8 PV.", dx: 230, dy: 20, branchId: "tita" },
      { id:"gig_8_s11", label:"Sangue Fervente", tier:"support", cost: 10, requires:["gig_8_b6"],
        description: "Potência: Ataques causam +1d4 Fogo e Dano Colateral (1d4 em área de 1,5m).", dx: -85, dy: -55, branchId: "tita" },
      { id:"gig_8_s12", label:"Arremesso Gigante", tier:"support", cost: 10, requires:["gig_8_b6"],
        description: "Ofensivo: Durante metabolismo, arremessa alvo a 10m causando dano queda e Atordoado.", dx: 0, dy: -95, branchId: "tita" }
    ],
  },

  // ── SEQ 7: O MESTRE DE ARMAS ───────────────────────────────────────────────────────────
  {
    id: "gig_7", seqNum: 7,
    label: "Mestre de Armas",
    focus: "Mestre da Lâmina Solitária · Colosso de Ferro · Domador do Arsenal",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"gig_7_core", label:"Arsenal Vivo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Você é a violência inevitável. Ganhe um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Mestre da Lâmina Solitária
      { id:"gig_7_b1", label:"Postura Duelo Perfeito", tier:"base", cost: 15, requires:["gig_7_core"],
        description:"Bônus (2 PE). Uses Destreza no Dano. Reação p/ aparar corpo a corpo with +3 Defense.", dx: -220, dy: -150, branchId: "solitaria" },
      { id:"gig_7_s1", label:"Ripostar Fulminante", tier:"support", cost: 10, requires:["gig_7_b1"],
        description: "Retaliação: Se aparar, gasta 1 FI p/ contra-ataque imediato com +1 Dado.", dx: -85, dy: -55, branchId: "solitaria" },
      { id:"gig_7_s2", label:"Lâmina Defletora", tier:"support", cost: 10, requires:["gig_7_b1"],
        description: "Defesa: Permite aparar projéteis (balas/flechas) usando parada de Defesa corpo a corpo.", dx: 0, dy: -95, branchId: "solitaria" },

      { id:"gig_7_b2", label:"Carga Relâmpago", tier:"base", cost: 15, requires:["gig_7_core"],
        description:"Principal (1 FI). Move-se dobro em linha reta. Ataque ignora totalmente Armadura e empurra.", dx: -130, dy: -230, branchId: "solitaria" },
      { id:"gig_7_s3", label:"Corte Transpassante", tier:"support", cost: 10, requires:["gig_7_b2"],
        description: "Área: Se usar arma pesada, alvos em 1,5m sofrem metade. Se matar, ataca segundo alvo.", dx: -85, dy: -55, branchId: "solitaria" },
      { id:"gig_7_s4", label:"Atropelar Tático", tier:"support", cost: 10, requires:["gig_7_b2"],
        description: "Mobilidade: Permite atravessar espaços inimigos empurrando-os e recuar em segurança.", dx: 0, dy: -95, branchId: "solitaria" },

      // Ramo 2: O Colosso de Ferro
      { id:"gig_7_b3", label:"Postura de Ferro", tier:"base", cost: 15, requires:["gig_7_core"],
        description:"Bônus (1 FI). Movimento zero. Ganha +2 Defesa e +2 Armadura contra todas fontes.", dx: -10, dy: -225, branchId: "colosso" },
      { id:"gig_7_s5", label:"Escudo Refletor", tier:"support", cost: 10, requires:["gig_7_b3"],
        description: "Retaliação: Se inimigo errar, sofre Dano Contusão automático igual sua Força.", dx: -85, dy: -55, branchId: "colosso" },
      { id:"gig_7_s6", label:"O Inamovível", tier:"support", cost: 10, requires:["gig_7_b3"],
        description: "Defesa: Imune a ser empurrado, puxado, Caído ou movido contra vontade.", dx: 0, dy: -95, branchId: "colosso" },

      { id:"gig_7_b4", label:"Quebrar Lâmina", tier:"base", cost: 15, requires:["gig_7_core"],
        description:"Reação (2 FI). Intercepta ataque corpo a corpo p/ destruir a arma inimiga (Força+Armas Brancas).", dx: 120, dy: -210, branchId: "colosso" },
      { id:"gig_7_s7", label:"Aparo Perfeito", tier:"support", cost: 10, requires:["gig_7_b4"],
        description: "Defesa: Se quebrar arma inimiga com sucesso, anula o dano do ataque a zero.", dx: -85, dy: -55, branchId: "colosso" },
      { id:"gig_7_s8", label:"Desarmar e Conquistar", tier:"support", cost: 10, requires:["gig_7_b4"],
        description: "Controle: Alavanca arranca arma intacta p/ ser recolhida em vez de quebrada.", dx: 0, dy: -95, branchId: "colosso" },

      // Ramo 3: O Domador do Arsenal
      { id:"gig_7_b5", label:"Fluidez Marcial", tier:"base", cost: 15, requires:["gig_7_core"],
        description:"Passivo/Livre. Troca armas sem custo. Ataque com arma diferente da anterior ganha +2 Dados.", dx: 220, dy: -145, branchId: "arsenal" },
      { id:"gig_7_s9", label:"Ataque Combinado", tier:"support", cost: 10, requires:["gig_7_b5"],
        description: "Ofensivo: Após corpo a corpo, gasta 1 FI p/ ataque à distância como Bônus.", dx: -85, dy: -55, branchId: "arsenal" },
      { id:"gig_7_s10", label:"Estilo Duplo", tier:"support", cost: 10, requires:["gig_7_b5"],
        description: "Passiva: Luta com duas armas sem penalidade em parada de dados ou Defesa.", dx: 0, dy: -95, branchId: "arsenal" },

      { id:"gig_7_b6", label:"Sintonizar Artefato", tier:"base", cost: 15, requires:["gig_7_core"],
        description:"Livre (1x cena). Domina maldição de Artefato Selado p/ suprimir efeitos ou usar PE.", dx: 230, dy: 20, branchId: "arsenal" },
      { id:"gig_7_s11", label:"Vontade de Titã", tier:"support", cost: 10, requires:["gig_7_b6"],
        description: "Potência: Uses Vigor no lugar de Vontade p/ sintonizar com artefatos.", dx: -85, dy: -55, branchId: "arsenal" },
      { id:"gig_7_s12", label:"Sobrecarga Controlada", tier:"support", cost: 10, requires:["gig_7_b6"],
        description: "Risco: Gasta 1 FI ou PV p/ ativar poder do artefato com effect amplificado.", dx: 0, dy: -95, branchId: "arsenal" }
    ],
  },

  // ── SEQ 6: PALADINO DA ALVORADA ────────────────────────────────────────────────────────
  {
    id: "gig_6", seqNum: 6,
    label: "Paladino da Alvorada",
    focus: "Arsenal da Alvorada · Bastião Prateado · Luz da Purificação",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"gig_6_core", label:"O Paladino", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Luz corporal dissipa magias de Invisibilidade ou Sombras simples em 5m.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Arsenal da Alvorada
      { id:"gig_6_b1", label:"Lâmina da Alvorada", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Bônus (3 PE). Condensa luz em Espada de Duas Mãos. Ataques causam Dano Radiante Mágico. Contra Fantasmas/Demônios/Mortos-Vivos, reduz Armadura do alvo em -1 RD permanentemente por golpe.", dx: -220, dy: -150, branchId: "arsenal" },
      { id:"gig_6_s1", label:"Arsenal Versátil", tier:"support", cost: 10, requires:["gig_6_b1"],
        description:"Modificador (+1 PE). Condensa Machado Pesado (ignora Bloqueio) ou Lança (arremesso a 30m, 2d10 Dano Perfurante Radiante e explode).", dx: -85, dy: -55, branchId: "arsenal" },
      { id:"gig_6_s2", label:"Ventania de Aço", tier:"support", cost: 10, requires:["gig_6_b1"],
        description:"Modificador (+1 FI). Ataques disparam Onda Sônica num cone de 5m atrás do alvo primário. Inimigos testam Força (DT 2) ou sofrem 1d8 Dano Contundente e são empurrados 3m.", dx: 0, dy: -95, branchId: "arsenal" },

      { id:"gig_6_b2", label:"O Furacão de Luz", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Completa (6 PE + 2 FI). Ciclone de navalhas de luz num raio de 15m. Inimigos testam Agilidade (DT 3) ou sofrem 4d10 Dano Misto (Cortante + Radiante) (Dobrado em trevas). Recarga de 3 rodadas; não invoca armas por 2 rodadas.", dx: -130, dy: -230, branchId: "arsenal" },
      { id:"gig_6_s3", label:"Purificação pela Sangria", tier:"support", cost: 10, requires:["gig_6_b2"],
        description:"Modificador (+2 PE). Contra alvos Sangrando, aplica Purging Agony (Fadiga Extrema e 1d6 Dano Radiante Contínuo por 2 turnos).", dx: -85, dy: -55, branchId: "arsenal" },
      { id:"gig_6_s4", label:"Foco do Ciclone", tier:"support", cost: 10, requires:["gig_6_b2"],
        description:"Modificador. Concentra o Furacão em linha reta de 20m, elevando o dano base para 6d10.", dx: 0, dy: -95, branchId: "arsenal" },

      { id:"gig_6_b3", label:"Execução de Sombras", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Principal (4 PE). Golpe interage com plano imaterial. Ignora invisibilidade/ocultação/névoas, causa 2d8 Dano Radiante, remove ocultação e aplica Abalado.", dx: -220, dy: 150, branchId: "arsenal" },
      { id:"gig_6_s5", label:"Anular Intangibilidade", tier:"support", cost: 10, requires:["gig_6_b3"],
        description:"Modificador (+1 FI). Se o inimigo for Fantasma intangível, calcifica a alma (sofre dano integral e ganha Densidade Sólida, ficando vulnerável a ataques físicos mundanos por 1 rodada).", dx: -85, dy: -55, branchId: "arsenal" },
      { id:"gig_6_s6", label:"Clarão de Impacto", tier:"support", cost: 10, requires:["gig_6_b3"],
        description:"Modificador. Ao atingir o alvo, flash à queima-roupa impede a vítima de usar Reações por 1 turno.", dx: 0, dy: -95, branchId: "arsenal" },

      { id:"gig_6_b4", label:"Fluidez Bélica da Alvorada", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Passiva. Transmuta a luz nas mãos instantaneamente durante o combo de múltiplos ataques sem gastar ações.", dx: -130, dy: 240, branchId: "arsenal" },
      { id:"gig_6_s7", label:"Combo de Estilhaçamento", tier:"support", cost: 10, requires:["gig_6_b4"],
        description:"Modificador (+1 FI). Acertar 3 golpes seguidos alternando formas de armas impõe a condição Atordoado.", dx: -85, dy: -55, branchId: "arsenal" },
      { id:"gig_6_s8", label:"Aparo Transmutado", tier:"support", cost: 10, requires:["gig_6_b4"],
        description:"Reação (+1 PE). Ao sofrer ataque, transmuta arma em Escudo Torre Dourado, reduzindo o dano pela metade.", dx: 0, dy: -95, branchId: "arsenal" },

      // Ramo 2: O Bastião Prateado
      { id:"gig_6_b5", label:"A Armadura da Alvorada", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Bônus (4 PE). Placas de Prata e Luz dão +4 de Redução de Dano (RD Mítica). Sem penalidade de movimento. Dura até fim da cena ou até absorver 40 de dano.", dx: -10, dy: -225, branchId: "bastiao" },
      { id:"gig_6_s9", label:"Brilho Retaliativo", tier:"support", cost: 10, requires:["gig_6_b5"],
        description:"Modificador (+2 PE). Clarões da armadura quando atingido a curta distância aplicam Cego temporariamente no atacante.", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"gig_6_s10", label:"A Prata Sagrada", tier:"support", cost: 10, requires:["gig_6_b5"],
        description:"Passiva. Metal isola corpo de magias de Maldição de Sangue e Vodu (alvo inválido).", dx: 0, dy: -95, branchId: "bastiao" },

      { id:"gig_6_b6", label:"Forja do Sangue e Suor", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Reação/Livre (1d6 Dano Autoinfligido ou 1 FI). Se a Armadura da Alvorada quebrar, restaura instantaneamente seus PVs para 100%.", dx: 120, dy: -210, branchId: "bastiao" },
      { id:"gig_6_s11", label:"Supercondutor Adrenalina", tier:"support", cost: 10, requires:["gig_6_b6"],
        description:"Modificador. Soldar a armadura concede +1 Ação de Movimento Gratuita no próximo turno.", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"gig_6_s12", label:"Explosão do Descarte", tier:"support", cost: 10, requires:["gig_6_b6"],
        description:"Modificador (+3 PE). Sacrifica a couraça avariada para explodi-la: 2d10 Dano Perfurante em área e Knockback.", dx: 0, dy: -95, branchId: "bastiao" },

      { id:"gig_6_b7", label:"O Expresso de Prata", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Principal/Movimento (3 PE + 1 FI). Avanço em linha reta de até 30m atropelando alvos. Inimigos testam Força/Destreza (DT 3) ou sofrem 3d8 Dano Esmagamento Sônico e caem. Destrói muros de pedra.", dx: -10, dy: 225, branchId: "bastiao" },
      { id:"gig_6_s13", label:"Carga do Juggernaut", tier:"support", cost: 10, requires:["gig_6_b7"],
        description:"Modificador (+1 FI). O avanço ignora barreiras e debuffs ambientais ou de terreno.", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"gig_6_s14", label:"Interceptação Colossal", tier:"support", cost: 10, requires:["gig_6_b7"],
        description:"Reação. Intercepta projétil direcionado a aliado adjacente, absorvendo o dano integralmente.", dx: 0, dy: -95, branchId: "bastiao" },

      { id:"gig_6_b8", label:"O Sangue de Jotun", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Bônus (3 PE). Pele cinza-azulada concede Resistência Física Orgânica: dano físico mundano que penetrar a carne é reduzido pela metade.", dx: 120, dy: 210, branchId: "bastiao" },
      { id:"gig_6_s15", label:"Imunidade Transfiguração", tier:"support", cost: 10, requires:["gig_6_b8"],
        description:"Passiva. Sangue de gigante concede imunidade a metamorfoses hostis e drenagem de sangue (Lifesteal).", dx: -85, dy: -55, branchId: "bastiao" },
      { id:"gig_6_s16", label:"Adrenalina Titânica", tier:"support", cost: 10, requires:["gig_6_b8"],
        description:"Modificador (+2 PE). Quando a armadura de luz ceder deixando a pele exposta, recupera 1 FI instantaneamente.", dx: 0, dy: -95, branchId: "bastiao" },

      // Ramo 3: A Luz da Purificação
      { id:"gig_6_b9", label:"Clarão da Alvorada", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Completa (6 PE). Sol Nascente em raio de 50m: dissipa ilusões visuais; causa 3d10 Dano Radiante e atordoa Fantasmas/Sombras; impõe desvantagem em defesas de Demônios/Espíritos por 3 rodadas.", dx: 220, dy: -145, branchId: "purificacao" },
      { id:"gig_6_s17", label:"Purificação de Miasmas", tier:"support", cost: 10, requires:["gig_6_b9"],
        description:"Modificador (+2 PE). Limpa completamente a área de nuvens venenosas, epidemias e esporos da morte.", dx: -85, dy: -55, branchId: "purificacao" },
      { id:"gig_6_s18", label:"Ofuscamento Punitivo", tier:"support", cost: 10, requires:["gig_6_b9"],
        description:"Modificador. Hereges e lacaios das trevas em raio de 10m sofrem 1d6 Dano Radiante e ficam Cegos.", dx: 0, dy: -95, branchId: "purificacao" },

      { id:"gig_6_b10", label:"Gigantismo da Ira", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Bônus (3 PE). Cresce drasticamente. Força ganha Vantagem por 3 rodadas. Alcance corpo a corpo expandido para 3m, atingindo múltiplos inimigos no arco.", dx: 230, dy: 20, branchId: "purificacao" },
      { id:"gig_6_s19", label:"Pisão Sísmico", tier:"support", cost: 10, requires:["gig_6_b10"],
        description:"Movimento (+1 FI). Bota colide contra o chão, rachando-o em raio de 5m. Inimigos testam equilíbrio ou caem.", dx: -85, dy: -55, branchId: "purificacao" },
      { id:"gig_6_s20", label:"O Agarrão do Titã", tier:"support", cost: 10, requires:["gig_6_b10"],
        description:"Modificador. Agarra inimigo com uma mão (teste de Força), imobilizando-o e deixando a outra mão livre para atacar com a espada.", dx: 0, dy: -95, branchId: "purificacao" },

      { id:"gig_6_b11", label:"Fôlego Inesgotável", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Passiva Absoluta. Imunidade à condição Exausto e debuffs de fadiga, sono, letargia ou apatia da Via das Trevas/Morte.", dx: 220, dy: 150, branchId: "purificacao" },
      { id:"gig_6_s21", label:"Fúria Além da Falência", tier:"support", cost: 10, requires:["gig_6_b11"],
        description:"Reação (+1 FI). Se PV cair abaixo de 20%, restaura instantaneamente 100% do seu PE máximo.", dx: -85, dy: -55, branchId: "purificacao" },
      { id:"gig_6_s22", label:"Transfusão de Vigor", tier:"support", cost: 10, requires:["gig_6_b11"],
        description:"Modificador (+2 PE). Toca em aliado para acordá-lo de sono mágico e curar debuffs de fadiga.", dx: 0, dy: -95, branchId: "purificacao" },

      { id:"gig_6_b12", label:"Pulso Sagrado", tier:"base", cost: 15, requires:["gig_6_core"],
        description:"Principal/Pulso (4 PE). Limpa espectro eletromagnético em raio de 15m: curto-circuita robôs/armadilhas do Paragon; impõe desvantagem em conjurações de eletricidade/raios; purga radiação de aliados.", dx: 130, dy: 240, branchId: "purificacao" },
      { id:"gig_6_s23", label:"Isolamento Tático", tier:"support", cost: 10, requires:["gig_6_b12"],
        description:"Modificador. O pulso corta comunicações telepáticas e auriculares de inimigos em raio de 50m.", dx: -85, dy: -55, branchId: "purificacao" },
      { id:"gig_6_s24", label:"Antídoto Sanguíneo", tier:"support", cost: 10, requires:["gig_6_b12"],
        description:"Modificador (+2 PE). Esteriliza a biologia de um aliado em curto alcance, interrompendo pragas divinas.", dx: 0, dy: -95, branchId: "purificacao" }
    ],
  },

  // ── SEQ 5: GUARDIÃO ────────────────────────────────────────────────────────────────────
  {
    id: "gig_5", seqNum: 5,
    label: "Guardião",
    focus: "Fortaleza do Alvorecer · Mente Imaculada · Sacrifício do Mártir",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"gig_5_core", label:"O Guardião", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Declara Guarda Absoluta: 1x/combate, anula completamente o dano do ataque que não esquivaria.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Fortaleza do Alvorecer
      { id:"gig_5_b1", label:"A Postura do Protetor", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Principal (6 PE + 1 FI). Finca arma no solo: duas paredes invisíveis indestrutíveis (5m cada) protegem a retaguarda e flancos. Aliados ganham Cobertura Total. Atacar derruba a muralha.", dx: -220, dy: -150, branchId: "fortaleza" },
      { id:"gig_5_s1", label:"Barreira Sinergética", tier:"support", cost: 20, requires:["gig_5_b1"],
        description:"Modificador (+4 PE). Couraça reage à postura duplicando sua Redução de Dano (RD) em 360º.", dx: -85, dy: -55, branchId: "fortaleza" },
      { id:"gig_5_s2", label:"O Vácuo Frontal", tier:"support", cost: 20, requires:["gig_5_b1"],
        description:"Passiva. Se a barreira invisível sofrer 50+ dano num turno, ganha +1 FI extra no próximo turno.", dx: 0, dy: -95, branchId: "fortaleza" },

      { id:"gig_5_b2", label:"Escudo Carne Compartilhada", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Bônus (5 PE + 1 FI). Lança fios de luz a aliados (raio 10m) por 3 rodadas: 50% de qualquer dano que eles sofram é redirecionado a você (mitigado por sua armadura).", dx: -130, dy: -230, branchId: "fortaleza" },
      { id:"gig_5_s3", label:"Absorção Balística", tier:"support", cost: 20, requires:["gig_5_b2"],
        description:"Modificador (+2 PE). Todo dano de projéteis ou armas de fogo de inimigos de Nvl 5 ou menor redirecionado a você cai a zero.", dx: -85, dy: -55, branchId: "fortaleza" },
      { id:"gig_5_s4", label:"O Sangue Ferve", tier:"support", cost: 20, requires:["gig_5_b2"],
        description:"Passiva. Para cada aliado que transferir dano para você num turno, seu próximo ataque ganha +1 Dado de Dano.", dx: 0, dy: -95, branchId: "fortaleza" },

      { id:"gig_5_b3", label:"A Abertura Calculada", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Livre. Ao atacar a partir de Postura do Protetor (cancelando-a), o primeiro golpe recebe Vantagem Absoluta (+3 Dados) e o alvo não pode usar Reações.", dx: -220, dy: 150, branchId: "fortaleza" },
      { id:"gig_5_s5", label:"Onda de Choque Escudo", tier:"support", cost: 20, requires:["gig_5_b3"],
        description:"Modificador (+2 FI). Paredes invisíveis explodem ao levantar a espada: 3d8 Dano Força e Knockback de 5m em área de 3m.", dx: -85, dy: -55, branchId: "fortaleza" },
      { id:"gig_5_s6", label:"Guarda Reciclável", tier:"support", cost: 20, requires:["gig_5_b3"],
        description:"Modificador (+3 PE). Imediatamente após atacar com a Abertura, finca a espada de volta, reerguendo a muralha.", dx: 0, dy: -95, branchId: "fortaleza" },

      { id:"gig_5_b4", label:"Aegis Sem Frestas", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Passiva. Imunidade à propriedade 'Penetrante'. Ataques inimigos que ignoram armadura ou atacam direto a vida são obrigados a testar contra sua RD total.", dx: -130, dy: 240, branchId: "fortaleza" },
      { id:"gig_5_s7", label:"O Fio Quebrado", tier:"support", cost: 20, requires:["gig_5_b4"],
        description:"Modificador. A arma/magia inimiga que tentou ignorar sua armadura sofre estresse e perde -1 Dado de Dano no combate.", dx: -85, dy: -55, branchId: "fortaleza" },
      { id:"gig_5_s8", label:"Proteção da Vanguarda", tier:"support", cost: 20, requires:["gig_5_b4"],
        description:"Reação (+2 PE). Estende a imunidade a ataques Penetrantes para um aliado a até 5m de você.", dx: 0, dy: -95, branchId: "fortaleza" },

      // Ramo 2: A Mente Imaculada e o Tempo Lento
      { id:"gig_5_b5", label:"A Visão da Verdade", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Passiva Absoluta. Imunidade a magias de Ilusão, Invisibilidade, Cópia ou Miragem de Nvl 4 ou menor. Vê contornos de luz real do Boss e sombras reais.", dx: -10, dy: -225, branchId: "mente" },
      { id:"gig_5_s9", label:"Lâmina Reveladora", tier:"support", cost: 20, requires:["gig_5_b5"],
        description:"Modificador. Atacar ilusão causa dano à farsa e viaja pelo elo: o conjurador original sofre metade do dano físico.", dx: -85, dy: -55, branchId: "mente" },
      { id:"gig_5_s10", label:"Grito do Despertar", tier:"support", cost: 20, requires:["gig_5_b5"],
        description:"Bônus (+4 PE). Ruge a verdade limpando aliados (raio 10m) de condições como Confuso, Cego ou Fascinado por ilusões.", dx: 0, dy: -95, branchId: "mente" },

      { id:"gig_5_b6", label:"Resistência Espiritual Estendida", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Reação Especial (6 PE + 2 FI). Contra Fios Espirituais, Parasitas ou Controle Mental: triplica o tempo de conjuração do inimigo para 3 turnos inteiros.", dx: 120, dy: -210, branchId: "mente" },
      { id:"gig_5_s11", label:"Exaustão do Titereiro", tier:"support", cost: 20, requires:["gig_5_b6"],
        description:"Modificador. A cada turno em que o inimigo mantiver a canalização retardada, ele perde 10 PEs.", dx: -85, dy: -55, branchId: "mente" },
      { id:"gig_5_s12", label:"O Caçador Furioso", tier:"support", cost: 20, requires:["gig_5_b6"],
        description:"Modificador (+1 FI). Para cada turno perdido pelo inimigo tentando canalizar, ganha +1 Movimento e +1d10 Dano.", dx: 0, dy: -95, branchId: "mente" },

      { id:"gig_5_b7", label:"Limpeza de Alvorada", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Passiva. Seus ataques de luz ganham Dano Verdadeiro Conceptivo. Ignora imunidades a danos físicos/mágicos de seres intangíveis/espectros.", dx: -10, dy: 225, branchId: "mente" },
      { id:"gig_5_s13", label:"Cauterização de Alma", tier:"support", cost: 20, requires:["gig_5_b7"],
        description:"Modificador (+2 FI). Imbuindo o Furacão de Luz, fantasmas e sombras perdem voo e intangibilidade por 2 rodadas.", dx: -85, dy: -55, branchId: "mente" },
      { id:"gig_5_s14", label:"Estilhaçar Campo Força", tier:"support", cost: 20, requires:["gig_5_b7"],
        description:"Modificador. Corta regras de imunidades de escudos elementares ou barreiras inimigas, destruindo-os como vidro.", dx: 0, dy: -95, branchId: "mente" },

      { id:"gig_5_b8", label:"Abalo Sísmico Defensivo", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Reação Especial (4 PE + 1 FI). Ao receber ataque massivo contra a barreira, redireciona inércia ao solo: mini-terremoto em raio de 10m à frente impõe 3d8 Dano Contundente e caem.", dx: 120, dy: 210, branchId: "mente" },
      { id:"gig_5_s15", label:"Erupção da Alvorada", tier:"support", cost: 20, requires:["gig_5_b8"],
        description:"Modificador (+3 PE). Fissuras no chão jorram luz: mortos-vivos e sombras sofrem Dano Radiante Dobrado e perdem resistências.", dx: -85, dy: -55, branchId: "mente" },
      { id:"gig_5_s16", label:"Retenção de Inércia", tier:"support", cost: 20, requires:["gig_5_b8"],
        description:"Modificador. Se o terremoto derrubar pelo menos um inimigo, reembolsa instantaneamente o FI gasto na ativação.", dx: 0, dy: -95, branchId: "mente" },

      // Ramo 3: O Sacrifício do Mártir
      { id:"gig_5_b9", label:"Provocação da Alvorada", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Bônus (4 PE). Bate arma no escudo gerando ressonância. Inimigos (raio 20m) testam Vontade (DT 3) ou são Provocados por 2 turnos, atacando apenas você.", dx: 220, dy: -145, branchId: "martir" },
      { id:"gig_5_s17", label:"Glória do Mártir", tier:"support", cost: 20, requires:["gig_5_b9"],
        description:"Modificador (+2 PE). Inimigo provocado que tentar usar magias de área sofre -3 Dados em sua potência arcana.", dx: -85, dy: -55, branchId: "martir" },
      { id:"gig_5_s18", label:"Foco de Retaliação", tier:"support", cost: 20, requires:["gig_5_b9"],
        description:"Passiva. Cada golpe recebido de inimigo sob Provocação gera +1 FI para sua reserva.", dx: 0, dy: -95, branchId: "martir" },

      { id:"gig_5_b10", label:"O Peso da Vanguarda", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Reação Especial (5 PE). Transfere para si um debuff (Veneno, Sangramento, Corrupção) lançado contra aliado em 10m. Seu corpo extingue a praga em 1 rodada.", dx: 230, dy: 20, branchId: "martir" },
      { id:"gig_5_s19", label:"Purga Violenta", tier:"support", cost: 20, requires:["gig_5_b10"],
        description:"Modificador (+1 FI). No instante em que seu corpo destrói a praga, causa 2d8 Dano Radiante a inimigos em 3m.", dx: -85, dy: -55, branchId: "martir" },
      { id:"gig_5_s20", label:"Escudo Simpático", tier:"support", cost: 20, requires:["gig_5_b10"],
        description:"Modificador (+2 PE). Aliado limpo do debuff ganha escudo temporário com metade de sua armadura base no próximo turno.", dx: 0, dy: -95, branchId: "martir" },

      { id:"gig_5_b11", label:"Sangue de Prata", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Passiva Absoluta. Sangue brilha ao sofrer dano letal crítico (20+ PV num golpe): cura passivamente 1d10 PV de aliados em raio de 5m.", dx: 220, dy: 150, branchId: "martir" },
      { id:"gig_5_s21", label:"Estancar Bruto", tier:"support", cost: 20, requires:["gig_5_b11"],
        description:"Modificador. Coagula ferida imediatamente, recuperando 1d6 PV para si após curar aliados.", dx: -85, dy: -55, branchId: "martir" },
      { id:"gig_5_s22", label:"Cegueira Sanguínea", tier:"support", cost: 20, requires:["gig_5_b11"],
        description:"Modificador (+1 FI). Espirro de luz da ferida cega o agressor que causou o crítico por 1 rodada.", dx: 0, dy: -95, branchId: "martir" },

      { id:"gig_5_b12", label:"Voto de Inabalabilidade", tier:"base", cost: 30, requires:["gig_5_core"],
        description:"Principal (8 PE + 2 FI). Por 3 rodadas: deslocamento vai a 0, Redução de Dano (Absorção) é duplicada. Ataques frontais são estilhaçados no peito.", dx: 130, dy: 240, branchId: "martir" },
      { id:"gig_5_s23", label:"Bastião de Cura", tier:"support", cost: 20, requires:["gig_5_b12"],
        description:"Modificador (+3 PE). Enquanto estático no Voto, cura passivamente 2d8 PV no início de cada rodada.", dx: -85, dy: -55, branchId: "martir" },
      { id:"gig_5_s24", label:"Avanço Lento", tier:"support", cost: 20, requires:["gig_5_b12"],
        description:"Modificador (+1 FI). Concede direito de se mover 3m por turno, empurrando qualquer inimigo na reta.", dx: 0, dy: -95, branchId: "martir" }
    ],
  },

  // ── SEQ 4: CAÇADOR DE DEMÔNIOS ─────────────────────────────────────────────────────────
  {
    id: "gig_4", seqNum: 4,
    label: "Caçador de Demônios",
    focus: "Presciência do Predador · Alquimia da Guerra · Armadilhas e Éter",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"gig_4_core", label:"O Caçador", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Pode assumir Forma Mítica de Ciclope. Marca fura barreiras: causa dano em inimigos imunes.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Presciência do Predador
      { id:"gig_4_b1", label:"O Olho do Caçador", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Livre (2 PE). Olho vertical brilha: lê código orgânico de alvo em 50m. Revela natureza (Ilusão, Humano, etc.), PVs atuais, e fraquezas elementares.", dx: -220, dy: -150, branchId: "presciencia" },
      { id:"gig_4_s1", label:"Polígrafo Divino", tier:"support", cost: 20, requires:["gig_4_b1"],
        description:"Passiva. Detecta com precisão absoluta se qualquer NPC ou inimigo mentir ou omitir fatos.", dx: -85, dy: -55, branchId: "presciencia" },
      { id:"gig_4_s2", label:"Foco no Âmago", tier:"support", cost: 20, requires:["gig_4_b1"],
        description:"Modificador (+1 FI). Revela causa raiz de imunidades ou cura infinita de Bosses na arena.", dx: 0, dy: -95, branchId: "presciencia" },

      { id:"gig_4_b2", label:"Ocultação de Intenção", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Passiva Absoluta. Cérebro não emite ondas de agressão. Imunidade a leituras mentais e previsões. Ataques não ativam Sexto Sentido inimigo.", dx: -130, dy: -230, branchId: "presciencia" },
      { id:"gig_4_s3", label:"Ataque Inesperado", tier:"support", cost: 20, requires:["gig_4_b2"],
        description:"Modificador. Primeiro ataque físico contra Boss ganha Vantagem Extrema (+3 Dados) e ignora reações.", dx: -85, dy: -55, branchId: "presciencia" },
      { id:"gig_4_s4", label:"Apatia Sanguinária", tier:"support", cost: 20, requires:["gig_4_b2"],
        description:"Modificador (+3 PE). Estende Ocultação de Intenção para todo o grupo por 1 rodada.", dx: 0, dy: -95, branchId: "presciencia" },

      { id:"gig_4_b3", label:"Bloqueio Dimensional", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Reação Especial (4 PE). Lê dobras espaciais: faz teste de Aparar/Bloqueio e anula 100% do dano de ataques espaciais inevitáveis/teleportes pelas costas.", dx: -220, dy: 150, branchId: "presciencia" },
      { id:"gig_4_s5", label:"Desarme Espacial", tier:"support", cost: 20, requires:["gig_4_b3"],
        description:"Modificador (+1 FI). Ao aparar o golpe do portal, quebra a arma ou o braço mágico do inimigo do outro lado.", dx: -85, dy: -55, branchId: "presciencia" },
      { id:"gig_4_s6", label:"Avanço Pelo Rastro", tier:"support", cost: 20, requires:["gig_4_b3"],
        description:"Modificador (+2 PE). Atravessa a fenda aberta e ressurge cara a cara com o conjurador distante.", dx: 0, dy: -95, branchId: "presciencia" },

      { id:"gig_4_b4", label:"Foco Exterminador", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Principal (5 PE + 1 FI). Marca alvo por 3 rodadas: ignora clones/ilusões atingindo apenas o original. Alvo tem -2 dados em ataques que não sejam em você.", dx: -130, dy: 240, branchId: "presciencia" },
      { id:"gig_4_s7", label:"Cegueira Protetora", tier:"support", cost: 20, requires:["gig_4_b4"],
        description:"Modificador (+3 PE). Se o alvo tentar atacar aliados, pânico cancela a ação e faz perder a Ação Principal.", dx: -85, dy: -55, branchId: "presciencia" },
      { id:"gig_4_s8", label:"Abate Punitivo", tier:"support", cost: 20, requires:["gig_4_b4"],
        description:"Modificador. Ao fim das 3 rodadas, alvo sofre 1d6 Dano Verdadeiro para cada golpe que você desferiu nele.", dx: 0, dy: -95, branchId: "presciencia" },

      // Ramo 2: A Alquimia da Guerra
      { id:"gig_4_b5", label:"Forja de Óleos Sagrados", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Bônus (3 PE). Sintetiza resina em arma: próximo golpe causa +2d8 Dano Elemental (Raio/Gelo/Fogo/Ácido/Purificação) e debuffs de status associados.", dx: -10, dy: -225, branchId: "alquimia" },
      { id:"gig_4_s9", label:"Respingo Alquímico", tier:"support", cost: 20, requires:["gig_4_b5"],
        description:"Modificador (+2 PE). Explosão no impacto: inimigos a até 1.5m sofrem metade e contraem os debuffs.", dx: -85, dy: -55, branchId: "alquimia" },
      { id:"gig_4_s10", label:"Óleo Persistente", tier:"support", cost: 20, requires:["gig_4_b5"],
        description:"Modificador (+1 FI). O óleo gruda no metal de forma estável, conservando o bônus elemental por 3 rodadas.", dx: 0, dy: -95, branchId: "alquimia" },

      { id:"gig_4_b6", label:"Estilo Ortodoxo: Duas Espadas", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Passiva/Principal (4 PE). Empunha armas pesadas nas duas mãos sem penalidades. +1 ataque físico grátis. Permite aplicar dois óleos elementais diferentes.", dx: 120, dy: -210, branchId: "alquimia" },
      { id:"gig_4_s11", label:"Reação Quimérica", tier:"support", cost: 20, requires:["gig_4_b6"],
        description:"Modificador (+4 PE). Ativar elementos opostos (Fogo e Gelo) no mesmo turno causa explosão de 3d10 Dano extra.", dx: -85, dy: -55, branchId: "alquimia" },
      { id:"gig_4_s12", label:"Furacão de Aço Duplo", tier:"support", cost: 20, requires:["gig_4_b6"],
        description:"Modificador (+2 FI). Giro ataca todos a 3m e aplica ambos os óleos a todo o grupo inimigo.", dx: 0, dy: -95, branchId: "alquimia" },

      { id:"gig_4_b7", label:"Elixires de Mutação", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Ritual Rápido/Livre (5 PE). Ingere poções de monstros: ganha Imunidade a Venenos, Visão Escuro ou -50% Dano Mágico por toda a cena.", dx: -10, dy: 225, branchId: "alquimia" },
      { id:"gig_4_s13", label:"Sangue Tóxico", tier:"support", cost: 20, requires:["gig_4_b7"],
        description:"Modificador (1d6 Dano Autoinfligido). Corpo cáustico: inimigo que ferir corpo a corpo sofre 2d8 Dano Ácido e fica Envenenado.", dx: -85, dy: -55, branchId: "alquimia" },
      { id:"gig_4_s14", label:"Frenesi de Recuperação", tier:"support", cost: 20, requires:["gig_4_b7"],
        description:"Modificador (+3 PE). Hiperatividade celular regenera passivamente (1d10 + Vigor) PV no início de cada rodada.", dx: 0, dy: -95, branchId: "alquimia" },

      { id:"gig_4_b8", label:"Marcas Especiais Combate", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Reação/Bônus (4 PE). Desenha selos no ar: Marca Ignição (cone de fogo de 3m cega e 2d6 dano); Marca Repulsão (absorve impacto frontal e recua agressor); Marca Armadilha (glifo reduz 50% deslocamento).", dx: 120, dy: 210, branchId: "alquimia" },
      { id:"gig_4_s15", label:"Marca Supercarregada", tier:"support", cost: 20, requires:["gig_4_b8"],
        description:"Modificador (+2 FI). Ignição reduz -2 RD permanentemente; Armadilha aplica Imobilizado.", dx: -85, dy: -55, branchId: "alquimia" },
      { id:"gig_4_s16", label:"Conjuração Tátil", tier:"support", cost: 20, requires:["gig_4_b8"],
        description:"Modificador. Grava Repulsão na bota: próximo ataque de chute derruba alvo como Caído.", dx: 0, dy: -95, branchId: "alquimia" },

      // Ramo 3: As Armadilhas e o Éter
      { id:"gig_4_b9", label:"Vapor Óleos Essenciais", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Principal (6 PE). Nebuliza poções num raio de 20m por 3 rodadas: Vapor Purificador (varre miasmas/gases); Vapor da Decadência (cura e regeneração de inimigos caem a 0).", dx: 220, dy: -145, branchId: "armadilhas" },
      { id:"gig_4_s17", label:"Incineração de Vapores", tier:"support", cost: 20, requires:["gig_4_b9"],
        description:"Modificador (+3 PE). Combustão termobárica via Ignição inflige 4d10 Dano Fogo Mítico em todos os envolvidos.", dx: -85, dy: -55, branchId: "armadilhas" },
      { id:"gig_4_s18", label:"Bálsamo do Caçador", tier:"support", cost: 20, requires:["gig_4_b9"],
        description:"Modificador. Vapor purga instantaneamente as condições Atordoado, Dormindo ou Confuso dos aliados.", dx: 0, dy: -95, branchId: "armadilhas" },

      { id:"gig_4_b10", label:"Armadilhas de Exorcismo", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Bônus (4 PE). Planta selo de luz invisível: pisotear de inimigo corrompido/demônio causa 3d8 Dano Sagrado e Enraizado por 2 rodadas.", dx: 230, dy: 20, branchId: "armadilhas" },
      { id:"gig_4_s19", label:"Detonação em Cadeia", tier:"support", cost: 20, requires:["gig_4_b10"],
        description:"Modificador. Se Boss ou Elite ativar armadilha, atrai e detona todos os outros selos da sala nele.", dx: -85, dy: -55, branchId: "armadilhas" },
      { id:"gig_4_s20", label:"Selo de Silêncio", tier:"support", cost: 20, requires:["gig_4_b10"],
        description:"Modificador. Bloqueia a laringe do cativo, aplicando Silenciado incondicional enquanto enraizado.", dx: 0, dy: -95, branchId: "armadilhas" },

      { id:"gig_4_b11", label:"O Bloqueio do Éter", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Reação/Passiva (5 PE + 1 FI). Espaço recusa dobras e teleportes em raio de 30m. Maldições lançadas contra você sofrem 80% de redução.", dx: 220, dy: 150, branchId: "armadilhas" },
      { id:"gig_4_s21", label:"Interceptação Sombra", tier:"support", cost: 20, requires:["gig_4_b11"],
        description:"Modificador. Tentativas de viagem pelas sombras ou paredes falham e ejetam inimigo caótico no chão.", dx: -85, dy: -55, branchId: "armadilhas" },
      { id:"gig_4_s22", label:"Refração de Maldição", tier:"support", cost: 20, requires:["gig_4_b11"],
        description:"Modificador. Maldição atenuada que colidir no bloqueio é ricocheteada contra subordinados do Boss.", dx: 0, dy: -95, branchId: "armadilhas" },

      { id:"gig_4_b12", label:"A Atenuação de Maldições", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Reação Especial (5 PE + 1 FI). Intercepta maldições de morte súbita/vodu/doença. Corta dano em 80% e reduz duração para apenas 1 rodada.", dx: 130, dy: 240, branchId: "armadilhas" },
      { id:"gig_4_s23", label:"Rebote Puritano", tier:"support", cost: 20, requires:["gig_4_b12"],
        description:"Modificador (+4 PE). Backlash causa 3d8 Dano de Luz Punitiva ao conjurador da praga.", dx: -85, dy: -55, branchId: "armadilhas" },
      { id:"gig_4_s24", label:"Blindagem Contínua", tier:"support", cost: 20, requires:["gig_4_b12"],
        description:"Modificador (+1 FI). Seu grupo ganha imunidade absoluta àquela maldição filtrada pelo resto da batalha.", dx: 0, dy: -95, branchId: "armadilhas" },

      { id:"gig_4_b13", label:"Moldar a Alvorada", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Principal (6 PE). Forja luz em correntes/jaulas sólidas: alvo faz teste de evasão ou fica Imobilizado. Hereges sofrem Dano Radiante Contínuo.", dx: 180, dy: 80, branchId: "armadilhas" },
      { id:"gig_4_s25", label:"Piso de Prata Brilhante", tier:"support", cost: 20, requires:["gig_4_b13"],
        description:"Modificador. Transforma o chão em estrepes rúnicos: zumbis/aberrações recebem Deslocamento Zero.", dx: -85, dy: -55, branchId: "armadilhas" },
      { id:"gig_4_s26", label:"Celas Ampliadas", tier:"support", cost: 20, requires:["gig_4_b13"],
        description:"Modificador (+4 PE). Forja Jaula de Luz massiva para capturar até 4 alvos adjacentes de uma vez.", dx: 0, dy: -95, branchId: "armadilhas" },

      { id:"gig_4_b14", label:"Destilar a Aberração", tier:"base", cost: 30, requires:["gig_4_core"],
        description:"Ritual Rápido (6 PE). Extrai órgão de monstro abatido para ganhar mutação adaptativa (Imunidade Fogo, Visão Térmica) por 10 minutos.", dx: 80, dy: 180, branchId: "armadilhas" },
      { id:"gig_4_s27", label:"Catálise no Aliado", tier:"support", cost: 20, requires:["gig_4_b14"],
        description:"Modificador. Injeta a poção e transfere a imunidade/mutação direto para o Tanque/Assassino do grupo.", dx: -85, dy: -55, branchId: "armadilhas" },
      { id:"gig_4_s28", label:"Mutação de Adrenalina", tier:"support", cost: 20, requires:["gig_4_b14"],
        description:"Modificador (+1 FI). Choque biológico restaura 2d10 PV de forma instantânea e zera exaustão física.", dx: 0, dy: -95, branchId: "armadilhas" }
    ],
  },

  // ── SEQ 3: CAVALEIRO DE PRATA ──────────────────────────────────────────────────────────
  {
    id: "gig_3", seqNum: 3,
    label: "Cavaleiro de Prata",
    focus: "Metalurgia Assassina · Titã de Mercúrio · Luz Assassina (Sombras)",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"gig_3_core", label:"O Cavaleiro", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Absorve metais de armaduras do mundo, usa espadas na área como teletransporte.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Metalurgia Assassina
      { id:"gig_3_b1", label:"Rapieira de Prata", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Principal (8 PE + 1 FI). Projeta agulha de luz a até 100m. Desmaterializa e surge dentro do alvo: Acerto Automático ignora escudos/armaduras causando 5d10 Dano Perfurante.", dx: -220, dy: -150, branchId: "metalurgia" },
      { id:"gig_3_s1", label:"Dilacerador de Montanhas", tier:"support", cost: 20, requires:["gig_3_b1"],
        description:"Modificador (+4 PE). Feixe ganha 30m de envergadura sob peso gravitacional: causa dano contundente em escala de área.", dx: -85, dy: -55, branchId: "metalurgia" },
      { id:"gig_3_s2", label:"A Víbora Múltipla", tier:"support", cost: 20, requires:["gig_3_b1"],
        description:"Modificador (+2 FI). Rapieira estica estancando pulmões do alvo: aplica Paralisado de Dor.", dx: 0, dy: -95, branchId: "metalurgia" },

      { id:"gig_3_b2", label:"O Exército de Mercúrio", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Principal (8 PE + 2 FI). Sangue prateado ergue 2 Cavaleiros Espelhados. Lutam em melee, usam rapieiras menores e atraem/anulam aggro.", dx: -130, dy: -230, branchId: "metalurgia" },
      { id:"gig_3_s3", label:"Fusão Sanguinária", tier:"support", cost: 20, requires:["gig_3_b2"],
        description:"Reação. Sob ameaça de morte (Hit-kill), permuta de coordenada instantaneamente com o clone, que é destruído no seu lugar.", dx: -85, dy: -55, branchId: "metalurgia" },
      { id:"gig_3_s4", label:"Tempestade Coordenada", tier:"support", cost: 20, requires:["gig_3_b2"],
        description:"Modificador. Supressão por flanqueamento da tríade confere status de Acerto Crítico Automático ao seu ataque principal.", dx: 0, dy: -95, branchId: "metalurgia" },

      { id:"gig_3_b3", label:"Bênção Ancestral", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Passiva Absoluta. Devoção consagra bênção: Bênção do Rei dos Gigantes (Críticos causam Dano Dobrado) ou Bênção de Klein (sua carne dissolve na lâmina via teleporte de combate).", dx: -220, dy: 150, branchId: "metalurgia" },
      { id:"gig_3_s5", label:"Metamorfose Tática", tier:"support", cost: 20, requires:["gig_3_b3"],
        description:"Modificador (+3 PE). Viajando dissolvido na lâmina, fura barreiras/escudos míticos surgindo no interior da guarda cega.", dx: -85, dy: -55, branchId: "metalurgia" },
      { id:"gig_3_s6", label:"O Impacto Divino", tier:"support", cost: 20, requires:["gig_3_b3"],
        description:"Modificador (+2 FI). (Aurmir). Ataque corporal gera tremor (raio 10m) e degrada -3 de armadura do inimigo permanentemente.", dx: 0, dy: -95, branchId: "metalurgia" },

      { id:"gig_3_b4", label:"A Serpente de Prata", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Principal (8 PE + 1 FI). Molda feixe em serpente gigante que rasga o solo em fenda linear de 30m. Inimigos testam Agilidade (DT 4) ou caem sofrendo 4d10 Dano.", dx: -130, dy: 240, branchId: "metalurgia" },
      { id:"gig_3_s7", label:"Fome da Serpente", tier:"support", cost: 20, requires:["gig_3_b4"],
        description:"Modificador (+4 PE). Estática luminosa permanece no fosso por 1 rodada causando Dano Contínuo de Luz Sagrada.", dx: -85, dy: -55, branchId: "metalurgia" },
      { id:"gig_3_s8", label:"O Bote Dimensional", tier:"support", cost: 20, requires:["gig_3_b4"],
        description:"Modificador (+2 FI). Desliza por dentro do próprio feixe de luz e ressurge exatamente no fim do trajeto de 30m.", dx: 0, dy: -95, branchId: "metalurgia" },

      // Ramo 2: O Titã de Mercúrio
      { id:"gig_3_b5", label:"Liquefação de Mercúrio", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Reação/Bônus (6 PE). Derrete o corpo de gigante em metal líquido maleável: ganha 100% Imunidade a Dano Físico/Mágico de Impacto e Corte. Move-se veloz livre de amarras.", dx: -10, dy: -225, branchId: "tita" },
      { id:"gig_3_s9", label:"O Asfixiador Metálico", tier:"support", cost: 20, requires:["gig_3_b5"],
        description:"Modificador (+4 PE + 1 FI). Escorre em Boss: enclausura-o sob Paralisia/Cegueira/Silêncio total, causando 3d10 Dano de Asfixia Verdadeiro/turno.", dx: -85, dy: -55, branchId: "tita" },
      { id:"gig_3_s10", label:"O Protetor Sincronizado", tier:"support", cost: 20, requires:["gig_3_b5"],
        description:"Modificador. Metal envolve aliado vestindo-o como armadura: concede +6 de Armadura. Braços de mercúrio atacam no turno dele.", dx: 0, dy: -95, branchId: "tita" },

      { id:"gig_3_b6", label:"O Escudo de Anjos", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Passiva/Reação. Defesa passiva anula dano de inimigos menores. Reação Especial (2 FI): mitiga e anula 50% de qualquer dano colossal de nível Anjo.", dx: 120, dy: -210, branchId: "tita" },
      { id:"gig_3_s11", label:"Retenção Cinética", tier:"support", cost: 20, requires:["gig_3_b6"],
        description:"Modificador. Energia bloqueada gera velocidade a vapor: adiciona +2 Ações de Movimento no início do seu turno.", dx: -85, dy: -55, branchId: "tita" },
      { id:"gig_3_s12", label:"Reflexão Ofuscante", tier:"support", cost: 20, requires:["gig_3_b6"],
        description:"Modificador (+4 PE). Ataque de Boss reflete na armadura de prata como laser, incinerando 2 lacaios na retaguarda.", dx: 0, dy: -95, branchId: "tita" },

      { id:"gig_3_b7", label:"O Sarcófago de Prata", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Principal/Agarrão (6 PE + 2 FI). Cimenta alvo num sarcófago de metal vivo (DT 3 para esquivar). Aplica Paralisia, Cegueira, Silêncio e 2d10 Dano de Asfixia/turno.", dx: -10, dy: 225, branchId: "tita" },
      { id:"gig_3_s13", label:"Espinhos Internos", tier:"support", cost: 20, requires:["gig_3_b7"],
        description:"Modificador (+4 PE). Brota espinhos: se o alvo tentar forçar Vontade/Força para quebrar a cela, sofre 3d8 Dano de Estilhaço extra.", dx: -85, dy: -55, branchId: "tita" },
      { id:"gig_3_s14", label:"Roubo de Inércia Sifônico", tier:"support", cost: 20, requires:["gig_3_b7"],
        description:"Passiva. A asfixia do alvo alimenta sua inércia, fornecendo +1 FI gratuito por rodada sustentada.", dx: 0, dy: -95, branchId: "tita" },

      { id:"gig_3_b8", label:"O Colapso Cataclísmico", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Completa (10 PE). Finca Lâmina da Alvorada abrindo fissuras tectônicas em raio de 20m: 5d10 Dano Físico Perfurante/Contundente. Destrói barreiras/escudos.", dx: 120, dy: 210, branchId: "tita" },
      { id:"gig_3_s15", label:"Foco Tectônico", tier:"support", cost: 20, requires:["gig_3_b8"],
        description:"Modificador (+1 FI). Canaliza tremor em cone de 30m na direção de Boss, derrubando-o (Caído) e com o dano concentrado.", dx: -85, dy: -55, branchId: "tita" },
      { id:"gig_3_s16", label:"Cortina de Estilhaços", tier:"support", cost: 20, requires:["gig_3_b8"],
        description:"Passiva. Rochas e poeira refratam a luz: inimigos sofrem -2 dados em Percepção e disparos de distância por 2 rodadas.", dx: 0, dy: -95, branchId: "tita" },

      // Ramo 3: A Luz Assassina (Sombras)
      { id:"gig_3_b9", label:"Ocultação da Luz", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Movimento/Reação (5 PE + 1 FI). Ao tocar feixe luminoso, mergulha nele. Ganha Furtivo e Inalvejável (alvo único falha automaticamente).", dx: 220, dy: -145, branchId: "luz" },
      { id:"gig_3_s17", label:"Ocultação de Esquadrão", tier:"support", cost: 20, requires:["gig_3_b9"],
        description:"Modificador (+3 PE). Toca em aliados e puxa-os para a luz: toda a equipe ganha Furtividade sem rolar dados.", dx: -85, dy: -55, branchId: "luz" },
      { id:"gig_3_s18", label:"Avanço Translúcido", tier:"support", cost: 20, requires:["gig_3_b9"],
        description:"Modificador. Sair da luz para atacar nega bônus de Esquiva e Armadura de Defesa do alvo.", dx: 0, dy: -95, branchId: "luz" },

      { id:"gig_3_b10", label:"O Furto da Visão", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Principal (8 PE). Enquanto oculto, projeta clones ilusórios gerando aggro. O Boss gasta ataques nas miragens, garantindo-lhe Ataque Surpresa com Vantagem Absoluta (+3 Dados) nas costas dele.", dx: 230, dy: 20, branchId: "luz" },
      { id:"gig_3_s19", label:"Dispersão Estroboscópica", tier:"support", cost: 20, requires:["gig_3_b10"],
        description:"Passiva. Quando um clone for destruído, detona flash a curta distância: aplica Cego e Atordoado nos oponentes.", dx: -85, dy: -55, branchId: "luz" },
      { id:"gig_3_s20", label:"O Assassino Translúcido", tier:"support", cost: 20, requires:["gig_3_b10"],
        description:"Modificador (+4 PE). Ataca sem sair da luz: Rapieira viaja invisível, impedindo auras de contra-ataque do Boss.", dx: 0, dy: -95, branchId: "luz" },

      { id:"gig_3_b11", label:"Evasão da Agulha", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Movimento/Livre (3 PE). Desliza como fóton por frestas, fechaduras ou barreiras de gelo/energia, ignorando selos/armadilhas.", dx: 220, dy: 150, branchId: "luz" },
      { id:"gig_3_s21", label:"Lado Oculto Espelho", tier:"support", cost: 20, requires:["gig_3_b11"],
        description:"Modificador. Pega carona em reflexos de espelhos e cristais hostis, invadindo o próprio domínio dos ilusionistas.", dx: -85, dy: -55, branchId: "luz" },
      { id:"gig_3_s22", label:"Reflexão Esmagadora", tier:"support", cost: 20, requires:["gig_3_b11"],
        description:"Modificador (+2 FI). Ao transpassar a fresta, retoma a Forma Gigante de 6m explodindo a porta/barreira de dentro para fora: 3d10 Dano Ruptura.", dx: 0, dy: -95, branchId: "luz" },

      { id:"gig_3_b12", label:"Guardiões de Luz Pálida", tier:"base", cost: 30, requires:["gig_3_core"],
        description:"Completa (12 PE + 4 FI). Esculpe 2 Estátuas de Prata com Ocultação de Luz permanente. Torretas invisíveis disparam Rapieiras de Prata passivas por turno.", dx: 130, dy: 240, branchId: "luz" },
      { id:"gig_3_s23", label:"Sincronia do Carrasco", tier:"support", cost: 20, requires:["gig_3_b12"],
        description:"Modificador (+4 PE). Estátuas atiram sincronicamente aos seus golpes físicos, desferindo 3 ataques simultâneos.", dx: -85, dy: -55, branchId: "luz" },
      { id:"gig_3_s24", label:"Substituição Metálica", tier:"support", cost: 20, requires:["gig_3_b12"],
        description:"Reação. Permuta de posição instantaneamente com estátua oculta para absorver dano mortal no seu lugar.", dx: 0, dy: -95, branchId: "luz" }
    ],
  },

  // ── SEQ 2: GLÓRIA (ANJO) ───────────────────────────────────────────────────────────────
  {
    id: "gig_2", seqNum: 2,
    label: "Glória",
    focus: "Foice do Tempo · Gaiola da Santidade · Santidade do Fim",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"gig_2_core", label:"O Anjo", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Declara Duelo Restrito: 1x/cena, tranca área invisível onde fugir ou teleportar cancela a habilidade ou causa dano.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Foice do Tempo
      { id:"gig_2_b1", label:"A Espada do Crepúsculo", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Bônus (8 PE + 2 FI). Materializa espada de luz laranja. Ataque é Acerto Automático (esquiva mítica reduz à metade). Causa 6d10 Dano e Decadência (Envelhecimento).", dx: -220, dy: -150, branchId: "foice" },
      { id:"gig_2_s1", label:"Roubo de Lifespan", tier:"support", cost: 20, requires:["gig_2_b1"],
        description:"Modificador (+4 PE). Necrose suga vigor essencial do Boss, impondo -2 em todos os Atributos Físicos na cena.", dx: -85, dy: -55, branchId: "foice" },
      { id:"gig_2_s2", label:"Empunhadura Física", tier:"support", cost: 20, requires:["gig_2_b1"],
        description:"Modificador. Seus golpes básicos usam a Espada do Crepúsculo pela cena. Não são garantidos, mas acumulam decadência.", dx: 0, dy: -95, branchId: "foice" },

      { id:"gig_2_b2", label:"A Corrosão do Conceito", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Principal (10 PE). Envelhece e desintegra magias, barreiras, contratos kármicos ou invocações (Dispel Absoluto).", dx: -130, dy: -230, branchId: "foice" },
      { id:"gig_2_s3", label:"O Luto do Feitiço", tier:"support", cost: 20, requires:["gig_2_b2"],
        description:"Modificador. Backlash psíquico causa 3d10 Dano de Sanidade ao conjurador do feitiço extinto.", dx: -85, dy: -55, branchId: "foice" },
      { id:"gig_2_s4", label:"Propagação da Ferrugem", tier:"support", cost: 20, requires:["gig_2_b2"],
        description:"Modificador (+2 FI). Se o feitiço for de cajado/relíquia, o item sofre perda irrevogável de metade do dano base na cena.", dx: 0, dy: -95, branchId: "foice" },

      { id:"gig_2_b3", label:"Reencarnação Evasiva", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Reação/Morte (10 PE + todos FIs - mínimo de 2). Perante morte certa (Hit-kill), evapora em cinzas e renasce ileso e jovem a até 50m.", dx: -220, dy: 150, branchId: "foice" },
      { id:"gig_2_s5", label:"Rejeição da Peste", tier:"support", cost: 20, requires:["gig_2_b3"],
        description:"Modificador (+4 PE). Emerge do pó higienizado de Maldições, Doenças ou Degradação de Sanidade anterior.", dx: -85, dy: -55, branchId: "foice" },
      { id:"gig_2_s6", label:"Retardar Envelhecimento Aliado", tier:"support", cost: 20, requires:["gig_2_b3"],
        description:"Reação (+1 FI). Se aliado sofrer morte contínua/degradação, congela o ciclo temporal dele por 1 hora.", dx: 0, dy: -95, branchId: "foice" },

      { id:"gig_2_b4", label:"Veredito Divino Frontal", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Passiva Absoluta. Em X1 direto, inimigos perdem bônus de Vantagem. Reduz passivamente 3d8 de qualquer dano recebido frontalmente por turno.", dx: -130, dy: 240, branchId: "foice" },
      { id:"gig_2_s7", label:"Contra-ataque do Juízo", tier:"support", cost: 20, requires:["gig_2_b4"],
        description:"Reação (+1 FI). Se o ataque inimigo for mitigado a zero, ganha contra-ataque livre e imediato contra guarda aberta.", dx: -85, dy: -55, branchId: "foice" },
      { id:"gig_2_s8", label:"Esmagamento de Fuga", tier:"support", cost: 20, requires:["gig_2_b4"],
        description:"Modificador. Se inimigo tentar recuar ou usar passo tático, golpe causa 2d6 dano e zera o deslocamento dele.", dx: 0, dy: -95, branchId: "foice" },

      // Ramo 2: A Gaiola da Santidade
      { id:"gig_2_b5", label:"A Imposição da Santidade", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Passiva/Livre (6 PE). Aura opressiva de 30m proíbe necromancia (ressurreição) e roubo de almas. Mortos-vivos, demônios ou hereges perdem metade das resistências.", dx: -10, dy: -225, branchId: "gaiola" },
      { id:"gig_2_s9", label:"Execução Cerimonial", tier:"support", cost: 20, requires:["gig_2_b5"],
        description:"Modificador (+2 FI). Se Boss morrer na aura, cura 100% da vida da guilda e impede Fase 2 fantasmagórica do Boss.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_2_s10", label:"O Silêncio da Culpa", tier:"support", cost: 20, requires:["gig_2_b5"],
        description:"Modificador. Monstros e demônios testam Vontade (DT 4) ou caem ajoelhados Atordoados pela opressão moral.", dx: 0, dy: -95, branchId: "gaiola" },

      { id:"gig_2_b6", label:"O Selo dos Malditos", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Principal (8 PE). Sela altares de sacrifício, relíquias ou feitiços passivos de armas do oponente, tornando-as inoperantes e cegas na hora.", dx: 120, dy: -210, branchId: "gaiola" },
      { id:"gig_2_s11", label:"Execução do Item", tier:"support", cost: 20, requires:["gig_2_b6"],
        description:"Modificador (+4 PE). Sabota rituais em preparo ou conjurações de longo prazo, deletando-os e fazendo inimigo perder ação.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_2_s12", label:"Extração Santificada", tier:"support", cost: 20, requires:["gig_2_b6"],
        description:"Modificador. Sela fardo/maldição de armas amaldiçoadas empunhadas por aliados, permitindo uso seguro de itens grau zero.", dx: 0, dy: -95, branchId: "gaiola" },

      { id:"gig_2_b7", label:"A Punição dos Impuros", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Bônus (6 PE). Irradia fúria em raio de 30m: hereges e impuros perdem armaduras mágicas (RD) e sofrem -2 dados em rolagens.", dx: -10, dy: 225, branchId: "gaiola" },
      { id:"gig_2_s13", label:"Purgação Vingativa", tier:"support", cost: 20, requires:["gig_2_b7"],
        description:"Modificador (+2 FI). Seus ataques corporais causam Dano Radiante Agravado, perfurando resistências e escudos.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_2_s14", label:"Glória Absoluta", tier:"support", cost: 20, requires:["gig_2_b7"],
        description:"Passiva. Capangas ou lacaios com menos de 50% de PV ganham Amedrontado e fogem da masmorra, abandonando a batalha.", dx: 0, dy: -95, branchId: "gaiola" },

      { id:"gig_2_b8", label:"Colosso Gigante", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Livre (5 PE). Corpo cresce a escala de edifício (dezenas de metros). Passos causam 2d10 Dano Esmagamento em área. Alcance engloba metade da arena.", dx: 120, dy: 210, branchId: "gaiola" },
      { id:"gig_2_s15", label:"Carga Sismológica", tier:"support", cost: 20, requires:["gig_2_b8"],
        description:"Modificador (+3 FI). Atropela a arena inteira em investida: Instakill em capangas; Bosses sofrem Dano Contundente Mítico.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_2_s16", label:"O Punho do Julgamento Frontal", tier:"support", cost: 20, requires:["gig_2_b8"],
        description:"Modificador. Socos cobrem quarteirões. Alvos não rolam esquiva, testando Vigor (DT 4) para não virarem pó.", dx: 0, dy: -95, branchId: "gaiola" },

      // Ramo 3: A Santidade do Fim
      { id:"gig_2_b9", label:"O Toque do Crepúsculo", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Bônus (5 PE). Por 3 rodadas: cada golpe físico drena atributos inimigos (-1 Força e Agilidade por acerto). O Boss envelhece e enfraquece.", dx: 220, dy: -145, branchId: "santidade" },
      { id:"gig_2_s17", label:"Senilidade Precoce", tier:"support", cost: 20, requires:["gig_2_b9"],
        description:"Modificador (+2 FI). Encadear 3 golpes seguidos faz o Boss esquecer o padrão e ficar impedido de usar a última magia suprema.", dx: -85, dy: -55, branchId: "santidade" },
      { id:"gig_2_s18", label:"Ceifar a Vida Útil", tier:"support", cost: 20, requires:["gig_2_b9"],
        description:"Passiva. A idade roubada do Boss restaura seus escudos e armadura mágica (+1d8 PV escudo) por corte desferido.", dx: 0, dy: -95, branchId: "santidade" },

      { id:"gig_2_b10", label:"A Estase da Glória", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Principal/Reação (8 PE). Toca em si ou aliado: pausa/congela por 1 hora venenos, sangramentos e morte iminente na ficha.", dx: 230, dy: 20, branchId: "santidade" },
      { id:"gig_2_s19", label:"Conservação de Magia", tier:"support", cost: 20, requires:["gig_2_b10"],
        description:"Modificador (+4 PE). Congela bênção ou buff aliado prestes a acabar, estendendo a sua duração por +3 rodadas.", dx: -85, dy: -55, branchId: "santidade" },
      { id:"gig_2_s20", label:"O Peso do Atraso", tier:"support", cost: 20, requires:["gig_2_b10"],
        description:"Reação (+2 FI). Lançado em Boss que está canalizando magia de preparação: atrasa e força-o a canalizar por +3 rodadas.", dx: 0, dy: -95, branchId: "santidade" },

      { id:"gig_2_b11", label:"Apodrecer o Vazio", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Principal (10 PE + 2 FI). Lâmina fatia a 4ª dimensão: enferruja o vácuo em raio de 20m. Dissipa furtividade, exílios e intangibilidade, causando 4d10 Dano.", dx: 220, dy: 150, branchId: "santidade" },
      { id:"gig_2_s21", label:"Quebra Bolhas Tempo", tier:"support", cost: 20, requires:["gig_2_b11"],
        description:"Modificador (+3 PE). Sabota loops temporais ou reboots de destino do oponente (50% de chance de falha crítica).", dx: -85, dy: -55, branchId: "santidade" },
      { id:"gig_2_s22", label:"Esmagamento Singular", tier:"support", cost: 20, requires:["gig_2_b11"],
        description:"Modificador (+5 PE). Buraco negro no vácuo atrai violentamente inimigos a até 20m para o alcance de sua espada.", dx: 0, dy: -95, branchId: "santidade" },

      { id:"gig_2_b12", label:"Rito Fúnebre Purificador", tier:"base", cost: 30, requires:["gig_2_core"],
        description:"Livre (3 PE). Cadáver de oponente abatido evapora em cinzas: anula passivamente necromancia e explosão de corpos.", dx: 130, dy: 240, branchId: "santidade" },
      { id:"gig_2_s23", label:"Exéquias Restauradoras", tier:"support", cost: 20, requires:["gig_2_b12"],
        description:"Modificador (+1 FI). Expurga mente de aliados em 5m, curando 1 nível de Degradação e removendo Aterrorizado/Confuso.", dx: -85, dy: -55, branchId: "santidade" },
      { id:"gig_2_s24", label:"A Paz do Exterminador", tier:"support", cost: 20, requires:["gig_2_b12"],
        description:"Modificador. Matar múltiplos inimigos no turno dissolve fumaça peçonhenta e zera dificuldades de terreno na área.", dx: 0, dy: -95, branchId: "santidade" }
    ],
  },

  // ── SEQ 1: MÃO DE DEUS (REI DOS ANJOS) ──────────────────────────────────────────────────
  {
    id: "gig_1", seqNum: 1,
    label: "Mão de Deus",
    focus: "Procurador Divino · Gaiola Indestrutível · Vontade do Crepúsculo",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"gig_1_core", label:"A Mão de Deus", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Pode invocar 'O Fim' para envelhecer e decompor matéria e divindades (morte conceitual imediata).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Procurador Divino
      { id:"gig_1_b1", label:"O Trono de Sasrir", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Livre (15 PE + 3 FI). Por 1 rodada: quebra limites biológicos, ganha +2 ataques extras, vantagens e multiplica dano físico por 3 (ignora RD total). Imune a debuffs.", dx: -220, dy: -150, branchId: "procurador" },
      { id:"gig_1_s1", label:"O Veto da Mão Direita", tier:"support", cost: 35, requires:["gig_1_b1"],
        description:"Modificador (+5 PE). Alvo atacado ganha Indefeso: proibido de rolar Reações, contra-ataques ou esquivas mágicas.", dx: -85, dy: -55, branchId: "procurador" },
      { id:"gig_1_s2", label:"Absorver a Oposição", tier:"support", cost: 35, requires:["gig_1_b1"],
        description:"Modificador (+1 FI). Todo dano sofrido por sua equipe no turno anterior converte-se em +4d10 Dano extra aos seus golpes.", dx: 0, dy: -95, branchId: "procurador" },

      { id:"gig_1_b2", label:"A Marca do Comandante", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Bônus (8 PE). Concede marca a aliado (3 rodadas): +4d10 PV Temporários, resistência e a arma causa +2d8 Dano Agravado (Decadência) por golpe.", dx: -130, dy: -230, branchId: "procurador" },
      { id:"gig_1_s3", label:"Transferência de Inércia", tier:"support", cost: 35, requires:["gig_1_b2"],
        description:"Modificador. O aliado marcado pode consumir os seus Focos de Inércia (FI) para usar habilidades próprias.", dx: -85, dy: -55, branchId: "procurador" },
      { id:"gig_1_s4", label:"Proteção Compartilhada", tier:"support", cost: 35, requires:["gig_1_b2"],
        description:"Reação Especial (+4 PE). Se o aliado marcado for sofrer dano fatal inevitável, teleporta você no lugar para tankar.", dx: 0, dy: -95, branchId: "procurador" },

      { id:"gig_1_b3", label:"Esmagamento Conceitual Mão Direita", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Principal (10 PE + 2 FI). Punho de pura luz laranja: 8d10 Dano Agravado. O membro atingido entra em colapso e evapora (amputação mítica ou quebra de armadura).", dx: -220, dy: 150, branchId: "procurador" },
      { id:"gig_1_s5", label:"Poeira Cósmica", tier:"support", cost: 35, requires:["gig_1_b3"],
        description:"Modificador (+5 PE). Impacto cria vácuo: capangas e lacaios em raio de 10m nas costas do alvo são arrastados sofrendo 4d10 Dano.", dx: -85, dy: -55, branchId: "procurador" },
      { id:"gig_1_s6", label:"Execução sem Espada", tier:"support", cost: 35, requires:["gig_1_b3"],
        description:"Modificador. Se o dano reduzir a vida do alvo a menos de 15%, ele evapora em pó luminoso (Morte Imediata).", dx: 0, dy: -95, branchId: "procurador" },

      { id:"gig_1_b4", label:"O Servo Verdadeiro", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Livre. Abre canais do Sefirot na carne: +3d10 Dano Agravado, aura derrete RD inimiga em 10m. Fardo: rola Autocontrole no fim do turno (DT 5) ou vira Enlouquecido definitivo.", dx: -130, dy: 240, branchId: "procurador" },
      { id:"gig_1_s7", label:"Disciplina do Gigante", tier:"support", cost: 35, requires:["gig_1_b4"],
        description:"Modificador (Dano Autoinfligido). Em vez de rolar sanidade, sofre 3d10 Dano Agravado interno para reter o controle lúcido.", dx: -85, dy: -55, branchId: "procurador" },
      { id:"gig_1_s8", label:"Golpe do Vazio Escuro", tier:"support", cost: 35, requires:["gig_1_b4"],
        description:"Modificador (+4 FI). Ataque certeiro contra Boss reduz permanentemente 20% da Vida Máxima Total dele.", dx: 0, dy: -95, branchId: "procurador" },

      { id:"gig_1_b5", label:"O Caminho da Aniquilação", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Reação Morte (A Vida do Jogador). Sacrifício total de fim de campanha: detona corpo em explosão global que desintegra o Boss, cura 100% da Party e vira Estátua de Sal e Luz.", dx: -180, dy: 0, branchId: "procurador" },

      // Ramo 2: A Gaiola Indestrutível
      { id:"gig_1_b6", label:"A Gaiola de Luz Inflexível", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Completa (12 PE + 4 FI). Cúpula (raio 100m) bloqueia planos físico/espiritual/astral: tentativas de teleporte/travessia colidem sofrendo 4d10 Dano e Atordoado.", dx: -10, dy: -225, branchId: "gaiola" },
      { id:"gig_1_s9", label:"Aprisionar a Aberração", tier:"support", cost: 35, requires:["gig_1_b6"],
        description:"Modificador (+2 FI). Enclausura Boss na cúpula: magias dele de área explodem lá dentro rebatendo 50% de seu dano nele mesmo.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_1_s10", label:"Reflexão Divina", tier:"support", cost: 35, requires:["gig_1_b6"],
        description:"Reação. Bombardeios externos contra a gaiola são devolvidos como feixes de 3d10 Dano Sagrado Agravado na fonte.", dx: 0, dy: -95, branchId: "gaiola" },

      { id:"gig_1_b7", label:"O Manto do Antimundo", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Bônus/Passiva (8 PE). Película de luz ao redor: vidências inimigas de 4D sofrem Cegueira. Teleportar adjacente ou tocá-lo causa 3d8 Dano Agravado na carne hostil.", dx: 120, dy: -210, branchId: "gaiola" },
      { id:"gig_1_s11", label:"Cegar o Telepata", tier:"support", cost: 35, requires:["gig_1_b7"],
        description:"Passiva. Se Visionário tentar ler sua mente, o manto viaja incendiando o cérebro dele (2d8 Dano e impede feitiço).", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_1_s12", label:"Pulso Purificador", tier:"support", cost: 35, requires:["gig_1_b7"],
        description:"Principal (+5 PE). Detona o manto em pulso de 30m: dissipa sombras tridimensionais, invisibilidade, e deixa oponentes lentos.", dx: 0, dy: -95, branchId: "gaiola" },

      { id:"gig_1_b8", label:"O Veto da Espada Ancestral", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Reação Especial (6 PE + 1 FI). Cravando a Espada do Crepúsculo no chão, restaura instantaneamente 100% de barreiras ou escudos aliados.", dx: -10, dy: 225, branchId: "gaiola" },
      { id:"gig_1_s13", label:"Pulso Cinerário", tier:"support", cost: 35, requires:["gig_1_b8"],
        description:"Modificador (+4 PE). Onda concussiva de luz laranja em 10m: causa 3d8 Dano e derruba inimigos a 10m de distância.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_1_s14", label:"Sacrifício Esmagador", tier:"support", cost: 35, requires:["gig_1_b8"],
        description:"Passiva. Ancorar a espada no chão exige lutar desarmado, mas manoplas ganham o mesmo dano e efeitos da lâmina.", dx: 0, dy: -95, branchId: "gaiola" },

      { id:"gig_1_b9", label:"Prismas de Confinamento Absoluto", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Principal (8 PE + 2 FI). Sela 3 alvos em jaulas de luz densa. Aliados ganham proteção total. Inimigos testam Ocultismo ou ficam Imobilizados.", dx: 120, dy: 210, branchId: "gaiola" },
      { id:"gig_1_s15", label:"Tríade Sincronizada", tier:"support", cost: 35, requires:["gig_1_b9"],
        description:"Modificador (+3 PE). Conectores permitem que magos/clérigos selados no prisma disparem magias uns nos outros.", dx: -85, dy: -55, branchId: "gaiola" },
      { id:"gig_1_s16", label:"Compressão da Cela", tier:"support", cost: 35, requires:["gig_1_b9"],
        description:"Bônus (+2 FI). Encolhe prisma inimigo: esmagamento físico de 5d10 Dano Contundente Agravado, quebrando ossos.", dx: 0, dy: -95, branchId: "gaiola" },

      // Ramo 3: A Vontade do Crepúsculo
      { id:"gig_1_b10", label:"O Despertar do Furacão", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Principal (10 PE + 4 FI). Tornado laranja-avermelhado colossal (raio 50m): 8d10 Dano. Apodrece e dissipa feitiços ativos, auras e invocações inimigas.", dx: 220, dy: -145, branchId: "vontade" },
      { id:"gig_1_s17", label:"Centro Estável", tier:"support", cost: 35, requires:["gig_1_b10"],
        description:"Passiva. Aliados no olho do furacão estão a salvo e ganham +2 de Armadura Absoluta contra ofensivas.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"gig_1_s18", label:"Movimentação do Apocalipse", tier:"support", cost: 35, requires:["gig_1_b10"],
        description:"Bônus (+2 FI). Move o tornado em até 15m, caçando atiradores ou clérigos inimigos.", dx: 0, dy: -95, branchId: "vontade" },

      { id:"gig_1_b11", label:"O Peso da Idade Divina", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Livre (5 PE + 1 FI). Ataques físicos impedem cicatrizações e regenerações na hora: necrose de corte avança o tempo das células cancelando imortalidades.", dx: 230, dy: 20, branchId: "vontade" },
      { id:"gig_1_s19", label:"Apodrecer Divindades", tier:"support", cost: 35, requires:["gig_1_b11"],
        description:"Modificador (+2 FI). Oxida couraças divinas, subtraindo -2 na Defesa Base do Boss permanentemente.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"gig_1_s20", label:"Dreno do Crepúsculo", tier:"support", cost: 35, requires:["gig_1_b11"],
        description:"Passiva. Se o envelhecimento extrair 30+ PVs do alvo, ganha Sangue Fervente (+1 Ataque extra).", dx: 0, dy: -95, branchId: "vontade" },

      { id:"gig_1_b12", label:"A Vanguarda Inquebrável", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Passiva Absoluta. Atributos Físicos fixados no ápice do sistema. Absorções/Aparos/Bloqueios ganham +3 dados. Apara meteoros celestiais e arremessa toneladas.", dx: 220, dy: 150, branchId: "vontade" },
      { id:"gig_1_s21", label:"O Abate Intimidatório", tier:"support", cost: 35, requires:["gig_1_b12"],
        description:"Passiva. Destroçar fileiras de vanguarda força inimigos em 10m a testarem pavor ou caírem Aterrorizados.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"gig_1_s22", label:"Resiliência Anti-Condição", tier:"support", cost: 35, requires:["gig_1_b12"],
        description:"Passiva. Amarras físicas, gelo ou prisões espaciais estouram ao entrar em contato com os músculos.", dx: 0, dy: -95, branchId: "vontade" },

      { id:"gig_1_b13", label:"O Expurgo Luminoso", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Principal (8 PE + 2 FI). Explode Luz Sagrada estilhaçando reinos, labirintos mentais ou exílios 4D, libertando a equipe de volta à realidade física.", dx: 130, dy: 240, branchId: "vontade" },
      { id:"gig_1_s23", label:"Cegar a Malícia", tier:"support", cost: 35, requires:["gig_1_b13"],
        description:"Modificador. Mentes sombrias/hereges sofrem 3d10 Dano Psíquico pela pureza insuportável da luz.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"gig_1_s24", label:"Solo Abençoado Crepúsculo", tier:"support", cost: 35, requires:["gig_1_b13"],
        description:"Modificador. O chão vira santuário por 5 rodadas: desmancha armadilhas e anula necromancia.", dx: 0, dy: -95, branchId: "vontade" },

      { id:"gig_1_b14", label:"Encarnação Combate Frontal", tier:"base", cost: 50, requires:["gig_1_core"],
        description:"Passiva Absoluta. Em X1 de força, golpeia primeiro ignorando Iniciativa. Arma não quebra, e golpes aplicam Desespero Marcial (-3 dados de ataque no oponente).", dx: 180, dy: 0, branchId: "vontade" },
      { id:"gig_1_s25", label:"Desarme Divino", tier:"support", cost: 35, requires:["gig_1_b14"],
        description:"Modificador (+2 FI). Arma primária do alvo é desarmada com força e fincada no chão, inoperável por 1d3 turnos.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"gig_1_s26", label:"Avanço Implacável", tier:"support", cost: 35, requires:["gig_1_b14"],
        description:"Passiva. Imunidade absoluta a Knockback e Derrubadas, mantendo passos firmes sob qualquer tempestade.", dx: 0, dy: -95, branchId: "vontade" }
    ],
  }
];

export const giganteKeystones: Keystone[] = [
  // SEQ 9
  { id: "gig_key1", label: "Avalanche Imparável", cost: 20,
    requires: ["gig_9_b3", "gig_9_b5"],
    description: "Salto + Golpe Pesado no mesmo turno torna-se Acerto Automático inesquivável e gera 1 FI." },
  { id: "gig_key2", label: "A Muralha de Escudos", cost: 20,
    requires: ["gig_9_b2", "gig_9_s8"],
    description: "Reação: Se ataque errar você, faz riposta imediata e concede +2 Dados de Defesa a aliado (3m)." },
  { id: "gig_key3", label: "Mestre de Armas Universal", cost: 20,
    requires: ["gig_9_b4", "gig_9_b6"],
    description: "Passiva: Usa Força em ataques à distância. Armas arremessadas retornam misticamente à mão." },

  // SEQ 8
  { id: "gig_key4", label: "O Colosso da Arena", cost: 20,
    requires: ["gig_8_b5", "gig_9_b4"],
    description: "Reação (1 FI): Cancela fuga/teleporte inimigo (3m) com ataque imobilizador. Cancela status mental (1 FI)." },
  { id: "gig_key5", label: "Máquina de Cerco Humana", cost: 20,
    requires: ["gig_8_b3", "gig_9_b3"],
    description: "Destruidora: Punhos ignoram dureza. Crítico com Combo arremessa 5m e destrói 2 Armadura do alvo." },
  { id: "gig_key6", label: "O Desafio do Crepúsculo", cost: 20,
    requires: ["gig_8_b1", "gig_8_s3"],
    description: "Rugido (3 PE): Provocação Absoluta em 10m. Ganha Vantagem contra feitiços desses alvos. Equilíbrio perfeito." },

  // SEQ 7
  { id: "gig_key7", label: "A Dança da Destruição", cost: 20,
    requires: ["gig_7_b1", "gig_8_s1"],
    description: "Passiva: +1 Reação p/ aparar (gera 1 FI). Ataque permite Passo do Pêndulo (Livre) p/ reposicionar." },
  { id: "gig_key8", label: "O Leviatã de Aço", cost: 20,
    requires: ["gig_7_b3", "gig_7_b6"],
    description: "Passiva: Usa 3 Artefatos (armas) sem conflito. Postura Ferro dá RD 5 extra e reflete maldição." },
  { id: "gig_key9", label: "Arma Amaldiçoada Viva", cost: 20,
    requires: ["gig_7_b4", "gig_9_b3"],
    description: "Passiva: Armas 2 mãos perdem qualidades negativas. Quebrar arma gera 2 FI e rouba propriedade do item." },

  // SEQ 6 - PALADINO DA ALVORADA
  { id: "gig_key10", label: "A MURALHA ABSOLUTA DE CREPÚSCULO", cost: 20,
    requires: ["gig_6_b5", "gig_6_b8"],
    description: "Se armadura de Alvorada e derme de Jotun ativas (3 rd): todo ataque que causar menos de 15 Dano Final é Reduzido a Zero." },
  { id: "gig_key11", label: "A EXECUÇÃO DA ESTRELA DA MANHÃ", cost: 20,
    requires: ["gig_6_b2", "gig_9_b6"],
    description: "Custo (10 PE + 3 FI). Furacão foca em junta de Boss: 4d10 Dano Perfurante. Fura 100% de escudos e anula regeneração inimiga." },
  { id: "gig_key12", label: "A TEMPESTADE DA ALVORADA FINAL", cost: 20,
    requires: ["gig_6_b2", "gig_6_b9"],
    description: "Custo (10 PE + 3 FI). Ciclone radiante de 30m: 6d10 Dano Misto. Aspira/Deleta magias e vapores nocivos ativos na arena." },
  { id: "gig_key13", label: "O JUGGERNAUT PRATEADO", cost: 20,
    requires: ["gig_6_b7", "gig_6_b5", "gig_9_b4"],
    description: "Custo (8 PE + 2 FI). Carga do expresso vira míssil cinético inevitável: 5d10 Dano e esmigalha costelas contra paredes." },
  { id: "gig_key14", label: "O BASTIÃO DOS CAÍDOS", cost: 20,
    requires: ["gig_9_b2", "gig_6_b6"],
    description: "Custo (1 FI). Reconstruir a armadura de Alvorada cega a reação do Boss e dispara Contra-Ataque com Vantagem Crítica." },
  { id: "gig_key15", label: "A FORJA DO FIM DOS TEMPOS", cost: 20,
    requires: ["gig_6_b1", "gig_7_b5"],
    description: "Passiva. Trocar armas em Melee tem custo 0 PE. Transmuta consecutivamente em combo (Lança, Machado, Espada) cobrindo fraquezas." },

  // SEQ 5 - GUARDIÃO
  { id: "gig_key16", label: "O MÁRTIR INTOCÁVEL", cost: 40,
    requires: ["gig_5_b2", "gig_5_b1"],
    description: "Reação (10 PE + 2 FI). Ao interceptar feitiço letal em aliado, ergue Postura do Protetor com parede indestrutível: anula 100% do dano, salva o aliado e recebe +2 FI." },
  { id: "gig_key17", label: "A MURALHA ESMAGADORA DO ALVORECER", cost: 40,
    requires: ["gig_5_b1", "gig_6_b7"],
    description: "Reação/Ação (15 PE + 4 FI). Arrasta duas Paredes Invisíveis de 5m numa arremetida de 30m de locomotiva (pá carregadeira de 10m): 6d10 Dano de Esmagamento e Caído (Prone) incondicional." },
  { id: "gig_key18", label: "A ESPADA QUE CORTA A MENTIRA", cost: 40,
    requires: ["gig_5_b5", "gig_6_b1", "gig_9_b3"],
    description: "Ação (12 PE + 3 FI). Desfere Golpe Pesado na miragem/clone do ilusionista: o Dano Verdadeiro Conceptivo viaja no espaço e atinge o original escondido com 4d10 Dano Radiante/Perfurante." },
  { id: "gig_key19", label: "O RELÓGIO QUEBRADO DO MARIONETISTA", cost: 40,
    requires: ["gig_5_b6", "gig_9_b1"],
    description: "Ação/Passiva (5 PE + 2 FI). Dilata o cast de possessão do Titereiro para 3 turnos: a cada turno em que o inimigo canaliza, seus ataques acumulam +2 dados e Dano Duplicado contra ele." },
  { id: "gig_key20", label: "A CÚPULA DA JUSTIÇA RADIANTE", cost: 40,
    requires: ["gig_5_b2", "gig_6_b5"],
    description: "Ação (18 PE + todos FIs). Funde armadura e paredes em Abóbada Dourada por 2 rodadas: aliados ganham +6 de Armadura/Absorção, reduzindo todo dano pela metade." },
  { id: "gig_key21", label: "O PUNHO DO CAÇADOR DA VERDADE", cost: 40,
    requires: ["gig_5_b7", "gig_9_b1", "gig_9_b6"],
    description: "Ação (12 PE + 4 FI). Mãos nuas transpassam fumaça/intangibilidade/sombra: agarra o imaterial, infligindo 5d10 Dano Conceptivo e Atordoado (Stunned)." },

  // SEQ 4 - CAÇADOR DE DEMÔNIOS
  { id: "gig_key22", label: "A ARMADILHA DO EXECUTOR", cost: 40,
    requires: ["gig_4_b8", "gig_4_b2", "gig_6_b2"],
    description: "Custo (15 PE + 4 FI). Yrden invisível no chão detona ao toque de Boss: furacão causa 5d10 Dano Radiante e Imobilizado." },
  { id: "gig_key23", label: "O BANHO DE SANGUE ALQUÍMICO", cost: 40,
    requires: ["gig_4_b9", "gig_4_b5", "gig_4_b7"],
    description: "Custo (12 PE + 5 FI). Vórtice Alquímico: regenera vida, silencia curas inimigas e espadas Elementais causam micro-combustões." },
  { id: "gig_key24", label: "O COMBATE DO BRUXO", cost: 40,
    requires: ["gig_4_b5", "gig_4_b6", "gig_9_b3"],
    description: "Custo (10 PE + 4 FI). Duas espadas de óleos opostos (Raio/Gelo) em Golpe Pesado causam 8d10 Dano e 3 status simultâneos." },
  { id: "gig_key25", label: "O NÊMESIS DO DIABO", cost: 40,
    requires: ["gig_4_b2", "gig_9_b6"],
    description: "Custo (8 PE + 3 FI). Disparo Certeiro sob Ocultação total: ignora 100% de premonições ou defesas de esquiva de Bosses." },
  { id: "gig_key26", label: "O COLISEU DO CAÇADOR", cost: 40,
    requires: ["gig_4_b11", "gig_8_b5"],
    description: "Custo (15 PE + 4 FI). Cubo isola você e o Boss em X1: impede fuga, voo e teleporte dele, esmagando-o com Agarrão do Titã." },
  { id: "gig_key27", label: "A EXECUÇÃO DO ÂMAGO", cost: 40,
    requires: ["gig_4_b1", "gig_7_b4"],
    description: "Custo (12 PE + 2 FI). Ataque destrói relíquia/coração regenerativo: quebra imoralidade de Boss, cortando vida dele pela metade." },
  { id: "gig_key28", label: "A FORJA DO SOL POENTE", cost: 40,
    requires: ["gig_4_b13", "gig_6_b2"],
    description: "Custo (12 PE + 5 FI). Ciclone radiante de espadas e correntes: 6d10 Dano de Estilhaço e enreda os sobreviventes como Imobilizados." },
  { id: "gig_key29", label: "A FÚRIA DO CÍCLOPE", cost: 40,
    requires: ["gig_4_core", "gig_9_b4", "gig_9_b3"],
    description: "Custo (todos FIs - min 3). Em Forma Mítica de Gigante, soco de força gravitacional causa 8d10 Dano de Esmagamento Indefensável." },

  // SEQ 3 - CAVALEIRO DE PRATA
  { id: "gig_key30", label: "O JUGGERNAUT DO FIM DOS TEMPOS", cost: 40,
    requires: ["gig_6_b7", "gig_3_b5"],
    description: "Custo (12 PE + 4 FI). Locomotiva com liquefação no ar: desaba no Boss como aríete de mercúrio de 8d10 Dano e Imobilização." },
  { id: "gig_key31", label: "O EXECUCIONADOR INVISÍVEL", cost: 40,
    requires: ["gig_3_b9", "gig_3_b1", "gig_9_b6"],
    description: "Custo (10 PE + 2 FI). Dispara rapieira oculta na luz: surge dentro dos órgãos de Boss, ignorando escudos com Dano Perfurante." },
  { id: "gig_key32", label: "O ECLIPSE DE AÇO", cost: 40,
    requires: ["gig_6_b2", "gig_8_b4", "gig_3_core"],
    description: "Custo (15 PE + 5 FI + 1 Sanidade). Sob Postura Gladiador de Ciclope, tufão de navalhas negras causa 10d10 Dano Contínuo e erradica sombras." },
  { id: "gig_key33", label: "A GUILHOTINA DO SENADO ESTELAR", cost: 40,
    requires: ["gig_7_b4", "gig_3_b6", "gig_7_s5"],
    description: "Custo (10 PE + 4 FI). Segura Ultimate de Boss no braço de mercúrio (100% mitigação) e quebra/amputa o membro atacante." },
  { id: "gig_key34", label: "DONZELA DE FERRO DO CREPÚSCULO", cost: 40,
    requires: ["gig_3_b7", "gig_9_b4", "gig_7_b1"],
    description: "Custo (10 PE + 5 FI). Comprime sarcófago de mercúrio a força: espinhos internos causam 8d10 Dano Sangramento e Esmagamento Crítico." },
  { id: "gig_key35", label: "A CAÇADA DO PORTADOR DA LUZ", cost: 40,
    requires: ["gig_3_b12", "gig_3_b9", "gig_7_b2"],
    description: "Custo (15 PE + 4 FI). Você e 2 estátuas emboscam simultaneamente: 3 cargas sônicas causam Dano Triplo de surpresa e anulam auras." },

  // SEQ 2 - GLÓRIA (ANJO)
  { id: "gig_key36", label: "O TRIBUNAL DA GLÓRIA", cost: 50,
    requires: ["gig_6_b1", "gig_3_b1"],
    description: "Ação Principal (10 PE + 3 FI). Aura da Glória (50m): bane Magias AoE, Furtividade e Invocações do Boss, forçando-o a usar apenas ataques de Alvo Único contra os combatentes." },
  { id: "gig_key37", label: "A DECADÊNCIA DO CÓDIGO", cost: 50,
    requires: ["gig_2_b1", "gig_5_b1"],
    description: "Reação Divina (12 PE + 4 FI). Radiação do Crepúsculo envelhece o Ultimate do Boss no ar (Mitigação a Zero Dano) e proíbe o Mestre de conjurar a magia novamente na campanha." },
  { id: "gig_key38", label: "O PRISMA DA ALVORADA", cost: 50,
    requires: ["gig_3_core", "gig_9_b3"],
    description: "Ação Bônus (8 PE + 2 FI). Barricada de espelhos desorienta a causalidade do Boss por 3 rodadas: trava o Mestre na regra de apenas 1 Ação por Turno, eliminando Ações Extras." },
  { id: "gig_key39", label: "A MURALHA DO CICLOPE", cost: 50,
    requires: ["gig_2_core", "gig_8_b1"],
    description: "Ação Bônus (10 PE). Visão mítica do Ciclope proíbe o Mestre de rolar o Dado Arcano (d12) ou Sucessos [S] por 2 rodadas, forçando rolagens com d6 e d10 sem Críticos." },
  { id: "gig_key40", label: "O BASTIÃO DO CÁRMA", cost: 50,
    requires: ["gig_5_b2", "gig_7_b1"],
    description: "Reação Passiva (0 PE, consome 1 FI). Aliados em 20m ficam imunes a debuffs; qualquer debuff do Boss (Veneno, Cegueira, Loucura) é devolvido ao remetente com Acerto Automático." },
  { id: "gig_key41", label: "A EXECUÇÃO DA SEGUNDA FASE", cost: 50,
    requires: ["gig_2_b1", "gig_9_b6"],
    description: "Ação Principal (15 PE + todos FIs). Direcionado quando o Boss ativa Fase 2/Cura Mítica: zera a cura e converte cada 10 PVs em -1 de Armadura Física (RD) Base permanente." },

  // SEQ 1 - MÃO DE DEUS (REI DOS ANJOS)
  { id: "gig_key42", label: "A COROA DO MÁRTIR", cost: 60,
    requires: ["gig_2_b3", "gig_8_b1", "gig_1_b3"],
    description: "Reação Extrema (15 PE + 5 FI). Anula 100% de ataque de Morte Imediata do Boss, desmaterializando em cinzas laranjas e re-materializando nas costas dele. Devolve golpe inesquivável de 40 + 8d12 Dano Irredutível na nuca com a Mão Direita do Deus." },
  { id: "gig_key43", label: "A FORNALHA DA GLÓRIA", cost: 60,
    requires: ["gig_1_b6", "gig_6_b5"],
    description: "Reação Especial (12 PE + 4 FI + 2d10 Dano Autoinfligido). Gaiola de Luz absorve 100% de Ultimate AoE do Boss sem quebrar e dispara Canhões do Crepúsculo de volta, causando 30 + Dano Original Total do Boss no exército inimigo." },
  { id: "gig_key44", label: "A RUÍNA DAS ERAS", cost: 60,
    requires: ["gig_7_b4", "gig_2_b1", "gig_1_b3"],
    description: "Reação Mítica (10 PE + 4 FI). Apara ataque físico/mágico direto do Boss com a mão nua (Zero Dano). Pulveriza a relíquia em ferrugem (Item Destruído), amputa o membro atacante e causa 6d12 Dano de Decadência e Desarmado permanente." },
  { id: "gig_key45", label: "O CAÇADOR DA QUARTA DIMENSÃO", cost: 60,
    requires: ["gig_4_b3", "gig_1_b6"],
    description: "Reação Divina (12 PE + 5 FI). Intercepta teleporte/dobra 4D/fuga pelo Mundo Espiritual do Boss, arrancando-o da dobra e jogando-o no solo (25 + 5d12 Dano Gravitacional Extremo, Caído e Atordoado)." },
  { id: "gig_key46", label: "O MÁRTIR DA ALVORADA", cost: 60,
    requires: ["gig_5_b2", "gig_3_b5", "gig_1_b6"],
    description: "Reação TPK (20 PE + todos FIs). Salta na linha de tiro e enclausura a Party em redoma indestrutível de Prata Fluida/Luz Laranja (Aliados sofrem Zero Dano). Você sofre 4d10 Dano de Tensão e mantém a formação." },
  { id: "gig_key47", label: "O JUGGERNAUT DO ALVORECER", cost: 60,
    requires: ["gig_9_b3", "gig_7_b2", "gig_1_b5"],
    description: "Ação Apocalíptica (Morte Irrevogável do Personagem). Transmuta em Colosso de Prata de 100m e realiza investida marcial final: 200 + 20d12 Dano Híbrido Mítico, estilhaçando a ficha do Boss e vencendo a campanha." }
];

export const GIGANTE_PATH: Path = {
  id: "gigante",
  label: "O Gigante do Crepúsculo",
  god: "Badheel",
  color: "#f59e0b", // Âmbar / Crepúsculo
  dimColor: "#78350f",
  description: "A força inabalável que molda o campo de batalha. O Gigante não contorna obstáculos; ele é a própria montanha que encerra as eras.",
  sequences: giganteSequences,
  keystones: giganteKeystones,
};

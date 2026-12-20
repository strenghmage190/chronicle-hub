import type { V5Weapon } from "./bookWeapons";

// V5, p. 304 (PDF 306). O modificador se soma à margem do ataque vencedor.
const v5Examples: Record<string, string> = {
  "Arma improvisada": "Objeto comum usado como arma, como uma garrafa ou um pedaço de madeira.",
  "Soco-inglês": "Reforço de metal sobre os dedos que concentra o impacto do soco. Usa Briga.",
  Cassetete: "Bastão curto e rígido usado em golpes de impacto pesado.",
  Porrete: "Peça maciça de madeira ou metal que depende do peso do golpe.",
  "Chave de roda": "A haste metálica da ferramenta serve como arma de impacto pesado.",
  "Taco de beisebol": "O peso na ponta do taco dá força ao golpe com as duas mãos.",
  "Canivete automático": "Lâmina retrátil de perfuração leve, própria para combate próximo.",
  Besta: "Dispara um virote que causa dano por perfuração leve à distância.",
  "Pistola .22": "Arma curta de pequeno calibre, na faixa de disparo leve.",
  "Espada larga": "A lâmina larga combina alcance e peso em golpes de corte.",
  "Machado de bombeiro": "Ferramenta de resgate de cabo longo que também serve como arma pesada de corte.",
  "Rifle .308": "O perfil de disparo médio corresponde a um tiro único deste rifle.",
  "Pistola 9 mm": "Arma de mão cujo disparo está na mesma faixa de dano do tiro único de rifle .308.",
  "Espingarda (alcance efetivo)":
    "Use o perfil de disparo médio quando o alvo estiver no alcance efetivo da espingarda.",
  "Espingarda calibre 12 (curta distância)":
    "O perfil de disparo pesado da calibre 12 vale apenas a curta distância.",
  "Revólver .357 Magnum": "Arma curta de tambor com potência de disparo pesado.",
  Claymore: "Espada de duas mãos cujo tamanho faz dela uma arma massiva.",
  "Viga de aço":
    "Peça estrutural de grande peso. Quando empunhada como arma, usa o perfil de impacto de uma claymore.",
};

export function describeV5Weapon(name: string, profile: V5Weapon) {
  if (profile.rule) return profile.rule;
  return `${v5Examples[name]} No acerto, calcule o dano pela margem +${profile.rating}.`;
}

// Itens próprios do Chronicle Hub. Os usos narrativos não concedem bônus automáticos.
export const nightKitDescriptions: Record<string, string> = {
  "Adaga de prata":
    "Lâmina curta de prata para combate próximo. O material pode ter importância ritual ou indicar a procedência da arma.",
  "Pé-de-cabra":
    "Barra de metal com uma ponta curva. Serve de alavanca para erguer tampas ou de arma contundente em uma briga.",
  "Pistola com supressor":
    "Pistola equipada para atenuar o estampido. O disparo ainda pode chamar a atenção de quem está por perto.",
  "Munição incendiária":
    "Projéteis que podem provocar incêndios. Use o perfil da munição específica para determinar o dano e os efeitos do fogo.",
  "Telefone criptografado":
    "Aparelho para conversas reservadas da coterie. A proteção das mensagens depende de quem controla os aparelhos nas duas pontas.",
  "Colete leve":
    "Proteção discreta para o torso, adequada a encontros em que uma armadura ostensiva chamaria atenção.",
  "Deck de invasão": "Computador portátil preparado para cenas de investigação digital e disputas de Tecnologia.",
  Escutas: "Pequenos dispositivos de áudio que permitem acompanhar ou registrar uma conversa à distância.",
  Gazuas: "Estojo de ferramentas finas para trabalhar com fechaduras mecânicas em cenas de infiltração.",
  "Telefone descartável":
    "Aparelho de uso breve para manter um contato temporário separado da linha habitual da personagem.",
  "Traje de gala":
    "Roupa formal para recepções e encontros da corte. O estilo escolhido pode revelar status, gosto ou lealdade.",
  "Convite VIP":
    "Credencial para um evento restrito. O nome impresso e a identidade de quem a concedeu podem pesar na recepção.",
  "Cálice ritualístico": "Recipiente cerimonial para recolher, apresentar ou partilhar vitae durante um rito.",
  "Giz hermético": "Giz usado para desenhar símbolos, círculos e limites no espaço de um ritual.",
  "Bolsas de sangue":
    "Sangue armazenado para alimentação ou rituais. Sangue processado exige Estômago de Ferro para nutrir. O sangue não processado em bolsa só sacia vampiros com Potência do Sangue até 2 (V5, p. 212).",
};

// V20, pp. 280–281 (PDF 288–289). B/J/S/N são os códigos usados pela ficha.
const concealment = {
  B: "Cabe no bolso.",
  J: "Pode ser escondida sob uma jaqueta.",
  S: "Um sobretudo permite ocultar a arma.",
  N: "Não pode ser ocultado junto ao corpo.",
};

export function describeV20Melee(name: string, bonus: number, code: keyof typeof concealment, blunt: boolean) {
  if (name === "Estaca")
    return "Para paralisar um vampiro, o ataque localizado exige dificuldade 9 e três sucessos de dano.";
  const damage = blunt ? "contundente, ou letal se o golpe mirar a cabeça" : "letal";
  return `${name} causa dano ${damage}. Role Força + ${bonus} para o dano. ${concealment[code]}`;
}

export function describeV20Armor(rating: number, penalty: number) {
  const soak = rating === 1 ? "1 dado" : `${rating} dados`;
  const mobility =
    penalty === 0
      ? "sem penalidade"
      : `com penalidade de ${Math.abs(penalty)} ${penalty === -1 ? "dado" : "dados"}`;
  return `Acrescenta ${soak} à absorção, ${mobility} em testes de coordenação e agilidade. Protege contra dano contundente, letal e agravado de presas ou garras. Fogo e luz solar ignoram a armadura.`;
}

// Assimilação, pacotes da p. 90 (PDF 99). A p. 94 (PDF 103) dá exemplos
// de Escassez que variam por local. Omitimos o nível quando a tabela não o indica.
const supplies: Record<string, [use: string, scarcity?: number]> = {
  Bebida: [
    "Provisão líquida do Combatente para consumir na viagem, dividir com o grupo ou oferecer em uma negociação.",
    2,
  ],
  "Corda (15 metros)": [
    "Quinze metros de corda para amarrar cargas, firmar um abrigo ou ajudar o grupo numa travessia.",
    1,
  ],
  Faca: [
    "Lâmina curta para cortar materiais, preparar provisões ou lutar de perto. Integra vários pacotes iniciais.",
    1,
  ],
  Lança: ["Arma de haste com ponta perfurante. Permite manter distância durante o combate corpo a corpo.", 1],
  Machado: ["Ferramenta de corte para abrir passagem e obter lenha. Também serve como arma branca.", 2],
  Álcool: ["Suprimento do Curandeiro para a limpeza de instrumentos durante o atendimento no campo."],
  Curativos: ["Material para cobrir feridas e manter os ferimentos protegidos durante o deslocamento.", 2],
  "Kit de costura": [
    "Agulhas, linhas e acessórios para remendar roupas, fechar rasgos e recuperar peças de tecido.",
    2,
  ],
  Serrote: ["Ferramenta de lâmina dentada do Curandeiro, útil para cortar peças de madeira e preparar talas."],
  Bússola: ["Indica o norte magnético e ajuda a manter o rumo quando faltam referências na paisagem.", 3],
  Facão: ["Lâmina comprida para abrir trilhas na vegetação densa e enfrentar ameaças de perto.", 2],
  "Mapas úteis": [
    "Registros da região para comparar rotas, localizar pontos de referência e planejar desvios.",
    3,
  ],
  "Saco de dormir": ["Envoltório para conservar o calor do corpo e descansar fora do Refúgio.", 2],
  "Tenda desmontável": ["Abrigo portátil para montar um acampamento protegido da chuva e do vento.", 3],
  "Caderno de notas": ["Guarda observações do Estudioso ou registros de preços, dívidas e trocas do Mercador.", 2],
  "Caixa de velas": ["Reserva de iluminação para ler, escrever ou examinar um lugar sem eletricidade.", 2],
  Canivete: [
    "Lâmina dobrável do Estudioso para pequenos cortes e trabalhos delicados. Pode servir como arma branca.",
    4,
  ],
  "Kit de escrita": ["Instrumentos para preencher um caderno, copiar uma mensagem ou anotar uma rota no mapa.", 2],
  "Três livros": [
    "Pequena biblioteca portátil do Estudioso. Os assuntos dos volumes indicam que informações podem ser consultadas.",
    3,
  ],
  Ábaco: ["Contador manual para calcular preços e conferir quantidades mesmo sem energia elétrica.", 3],
  Balança: ["Instrumento para pesar mercadorias e comparar porções durante uma troca.", 2],
  "Aljava com 10 flechas": [
    "Estojo do Nômade que começa com dez flechas para o arco. O nível indicado se refere à aljava.",
    2,
  ],
  Arco: ["Arma de ataque à distância do Nômade. Usa flechas, incluídas na aljava do pacote inicial."],
  "Manto camuflado": [
    "Cobertura de tecido para disfarçar a silhueta em terrenos com cores e padrões semelhantes.",
    4,
  ],
  Sinalizador: [
    "Recurso para indicar a posição do grupo ou chamar socorro. O sinal também pode atrair atenção indesejada.",
    3,
  ],
  Gazuas: ["Conjunto de ferramentas do Infiltrador para lidar com fechaduras mecânicas.", 2],
  "Pé de cabra": ["Barra de metal para fazer alavanca, separar tábuas ou remover obstáculos de uma passagem.", 2],
  "Faca de osso": ["Lâmina feita de osso, parte do pacote Selvagem. Serve para cortes simples e combate próximo."],
  "Pintura ritualística": [
    "Pigmentos do Selvagem para marcar o corpo com sinais de identidade, pertencimento ou cerimônia.",
  ],
  "Rede de dormir": ["Leito suspenso entre dois apoios que permite descansar sem contato direto com o solo.", 1],
  "Rede de pesca": ["Malha para capturar peixes e obter alimento em expedições próximas à água.", 1],
  Pederneira: ["Peça que produz faíscas para acender uma fogueira com material seco.", 2],
};

export function describeSupply(name: string) {
  const [use, scarcity] = supplies[name];
  return scarcity === undefined ? use : `${use} Escassez ${scarcity} como referência (p. 94).`;
}

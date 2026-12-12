// Índice de termos, sem transcrição das descrições do livro. PDF 58–79, 188–201.
import type {Etmos,Partition} from "./etmos";
export const labels:Record<Partition,string>={origins:"Origem",practice:"Prática",theory:"Teórica",actions:"Função",objects:"Objeto",traits:"Característica"};
export const vocabulary={
 actions:"Al Alterar|Ar Aprisionar|Im Ferir|Ir Repelir|En Banir|Et Controlar|As Destruir|Em Empoderar|In Enfraquecer|Ev Invocar|Un Conectar|Es Marcar|Am Proteger|An Restaurar|Il Revelar|Or Transmitir|It Transportar".split("|"),
 objects:"Ala Abstrato|Ani Alma|Ali Animais|Iro Aura|Eva Cadáver|Ayu Clima|Ibo Comida|Omu Construção|Eli Elemento|Epi Explosão|Exa Inanimado|Azi Informação|Imu Pensamento|Ivi Pessoa|Una Sentido|Ina Tecnologia|Anu Tempo|Era Terreno|Ora Flora".split("|"),
 traits:"Dum Ácido|Quan Água|Aer Ar|Impe Armas|Kar Cheiro|Phys Corpo|Rat Dimensional|Triz Elétrico|Bhas Emoção|Ten Escuridão|Ig Fogo|Vib Força|Ym Gravidade|Hin Idioma|Alui Ilusão|Mok Loucura|Lum Luz|Mag Magia|Tum Movimento|Sag Munição|Necro Necrótico|Apu Secreção|Gus Paladar|Roc Pedra|Cand Radiação|Kan Espelho|Hem Sangue|Mul Som|Cysg Sono|Tuni Tecido|Mun Terra|Ast Velocidade|Tox Veneno|Ocul Visão".split("|"),
 practice:"Aparar|Aperfeiçoamento corporal|Armas brancas|Armas de longo alcance|Artesão|Artista|Conjuração silenciosa|Diplomacia|Direção e montaria|Enganar|Exceder os limites|Expert à distância|Expert corpo a corpo|Expert em oratória|Ladinagem|Performance|Perspicácia|Protetor|Pronto para ação|Reflexos mágicos|Rituais de adivinhação|Sobrevivência".split("|"),
 theory:"Acuidade mágica|Agilidade mental|Artes de combate|Conhecimento em…|Comunicação de intenção|Culinária|Dedicado|Fanático por Fantásticos|Fanático por Mundanos|Inspirador|Linguista|Magia entre nós|Medicina|Mecânica e engenharia|Pesquisador|Reconhecer sinais|Técnicas de apoio|Treinamento mágico|Zoologia".split("|"),
 origins:["Viajado","Memória fotográfica","Criado em dois mundos"]
};
export const origins=[
 ["Aluno modelo","Atleta","Berço de ouro","Ensino formal mundano","Inteligência das ruas","Treinamento formal em combate","Piloto"],
 ["Afinidade natural","Audição sensível","Charme fantástico","Criado no Fantástico","Espírito forte","Metamorfo","Sortudo","Visão no escuro","Voo","Mão na massa","Meio humano","Orador prodígio"]
];
export const rudiments="Expressão Furtividade Improviso Instinto Mobilidade Potência Precisão Raciocínio Técnica Vigor".split(" ");
export const complements=[["San Círculo","Sin Forma de objeto","Sar Parede","Mor Maior","Min Menor"],["Ag Adição"],["Ada Variação","No Negação","Mut Derivação"],["Itam Inerte"]];
export function skills(d:Etmos){
 const all=[...d.practice,...d.theory,...d.extras];
 if(d.origins.includes("Piloto")) all.push("Direção e montaria");
 if(d.origins.includes("Mão na massa")) all.push("Artesão");
 if(d.origins.includes("Aluno modelo")) all.push("Conhecimento em…");
 return all;
}
export function skillBonus(d:Etmos,name:string){
 return ["Diplomacia","Enganar","Direção e montaria","Perspicácia","Sobrevivência","Ladinagem","Performance"].includes(name)?
  2*skills(d).filter(s=>s===name).length:0;
}
export const sampleEtmos={origins:["Atleta","Viajado"],practice:["Diplomacia","Perspicácia"],theory:["Dedicado","Linguista"],
 actions:["Ev Invocar","Et Controlar"],objects:["Eli Elemento","Ivi Pessoa","Ora Flora"],traits:["Ig Fogo","Quan Água","Lum Luz","Aer Ar"]};
const particleCodes = new Set([...vocabulary.actions,...vocabulary.objects,...vocabulary.traits,...complements.flat()].map(codeOf));
export function codeOf(term:string){return term.split(" ")[0].toUpperCase()}
export function cardArt(term:string) {
 const code=codeOf(term);
 if(!particleCodes.has(code)) return "";
 // Os arquivos do baralho usam ERO para Aura e OL para Transmitir.
 return "/images/etmos/Cartas%20De%20Particulas/"+(code==="IRO"?"ERO":code==="OR"?"OL":code)+".png";
}
export const gifted:Record<string,string[]>={
 "Treinamento formal em combate":["Armas brancas","Armas de longo alcance"],
 "Inteligência das ruas":["Ladinagem","Enganar","Aparar"],
 "Viajado":["Linguista","Sobrevivência","Culinária"]
};

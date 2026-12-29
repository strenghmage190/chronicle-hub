import type { Edition } from "./ordemIdentity";

export type Letter = {
  id: number; agent: number; body: string; outgoing: boolean; read: boolean; root: number | string;
  live?: { uid: string; key: string; name: string };
};

const samples = {
  arquivo: [
    "A voz na fita é a minha. Eu ainda não tinha chegado à estação quando fizeram a gravação.",
    "Tem alguém do outro lado da porta de serviço. Bati duas vezes. Respondeu três.",
    "Vou ficar na central. Se a luz apagar de novo, não atendam o telefone.",
  ],
  vigilia: [
    "Contei quatro sombras na margem. Nós somos três. A quarta parou quando olhei para trás.",
    "A água está subindo pelas marcas do tronco. O rio continua no mesmo nível.",
    "O marco mudou de lugar. Deixei um risco na pedra para ter certeza.",
  ],
  legado: [
    "A página que faltava estava no meu bolso. A letra é minha, mas a data é de amanhã.",
    "A gaveta tem um fundo falso. Preciso de um minuto sozinho no arquivo.",
    "Tem uma segunda assinatura sob a minha. Reconheci o nome do meu pai.",
  ],
};

export function letters(edition: Edition): Letter[] {
  return samples[edition].map((body, i) => ({
    id: 3 - i, root: 3 - i, agent: [0, 2, 1][i], body, outgoing: false, read: i === 2,
  }));
}

export function markRead(box: Letter[], id: number, read: boolean) {
  return box.map(item => item.id === id && !item.outgoing ? { ...item, read } : item);
}

export function sendLetter(box: Letter[], agent: number, text: string, replyTo?: number): Letter[] {
  const body = text.trim();
  const parent = box.find(item => item.id === replyTo);
  if (!body || (replyTo !== undefined && !parent)) return box;
  const id = box.length + 1;
  return [{ id, root: parent?.root ?? id, agent: parent?.agent ?? agent, body, outgoing: true, read: true }, ...box];
}

export function thread(box: Letter[], item: Letter) {
  return box.filter(other => other.live?.uid === item.live?.uid && other.agent === item.agent && other.root === item.root).reverse();
}

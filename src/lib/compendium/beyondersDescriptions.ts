// Beyonders 0.982S, tabelas e glossários do arsenal (PDF 256–280).
const effects: Record<string, string> = {
  Ágil: "Pode usar Destreza em vez de Força para atacar.",
  Arremessável: "Ao arremessar, ataque com Destreza em alcance curto (6 a 9 m).",
  Barulhenta: "O ruído interrompe a furtividade e chama a atenção de ameaças próximas.",
  Brutal: "Ao obter o máximo no dado de dano da arma, role e some outro dado igual.",
  Confiável: "Uma falha crítica no ataque conta como erro comum, sem danificar a arma.",
  Cruel: "Aumenta em 2 a DT de Medicina ou magia para curar a lesão.",
  Destruidora: "Dobra o dano contra objetos e ignora a dureza natural de madeira e pedra.",
  Elegante: "Pode ser exibida em eventos da alta sociedade sem penalidade social.",
  Ferramenta: "Em tarefas adequadas fora de combate, concede um ou dois dados de perícia.",
  Frágil: "Uma falha crítica de ataque inutiliza a arma.",
  Mortal: "Reduz em um o número de sucessos necessários para um crítico.",
  "Não-Letal": "Permite nocautear sem penalidade no ataque.",
  Oculta: "Concede de 2 a 4 dados em Furtividade ou Lábia para passar por uma revista.",
  Rápida: "Se já estiver em mãos, concede +1 de Iniciativa na primeira rodada.",
  Resistente: "Ignora o primeiro efeito que deixaria a arma comprometida ou quebrada.",
  "Saque Rápido": "Permite sacar como ação livre ao iniciar o combate.",
  Alcance: "Atinge pelo menos 3 m sem retaliação curta. Contra um adversário a 1,5 m, perca dois dados de ataque.",
  Preparar: "Use uma ação para firmar a arma. Contra uma investida em sua direção, ataque primeiro e dobre o dano.",
  Iluminar: "Anula penalidades de escuridão e impede Furtividade na área por 1d4 turnos.",
  Incendiária: "O alvo em chamas sofre 1d6 de fogo por rodada até usar uma ação padrão para se apagar.",
  Misfire: "Se o dado do Pilar do Instinto mostrar 1 ou 2, a arma trava. Destravar exige a ação principal.",
  "Tanque Externo": "Um crítico físico pelas costas rompe o tanque, inutiliza a arma e libera gás quente.",
  Aparar: "Acrescenta um dado à postura defensiva de Aparo.",
  Aprisionadora: "Ao acertar, use 1 PE ou uma ação bônus para tentar imobilizar, desarmar ou agarrar.",
  Atordoante: "Se sofrer dano, o alvo precisa passar em Vigor DT 3 ou perde a ação seguinte.",
  Clivar: "Ao reduzir um inimigo a 0 PV, ataque imediatamente outro adjacente sem gastar ação.",
  "De Montaria": "Investir montado antes de atacar dobra o dano base.",
  Derrubar: "Ao acertar, gaste uma Atuação para deixar o alvo caído.",
  Desajeitada: "Aplica −1 à Iniciativa.",
  Desarmar: "Ao gastar uma Atuação do Aparo para desarmar, some dois dados à reação.",
  Dupla: "Ataque com as duas pontas na mesma ação, descontando dois dados de cada ataque.",
  Esmagar: "Dano acima da Absorção reduz em um nível a condição da armadura mundana.",
  Lenta: "Impede ataques de oportunidade quando o adversário recua.",
  Versátil: "Empunhar com ambas as mãos aumenta o dado de dano em um passo.",
  Penetrante: "Ignora dois pontos de redução de dano da armadura.",
  Pesada: "Com Força menor que 3, perca dois dados de ataque e aja por último.",
  Dispersão: "Até metade do alcance, some dois dados ao ataque. Pode dividir o dano entre dois alvos adjacentes. Não recebe dano extra de mira óptica.",
  Imprecisa: "Subtraia um dado de cada ataque.",
  "Mira Óptica": "Use a ação de movimento para mirar e ignorar penalidades de cobertura parcial e distância extrema.",
  Precisa: "Reduz à metade a penalidade de ataques mirados.",
  "Rebote Alto": "Com Força menor que 3, perca dois dados nas ações físicas do próximo turno.",
  Repetição: "Permite disparar sem recarregar até esgotar a munição da câmara.",
  Silenciosa: "Atacar de um esconderijo preserva a Furtividade e não revela sua posição de imediato.",
  "Tiro Duplo": "Use os dois canos com dois dados a menos no ataque. Se acertar, some o dano dos dois.",
  Acolchoada: "Contra impacto, dobre os dados de armadura.",
  Chamativa: "Ao se misturar à multidão ou em eventos urbanos formais, perca um dado em Lábia ou Furtividade.",
  Defensivo: "Em vez de Absorção, some um dado à reação de Esquiva ou Aparo.",
  Empunhado: "Ocupa uma mão e impede usar armas de duas mãos, pesadas ou versáteis.",
  Incômoda: "Reduz o deslocamento pela metade e impede correr. Perca três dados em Furtividade e testes físicos, exceto os de Força pura.",
  Instável: "Role 1d6 no início de cada combate. Com 1, o traje perde o bônus ou trava até o reparo.",
  Lento: "Reduz a Iniciativa em 1 durante o combate.",
  Muralha: "Em vez de atacar, gaste a ação principal para firmar o escudo. Sem se mover, ganhe cobertura total frontal até o início do seu próximo turno.",
  Preparada: "Some 1 à Iniciativa na primeira rodada de combate.",
  Rígida: "Perca um dado nos testes de Destreza.",
  Ruidosa: "Perca dois dados em Furtividade. Movimentar-se em silêncio absoluto é impossível.",
  Selada: "Com o traje intacto, o ar filtrado protege de gases, venenos inalados e afogamento por uma hora.",
};

const aliases: Record<string, string> = {
  Leve: "Ágil", Dissimulada: "Oculta", Defensiva: "Aparar", Gancho: "Desarmar", "Mão e Meia": "Versátil",
};

export function describeQualities(tags: string[], ranged = false) {
  return tags.flatMap((tag) => {
    if (tag === "Lenta" && ranged) return [];
    const effect = tag === "Alcance" && ranged
      ? "Dobra o alcance máximo indicado sem penalidade de mira."
      : effects[aliases[tag] ?? tag];
    return effect ? [`**${tag}** — ${effect}`] : [];
  });
}

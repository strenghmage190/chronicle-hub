export function campaignTourSteps(mobile: boolean, storyteller: boolean) {
  const step = (target: string, title: string, description: string) => ({
    target, title, description,
  });
  return [
    step("search", "Busca rápida", "Encontre uma ficha, um local ou uma pista pelo nome. Durante o tour, toque no destaque para avançar."),
    step("characters", "Fichas", storyteller
      ? "Abra as fichas da mesa para acompanhar os personagens durante a sessão."
      : "Escolha seu personagem para consultar atributos e ajustar recursos."),
    step("dice", "Rolagens", "Abra a bandeja para rolar dados e consultar os resultados da mesa."),
    storyteller
      ? mobile
        ? step("session", "Escudo do Mestre", "Prepare a cena, acompanhe a iniciativa e conduza a sessão.")
        : step("preview", "Visão do jogador", "Confira quem pode ler cada registro e veja o que aparece para um jogador.")
      : step("npcs", "Personagens da história", "Consulte os personagens que o Mestre já revelou à mesa."),
    mobile
      ? step("documents", "Documentos", "Volte às cartas e pistas que você descobriu durante a campanha.")
      : step("diary", "Diário", "Releia as sessões e abra Escrita para trabalhar nos capítulos da campanha."),
    mobile
      ? step("menu", "Menu da campanha", "Encontre o Diário e as demais seções aqui. Em Ferramentas, use Refazer tour quando quiser.")
      : step("tour", "Precisa de ajuda?", "Refaça o tour aqui ou abra o Tutorial interativo para praticar em uma mesa de demonstração."),
  ];
}

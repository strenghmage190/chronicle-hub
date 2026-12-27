# Visão do jogador e revisões da Wiki

Em **Visão do jogador**, o Mestre e o Co-Mestre podem inspecionar o público de um registro ou selecionar um jogador. A prévia mostra trechos de nove seções, sem assumir a identidade do participante. Uma página consulta até 30 registros antes do filtro. Mesmo uma página vazia pode ter continuação.

O navegador usa a sessão atual e as regras do Firestore. O filtro de exibição não concede acesso aos jogadores. A inspeção é privada do Mestre e pode listar registros ocultos. Não projete a inspeção na TV. A prévia não reproduz a ficha completa, o mapa, o Cofre nem os campos individuais da Wiki.

Use **Atualizar** depois de alterar uma permissão. As consultas leem a campanha, os participantes e a seção aberta. NPCs e relações podem exigir leituras adicionais. Essas leituras contam para a cota do Firestore.

A Wiki mantém revisões de verbetes, registro de revelações, rascunhos e lixeira próprios. Não há histórico global, pontos de restauração de campanha ou dependência de Cloud Functions. A TV tem configuração independente em [Tela da mesa](tv.md).

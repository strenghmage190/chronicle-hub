# Sistemas e extensões do Chronicle Hub

Use este guia para planejar recursos por campanha. O [contrato visual](../DESIGN.md) define os temas, os componentes e as condições de uso em tela. O [catálogo de sistemas](../src/lib/systems/catalog.ts) fornece os identificadores usados nos dados persistidos.

## Responsabilidades de um sistema

Ao acrescentar um RPG, descreva o contrato em TypeScript nas estruturas existentes. Identifique os dados da ficha e da campanha, a validação de entrada, o cálculo do estado visual e os tipos de entrada e resultado de rolagem. Conecte as vistas de criação, ficha, bandeja e Escudo do Mestre aos respectivos shells. O cálculo das regras deve poder ser testado com faces conhecidas, independentemente da animação, do áudio e da gravação no Firestore.

O núcleo cuida de membros, papéis, presença, histórico e entrega de eventos. Para sincronizar uma jogada, identifique campanha, sistema, autor, resultado e destinatários. Valide conteúdo importado segundo o sistema e a versão do formato. Em fichas antigas, trate campos opcionais ausentes. Ao editar recursos simultaneamente, siga as regras de atualização por campo do contrato visual.

## Ferramentas a considerar por sistema

Os exemplos orientam a escolha de fluxos para futuras entregas. Confira o módulo existente, os livros adotados pela mesa e as variantes habilitadas antes de definir fórmulas.

| Sistema | Fluxo da ficha e dos dados | Ferramentas de campanha |
|---|---|---|
| Vampiro V5 | Em O Abraço, ligue Clã, Tipo de Predador, Convicções e Pilares às escolhas da ficha. Na parada d10, distinga a substituição por dados de Fome, o Crítico Bestial e a Falha Bestial. Mostre o efeito da Checagem de Sangue junto à ação que a exige. Relacione Potência do Sangue, dano superficial ou agravado, Humanidade, Máculas e Remorso aos trackers da ficha. | Teia de Sangue com vínculos e revelação de nós pelo Narrador, dossiês SchreckNET, caça com Ressonância, domínio da coterie, ameaça à Máscara e Diário de Sangue com histórico de rolagens. |
| Ordem Paranormal | Mostre os d20 do atributo, o dado escolhido e o bônus de perícia. Em ataques, identifique ameaça e multiplicador da arma. Vincule espaços e categorias à patente. Nos rituais, exiba forma, custo e teste de Ocultismo. Identifique as opções de Sobrevivendo ao Horror habilitadas na mesa ao mostrar PD, furtividade ou perseguição. | Mesa de investigação com pistas, gravações e conexões, Vidro da Membrana com estágio legível, cartas de ritual e Enigma de Medo revelado pelo Mestre. |
| Beyonders | Vincule Caminho e Sequência a digestão da poção, princípios de atuação e ritual de avanço. Mostre âncoras, espiritualidade e Forma Mítica segundo as regras da campanha. Em Artefatos Selados, apresente juntos poder, efeito negativo e condição de selamento. | Clube de Tarô com codinomes e orações privadas, adivinhação por pêndulo, moeda ou cartas com resposta reservada ao Mestre, laboratório de fórmulas e ingredientes. Variantes de dados dependem da adaptação escolhida. |
| [Etmos](etmos.md) | Monte a frase com cartas e registre a intenção. Mostre o grau escolhido pelo Mestre, o custo previsto e o saldo de Estresse. Separe Ferimentos e Dados de Empenho. | Santuário, iniciativa, recursos da mini-ficha e Proezas opcionais no Escudo. |
| Assimilação | Na pilha de d6, d10 e d12, diferencie dados rolados e mantidos. Mostre os totais de Sucesso (joaninha), Adaptação (cervo) e Pressão (coruja) antes de confirmar. Relacione Determinação e Assimilação às mutações e mantenha propósito e desgaste de equipamento visíveis na ficha. | Resolução de símbolos após a escolha dos dados, mapa corporal de mutações, testes de objetivo coletivos, suprimentos do acampamento e banco de complicações para o Assimilador. |

## Extensões opcionais por campanha

Estas são propostas para evolução dos módulos. Ao desenvolver uma delas, defina quem a ativa, de quais eventos depende e quem pode receber cada resultado. Carregue renderizadores e integrações pesadas somente quando usados.

| Proposta | Escopo da entrega |
|---|---|
| Overlay OBS | HUD transparente com retratos, resultados publicados e estado público da cena. Use a perspectiva de espectador. |
| Ponte Discord | Publique eventos escolhidos pela mesa no canal configurado. Mantenha credenciais de webhook no servidor. |
| Wiki e diário | Resolva referências `[[Nome]]` e backlinks no grafo respeitando a visibilidade de cada verbete. |
| Palco de cena 2,5D | Permita ao Mestre apresentar cenário, retratos e camadas de som com controle de efeitos pelo participante. |
| Forja de homebrew | Importe e exporte conteúdo autoral por arquivo versionado ou código de compartilhamento, com validação por sistema. Verifique a licença de textos e imagens e os créditos aplicáveis antes de distribuí-los. |
| Dados 3D e macros | Reutilize o resultado do motor da ficha nas apresentações 2D e 3D. Associe atalhos às jogadas recorrentes. |
| Sussurros sensoriais | Entregue áudio, selos e cartas privadas apenas ao destinatário escolhido, com alternativa textual para efeitos sensoriais. |
| Copiloto do Mestre | Mediante ativação e com chave própria, gere sugestões de cena e resumos a partir dos dados selecionados pelo Mestre. |
| Exportação editorial | Componha fichas e pistas em PDF temático e cartões de personagem para compartilhamento. Confira o público de cada campo exportado. |
| Aplicativo de mesa (PWA) | Priorize ficha, dados, inventário e pistas no celular. Defina quais dados ficam disponíveis offline e como reconciliar ações ao reconectar. |

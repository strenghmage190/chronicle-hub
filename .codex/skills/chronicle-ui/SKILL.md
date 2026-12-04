---
name: chronicle-ui
description: Implementar ou revisar interfaces do Chronicle Hub em TSX e CSS usando os componentes das fichas, os temas do RPG e a galeria /devkit.
---

Antes de mudar TSX ou CSS de interface, leia o DESIGN.md na raiz do checkout.
Escolha um dos quatro shells e procure a peça no mapa de reuso. Abra a implementação indicada pela aba Código do /devkit.
Para um sistema específico, use Copiar spec e procure o símbolo no Asset Browser. Importe o componente de produção e mantenha dados de demonstração locais.
Confira a lista negra do DESIGN.md. Valide o componente a 375 px, com foco por teclado e nos estados relevantes do seletor de estresse.
Se mudar o contrato compartilhado, atualize o exemplo vivo e a seção correspondente do DESIGN.md. Rode o teste src/lib/designGuard.test.ts para verificar as três regras automatizadas.

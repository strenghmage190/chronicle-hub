---
name: noctis-v5-ui
description: >-
  Regras obrigatórias de UI/UX, direção de arte Horror Editorial e mecânicas oficiais de Vampiro: A Máscara V5 para o projeto Noctis / Chronicle Hub. Usar sempre que editar qualquer tela, modal ou componente do fluxo V5.
---

# Direção de Arte & UX — Vampiro: A Máscara V5

1. **Proibições Absolutas:**
   - NUNCA use `<select>` HTML nativo nem `<details><summary>` crus com setinha padrão do navegador. Substitua por seletores visuais, chips clicáveis, acordeões estilizados ou painéis in-place.
   - NUNCA repita os mesmos blocos de sugestões idênticos em colunas vizinhas.
   - NUNCA pré-selecione Clã ou Predador no estado inicial da criação guiada (começar como "A definir").
   - NUNCA use `<progress>` nativo, `var(--font-mono)`, `background-attachment: fixed` ou `text-white` sobre `bg-[var(--accent)]`.

2. **Estética "Horror Editorial" & Continuidade Ritual → Ficha (`v5-hunger-sheet.css`):**
   - Consulte o estudo de Helena no [Atlas do Véu](../../../docs/veu/README.md) para o recorte do retrato e a escala do nome. Preserve o tracker real de Fome.
   - Componha como uma página de horror editorial. Contraponha áreas de sombra a uma fotografia recortada e texto de osso. Explore sombras frias no retrato para separar o carmesim da Fome. O ouro pode ficar restrito a uma relíquia quando a narrativa pedir.
   - Com Fome 4–5, intensifique a vinheta só nas margens da ficha V5 autorizada. Ao baixar a Fome, retire o efeito. Mantenha o valor e as faces de Fome distinguíveis sem cor ou movimento. Nunca ative a Besta apenas pelo tema compartilhado com V20.
   - Na lista de poderes, alinhe custo e reserva e integre a rolagem à linha de `PowerAccordionRow`. Na criação, reserve o lacre `.v5-ritual-btn` para concluir o ritual. Use a hierarquia de ações e as variantes locais da seção 3 de [DESIGN.md](../../../DESIGN.md).
   - Tipografia: `Cinzel` (`.font-display`) para títulos/atos, `Cormorant Garamond` / `Newsreader` (`.rpg-prose`) para citações e verbetes, `Inter` para regras, `JetBrains Mono` (`.font-mono-num` / `var(--font-jetbrains)`) para metadados técnicos.
   - Geometria e controles: `rounded-[var(--radius-card)]` (`4px` em `crimson-gothic`), `.rpg-portrait` em arco gótico, Polaroids em Pilares & Convicções, `.chronicle-scroll` e suporte completo a `[data-fx="off"]` / `[data-beast-effects="off"]` e `prefers-reduced-motion: reduce`.
   - Zero emojis no lugar de ícones — use exclusivamente SVGs limpos e coerentes (`WodSymbol`, `PredatorEmblem`, ícones Lucide).

3. **Fidelidade Mecânica V5 (Galápagos PT-BR):**
   - Perícias não possuem atributo fixo; use o combinador dinâmico Atributo + Perícia na ficha.
   - Benefícios do Predador (Ato III) nunca devem vazar para o cálculo do Ato II (Clã).
   - Sempre preserve compatibilidade com o schema do Firestore e use updates granulares por campo/transação.

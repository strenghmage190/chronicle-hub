---
name: noctis-v5-ui
description: >-
  Regras obrigatórias de UI/UX, direção de arte Horror Editorial e mecânicas oficiais de Vampiro: A Máscara V5 para o projeto Noctis. Usar sempre que editar qualquer tela, modal ou componente do fluxo V5.
---

# Direção de Arte & UX — Vampiro: A Máscara V5

1. **Proibições Absolutas:**
   - NUNCA use `<select>` HTML nativo nem `<details><summary>` crus com setinha padrão do navegador. Substitua por seletores visuais, chips clicáveis, acordeões estilizados ou painéis in-place.
   - NUNCA repita os mesmos blocos de sugestões idênticos em colunas vizinhas.
   - NUNCA pré-selecione Clã ou Predador no estado inicial da criação guiada (começar como "A definir").

2. **Estética "Horror Editorial" (1360x768 sem scroll desnecessário):**
   - Paleta: Obsidiana `#07050a`, vidro fumê `rgba(11, 7, 10, 0.80)` com `backdrop-filter: blur(10px)`, chumbo escuro `#050306`, carmesim arterial `#DC143C`, ouro envelhecido `#D4AF37`.
   - Tipografia: `Cinzel` para títulos/atos, `Cormorant Garamond` itálico para citações/epítetos, `Inter` para regras, `JetBrains Mono` para metadados técnicos.
   - Zero emojis no lugar de ícones — use exclusivamente SVGs limpos e coerentes.

3. **Fidelidade Mecânica V5 (Galápagos PT-BR):**
   - Perícias não possuem atributo fixo; use o combinador dinâmico Atributo + Perícia na ficha.
   - Benefícios do Predador (Ato III) nunca devem vazar para o cálculo do Ato II (Clã).
   - Sempre preserve compatibilidade com o schema do Firestore e respeite `prefers-reduced-motion: reduce`.

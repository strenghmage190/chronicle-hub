---
name: rpg-art-direction
description: Direção de arte artesanal, CSS criativo, contraste 40/40/20, estética de pôster/zine/colagem humana e identidade cromática vibrante (Persona 5, Spider-Verse, Pecadores, Call of the Night, Vampiros x The Bronx, Whole Lotta Red) para Etmos e Vampiro V5 no Chronicle Hub.
---

# Direção de Arte V2 — Chronicle Hub (Anti-Slop / Regra da Vida)

## 1. POR QUE ESTA REGRA EXISTE
No Etmos, a interface tem carisma porque mistura **cores sólidas vibrantes, card lateral claro (creme), cultura de rua, física de papel/cola e ilustrações de pôster**.
No Vampiro V5, **NUNCA** caia na armadilha do "dashboard dark preto/cinza com bordinha colorida de 2px" nem na linguagem militar/hacker genérica.

## 2. REGRA 40 / 40 / 20 (OBRIGATÓRIA EM TODA TELA)
- **40% Noite Colorida (Fundo):** Use fundos noturnos com temperatura e cor real:
  - Índigo-Noite `#0E091A`
  - Roxo Abismo `#160D2B`
  - Petróleo Noturno `#0B1A20`
  - Carvão-Vinho `#1A0A12`
  - **PROIBIDO** usar cinza morto `#141414` / `#18181B` como fundo dominante de tela inteira.
- **40% Papel Claro & Cores Sólidas de Pôster (O Segredo do Carisma!):**
  - Papel Creme / Jornal / Xerox: `#F3E8D2` (texto `#0B0910`)
  - Vermelho Punk Sólido: `#D91424` / `#E0112B` (texto `#F3E8D2`)
  - Amarelo Bodega / Poste de Sódio: `#FFB800` (texto `#0B0910`)
  - Rosa Boate Neon: `#FF2E88` (texto `#0B0910` ou `#FFF8EE`)
  - Roxo Elétrico: `#5B21B6` / `#4C1D95` (texto `#F3E8D2`)
  - Ciano Placa 24h: `#00E5FF` (texto `#07090F`)
  - **PROIBIDO** deixar 100% dos cards pretos diferenciados apenas por uma faixa de 4px.
- **20% Tinta Preta, Bordas Grossas & Detalhes:**
  - Bordas sólidas `2.5px` ou `3px solid #070709`
  - Sombras **chapadas e duras**: `box-shadow: 6px 6px 0 #070709` (ou cor de acento sólida). **PROIBIDO** sombras borradas de SaaS (`0 10px 30px rgba(0,0,0,.3)`).
  - Fitas isolantes pretas, rasgo de borda, retícula *halftone* em CSS (`radial-gradient`), selos/carimbos tortos.

## 3. REGRA DO VERDE SCHRECKNET (EXCLUSIVIDADE!)
- **Verde Fósforo `#39FF14` + estética terminal CRT/hacker** é reservado **EXCLUSIVAMENTE** para:
  1. O Clã **Nosferatu** (no Altar dos Clãs e quando ativo na ficha).
  2. Símbolos de rede clandestina / dados / sucesso de cota (`✓`).
  3. Elementos pontuais do toggle `Rua Viva` e modais técnicos (`variant="schrecknet"`).
- **PROIBIDO** usar rótulos frios como `AVALIAÇÃO_BIOMÉTRICA`, `ARQUIVO_PERÍCIAS`, `SISTEMA_DE_MÓDULO` em telas gerais do V5. O tom global do V5 é **Rádio Pirata, Pôster de Show Underground, Bairro às 3h da Manhã, Vinil, Bodega, Zine Punk e Blues Noturno**.

## 4. POLÍTICA DE ARTE HUMANA (ZERO IA!)
- **PROIBIDO** gerar SVGs complexos desenhando rostos, corpos, mãos anatômicas realistas ou animais detalhados.
- **PERMITIDO E INCENTIVADO:**
  - Composição de pôster geométrica em 3 cores (círculo *halftone*, lua, prédios em silhueta simples, fios de poste, ondas de som, faixas diagonais, fita cassete, disco de vinil, estrela/compasso, marcas de garra simples).
  - Suporte opcional a gravuras humanas de domínio público e texturas reais em `/public/assets/v5/` (`gravura-morcego.png`, `gravura-mao.png`, `gravura-mariposa.png`, `gravura-corvo.png`, `gravura-lua.png`, `fita-isolante.png`, `papel-xerox.webp`, `tijolo-noite.webp`), SEMPRE com fallback gráfico em CSS/SVG geométrico limpo se o arquivo ainda não existir na pasta.

## 5. LISTA NEGRA DE CSS
- **PROIBIDO** chuva/efeito com `repeating-linear-gradient` denso e uniforme (usar `<canvas>` leve com 20–30 partículas aleatórias espaçadas).
- **PROIBIDO** cards vazios ou dead slots ("ESCOLHA UM TERRITÓRIO") ocupando espaço no grid.
- **PROIBIDO** espremer formulários gigantes cortando campos embaixo (quebrar em cenas/subcenas/abas).
- **PROIBIDO** texto de baixo contraste sobre papel creme `#F3E8D2` (ex: laranja claro ou cinza claro — mínimo contraste WCAG AA).
- **PROIBIDO** duplicar painéis ao refatorar telas.
- **PROIBIDO** sobrepor carimbos, fitas ou barras `sticky` em cima de textos clicáveis ou instruções importantes.

## 6. TIPOGRAFIA EM 3 VOZES (GOOGLE FONTS / next/font)
1. **Impacto / Pôster:** `Anton` (uppercase, condensada, sombra dupla de serigrafia).
2. **Papel / Humano / Zine:** `Special Elite` (inputs Xerox, carimbos, notas manuscritas) + `Oswald` (bold uppercase em rótulos e subtítulos).
3. **HUD / Números / Horário:** `Share Tech Mono` ou `JetBrains Mono`.

## 7. CHECKLIST DE AUTO-REVISÃO OBRIGATÓRIO
Antes de concluir qualquer alteração visual, verifique:
1. A tela parece um **pôster/zine de jogo indie com personalidade** ou um **dashboard dark genérico**?
2. A **Regra 40/40/20** está visível (fundo noturno colorido + blocos claros/cores sólidas + tinta preta)?
3. Se o logo for escondido, ainda dá para sentir **Pecadores + Call of the Night + The Bronx + Whole Lotta Red**?
4. Há contraste perfeito em TODOS os textos (inclusive links como "Decidir depois" sobre papel creme)?
5. Nenhum elemento decorativo (fita, carimbo, chuva, marca d'água) atrapalha clique ou leitura?
6. Todos os bugs funcionais pedidos foram corrigidos sem quebrar regras do V5?

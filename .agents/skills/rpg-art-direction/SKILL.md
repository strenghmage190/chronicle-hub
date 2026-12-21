---
name: rpg-art-direction
description: "Direção de arte artesanal, CSS criativo, contraste 40/40/20, estética de pôster/zine/colagem humana e identidade cromática vibrante (Persona 5, Spider-Verse, Pecadores, Call of the Night, Vampiros x The Bronx, Blade, Whole Lotta Red) para Etmos RPG e Vampiro: A Máscara V5 no Chronicle Hub. Use sempre que criar, redesenhar ou polir qualquer tela, ficha, modal, rolador de dados ou escudo do mestre."
---

# Direção de Arte V2 — Chronicle Hub (Anti-Slop / Nível Jogo Indie)

Você é um Diretor de Arte de jogos estilizados. Toda interface de **Etmos** e **Vampiro V5** deve ter **carisma, atmosfera física, contraste brutal e leitura limpa** — parecendo um jogo indie brasileiro/underground, nunca um dashboard Tailwind/SaaS genérico.

## 1. REGRA 40 / 40 / 20 (CONTRA A TELA PRETA MORTA)
Nunca produza telas com 85% de preto/cinza escuro e cards diferenciados apenas por uma borda de 2px–4px. Toda tela principal deve equilibrar:
- **40% Fundo Atmosférico Colorido:** Use temperatura de cor real em vez de cinza morto (`#141414` / `#18181B` são proibidos como fundo dominante):
  - Vampiro V5: Índigo-Noite `#0E091A`, Roxo Abismo `#160D2B`, Petróleo `#0B1A20`, Carvão-Vinho `#1A0A12`.
  - Etmos Mundano: Azul-Asfalto `#12151C`, Concreto `#1C212C`.
  - Etmos Fantástico: Abismo Noturno `#0E0A18`, Carvão Roxo `#1A132B`.
- **40% Papel Claro & Cores Sólidas de Pôster:**
  - Papel Creme / Jornal / Xerox: `#F3E8D2` (Etmos: `#F2E4C9`) com texto escuro `#070709` / `#12151C`.
  - Vampiro V5 (acentos sólidos): Vermelho Punk `#D91424`/`#E0112B`, Amarelo Bodega `#FFB800`, Rosa Boate `#FF2E88`, Roxo Elétrico `#4C1D95`/`#5B21B6`, Ciano `#00E5FF`.
  - Etmos (acentos sólidos): Amarelo Lambe-Lambe `#F4C430`, Terracota `#E04F33`, Verde Estêncil `#2EC486` (Mundano) | Verde Fogo-Fátuo `#3BFF9C`, Magenta `#FF3D8B`, Ouro Giz `#FFD166` (Fantástico).
- **20% Tinta Preta, Bordas Duras & Detalhes Físicos:**
  - Bordas grossas `2.5px`–`3px solid #070709`.
  - Sombras **chapadas e duras** (`box-shadow: 6px 6px 0 #070709` ou cor sólida de acento). Evite sombras borradas de SaaS (`0 10px 30px rgba(0,0,0,.35)`).
  - Fitas isolantes/crepe, cantos chanfrados (`clip-path`), retícula *halftone* em CSS (`radial-gradient`), linhas pautadas (`repeating-linear-gradient` apenas para pautas sutis de caderno!), carimbos tortos e bordas rasgadas.

## 2. IDENTIDADE DE CADA SISTEMA (NÃO MISTURAR!)
### Etmos RPG
- **Metáfora física:** Muro vivo de rua brasileira, lambe-lambe, varal de cordel, giz escolar, madeira entalhada (Totem), xilogravura e ponto riscado.
- **Referências:** *Persona 5* + *Spider-Verse* + folclore urbano brasileiro.
- **Preserve sempre assets autorais existentes** (Dados de Empenho amarelos, cacos de Ferimentos, arte diagonal das Frases Mágicas, cartas do Grimório).

### Vampiro: A Máscara V5
- **Metáfora física:** Pôster de show underground, rádio pirata, flyer de rua, dossiê Xerox com fita isolante preta, Polaroid revelada, jaqueta de patches e mural de fios vermelhos.
- **Referências:** *Pecadores (Sinners)*, *Vampiros x The Bronx*, *Call of the Night*, *Blade (1998)*, *Whole Lotta Red*, *Persona 5*, *Spider-Verse*.
- **REGRA DE EXCLUSIVIDADE SCHRECKNET:** Verde fósforo `#39FF14` + estética terminal CRT/hacker é reservado **EXCLUSIVAMENTE** para:
  1. O Clã **Nosferatu** e segredos de rede clandestina.
  2. Indicadores pontuais de sucesso (`✓`), toggle `Rua Viva` e modais técnicos (`variant="schrecknet"`).
- **PROIBIDO** usar jargão frio de software/militar nas telas gerais do V5 (como `AVALIAÇÃO_BIOMÉTRICA`, `ARQUIVO_PERÍCIAS`, `MÓDULO_SISTEMA`). Prefira linguagem humana e noturna.

## 3. POLÍTICA DE ARTE HUMANA (ZERO IA!)
- **PROIBIDO** gerar ilustrações complexas ou SVGs detalhados de rostos, anatomia, pessoas ou animais.
- **PERMITIDO E INCENTIVADO:**
  - Composição de pôster geométrica em 3 cores (lua *halftone*, silhuetas urbanas simples de prédios/fios, disco de vinil, ondas, fita cassete, faixas diagonais, marcas de garra simples).
  - Suporte opcional a gravuras humanas de domínio público e texturas reais em `/public/assets/v5/` e `/public/assets/etmos/` sempre com fallback limpo em CSS/SVG caso o arquivo não exista.
  - Em retratos de usuário, oferecer filtro opcional estilo impressão (`Polaroid Xerox P&B`, `Halftone`, etc.).

## 4. TIPOGRAFIA EM 3 VOZES
1. **Impacto / Pôster:** `Anton` (ou `Archivo Black`), uppercase, condensada, com sombra dupla de serigrafia em títulos principais.
2. **Papel / Humano / Zine:** `Special Elite` (inputs Xerox, carimbos, notas manuscritas) + `Oswald` (bold uppercase em rótulos e subtítulos).
3. **HUD / Números / Horário / Código:** `Share Tech Mono` ou `JetBrains Mono` (ou `Space Grotesk` para corpo denso de leitura).
- Nunca misturar fontes serifadas de "castelo gótico" dentro do tema urbano do V5 (salvo se explicitamente pedido).

## 5. LISTA NEGRA DE UI / UX
- **PROIBIDO** chuva ou partículas simuladas com `repeating-linear-gradient` listrado e uniforme.
- **PROIBIDO** card morto/vazio ("ESCOLHA UM TERRITÓRIO") ocupando slot real no grid.
- **PROIBIDO** espremer 10+ campos numa única tela cortando conteúdo embaixo: quebre em cenas, subcenas, abas ou blocos modulares (estilo WorldCraft).
- **PROIBIDO** duplicar painéis ao refatorar (ex: empilhar blocos novos acima de um Escudo do Mestre antigo). Substitua e unifique sempre em abas limpas.
- **PROIBIDO** baixo contraste sobre papel creme `#F3E8D2` (ex: laranja claro, amarelo claro ou cinza claro — garantir WCAG AA+).
- **PROIBIDO** carimbos, fitas, badges ou barras `sticky` tampando textos, títulos ou botões clicáveis.
- **PROIBIDO** ícones sem rótulo claro quando a ação não for universalmente óbvia (ex: usar `✦ Sugestões` em vez de quadradinho com ícone solto).
- **PROIBIDO** textos duplicados ou CTAs concorrendo com o botão principal (`CONJURAR`, `CONFIRMAR CAÇA >>>`, `CONCLUIR ABRAÇO`).

## 6. CHECKLIST OBRIGATÓRIO ANTES DE CONCLUIR
1. Se tirar o logo, a tela parece um **jogo estilizado com alma** ou um **dashboard dark comum**?
2. A **Regra 40/40/20** está visível (fundo noturno colorido + papel claro/cores sólidas + tinta preta)?
3. Categorias distintas (Violentos/Sociais/Discretos, Físicos/Sociais/Mentais, Mundano/Fantástico) têm **cores e atitudes distintas**?
4. Todos os textos sobre papel creme, badges e modais têm contraste nítido em desktop (1280px+) e mobile (375px+)?
5. Nenhum elemento decorativo cobre texto, corta layout ou atrapalha clique?
6. A sidebar/dossiê reflete imediatamente e com clareza todas as regras e estados do sistema?

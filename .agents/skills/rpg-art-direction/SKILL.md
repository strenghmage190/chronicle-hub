---
name: rpg-art-direction
description: "Direção de arte do Chronicle Hub. Para Etmos, lambe-lambe vibrante e composição 40/40/20. Para Vampiro V5, cinema Noir-Punk 35mm, papel envelhecido e luz urbana noturna. Use ao criar ou revisar telas, fichas, componentes e efeitos visuais."
---

# Direção de Arte V2 — Chronicle Hub (Anti-Slop / Nível Jogo Indie)

Escolha `frontend-design` para criar uma tela ou `impeccable` para revisar uma existente. Aplique Ponytail para simplificar a implementação, preservando texturas, símbolos, ornamentos e gestos que identificam o RPG. Preserve as referências humanas, a paleta e a hierarquia específicas do sistema ao avaliar sugestões externas.

Você é um Diretor de Arte de jogos estilizados. Toda interface de **Etmos** e **Vampiro V5** deve ter **carisma, atmosfera física, contraste brutal e leitura limpa** — parecendo um jogo indie brasileiro/underground, nunca um dashboard Tailwind/SaaS genérico.

## 1. ETMOS — REGRA 40 / 40 / 20 (CONTRA A TELA PRETA MORTA)
Nunca produza telas com 85% de preto/cinza escuro e cards diferenciados apenas por uma borda de 2px–4px. Em Etmos, toda tela principal deve equilibrar:
- **40% Fundo Atmosférico Colorido:** Use temperatura de cor real em vez de cinza morto (`#141414` / `#18181B` são proibidos como fundo dominante):
  - Etmos Mundano: Azul-Asfalto `#12151C`, Concreto `#1C212C`.
  - Etmos Fantástico: Abismo Noturno `#0E0A18`, Carvão Roxo `#1A132B`.
- **40% Papel Claro & Cores Sólidas de Pôster:**
  - Papel Creme / Jornal / Xerox: `#F3E8D2` (Etmos: `#F2E4C9`) com texto escuro `#070709` / `#12151C`.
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
- **Ritual em tela cheia.** Use 100dvh, barras compactas e Dossiê da Noite em gaveta. Reserve até 1440px para leitura, mantendo a atmosfera, a Teia de Sangue e os cortes de cena de ponta a ponta. Use Polaroids P&B com grão no Santuário e no retrato. Sem foto, mostre o eclipse de sangue e as iniciais.
- **Cinema Noir-Punk 35mm.** Esta regra substitui a proporção 40/40/20 e as bordas de gibi no V5. Use luz de poste, névoa, grão fotográfico sutil, negativos em P&B, recortes de jornal e superfícies noturnas tingidas. Referências incluem *Blade*, *Pecadores*, *The Batman* (2022) e *Whole Lotta Red*.
- **Materiais.** Noite profunda `#0B080D`, superfície quente `#140F16`, tinta `#0A080B`, jornal envelhecido `#CFC5B2` ou `#D6CBB8` e papel gasto `#B8AD9B`. Evite cinza neutro e creme brilhante. Bordas afiadas de 1 a 1,5 px, acentos laterais finos e sombras curtas de profundidade.
- **Cor por categoria.** Sangue arterial `#7A1220` e `#B81D30` para Violentos, Físicos e ação. Vinho manchado `#5C1D3A` e `#96365E` para Sociais. Ferro e petróleo frio `#1A3C4A` e `#4D8DA3` para Discretos e Mentais. Latão envelhecido `#B8863B` e `#D4A962` para Vontade e destaques. Reutilize os tokens de `v5-poster.css`. Garanta contraste AA e identifique as categorias também por texto.
- **Verde SchreckNET.** Reserve pequenos detalhes para o clã Nosferatu, o indicador Rua Viva e confirmações ✓. Preserve as animações táteis e o modo de movimento reduzido.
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

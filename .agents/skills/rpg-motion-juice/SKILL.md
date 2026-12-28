---
name: rpg-motion-juice
description: Sistema de animações táteis, física 2D estilo Persona 5 e Aranhaverso (12fps, impactos elásticos, transições wipe, cut-ins, modais CRT, bandeja de dados e feedback reativo) para Etmos RPG e Vampiro V5 no Chronicle Hub. Use sempre que implementar transições, hovers, botões, modais, efeitos climáticos ou interações visuais.
---

# Motion Design & Game Feel — Chronicle Hub

Para uma transição nova use `emil-design-eng`, para sequências use `choreograph` e para arraste use `gestures`. Para movimento existente, escolha o modo de `improve-animations` no [roteador](../../../AGENTS.md#roteador-de-skills). Confira o modo foco e a preferência por movimento reduzido.

Animações aqui não são enfeite lento: elas dão **peso físico** (papel batendo na mesa, fita colando, carimbo seco, monitor CRT, lâmpada de rua falhando, câmera instantânea) mantendo **resposta rápida e responsiva**.

## 1. CURVAS E TIMINGS PADRÃO
- **Impacto Elástico (carimbo, card selecionado, dado pousando, modal entrando):** `cubic-bezier(0.34, 1.56, 0.64, 1)` em `150ms–220ms`.
- **Corte Seco (wipe de cena, varredura diagonal de botão, troca de aba):** `cubic-bezier(0.22, 1, 0.36, 1)` em `160ms–260ms`.
- **Textura Artesanal 12 FPS (`line boil`, glitch rápido, rotação de `[X]`, troca de faces de dado):** `steps(1)` ou `steps(3)` para estética feita à mão (*Aranhaverso*).
- **Performance:** Anime apenas propriedades GPU-friendly (`transform`, `opacity`, `clip-path`). Evite animar `width`, `height`, `top`, `left` ou `box-shadow` pesados em loop infinito.

## 2. REGRA DE OURO: `[Rua Viva]` / `[Muro Vivo]` & ACESSIBILIDADE
- **Obrigatório:** TODA animação decorativa contínua (flicker, scanline, chuva, névoa, glitch, paralaxe, pulso de Fome/Estresse, line boil), além de *screen shake* e *wipes* longos, **DEVE** ser pausada ou simplificada instantaneamente quando:
  - o toggle global **`Rua Viva`** (V5) ou **`Muro Vivo`** (Etmos) estiver desligado; OU
  - o sistema do usuário tiver **`prefers-reduced-motion: reduce`**.
- Cut-ins de conclusão (ex: `O SANGUE DESPERTOU`, `ORADOR DESPERTO`) devem durar no máximo ~1.2s–1.4s, **sempre puláveis com 1 clique/tecla**, e ignorados quando o modo animado estiver desligado.

## 3. MICROINTERAÇÕES OBRIGATÓRIAS (ZERO CLIQUE "SECO")
### Botões
- **Ação Principal (`CONJURAR`, `ENTRAR NA NOITE >>>`, `CONSAGRAR SANGUE`, `ROLAR`):**
  - Hover: varredura diagonal de cor (`::before` com `skewX(-18deg)` em `180ms`), elevação `translate(-3px, -3px)` e sombra chapada crescendo.
  - Clique (`:active`): afundamento físico `translate(3px, 3px)` zerando a sombra (peso de carimbo/fliperama).
- **Ações de Risco (`INFLAMAR SANGUE`, `CAÇAR`, `FRENESI`):** tremor curto bem sutil no hover (2 ciclos rápidos) ou linha de pulso cardíaco inferior.
- **Tags / Stickers / Patches / Flyers:** inclinação leve no hover (`rotate(0deg)` saindo de `-1deg`, `translate(-3px, -3px)`), pop elástico no clique (`scale 0.94 -> 1.04 -> 1.0` em `160ms`).
- **Botão Fechar `[X]`:** gira `90deg` em `steps(3)` no hover e inverte para vermelho-sangue (ou cor de alerta do tema).

### Entradas, Listas & Troca de Contexto
- **Zero tela preta vazia na entrada:** a coreografia de entrada começa **imediatamente em `0ms`**.
- **Cascatas curtas (*stagger*):** cards/flyers/motivos entram em `20ms–35ms` de intervalo (capped para nunca demorar mais de ~350ms no total).
- **Troca de filtro ou item lateral:** anime a saída/entrada da folha (`translateX(10px) rotate(0.8deg) -> 0` em `180ms`).
- **Wipe diagonal entre cenas (*Persona 5*):** faixa diagonal preta/cor do tema varrendo a tela em `220ms–260ms`. (Exceções narrativas: flash rápido de câmera `160ms` ao ir para Polaroid; ECG em *flatline* `180ms` ao sair da Cena 0).

### Carimbos & Feedback Reativo
- **Carimbos (`CONFIRMADO`, `DESAPARECIDO`, `PRINCIPAL`, `✓`):** entram de `scale(1.65) rotate(-12deg)` -> `scale(1)` em `150ms` com mini *screen shake* (`2px`), **sempre posicionados em área livre sem cobrir texto importante**.
- **HUD / Sidebar Reativa:** sempre que um valor derivado ou status mudar (Vitalidade, Vontade, Humanidade, Potência, Clã, Estresse, Fome, DF), disparar micro-flash colorido + `scale(1.18 -> 1.0)` por `400ms` **exatamente no bloco/número que mudou**.
- **Erro / Cota Excedida:** *micro-shake* horizontal (`180ms`, 3 ciclos) + destaque vermelho claro explicando o motivo.

### Modais (`VampModal` / `EtmosModal`)
- **Backdrop:** escurecimento + *halftone* / *scanlines* sutis (`140ms`).
- **Entrada:** folha caindo/encaixando na mesa (`translateY(18px) rotate(-1.2deg)` -> assenta em `200ms`) + micro-glitch RGB de `70ms` no título (V5 `schrecknet`/`sangue`).
- **Saída:** monitor CRT desligando (`scaleY(1) -> scaleY(0.04)` + fade em `140ms`).
- **Acessibilidade:** fechar com `ESC`, clique no backdrop e foco controlado.

### Atmosfera Orgânica & Física 2D
- **Chuva / Partículas:** usar `<canvas>` leve com ~20–30 partículas esparsas de tamanhos, ângulos, opacidades e velocidades variadas, **sempre atrás da camada de leitura (`z-index` inferior, `pointer-events: none`)**.
- **Luzes Piscando (Flicker Real):** nunca sincronizar duas placas neon com a mesma duração — usar ciclos assimétricos (ex: `4.7s` vs `6.4s`).
- **Paralaxe 2.5D:** deslocamento sutil no `mousemove` em desktop (desativado em touch/mobile e quando `Rua Viva`/`Muro Vivo` estiver desligado).
- **Polaroid / Fotos:** revelação química (`brightness(0.15) contrast(240%) blur(2px)` -> nítida em `580ms`) após flash branco interno ao trocar foto; hover com leve tilt 3D.
- **Bandeja de Dados 2D:** arremesso em `350ms–500ms` com troca de faces em `steps(1)` (12–16fps), parada em ângulos tortos aleatórios (`-9deg` a `+11deg`), selo de resultado batendo como carimbo após `100ms` de suspense.

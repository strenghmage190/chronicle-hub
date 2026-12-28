---
name: rpg-media-pipeline
description: Pipeline de mídia leve, otimização FFmpeg e integração plug-and-play (WebM/MP4, WebP, Rive .riv, GLB 3D e áudio curto .mp3) para Etmos RPG e Vampiro V5 no Chronicle Hub. Use sempre que adicionar ou preparar vídeos, loops de fundo, cutscenes pré-renderizadas, gravuras, texturas ou efeitos sonoros.
---

# Media Pipeline — Chronicle Hub (Leve, Rápido e Plug-and-Play)

Para vídeos pré-renderizados em Remotion, consulte `remotion-best-practices`. Ao avaliar o custo da mídia na página, use `chrome-devtools` para conferir as requisições e `playwright-cli` para validar o fallback sem o arquivo.

## 1. REGRA DE OURO: CSS-FIRST & SLOTS OPCIONAIS
- Toda tela e cutscene deve funcionar perfeitamente **sem** depender de arquivos externos pesados.
- Cutscenes com **dados dinâmicos** (Nome, Retrato, Clã, Geração, Resultado de Dados) devem ser renderizadas em **CSS / SVG / Framer Motion**, nunca travadas dentro de vídeo pré-renderizado.
- Ao preparar suporte para assets humanos opcionais em `/public/assets/v5/` ou `/public/assets/etmos/`, garanta **degradação graciosa limpa** (fallback CSS/SVG geométrico, sem ícone de imagem quebrada e sem spam de 404 no console — ex: usando um pequeno registro `enabled` ou checagem segura).

## 2. FORMATOS PERMITIDOS vs. PROIBIDOS
- **Permitidos:**
  - Loops de vídeo: **`.webm` (VP9)** + fallback **`.mp4` (H.264 `yuv420p`)**.
  - Vídeo com transparência (alpha): **`.webm` (`yuva420p`)**.
  - Imagens, gravuras e texturas: **`.webp`** (ou `.avif`, ou `.png` apenas para recortes pequenos com transparência).
  - Animação 2D interativa (ex: mascotes/gravuras reagindo a Fome/mouse): **Rive (`.riv`)**.
  - Dados/objetos 3D reais (ex: `d6`, `d10`): **`.glb`** com compressão Draco.
  - Efeitos sonoros (SFX curtos): **`.mp3`** (mono, 64 kbps) ou `.ogg`.
- **PROIBIDOS em `/public/`:** `.gif`, `.mpeg`, `.mpg`, `.avi`, `.mov` e `.wav` sem conversão.

## 3. ORÇAMENTO DE PESO
- Loop de fundo (4–6s): alvo **≤ 1.5 MB** (máx. absoluto 2.5 MB).
- Textura / gravura individual: alvo **≤ 150 KB** (largura máx. `1200px` para fundos, `600px` para retratos/adesivos).
- SFX individual: alvo **≤ 40 KB**.
- Animação Rive: alvo **≤ 80 KB**.

## 4. REGRAS DE VÍDEO & ÁUDIO NO REACT / NEXT.JS
- Todo vídeo decorativo/loop DEVE incluir:
  - `autoPlay loop muted playsInline preload="metadata"` e um `poster` leve em `.webp` (para nunca exibir tela preta).
  - `pointer-events-none` e `z-index` sempre atrás da UI legível.
  - **Pausa automática** (ou exibição apenas do `poster`) quando **`[Rua Viva]` / `[Muro Vivo]`** estiver desligado ou quando **`prefers-reduced-motion: reduce`** estiver ativo.
- Todo áudio/SFX deve:
  - Respeitar um controle global de **Mute** visível (iniciando em estado seguro/mutado ou tratando bloqueio de autoplay sem lançar exceções).

## 5. COMANDOS FFMPEG DE REFERÊNCIA (FORNEÇA AO USUÁRIO QUANDO APLICÁVEL)
- **Loop WebM (VP9, sem áudio):**
  `ffmpeg -i entrada.mp4 -an -c:v libvpx-vp9 -crf 32 -b:v 0 -vf "scale=1280:-2" saida.webm`
- **Fallback MP4 (H.264, compatível com Safari/iOS):**
  `ffmpeg -i entrada.mp4 -an -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart saida-fallback.mp4`
- **Vídeo com fundo transparente (WebM alpha):**
  `ffmpeg -i entrada.mov -an -c:v libvpx-vp9 -pix_fmt yuva420p -crf 30 -b:v 0 saida-alpha.webm`
- **Gravura/Textura -> WebP:**
  `ffmpeg -i entrada.png -q:v 82 -vf "scale='min(1200,iw)':-2" saida.webp`
- **SFX curto -> MP3 leve:**
  `ffmpeg -i entrada.wav -ac 1 -ar 44100 -b:a 64k saida.mp3`

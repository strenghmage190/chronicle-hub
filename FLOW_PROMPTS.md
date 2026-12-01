# Prompts para Google Flow (Cinemagraphs da Landing Page)

O upload automatizado de arquivos no `flow.google.com` é bloqueado pela política de segurança do navegador integrado. Caso queira adicionar o vídeo em loop no Hero (ou nos cards), basta gerar no Google Flow usando os prompts abaixo e salvar em `public/landing/videos/hero-loop.mp4` — o componente `HeroSection.tsx` detecta e reproduz o vídeo automaticamente (ou usa o fallback com `hero-bg.png` + movimento sutil).

## 1. Hero Cinemagraph (`public/landing/videos/hero-loop.mp4`)
- **Modo:** Frames to Video (Início: `public/landing/assets/hero-bg.png`)
- **Prompt:**
  > Static locked tripod shot, subtle 35mm film grain, gentle nocturnal mist drifting slowly across the distant city skyline, soft warm candlelight flickering gently on the desk, minimal natural motion, no camera movement, no CGI glow or flashy effects
- **Otimização recomendada com ffmpeg (sem áudio, leve para web):**
  ```bash
  ffmpeg -y -i seu-video-baixado.mp4 -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart public/landing/videos/hero-loop.mp4
  ```

## 2. Card Crônicas Noturnas (Opcional)
- **Modo:** Frames to Video (Início: `public/landing/assets/card-vampire.png`)
- **Prompt:**
  > Static camera, light nocturnal rain falling softly across the dark skyline, subtle reflections on wet rooftops, understated 35mm film atmosphere, slow seamless motion

## 3. Card Investigação Paranormal (Opcional)
- **Modo:** Frames to Video (Início: `public/landing/assets/card-paranormal.png`)
- **Prompt:**
  > Static camera, subtle dust motes drifting in front of a dim emerald CRT terminal glow, quiet atmospheric tension, minimal natural motion

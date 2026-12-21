---
name: rpg-media-pipeline
description: Pipeline de mídia leve e performática para o Chronicle Hub (WebM/MP4 via FFmpeg, WebP, áudio curto, Rive .riv, GLB 3D e integração obrigatória com o toggle Rua Viva/Muro Vivo). Use sempre que adicionar vídeos, loops, cutscenes pré-renderizadas, gravuras, texturas ou sons.
---

# Media Pipeline — Chronicle Hub (Leve, Rápido e Seguro)

## 1. FORMATOS PERMITIDOS
- **Vídeo / loops curtos:** `.webm` (VP9) com fallback `.mp4` (H.264 `yuv420p`). **NUNCA** usar `.gif`, `.mpeg`, `.avi` ou `.mov` em `/public/`.
- **Vídeo com transparência:** `.webm` (`yuva420p`).
- **Imagens / texturas / gravuras:** `.webp` (ou `.png` apenas para recortes pequenos com transparência). Limitar largura máxima a ~1200px para fundos e ~600px para retratos/adesivos.
- **Animações 2D interativas:** Rive (`.riv`).
- **Modelos 3D (ex: dados d6/d10):** `.glb` otimizado (Draco).
- **Áudio / SFX:** `.mp3` mono 64kbps curto (< 40 KB cada).

## 2. REGRAS DE VÍDEO NO REACT / NEXT.JS
- Todo vídeo decorativo/loop DEVE ter: `autoPlay loop muted playsInline preload="metadata"` e um `poster` leve (`.webp`) para nunca mostrar tela preta enquanto carrega.
- **Integração obrigatória com `[Rua Viva]` / `[Muro Vivo]` e `prefers-reduced-motion`:** quando desativado, **pause o vídeo** ou renderize apenas o `poster` estático.
- **Nunca** coloque vídeo acima de conteúdo legível: sempre `pointer-events-none`, atrás da UI (`z-index` inferior).
- **Cutscenes com dados dinâmicos** (nome, foto, clã, resultado de dado) devem ser feitas em **CSS/SVG/Framer Motion**, nunca travadas dentro de um vídeo pré-renderizado.

## 3. ORÇAMENTO DE PESO
- Loop de fundo (4–6s): alvo **≤ 1.5 MB** (máx. 2.5 MB).
- Textura / gravura individual: alvo **≤ 150 KB**.
- Asset opcional em `/public/assets/etmos/` ou `/public/assets/v5/`: sempre degradar graciosamente em CSS/SVG caso o arquivo ainda não exista, **sem** ícone de imagem quebrada nem erros ruidosos no console.
- Ao sugerir otimização de arquivos enviados pelo usuário, forneça os comandos exatos de **FFmpeg**.

## 4. ÁUDIO OPCIONAL
- Respeitar sempre um botão global de **Mute** visível (iniciando em estado seguro e tratando bloqueio de autoplay do navegador sem lançar exceções).

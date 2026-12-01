#!/bin/sh
# Inventário de linhas dos arquivos regulares sob src/ -> Obsidian (0 tokens).
# Dependências externas: find, sort, wc, mkdir, date, git (resto: builtins do shell).
# Gerado automaticamente — não editar à mão.

cd "$(git rev-parse --show-toplevel)" || exit 1

DEST="/home/guaxinim/Meu-Cerebro/99-Graphify/vampiras/INVENTARIO_ARQUIVOS.md"
mkdir -p "${DEST%/*}"

DATA="$(date '+%Y-%m-%d %H:%M:%S')"
COMMIT="$(git rev-parse --short HEAD)"

TOTAL_ARQ=0
TOTAL_LINHAS=0
TOTAL_ACIMA=0
PASTA_ATUAL=""

{
  printf '# Inventário de Arquivos — Vampiras\n\n'
  printf '> Gerado automaticamente — não editar à mão.\n\n'
  printf -- '- Data: %s\n' "$DATA"
  printf -- '- Commit: %s\n' "$COMMIT"
  printf -- '- Base: `src/` (contagem via `wc -l < arquivo`)\n'

  while IFS= read -r ARQ; do
    [ -n "$ARQ" ] || continue

    PASTA=${ARQ%/*}
    if [ "$PASTA" != "$PASTA_ATUAL" ]; then
      printf '\n## %s\n\n' "$PASTA"
      PASTA_ATUAL=$PASTA
    fi

    LINHAS=$(wc -l < "$ARQ")
    LINHAS=$((LINHAS + 0))  # normaliza espaços à esquerda (wc BSD/macOS)

    BASE=${ARQ##*/}
    EXT=${BASE##*.}
    [ "$EXT" = "$BASE" ] && EXT=""

    case $EXT in
      css|scss|sass|less)           TIPO='🎨 CSS' ;;
      tsx|jsx|vue|svelte)           TIPO='componente' ;;
      ts|js|mjs|cjs)                TIPO='lib' ;;
      json|yaml|yml|toml)           TIPO='config' ;;
      md|mdx)                       TIPO='doc' ;;
      html|htm)                     TIPO='template' ;;
      svg|png|jpg|jpeg|gif|webp)    TIPO='asset' ;;
      *)                            TIPO='arquivo' ;;
    esac

    ALERTA=""
    if [ "$LINHAS" -gt 300 ]; then
      ALERTA=' ⚠️ >300 linhas'
      TOTAL_ACIMA=$((TOTAL_ACIMA + 1))
    fi

    printf -- '- `%s` — %s linhas — %s%s\n' "$ARQ" "$LINHAS" "$TIPO" "$ALERTA"

    TOTAL_ARQ=$((TOTAL_ARQ + 1))
    TOTAL_LINHAS=$((TOTAL_LINHAS + LINHAS))
  done <<EOF
$(find src -type f | sort)
EOF

  printf '\n---\n\n## Resumo\n\n'
  printf -- '- Total de arquivos: %s\n' "$TOTAL_ARQ"
  printf -- '- Total de linhas: %s\n' "$TOTAL_LINHAS"
  printf -- '- Arquivos com >300 linhas: %s\n' "$TOTAL_ACIMA"
} > "$DEST"

# Vigília · prévia local

Os oito cenários usam as regras Gamma deste checkout. A ficha demonstra as rolagens com valores fixos. Nenhuma das prévias lê ou grava campanhas.

Copie `Atos.html` e `Ficha.html` de `Anexos/Vigília/Referências` do acervo para uma pasta de trabalho. Defina `PASTA` com o caminho dessa pasta. Com as dependências do projeto e o Chromium do Playwright instalados, execute neste diretório

```sh
node montar.cjs "$PASTA"
node conferir.cjs "$PASTA"
```

A montagem sobrescreve as duas cópias. Reutiliza as mídias identificadas por `name` em `Atos.html` e atualiza o estilo de Pavor em `Ficha.html`. Os HTML resultantes abrem offline. O acervo e os vídeos de demonstração ficam fora do Git.

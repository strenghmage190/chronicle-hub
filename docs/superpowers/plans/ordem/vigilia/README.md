# Vigília · prévia local

Os oito cenários usam as regras Gamma deste checkout. A ficha demonstra as rolagens com valores fixos. Nenhuma das prévias lê ou grava campanhas.

Copie `Atos.html` e `Ficha.html` de `Anexos/Vigília/Referências` do acervo para uma pasta de trabalho. Defina `PASTA` com o caminho dessa pasta. Com as dependências do projeto e o Chromium do Playwright instalados, execute neste diretório

```sh
node montar.cjs "$PASTA"
node conferir.cjs "$PASTA"
```

A montagem sobrescreve as duas cópias. Reutiliza as mídias identificadas por `name` em `Atos.html` e atualiza o estilo de Pavor em `Ficha.html`. Os HTML resultantes abrem offline. O acervo e os vídeos de demonstração ficam fora do Git.

Use `Atos.html#pericias` ou `Atos.html#arsenal` para abrir o ato III com Executor e Estudante. A rolagem segue a função de avaliação Gamma, com DT 7 e sem Pavor nesta simulação local.

Gravuras de [Game Icons](https://game-icons.net/), via Iconify, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), recoloridas por perfil.

A mata e os dez objetos de investigação vêm de Imagens nos extras do Playtest Gamma. As versões WebP ficam incorporadas à prévia no acervo local. Use a cópia atual de Atos.html como fonte das mídias. Para acrescentar gravuras novas, passe o caminho de `icons.json` de `@iconify-json/game-icons@1.2.4` como segundo argumento de `montar.cjs`.

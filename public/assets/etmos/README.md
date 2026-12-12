# Texturas opcionais do Etmos

A ficha funciona sem imagens adicionais. Para aplicar uma textura humana autorizada, guarde o arquivo nesta pasta, registre autor, origem e licença e ative a propriedade correspondente em board.css. Inclua apenas arquivos presentes. Use transparência na própria textura para preservar a leitura.

```css
.ez-sheet {
  --etmos-wall: url("/assets/etmos/muro-textura.webp") center / 640px repeat;
  --etmos-paper: url("/assets/etmos/papel-grain.webp") center / 400px repeat;
  --etmos-tape: url("/assets/etmos/fita-crepe-1.png") center / contain no-repeat;
  --etmos-tear: url("/assets/etmos/rasgo-borda.png") bottom / 100% 6px no-repeat;
  --etmos-brush: url("/assets/etmos/pincelada.png") center / 100% 95% no-repeat;
}
```

# Etmos na mesa

Crie uma campanha de **Etmos** e abra a criação de orador. O caminho rápido fornece uma ficha pronta para experimentar. No guiado, distribua seis pontos em Corpo, Mente e Alma, escolha mundo, origens, habilidades e partículas. Confira os limites antes de salvar.

## Uma cena de teste

1. Selecione **Ev Invocar**, **Eli Elemento** e **Ig Fogo**. Toque na carta para ampliá-la. Escreva “Iluminar a praça” e guarde a frase no grimório.
2. Combine o efeito, alcance e duração com o Mestre. Para um efeito Regular, confira o custo de 1 Estresse antes de confirmar. Mude a intenção e compare o custo de um efeito Difícil. A quantidade de cartas não determina a Complexidade.
3. Quando a cena pedir um teste, use a bandeja. Confira os dois d6, bônus e dificuldade. Antes do veredito, um dado de Empenho permite repetir um d6 e manter o maior.
4. No Escudo, confira o saldo da mini-ficha, prepare a iniciativa e acompanhe os ferimentos. Na ficha, registre recuperação, passagem do dia, marcos e avanços. A ficha coletiva representa o Santuário.

## Decisões de regra

- Livro-base, pp. 56–85, 110–120, 127–132, 139–149 e 181. A ficha distingue o limite pessoal dos efeitos do excesso. No jogo básico, de 1 a 4 acima aparece “Acima do limite”. Em 5 começa Cansado.
- Módulos, pp. 37–46. O responsável pela campanha pode ativar Proezas no Escudo. Com o módulo, Cansado começa no primeiro ponto excedente. Nos dois modos, Exausto começa em 6 e Esgotado em 9. A tentativa de um personagem Exausto consome o custo mesmo quando o efeito falha.
- A mesa decide a intenção, a Complexidade e os modificadores circunstanciais. Em ações compostas, informe o maior grau. O motor soma o adicional. Aplique manualmente consequências narrativas, efeitos condicionais de habilidades e encantamentos. Os demais módulos opcionais não estão automatizados.

## Manutenção

- [Motor](../src/lib/systems/etmos.ts), [dados](../src/lib/dice/etmos.ts), [vocabulário e artes](../src/lib/systems/etmosLexicon.ts) e [testes de regra](../src/lib/systems/etmos.test.ts). As imagens das cartas vêm do acervo local em `public/images/etmos/Cartas De Particulas`.
- A [oficina do Atlas](veu/livros.md#etmos--oficina-do-atlas) continua sendo uma amostra local. A [ficha](../src/components/character/etmos/Sheet.tsx) usa o Firestore. Publique as regras atualizadas antes de liberar a campanha. Valide as permissões com [o teste de integração](../src/lib/firebase/etmos.emulator.test.ts) em emulador isolado.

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
- O Mestre define intenção, alcance, duração e graus. Na Proeza composta (Módulos, p. 47), informe as duas complexidades e escolha o atributo. Regular com Difícil custa 3 de Estresse, uma cobrança de Difícil mais 1 pela composição. A bandeja permite marcar as habilidades pertinentes ao teste.

## Oficina e inventário

Em **Formação → Encantamentos**, selecione uma das 49 receitas de Módulos (pp. 16–37) ou crie um efeito. Para receber um item pronto, escolha uma receita e marque **Item recebido em aventura**. A fabricação segue o livro-base (pp. 171–177).

- Registre a especialização de Artesão, o veículo, a frase e os fatores acordados com o Mestre. O grau sugerido a partir dos PP é editável. A frase determina o nível mínimo. O Mestre pode mudar a meta de PP.
- Conjure pelo grimório. Só confirme a sessão se realizou a mesma magia. A confirmação registra três horas e cobra 2 de Estresse se marcar outra sessão no mesmo dia. O intervalo é o tempo entre conclusões na história. Acima de 24 h o preparo reinicia. Nas lacunas da tabela mantenha o último patamar. Com base 8 e meta 10, a sétima sessão conclui o item.
- O teto da tabela comum é 21 PP para consumíveis e 18 para persistentes. Para receitas acima do alcançável com os fatores escolhidos, combine uma meta com o Mestre ou registre o item recebido.
- Cura Menor usa uma de dez cargas e respeita o limite de duas curas pessoais por descanso completo. Sorte Engarrafada consome a dose. Cornucópia renova as refeições na virada do dia. Equipar Proteção Ígnea libera a redução contra fogo ou calor em **Dano e recuperação**.
- Partícula Acrescida gasta a carga ao produzir o efeito. Eco Particulado cobra a cópia e substitui o eco anterior. Encerre o eco ao passar uma hora na história. O dia seguinte também o remove.
- Em **Grimório → Cena**, indique onde está o orador, o rank e as condições locais. Adote o custo com adicionais e apoio antes de triplicar por estudo. O Refluxo Arcano desconta 1 depois de uma magia não trivial bem-sucedida.

## Opções do Escudo

O titular ativa cada módulo no guia de cena. Desativar Familiares ou Aprendizado oculta os controles e preserva os registros.

- **Familiares** (Módulos, pp. 7–11). Em Formação, firme um pacto e marque 3 a 6 aptidões conforme a força. A ficha acompanha atributos, dano, recuperação diária, reinvocação espontânea e o Totem de rank 2. Em Cena, escolha canalização ou efeito indireto pelo vínculo.
- **Aprendizado fora da escola** (pp. 64–65). Acompanhe uma partícula por vez. Marque 1 evidência de Ouvir, 3 de Compreender e 2 de Falar. A última inscreve a partícula. A mesa decide se exige o teste opcional de Mente DT 12 e confirma a evidência.
- **Proezas** (pp. 38–47). Use os rudimentos treinados e as condições da bandeja. Dificuldade do teste e Complexidade são decisões separadas.
- **Ciclos**. Registre o exame e a refeição na ficha. Use os botões de ganho para Dedicado e o exame. Os sinais + e − corrigem saldos diretamente. Adivinhação renova por sessão, Aperfeiçoamento Corporal por descanso completo. A refeição vale até o próximo descanso.

A mesa ainda resolve efeitos narrativos, movimentos, alvos externos, duração na ficção, ações independentes do familiar e variantes abertas de cenário (pp. 66–72). A ficha não transfere recursos automaticamente entre personagens. O índice de receitas inclui efeitos sem resolução automática.

## Manutenção

- [Encantamentos](../src/lib/systems/etmosItems.ts), [módulos](../src/lib/systems/etmosModules.ts) e [testes de efeitos](../src/lib/systems/etmosModules.test.ts).
- [Motor](../src/lib/systems/etmos.ts), [dados](../src/lib/dice/etmos.ts), [vocabulário e artes](../src/lib/systems/etmosLexicon.ts) e [testes de regra](../src/lib/systems/etmos.test.ts). As imagens das cartas vêm do acervo local em `public/images/etmos/Cartas De Particulas`.
- A [oficina do Atlas](veu/livros.md#etmos--oficina-do-atlas) continua sendo uma amostra local. A [ficha](../src/components/character/etmos/Sheet.tsx) usa o Firestore. Publique as regras atualizadas antes de liberar a campanha. Valide as permissões com [o teste de integração](../src/lib/firebase/etmos.emulator.test.ts) em emulador isolado.

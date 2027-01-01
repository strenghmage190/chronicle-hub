# Travessia Implementation Plan

**Goal** Integrar a criação guiada de Ordem 1 ao site.
**Architecture** Atos isolados enviam escolhas ao React. O adaptador monta a ficha nativa e o site grava com createCharacter.
**Tech Stack** Next.js, TypeScript, Firebase, Playwright e Vitest.
**Spec** docs/superpowers/specs/2027-01-01-travessia-design.md

## Global Constraints
Somente Arquivo. Preservar modo rápido e fichas existentes. Separar rascunhos por campanha e jogador.

## Review Focus
Validar nível separado com NEX zero, bônus repetidos, retrato inválido, dupla emissão e troca de campanha.

## 1. Conversão
- [ ] Testar prepareTravessia em src/components/character/wizard/ordem/travessia.test.ts com valores de perícia, nível, poderes, rituais e carga.
- [ ] Implementar travessia.ts e conferir leitura com readOrdemDossier. Rodar npx vitest run no teste e commitar.
## 2. Atos e gravação
- [ ] Adaptar a prévia local em public/travessia, remover referências de trabalho e separar mídia pesada.
- [ ] Ligar Travessia.tsx ao OrdemWizardSteps. Validar remetente e dados, recuperar rascunho, enviar retrato e criar uma única ficha.
- [ ] Verificar cancelamento, erro e nova tentativa, emissão e abertura da ficha em desktop e celular. Rodar npm run verify com os testes afetados e npm run build. Commitar o fluxo.

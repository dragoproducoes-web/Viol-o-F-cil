# Violão Fácil — Implementação da orientação frontal e arpejos

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Unificar imagem, braço, acordes e melodias na orientação Mi grave em cima→Mi agudo embaixo, com corpo à esquerda e cabeça à direita, e distribuir melodias por 1–6 cordas.

**Architecture:** Manter HTML/CSS/ES modules e o motor de áudio existentes. Normalizar os arrays musicais para ordem grave→aguda, corrigir desenho do braço/diagramas e melhorar o algoritmo de alocação por correspondência de cordas e notas, sem distorcer melodia.

**Tech Stack:** HTML, CSS, JavaScript ES modules, Node test runner, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-31-violao-orientacao-arpejos-design.md`

## Global Constraints
- Base: commit `1b3c54e6018911cf1785506bee3aaa499eff1dd5`; branch isolada `fix/front-facing-guitar-arpeggio-ui`.
- Não redesenhar o violão em código; usar a imagem raster existente na biblioteca.
- Preservar afinação padrão, 19 casas, músicas, motor de áudio e fallback iOS.
- Usar grave→aguda internamente e na interface, com casa 0 à direita.
- Seletores de cordas aceitam inteiros de 1 a 6.
- Não afirmar teste em dispositivo real.

## Review Focus
- Melodia com poucas notas repetidas: usar apenas cordas alcançáveis.
- Melodia que cruza regiões graves e agudas: não escolher corda fora do alcance.
- Pausas no meio de frases: manter pausa sem consumi-la como ocorrência para distribuir cordas.
- Acordes com pestana: converter índices de corda e manter a cobertura exata.
- Troca entre modos Música e Livre: cada seletor mantém seu próprio valor, sem deixar cordas indevidamente ativas.

---

### Task 1: Fixar o contrato musical em testes

**Files:** modify `tests/music.test.mjs`, `tests/chords.test.mjs`, `tests/interface.test.mjs`.

- [ ] Assertar afinação `[40,45,50,55,59,64]` (grave→aguda).
- [ ] Assertar acordes em vetor grave→aguda, com X/O, dedos e pestana convertidos.
- [ ] Testar mapeamento para 1–6 cordas; notas dentro de casas 0–19; pausas e intervalos preservados.
- [ ] Testar distribuição pelas seis cordas quando há nota/alcance suficiente e retorno de `usedStringIndexes`.
- [ ] Testar imagem raster da biblioteca, seletores 1–6 em Música/Livre e casa 0 à direita; rejeitar o SVG antigo.
- [ ] Executar os testes no CI e observar falha pelas novas expectativas antes de alterar a implementação.

### Task 2: Normalizar afinação, voicings e mapeamento de melodias

**Files:** modify `src/music.js`, `src/chords.js`.

- [ ] Trocar afinação para grave→aguda.
- [ ] Reverter `frets`, `fingers`, `notes` de todos os 24 voicings e recalcular índices de pestana.
- [ ] Atualizar `noteNames` para a nova ordem e manter verificação de tríades.
- [ ] Expandir `mapMelodyToPositions(notes,stringCount,maxFret=19)` para 1–6 cordas.
- [ ] Selecionar as N cordas mais agudas em Música; distribuir ocorrências por correspondência bipartida string↔nota, cobrindo toda corda viável; usar contagem e proximidade de casa para o restante.
- [ ] Retornar `usedStringIndexes` e `availableStringIndexes`.
- [ ] Rodar testes musicais e de acordes.

### Task 3: Refazer orientação e simplificar controles

**Files:** modify `index.html`, `src/app.js`, `styles.css`; add raster image asset; delete `assets/violao-acustico.svg`.

- [ ] Substituir a imagem vetorial pelo recurso estático raster da biblioteca.
- [ ] Reordenar rótulos e linhas do braço para grave em cima/aguda embaixo.
- [ ] Desenhar cabeçalho/cordas com casa 19 à esquerda e casa 0 à direita.
- [ ] Refazer diagramas de acordes como seis linhas horizontais e estados X/O visíveis.
- [ ] Adicionar dois seletores independentes de 1–6: modo Música e Violão Livre.
- [ ] No modo Livre, seis cordas por padrão; controles e braço dominam a tela, conteúdo secundário recolhido/oculto.
- [ ] Mostrar claramente quais cordas a melodia usa e não sugerir cobertura impossível.
- [ ] Preservar desbloqueio de áudio iOS e testar sintaxe.

### Task 4: Documentar, revisar, integrar e publicar

**Files:** add master prompt, design and plan docs.

- [ ] Rodar `npm test` e `npm run check` em Actions; corrigir falhas.
- [ ] Ler diff completo e verificar manualmente as 24 cifras, vetor de cordas, pestanas e acessibilidade.
- [ ] Criar PR para `main`, aguardar checks verdes e fazer squash merge (autorização explícita já fornecida).
- [ ] Confirmar workflow de GitHub Pages no commit do merge e verificar URL pública e a imagem raster.
- [ ] Entregar somente depois de deploy confirmado, com URL direta e fatos verificáveis.

## Interfaces

`STRING_OPEN_MIDI`: `[40,45,50,55,59,64]`, índice 0 é a sexta corda (grave), índice 5 é a primeira (aguda).

`mapMelodyToPositions(notes, stringCount, maxFret=19)`: retorna `{transposeSemitones, positions, usedStringIndexes, availableStringIndexes}`; `positions` preserva ordem original, pausa como `null`, e cada posição contém `midi,stringIndex,fret,noteName`.

`CHORDS[].frets/fingers/notes`: sempre índice 0=Mi grave, índice 5=Mi agudo. `notation` continua em convenção textual Mi grave→Mi agudo.

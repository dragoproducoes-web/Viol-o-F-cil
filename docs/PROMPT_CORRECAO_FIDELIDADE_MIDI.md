# Especificação de correção — fidelidade MIDI, braço completo e modo horizontal

## Prompt de implementação refinado

Audite a versão atual do Violão Fácil antes de alterar qualquer código. Preserve a arquitetura, os modos existentes, o áudio iOS via HTMLAudioElement/MediaStream, o catálogo musical e o desenho do instrumento. Não faça correções cosméticas para mascarar erros de altura.

### 1. Regra absoluta de altura
- Cada nota da melodia tem um MIDI inteiro de origem, imutável.
- Cada posição física deve obedecer exatamente: MIDI = MIDI da corda solta + casa.
- A frequência deve ser calculada exclusivamente por f = 440 × 2^((MIDI−69)/12).
- Não aplicar transposição, compensação de oitava, modulação, randomização, arredondamento ou escolha de outra nota para acomodar a mão.
- O mesmo MIDI deve sempre resolver para a mesma corda e a mesma casa dentro da música inteira, mesmo que apareça depois de uma corda solta ou de outra nota.
- Não mapear cada ocorrência isoladamente: construir um mapa estável por altura MIDI distinta e reutilizá-lo em todas as ocorrências.
- A sequência de exemplo 7, 6, 7, 9, 7, 0, 7 deve reproduzir Si4, Lá#4, Si4, Dó#5, Si4, Mi4, Si4 quando tocada na primeira corda. O Si4 é MIDI 71 (493,8833 Hz) em todas as ocorrências.
- Se a melodia não couber no limite infantil de casas 0–11 com a quantidade de cordas selecionada, pedir mais cordas ou informar que a versão não cabe. Nunca deslocar notas.

### 2. Braço físico versus região didática
- Mostrar o braço completo com casas 0–19 (corda solta + casas 1–19).
- O modo Música deve mapear e habilitar somente casas 0–11. Casas 12–19 continuam visíveis para a criança entender o instrumento, mas ficam desabilitadas nesse modo.
- Violão Livre pode tocar todas as casas visíveis e sempre usa o MIDI real da corda e casa.
- Não remover casas do instrumento para limitar o repertório.

### 3. Áudio determinístico
- Uma única função pura converte MIDI em frequência.
- Todos os osciladores de uma nota usam a frequência fundamental derivada do mesmo MIDI; harmônicos são relações inteiras dessa frequência.
- O ataque percussivo pode mudar timbre, mas nunca altura.
- Repetições do mesmo MIDI devem ter frequência fundamental idêntica antes e depois de qualquer outra nota.
- Preservar o caminho de áudio para iPhone/iPad e o desbloqueio acionado por gesto do usuário.

### 4. Orientação horizontal
- Preferir orientação landscape no manifesto PWA.
- Tentar screen.orientation.lock('landscape') após gesto explícito do usuário e solicitar fullscreen apenas quando suportado.
- Em navegadores que não aceitam bloqueio, mostrar uma tela de orientação que impede o uso em retrato e orienta a girar o aparelho.
- Não alegar que o navegador bloqueia fisicamente a rotação quando a API não oferece suporte.

### 5. Testes de aceitação obrigatórios
- Testar a sequência 7,6,7,9,7,0,7 e garantir que todas as ocorrências do primeiro 7 retornem à mesma posição e MIDI 71 / Si4.
- Testar repetição de MIDI 71 antes e depois de MIDI 64 e garantir frequência fundamental exatamente igual.
- Testar MIDI = corda solta + casa em todas as posições.
- Testar que Música não usa casas acima de 11, mas o braço mostra 0–19.
- Testar que Violão Livre mantém acesso às casas 12–19.
- Testar modo horizontal, fallback em Safari e reflow em paisagem.
- Executar todos os testes automatizados e verificações de sintaxe. Inspecionar o diff e o site publicado antes de declarar conclusão.

## Limite de plataforma
A orientação landscape do manifesto e a Screen Orientation API são pedidos ao navegador, não uma garantia universal. Se o Safari ignorar o bloqueio, a tela de orientação força o usuário a girar o aparelho antes de usar o app.

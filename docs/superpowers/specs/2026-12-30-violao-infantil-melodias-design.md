# Violão Fácil — design infantil centrado em melodias

**Data:** 30/12/2026  
**Público:** crianças de 7 a 12 anos  
**Objetivo pedagógico:** aprender a localizar e tocar melodias simples no violão, entendendo a relação entre corda, casa e som.

## Intenção

O Violão Fácil deixa de ser um quadro genérico de notas e passa a ser uma pequena oficina de melodias. A criança deve reconhecer o instrumento, ouvir uma música conhecida, observar qual corda e casa produzem cada nota e experimentar tocar a mesma sequência.

A tela deve falar a linguagem de uma criança sem parecer um brinquedo para bebês: formas claras, cores vivas, ilustração autoral do violão acústico, áreas de toque generosas e instruções curtas.

## Objetivos

- Mostrar um violão acústico inteiro e reconhecível: cabeça, tarraxas, braço, cordas, corpo, boca, roseta e ponte.
- Mostrar um braço interativo com afinação padrão E–A–D–G–B–E, cordas soltas e exatamente 19 casas.
- Remover a seção de batidas/ritmos e remover o seletor de quantidade de casas e a afinação Drop D.
- Oferecer modos de prática com 1, 2 ou 3 cordas agudas habilitadas.
- Oferecer uma biblioteca inicial de melodias tradicionais brasileiras e internacionais, incluindo Parabéns pra você (somente melodia), Brilha, Brilha Estrelinha, Old MacDonald, Ciranda, Cirandinha, Peixe Vivo, Mary Had a Little Lamb, Frère Jacques e Ode à Alegria.
- Reproduzir as notas no próprio app; enquanto a melodia toca, destacar a corda e a casa exatas e mostrar o nome da nota.
- Permitir tocar qualquer casa habilitada manualmente.
- Fazer o áudio funcionar em Safari/iPhone com desbloqueio explícito por gesto do usuário, retomada de AudioContext e rota iOS através de MediaStream ligado a um elemento HTMLAudioElement com playsinline.
- Manter o app estático, leve e sem dependências externas de runtime, funcionando em GitHub Pages.

## Fora de escopo

- Acordes, dedilhados de acompanhamento, ritmos e batidas.
- Letras completas, gravações de terceiros, anúncios, contas ou coleta de dados.
- Afinações alternativas ou opção de 12/22/24 casas.
- Prometer que o áudio foi validado em iPhone físico sem um teste físico real.

## Direção de arte escolhida

**Oficina do Som:** fundo claro de papel, verde-musgo para estrutura, azul-piscina e coral para ações, amarelo para o destaque da nota. Ilustração SVG original em vista horizontal, com corpo de madeira, boca circular e roseta, ponte, braço com seis cordas e cabeça com tarraxas. O desenho completo aparece acima do braço interativo para a criança associar o mapa ao instrumento real.

O braço interativo apresenta seis linhas de corda com espessuras distintas, numeração 0–19, marcações de casas e nomes das cordas. A casa 0 é explicitamente identificada como **corda solta**. O scroll horizontal é permitido em telas estreitas; controles e alvos interativos têm pelo menos 44 px sempre que o layout permitir.

## Fluxo pedagógico

1. **Escolher uma música** por nome e ilustração/ícone simples.
2. **Ouvir e observar:** a melodia sintetizada toca devagar; a nota atual ilumina a corda e a casa no braço, com nome da nota e número da casa.
3. **Experimentar:** a criança seleciona 1, 2 ou 3 cordas agudas; as outras cordas ficam visualmente atenuadas e não recebem toques.
4. **Repetir:** tocar nota por nota no braço. A interface confirma imediatamente a corda, a casa e a nota.

Os modos de 1–3 cordas mantêm a melodia numa extensão alcançável nas cordas habilitadas; quando necessário, a sequência didática é transposta como um todo para outra região, preservando os intervalos.

## Áudio

O motor continua sendo Web Audio, mas com um único AudioContext de vida longa e um ganho master. Em desktop, o ganho master alimenta audioContext.destination. Em iOS/iPadOS, o ganho alimenta MediaStreamAudioDestinationNode e o stream segue para um elemento HTMLAudioElement real (playsinline, volume 1, não mutado). A criação do contexto, resume() e play() são iniciados diretamente no primeiro gesto do usuário; estados suspended/interrupted são retomados em novo gesto. Erros de play() são expostos na interface como instrução de habilitar o som, não ocultados.

O som é sintetizado; não são usados samples ou gravações de canções comerciais.

## Abordagens consideradas

1. **Foto/colagem de violão:** reconhecível, mas pouco adaptável, pesada e difícil de integrar com o braço interativo. Rejeitada.
2. **Ilustração vetorial autoral + braço interativo:** comunica o instrumento, escala bem para celular e permite destacar elementos reais. **Escolhida.**
3. **Manter ritmos e adicionar melodias:** preservaria uma seção já confusa e desviaria do objetivo didático pedido. Rejeitada.
4. **Usar arquivos de áudio prontos:** aumenta o peso, introduz questões de licença e dificulta sincronizar cada nota com a casa certa. **Escolhido áudio sintetizado nota a nota.**

## Restrições e critérios de aceite

- Nenhuma opção de casas além de 19; o app sempre mostra as casas 0–19 (0 = corda solta).
- Afinação padrão apenas: E2, A2, D3, G3, B3, E4.
- Cada música tem sequência definida, durações por nota e metadados de origem tradicional/domínio público; não embutir letras completas.
- Selecionar 1, 2 ou 3 cordas limita os toques manuais e o mapeamento visual da melodia às cordas 1–3.
- Playback e destaque visual usam o mesmo agendamento e terminam sem timers órfãos quando a criança troca de música, interrompe ou muda a quantidade de cordas.
- O Safari iOS tenta iniciar o HTMLAudioElement e AudioContext dentro de gesto do usuário, não por autoplay de carregamento.
- Testes automatizados validam mapa de notas, afinação, faixa 0–19, seleção 1–3, repertório e configuração de áudio; teste físico final de Safari iPhone será reportado como pendente até ser executado num iPhone real.

## Arquitetura

Página estática HTML/CSS/ES modules. Código dividido em módulos pequenos:
- `index.html`: estrutura semântica, desenho SVG e controles.
- `styles.css`: direção de arte e responsividade.
- `src/music.js`: repertório, notas/durações e mapeamento de cada melodia para corda/casa.
- `src/audio-engine.js`: AudioContext, rota de áudio por plataforma e síntese de cordas.
- `src/app.js`: interface, seleção de músicas, playback e brilho sincronizado.
- `tests/core.test.mjs`: testes nativos Node sem bibliotecas de terceiros.

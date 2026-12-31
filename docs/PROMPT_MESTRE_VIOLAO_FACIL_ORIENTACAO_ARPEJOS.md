# PROMPT MESTRE — VIOLÃO FÁCIL
## Reorientação física do instrumento, acordes legíveis e melodias em arpejo (7–12 anos)

Atue como uma equipe sênior de engenharia de software, musicologia aplicada, pedagogia do violão, design de interação infantil e QA. Faça uma atualização real do repositório existente, não uma demonstração isolada. Audite antes de editar, altere em branch, teste o comportamento e publique somente após CI verde e deploy confirmado.

### MISSÃO
Transformar o Violão Fácil num instrumento virtual cujo desenho, braço, diagramas e execução musical sigam uma única perspectiva física. O aluno deve reconhecer a experiência como se estivesse olhando para alguém tocando à sua frente.

### 1. IMAGEM DO INSTRUMENTO — NÃO NEGOCIÁVEL
- Usar o arquivo raster real já existente na biblioteca do projeto: **Conheça Seu Violão Acústico.png**.
- A imagem mostra o instrumento na horizontal: corpo/ponte/boca/roseta à esquerda e braço/cabeça/tarraxas à direita.
- Colocar esse arquivo como recurso estático de imagem no app.
- É proibido substituir por SVG construído com paths, Canvas, CSS, emoji ampliado, imagem vetorial gerada por código ou silhueta improvisada.
- Remover o antigo `assets/violao-acustico.svg` da interface e do repositório se não houver outro consumidor.
- Não recortar ou espelhar de modo a inverter a anatomia. A orientação da imagem original está correta.

### 2. ORIENTAÇÃO ÚNICA DO BRAÇO
Toda a aplicação usa esta ordem, sem exceção:
1. Linha superior: 6ª corda — Mi grave (E2).
2. 5ª — Lá (A2).
3. 4ª — Ré (D3).
4. 3ª — Sol (G3).
5. 2ª — Si (B3).
6. Linha inferior: 1ª — Mi agudo (E4).

A imagem física define esquerda/direita:
- Corpo e roseta ficam à esquerda.
- Cabeça, pestana e mão que aperta as casas ficam à direita.
- Casas mais altas ficam à esquerda.
- Casa 0 (corda solta) fica à direita, encostada à cabeça/pestana.
- Aumentando o número da casa, o desenho avança visualmente para a esquerda.
- As etiquetas devem mostrar sempre o número real da casa; não inverter notas nem MIDI para produzir o efeito visual.

### 3. DADOS E ACORDES
- Normalizar arrays de afinação, notas, cordas, digitações e pestanas para grave→aguda.
- Reverter todos os 24 voicings existentes com cuidado, incluindo dedos e notas MIDI.
- Converter também os índices inicial/final das pestanas; uma pestana deve tocar exatamente as cordas que a forma exige.
- Manter a cifra textual no padrão convencional Mi grave→Mi agudo.
- Conferir os 24 acordes individualmente: tônica, terça maior/menor, quinta justa; nenhuma nota estranha; X/O coerentes; dedos em posições corretas; formas abertas reconhecíveis; pestana sem corda omitida indevidamente.
- Desenhar cada acorde em seis linhas horizontais. Mi grave no alto, Mi agudo embaixo. Para cada linha, mostrar X (não tocar), O (solta) ou número do dedo na casa correspondente.
- Casas mais altas à esquerda, casa solta à direita. Não apresentar diagramas verticais que contradigam a visão geral.
- Os acordes devem soar com as mesmas notas e cordas que o diagrama indica.

### 4. SELEÇÃO DE 1 A 6 CORDAS
Disponibilizar seis opções explícitas: **1, 2, 3, 4, 5 e 6 cordas**.
- No modo Música, N cordas ativa as N cordas mais agudas, preservando a progressão pedagógica atual.
- No Violão Livre, o usuário pode escolher de 1 a 6; iniciar com as seis selecionadas.
- Valores de Música e Violão Livre são independentes.
- Cordas não selecionadas ficam inativas e não podem receber notas acidentalmente.
- O texto da interface explica sem ambiguidade quais cordas estão ativas.

### 5. MELODIAS EM ARPEJO — COMPORTAMENTO MUSICAL REAL
O seletor não pode ser apenas visual. A execução e os destaques têm de refletir a distribuição:
- Repartir as notas entre as cordas selecionadas em arpejos, como uma melodia de violão, não manter quase tudo na mesma corda.
- Quando uma melodia tiver ocorrências e extensão suficientes para usar todas as cordas selecionadas, atribuir pelo menos uma ocorrência a cada corda fisicamente alcançável.
- Tratar como um problema de correspondência entre ocorrências de notas e cordas disponíveis: só atribuir uma nota à corda se a casa calculada estiver entre 0 e 19.
- Depois de garantir cobertura viável, distribuir o restante de forma equilibrada, evitando saltos desnecessários de casa e mantendo a leitura fluida.
- Pausas continuam pausas e não contam como ocorrência para cobrir cordas.
- Preservar rigorosamente o contorno e os intervalos da música. Só permitir transposição global em semitons para caber no braço; jamais alterar uma nota isolada para forçar uma corda.
- A melodia pode usar menos cordas que o usuário selecionou quando o registro, a extensão de 19 casas ou a quantidade de notas não permitir mais. Comunicar isso claramente.
- O mapeador deve retornar os índices de cordas efetivamente utilizados e os índices selecionados que tinham alguma posição viável.

### 6. VIOLÃO LIVRE — MENOS INTERFACE, MAIS INSTRUMENTO
- Simplificar a área para crianças: braço em destaque, controles diretos, nota atual e seletor de cordas.
- Não sobrecarregar com textos longos, legendas redundantes, cards de introdução ou diagramas paralelos.
- No modo Livre, a ilustração educativa e chamadas de boas-vindas podem ser escondidas para liberar espaço ao braço.
- O braço permanece tocável, com áudio e resposta visual imediata, adaptado para desktop, toque e telas estreitas.

### 7. PRESERVAR O QUE JÁ FUNCIONA
- Não reescrever o motor de áudio, o desbloqueio por gesto, a saída MediaStream→elemento HTMLAudio do iOS, o áudio no Safari, o repertório, a afinação padrão, as casas 0–19 ou a navegação principal sem necessidade.
- Não introduzir frameworks, bundlers ou dependências externas.
- Manter acessibilidade básica: labels, foco visível, botões de toque adequados, `aria-pressed`, nomes de cordas e status sonoro acessível.
- Não afirmar teste físico em iPhone se não foi realizado.

### 8. TESTES OBRIGATÓRIOS
- Afinação e arrays de acorde em ordem Mi grave→Mi agudo.
- 24 acordes com tríades e digitações corretas, inclusive pestanas convertidas.
- Diagramas horizontais consistentes com o braço.
- Casa 19 à esquerda e casa 0 à direita.
- Mapeamento de cada música em 1, 2, 3, 4, 5 e 6 cordas, respeitando casas.
- Distribuição cobrindo todas as cordas viáveis quando possível.
- Pausas e intervalos mantidos; amostras de melodia curta e registros extremos.
- Seletor independente de Música e Livre.
- Imagem raster incorporada; sem referência residual ao SVG de violão feito em código.
- `npm test` e `npm run check` aprovados no GitHub Actions.

### 9. FLUXO DE ENTREGA
1. Conferir branch, commit-base e arquitetura atual.
2. Registrar causa-raiz e estratégia mínima.
3. Escrever primeiro os testes que expressem a nova orientação e o comportamento de arpejo; observar falha real.
4. Implementar a menor alteração que satisfaça os testes.
5. Executar toda a suíte e checks; revisar diff e efeitos colaterais.
6. Criar PR; aguardar CI verde.
7. Fazer merge squash na `main` conforme autorização expressa do usuário.
8. Verificar GitHub Pages e o recurso de imagem publicado no URL público.
9. Entregar o link direto da aplicação funcionando. Nunca confundir PR merged com deploy finalizado.

### CRITÉRIO FINAL
Ao olhar a interface, a imagem e o braço devem formar um único instrumento: corpo à esquerda, cabeça à direita, Mi grave em cima, Mi agudo embaixo, corda solta à direita. Os desenhos dos acordes precisam ser intuitivos e coincidir com o som. Com seis cordas selecionadas, melodias adequadas precisam realmente percorrer as seis em arpejo. O Violão Livre deve parecer um instrumento para tocar, não um painel explicativo.

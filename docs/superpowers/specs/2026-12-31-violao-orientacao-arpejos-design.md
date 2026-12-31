# Violão Fácil — orientação visual e distribuição por arpejos

## Objetivo
Reorientar a experiência visual e musical do Violão Fácil para crianças de 7 a 12 anos. O app precisa representar um violão visto de frente por quem está ouvindo alguém tocar: corpo e roseta à esquerda, braço/cabeça à direita. Em todas as representações do braço, a corda Mi grave fica no alto e a Mi aguda embaixo.

## Estado auditado
A versão-base é o commit `1b3c54e6018911cf1785506bee3aaa499eff1dd5` da `main`. A imagem atualmente referenciada era um SVG vetorial escrito em código (`assets/violao-acustico.svg`), apesar de existir na biblioteca a arte raster horizontal **Conheça Seu Violão Acústico.png**, com corpo à esquerda e cabeça à direita. O dicionário de acordes armazena digitações na ordem Mi agudo→Mi grave, enquanto o usuário espera ver Mi grave→Mi agudo. O mapa do braço apresenta a corda solta à esquerda; isso contradiz a orientação escolhida. O mapeador de melodias aceita apenas 1–3 cordas agudas e favorece repetidamente a mesma corda, mesmo quando mais cordas foram habilitadas.

## Decisões de experiência
- Usar o arquivo raster da biblioteca, incorporado ao app como recurso estático. Não desenhar o instrumento via SVG, Canvas, CSS ou geometria programática.
- Uma orientação única: Mi grave no topo; Lá, Ré, Sol, Si; Mi agudo embaixo. O corpo/roseta corresponde à esquerda; cabeça/mão de digitação corresponde à direita.
- No braço, as casas mais altas ficam à esquerda e a corda solta (casa 0) à direita, junto à pestana/cabeça. Rótulos sempre identificam número real da casa; não inverter notas MIDI nem afinação.
- Armazenar afinação, digitações, posições e diagrama de acorde na mesma ordem física de cima para baixo: 6ª→1ª (grave→aguda).
- No dicionário: cordas como linhas; Mi grave na linha de cima e Mi agudo na linha de baixo; casas decrescem visualmente da esquerda para a direita até a corda solta no extremo direito. Mostrar X, O e número do dedo de forma legível. A cifra textual mantém a convenção padrão do Mi grave ao Mi agudo.
- Oferecer seleção de 1, 2, 3, 4, 5 ou 6 cordas tanto no modo Música quanto em Violão Livre. No modo Música, N cordas ativa as N cordas mais agudas (progressão didática consistente); no Violão Livre, N ativa as N cordas escolhidas, com seis ativas por padrão. Cordas inativas ficam ocultas ou claramente desativadas, sem confundir a afinação.
- O mapeamento deve distribuir as notas em arpejo entre as cordas selecionadas, cobrindo cada corda que tenha pelo menos uma posição viável e uma ocorrência disponível na melodia. A quantidade de cordas realmente usada pode ser inferior à selecionada quando a melodia não tem notas/registro para aquela corda. Não deslocar intervalos, ritmo, pausas ou contorno melódico: apenas transpor globalmente quando necessário para caber no braço.
- Expor no retorno quais cordas foram utilizadas e quais estavam disponíveis, para que a interface possa explicar de forma honesta qualquer limitação.
- Simplificar Violão Livre: dar destaque ao braço horizontal, seletor 1–6 e nota tocada; esconder/retirar ilustrações e textos educativos secundários enquanto essa área está ativa.
- Preservar o sintetizador Web Audio existente, a estratégia MediaStream→HTMLAudio para iOS, repertório, afinação padrão e limite de 19 casas. Não introduzir bibliotecas ou serviços de runtime.
- Responsividade e interação por toque continuam obrigatórias.

## Objetivos de qualidade e testes
1. Testes afirmam a ordem da afinação de grave→aguda e os vetores de acorde na mesma ordem.
2. Os 24 voicings continuam sendo tríades maiores/menores corretas, com dedos, pestanas e X/O coerentes.
3. Os diagramas e o braço mostram a mesma disposição: grave em cima, aguda embaixo; casa 0 à direita.
4. Para N de 1 a 6, mapeamento permanece dentro das N cordas autorizadas e do limite 0–19, preserva pausas e intervalos.
5. Teste específico prova distribuição pelas seis cordas quando a melodia tem notas suficientes e extensão útil; melodias curtas ou limitadas devem usar somente as cordas viáveis.
6. Interface apresenta seletores 1–6 nos modos Música e Violão Livre e a imagem raster da biblioteca; nenhuma referência restante ao SVG artificial.
7. `npm test` e `npm run check` passam no CI.
8. Não declarar teste físico no iPhone; apenas o usuário pode confirmar a saída sonora no Safari do dispositivo.

## Abordagens consideradas
- Espelhar apenas o CSS do braço: descartado porque deixaria a ordem dos dados dos acordes, a cifra e os diagramas divergentes.
- Reescrever o sintetizador e todo o app: descartado por risco e por não ser necessário.
- Normalizar dados e visualização para a mesma orientação física e ajustar apenas a função de distribuição das melodias: escolhida, pois corrige a causa estrutural e preserva áudio/arquitetura.

## Critério de aceite
A imagem horizontal raster e o braço interativo devem parecer partes do mesmo instrumento. Um acorde lido de cima para baixo deve começar em Mi grave e terminar em Mi agudo; os desenhos de acorde e o som devem corresponder à cifra. Com 6 cordas ativas, uma melodia apropriada deve mostrar notas tocadas em todas as seis, em arpejo, sem alterar a música. Com menos cordas, nenhuma nota deve ser atribuída fora da seleção.

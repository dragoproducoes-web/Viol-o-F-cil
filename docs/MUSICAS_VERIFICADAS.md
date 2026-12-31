# Melodias do Violão Fácil — versões e fontes

O catálogo atual foi reduzido para 12 versões cujas alturas foram comparadas com referências identificáveis. Esta lista é deliberadamente menor que o repertório anterior: músicas sem partitura ou cifra melódica conferível não são apresentadas como se estivessem revisadas.

## Versões no aplicativo

| Música | Versão usada | Fonte |
|---|---|---|
| Brilha, Brilha Estrelinha | Dó maior; alturas e frase final conferidas | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| Parabéns pra você | Dó maior; Sol grave nas frases iniciais e Sol agudo na terceira | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| Old MacDonald | Dó maior; mantida na região C4–A4 | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| Ciranda, Cirandinha | arranjo pedagógico em Dó, incluindo Si bemol | [Brincando e Aprendendo — partitura](https://files.cercomp.ufg.br/weby/up/988/o/Brincando_e_Aprendendo.compressed.pdf) |
| Marcha Soldado | três frases comparadas ao solfejo da partitura | [Brincando e Aprendendo — partitura](https://files.cercomp.ufg.br/weby/up/988/o/Brincando_e_Aprendendo.compressed.pdf) |
| Terezinha de Jesus | primeira estrofe da cifra melódica; maiúsculas na oitava grave e minúsculas na aguda | [Joanir Produções](https://www.joanir.com/2019/11/teresinha-de-jesus-musica-infantil.html) |
| Hot Cross Buns | sequência E–D–C | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| Mary Had a Little Lamb | versão didática em Dó | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| Frère Jacques | inclui repetição das frases e Sol grave da última linha | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| Ode à Alegria | tema em Dó maior, com finais de frase sustentados | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |
| London Bridge | sequência em Dó maior | [SongToNotes](https://songtonotes.com/free-sheet-music/london-bridge) |
| Jingle Bells | refrão em Dó maior | [Melody Makers](https://melodymakers.ae/blog/easy-piano-songs-for-kids) |

## Limites e honestidade musical

- Algumas referências publicam nomes de notas, sem duração rítmica completa. Nesses casos, o aplicativo usa pulsação didática uniforme. Isso é um exercício de reconhecimento de alturas, não uma edição integral da partitura.
- Cada altura do catálogo é um valor MIDI fixo. A posição física é calculada sem transposição: MIDI da nota = MIDI da corda solta + número da casa. Nenhuma nota é deslocada de semitom ou oitava para fazer a música caber.
- A área de prática infantil mostra somente as casas 0 a 11. O seletor escolhe uma combinação de cordas que alcance todas as notas dentro desse limite; se não houver combinação com a quantidade selecionada, o app pede mais cordas em vez de alterar a melodia.
- Peixe Vivo, Samba Lelê, Escravos de Jó, A Canoa Virou, O Cravo e a Rosa, Alecrim Dourado, Yankee Doodle e outras entradas antigas ficaram fora do catálogo até haver uma fonte de notas/partitura que permita revisão independente.

## Testes de regressão

`tests/music.test.mjs` contém as sequências de alturas esperadas para as 12 versões, verifica oitavas e intervalos e testa o encaixe em 1–6 cordas dentro da extensão física de cada seleção.

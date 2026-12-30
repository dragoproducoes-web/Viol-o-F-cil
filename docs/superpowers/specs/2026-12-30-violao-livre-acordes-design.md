# Violão Fácil — Músicas, Violão Livre e Acordes

**Público:** crianças de 7 a 12 anos. **Plataforma:** HTML/CSS/ES modules e GitHub Pages.

## Intenção
Oferecer três áreas simples: aprender melodias, explorar livremente as seis cordas e consultar acordes maiores/menores. O visual deve ser acolhedor e memorável sem mecanismos predatórios.

## Objetivos
- Ilustração SVG autoral e reconhecível: corpo com cintura, boca/roseta, ponte, braço, seis cordas e cabeça com seis tarraxas.
- Repertório de pelo menos 24 melodias tradicionais brasileiras e internacionais, sem letras completas.
- Músicas com mapeamento em 1, 2 ou 3 cordas agudas, transposição global preservando intervalos.
- Violão Livre com seis cordas e casas 0–19 disponíveis.
- Dicionário de 24 acordes: 12 raízes em qualidades maior e menor, com diagramas, dedos, cordas soltas/abafadas, pestana, dificuldade e áudio.
- Preservar o motor Web Audio e a rota iOS por MediaStream + elemento audio inline.
- Sem batidas, ritmos, anúncios, contas, analytics, afinações alternativas ou dependências externas de runtime.

## Abordagens
1. Migrar para framework: rejeitada, aumenta peso e risco sem necessidade.
2. Manter a arquitetura estática e separar modelo de acordes em módulo: escolhida, preserva GitHub Pages e o áudio existente.
3. Usar gravações/samples externos: rejeitada por licenças, peso e perda de sincronização nota/posição.

## Regras de interação
- Músicas: 1–3 cordas agudas, seleção e playback sincronizados.
- Violão Livre: todas as seis cordas e casas 0–19, sem restrição de cordas.
- Acordes: diagramas e braço compartilham o mesmo modelo de digitação; tocar acorde reproduz suas notas simultaneamente.
- Engajamento saudável: autonomia, feedback imediato e progressão sem streaks, culpa, pressão ou recompensas aleatórias.

## Áudio e acessibilidade
Um AudioContext persistente, desbloqueio em gesto do usuário e rota iOS inline já existente. Controles acessíveis, foco visível, alvos de toque generosos e respeito a reduced-motion. Teste físico de Safari/iPhone permanece manual.

## Critérios de aceite
- 24+ músicas; todas mapeáveis nos três níveis.
- 24 tríades com raiz, terça e quinta corretas.
- Modo livre acessível nas seis cordas e casas 0–19.
- Diagrama de acorde coerente com a posição indicada no braço.
- Testes automatizados e verificação de sintaxe verdes.
- Nenhuma seção de ritmos.
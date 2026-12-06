# Documentação da Solução

App de pedra, papel e tesoura em que o usuário cria uma conta, joga contra o computador ou contra outro usuário e aparece num ranking. Os dados ficam salvos no Firebase.

- Aplicativo: React Native, rodando no Expo (Snack).
- Login: Firebase Authentication (e-mail e senha).
- Banco de dados: Firebase Firestore.
- Biblioteca: `firebase` 8.10.0.

## Funcionalidades

| Tela | O que faz |
| --- | --- |
| Login | Entra com e-mail e senha. Mostra erro se estiverem incorretos. |
| Cadastro | Cria a conta com nome, e-mail e senha. O link da foto é opcional. |
| Jogo | Partida contra o computador. Só a vitória vale ponto (1 ponto). O placar aparece na tela. |
| Ranking | Mostra 9 jogadores: 4 acima do usuário, ele em destaque e 4 abaixo, com posição, nome e pontos. Só entram quem já jogou. |
| Multiplayer (lobby e partida) | Um usuário cria uma partida e outro entra. Cada um joga na sua vez. A jogada do primeiro fica escondida até o segundo jogar. Quem vence ganha 1 ponto. |

## Banco de dados

O Firebase Authentication guarda as contas. O Firestore tem duas coleções:

**jogadores** (um documento por usuário; o id é o mesmo da conta)

| Campo | O que guarda |
| --- | --- |
| nome | nome mostrado no jogo e no ranking |
| foto | link da foto (pode ficar vazio) |
| pontos | total de pontos |
| vitorias, empates, derrotas | contagem de resultados |

**partidas** (um documento por partida do multiplayer)

| Campo | O que guarda |
| --- | --- |
| criadorId, criadorNome | quem criou a partida |
| convidadoId, convidadoNome | quem entrou |
| status | aguardando, jogando ou finalizada |
| vez | quem pode jogar agora |
| jogadaCriador, jogadaConvidado | pedra, papel ou tesoura |
| vencedor | id do vencedor ou "empate" |
| creditados | quem já somou o resultado no placar |

As regras de segurança estão no arquivo `firestore.rules`: só usuários logados leem, cada um altera só o próprio placar, e uma partida só é alterada pelos dois jogadores dela.

## Estrutura do código

Todo o código está em um arquivo, o `App.js`. Os outros arquivos são o `package.json` (bibliotecas) e o `firestore.rules` (regras do banco).

| Parte do App.js | O que faz |
| --- | --- |
| `firebaseConfig` | liga o app ao projeto do Firebase |
| `verificar`, `escolherMaquina` | decidem quem ganhou e sorteiam a jogada do computador |
| `traduzirErro` | mostra os erros do Firebase em português |
| `Foto` | mostra a foto do jogador ou a inicial do nome |
| `Login`, `Cadastro` | telas de entrar e criar conta |
| `Jogo` | tela do jogo contra o computador |
| `Ranking` | tela do ranking |
| `Lobby`, `Partida` | telas do multiplayer |
| `creditarPartida` | soma o resultado da partida multiplayer no placar |
| `App` | decide qual tela aparece, conforme o usuário está logado ou não |
| `styles` | cores e tamanhos das telas |

## Limitações

- A jogada de quem joga primeiro fica escondida só na tela, não no banco.
- Cada partida multiplayer tem uma rodada só.
- A pontuação é gravada pelo próprio app, sem servidor.

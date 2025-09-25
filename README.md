# ♟️ Chess Threads vs Processes

Este projeto demonstra a diferença entre **execução com Threads** e **execução com Processos** em Node.js,
utilizando um jogo de xadrez simulado como cenário prático.

O objetivo é comparar o desempenho entre os dois modelos de paralelismo,
mostrando claramente o tempo total gasto, os movimentos dos jogadores
e o **tabuleiro final** após a simulação.

---

## 📂 Estrutura do Projeto

```
Chess_Threads-Processes/
│── main.js              # Arquivo principal que orquestra a simulação
│── threadWorker.js      # Lógica para execução com threads (Worker Threads)
│── processWorker.js     # Lógica para execução com processos (Child Process + IPC)
│── chessGame.js         # Classe ChessGame que gerencia jogadas e tabuleiro
│── README.md            # Este guia
```

---

## 🚀 Como Executar

1. Clone este repositório ou copie os arquivos para uma pasta local.
2. Certifique-se de ter o **Node.js v16+** instalado.
3. No terminal, entre na pasta do projeto e execute:

```bash
node main.js
```

---

## ⚙️ Parâmetros da Simulação

Durante a execução, o programa solicitará três entradas:

- **Intervalo entre jogadas (ms):** tempo de espera entre as jogadas de cada jogador.
- **Número de jogadas por jogador:** quantidade de jogadas que cada jogador fará.
- **Tamanho do buffer (inteiros):** quantidade de elementos alocados no `SharedArrayBuffer` (para simulação de carga).

Exemplo:

```bash
Informe o intervalo entre jogadas em ms (ex: 200): 1000
Informe o número de jogadas por jogador (ex: 10): 5
Comprimento do buffer (nº inteiros) para SharedArray/IPC (ex: 20000): 10000
```

---

## 📊 Saída Esperada

O programa exibirá:

- Movimentação dos jogadores (threads e processos)
- Tempo total de execução de cada abordagem
- Tabuleiro final do jogo de xadrez
- Resumo comparativo detalhado indicando **qual foi mais rápido** e **por quanto tempo**

Exemplo de saída:

```
===== Simulação: Threads vs Processos =====
Intervalo: 1000 ms | Jogadas por jogador: 5 | Buffer: 10000 inteiros

▶ Executando com THREADS...
Thread 1 fez a jogada 1
Thread 2 fez a jogada 1
...
Thread 1 terminou suas jogadas.
Thread 2 terminou suas jogadas.
⏱ Tempo total (threads): 6190.63 ms

▶ Executando com PROCESSOS...
Processo 1 fez a jogada 1
Processo 2 fez a jogada 1
...
Processo 1 terminou suas jogadas.
Processo 2 terminou suas jogadas.
⏱ Tempo total (processos): 3150.27 ms

===== RESUMO FINAL =====
Threads:   6190.63 ms
Processos: 3150.27 ms
🏆 Processos foram mais rápidos por 3040.36 ms

Tabuleiro final:
R N B Q K B N R
P P P P P P P P
. . . . . . . .
. . . . . . . .
. . . . . . . .
. . . . . . . .
p p p p p p p p
r n b q k b n r
```

---

## 🧠 Conceitos Envolvidos

- **Threads (Worker Threads):**

  - Compartilham memória via `SharedArrayBuffer`
  - Mais rápidas em cenários com comunicação intensa
  - Menos isolamento (um erro pode afetar todo o processo)

- **Processos (Child Process):**
  - Comunicação via **IPC (Inter-Process Communication)**
  - Mais lentos em troca de mensagens
  - Total isolamento (falha em um processo não afeta o outro)

---

## 📌 Conclusão

Este projeto demonstra, de forma prática e visual, as diferenças entre **Threads e Processos**,
destacando **desempenho, isolamento e uso de memória compartilhada**.

Ideal para estudantes de **Sistemas Operacionais** que desejam ver, na prática,
como esses conceitos se aplicam em um caso real.

---

👨‍💻 Desenvolvido para fins acadêmicos - Fatec Indaiatuba
Wendell Brigido Chaves - ADS
"# Chess_Threads-Processes" 

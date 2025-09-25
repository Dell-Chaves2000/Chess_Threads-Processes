// main.js
// Coordena a simulação com THREADS (SharedArrayBuffer) e PROCESSOS (IPC com cópia),
// exibe logs de jogadas em tempo real e imprime um RESUMO FINAL detalhado.

const readline = require("readline");
const path = require("path");
const { performance } = require("perf_hooks");
const { Worker } = require("worker_threads");
const { fork } = require("child_process");
const ChessGame = require("./chessGame");

function ask(q) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(q, (a) => { rl.close(); resolve(a); }));
}

(async () => {
  const intervalo = parseInt(await ask("Informe o intervalo entre jogadas em ms (ex: 200): "), 10) || 200;
  const jogadasPorJogador = parseInt(await ask("Informe o número de jogadas por jogador (ex: 10): "), 10) || 10;
  const bufferLength = parseInt(await ask("Comprimento do buffer (nº inteiros) para SharedArray/IPC (ex: 20000): "), 10) || 20000;

  console.log("\n===== Simulação: Threads vs Processos =====");
  console.log(`Intervalo: ${intervalo} ms | Jogadas por jogador: ${jogadasPorJogador} | Buffer: ${bufferLength} inteiros\n`);

  // ------------------ THREADS ------------------
  console.log("▶ Executando com THREADS (SharedArrayBuffer, sem cópia IPC)...");
  const threadsGame = new ChessGame("Threads", jogadasPorJogador);

  // SharedArrayBuffer grande (4 bytes por Int32)
  const sharedBuffer = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT * bufferLength);
  const sharedView = new Int32Array(sharedBuffer);
  // inicia com valores aleatórios (opcional)
  for (let i = 0; i < sharedView.length; i++) sharedView[i] = (Math.random() * 1000) | 0;

  const tStart = performance.now();
  await runThreads({ intervalo, jogadasPorJogador, bufferLength, sharedBuffer, game: threadsGame });
  const tEnd = performance.now();
  const tempoThreads = tEnd - tStart;
  console.log(`⏱ Tempo total (threads): ${tempoThreads.toFixed(2)} ms\n`);

  // ------------------ PROCESSOS ------------------
  console.log("▶ Executando com PROCESSOS (cópia de buffer via IPC)...");
  const processosGame = new ChessGame("Processos", jogadasPorJogador);

  // cria um array "grande" plano (será serializado e copiado para cada processo)
  const plainArray = Array.from(sharedView); // força cópia e serialização

  const pStart = performance.now();
  await runProcesses({ intervalo, jogadasPorJogador, bufferArray: plainArray, game: processosGame });
  const pEnd = performance.now();
  const tempoProcessos = pEnd - pStart;
  console.log(`⏱ Tempo total (processos): ${tempoProcessos.toFixed(2)} ms\n`);

  // ------------------ RESUMO FINAL ------------------
  console.log("===== RESUMO FINAL =====");
  console.log(`Tempo Threads  : ${tempoThreads.toFixed(2)} ms`);
  console.log(`Tempo Processos: ${tempoProcessos.toFixed(2)} ms`);
  if (tempoThreads < tempoProcessos) {
    console.log(`🏆 THREADS foram mais rápidas por ${(tempoProcessos - tempoThreads).toFixed(2)} ms`);
    console.log("Motivo: acesso direto à memória (SharedArrayBuffer) sem cópias entre unidades de execução.\n");
  } else if (tempoProcessos < tempoThreads) {
    console.log(`🏆 PROCESSOS foram mais rápidos por ${(tempoThreads - tempoProcessos).toFixed(2)} ms`);
    console.log("Possível causa: intervalo alto dilui overhead de IPC, e processos são isolados (sem disputa de heap/GC).\n");
  } else {
    console.log("⚖️  Ambos tiveram o mesmo tempo!\n");
  }

  // “Tabuleiro” = lista formatada das jogadas (para cada modo)
  console.log("📋 Jogadas finais (THREADS):");
  console.log(threadsGame.getFormattedMoveList() || "(sem jogadas)\n");

  console.log("📋 Jogadas finais (PROCESSOS):");
  console.log(processosGame.getFormattedMoveList() || "(sem jogadas)\n");

  console.log("📌 Explicação rápida:");
  console.log("- Threads: compartilham memória (SharedArrayBuffer) → não há custo de cópia/serialização.");
  console.log("- Processos: memória isolada → precisam copiar/serializar dados pelo IPC (mais lento, principalmente com buffers grandes).");
})();

// ----------------- Helpers -----------------

function runThreads({ intervalo, jogadasPorJogador, bufferLength, sharedBuffer, game }) {
  return new Promise((resolve) => {
    let finished = 0;
    const startIdx = { 1: 0, 2: 1 }; // thread 1 opera índices pares; thread 2 ímpares (evita Atomics)
    for (let id = 1; id <= 2; id++) {
      const worker = new Worker(path.resolve(__dirname, "threadWorker.js"), {
        workerData: { id, intervalo, jogadasPorJogador, bufferLength, sharedBuffer, start: startIdx[id], step: 2 },
      });

      worker.on("message", (msg) => {
        if (msg && msg.type === "move") {
          // log em tempo real + registra no ChessGame
          console.log(`Thread ${msg.player} fez a jogada ${msg.move}: ${msg.text}`);
          game.recordMove(msg.player, msg.text);
        }
        if (msg && msg.type === "done") {
          finished++;
          if (finished === 2) resolve();
        }
      });

      worker.on("error", (e) => {
        console.error(`Erro Thread ${id}:`, e);
        finished++;
        if (finished === 2) resolve();
      });
    }
  });
}

function runProcesses({ intervalo, jogadasPorJogador, bufferArray, game }) {
  return new Promise((resolve) => {
    let finished = 0;

    function startChild(id) {
      const child = fork(path.resolve(__dirname, "processWorker.js"));
      // envia um pacote "grande" para cada processo (cópia/serialização intencional)
      child.send({ id, intervalo, jogadasPorJogador, bufferArray });

      child.on("message", (msg) => {
        if (msg && msg.type === "move") {
          console.log(`Processo ${msg.player} fez a jogada ${msg.move}: ${msg.text}`);
          game.recordMove(msg.player, msg.text);
        }
        if (msg && msg.type === "done") {
          finished++;
          if (finished === 2) resolve();
        }
      });

      child.on("error", (e) => {
        console.error(`Erro Processo ${id}:`, e);
        finished++;
        if (finished === 2) resolve();
      });
    }

    startChild(1);
    startChild(2);
  });
}

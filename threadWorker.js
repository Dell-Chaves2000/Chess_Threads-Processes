// threadWorker.js
// Cada thread altera uma faixa de índices do SharedArrayBuffer (pares/ímpares),
// evitando Atomics e simulando trabalho pesado em memória compartilhada.
// Também envia mensagens de jogada ao processo principal.

const { parentPort, workerData } = require("worker_threads");
const { randomChessMoveText } = require("./chessGame");

const { id, intervalo, jogadasPorJogador, bufferLength, sharedBuffer, start, step } = workerData;
const view = new Int32Array(sharedBuffer);

let i = 0;

function doMove() {
  i += 1;
  // trabalho pesado em memória compartilhada (cada thread em índices disjuntos)
  for (let idx = start; idx < bufferLength; idx += step) {
    view[idx] = (view[idx] + i) | 0;
  }

  // envia log de jogada
  parentPort.postMessage({ type: "move", player: id, move: i, text: randomChessMoveText() });

  if (i >= jogadasPorJogador) {
    parentPort.postMessage({ type: "done", player: id });
    setImmediate(() => parentPort.close());
    return;
  }
  setTimeout(doMove, intervalo);
}

doMove();

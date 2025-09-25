// processWorker.js
// Cada processo recebe uma CÓPIA grande (Array) via IPC (custo de serialização),
// faz trabalho local (sem memória compartilhada) e envia logs de jogada.
// Isso tende a ser mais lento que threads quando o buffer é grande.

const { randomChessMoveText } = require("./chessGame");

process.on("message", ({ id, intervalo, jogadasPorJogador, bufferArray }) => {
  // localArray é uma cópia local independente
  let localArray = bufferArray.slice();

  let i = 0;
  function doMove() {
    i += 1;

    // trabalho "pesado": varre o array e soma i
    for (let k = 0; k < localArray.length; k++) {
      localArray[k] = (localArray[k] + i) | 0;
    }

    process.send({ type: "move", player: id, move: i, text: randomChessMoveText() });

    if (i >= jogadasPorJogador) {
      // opcional: calcular uma soma final para “usar” o array (evita otimização agressiva)
      let checksum = 0;
      for (let k = 0; k < localArray.length; k++) checksum = (checksum + localArray[k]) | 0;
      process.send({ type: "done", player: id, checksum });
      process.exit(0);
      return;
    }
    setTimeout(doMove, intervalo);
  }

  doMove();
});

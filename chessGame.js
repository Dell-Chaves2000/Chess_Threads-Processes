// chessGame.js
// Representação simples de "tabuleiro": lista ordenada de jogadas (não é um motor de xadrez).
// Também provê utilitário para gerar textos de jogadas.

class ChessGame {
  constructor(modeName, movesPerPlayer) {
    this.mode = modeName;                 // "Threads" ou "Processos"
    this.movesPerPlayer = movesPerPlayer; // nº de jogadas por jogador
    this.moves = [];                      // [{turn, player, text}]
    this.counters = { 1: 0, 2: 0 };       // controle por jogador
  }

  recordMove(player, text) {
    this.counters[player] += 1;
    const turn = this.counters[1] + this.counters[2]; // ordem global
    this.moves.push({ turn, player, text });
  }

  // Gera uma lista formatada estilo "1. P1: e4 | P2: e5"
  getFormattedMoveList() {
    if (this.moves.length === 0) return "";
    // agrupa em pares (P1, P2) por índice
    const p1Moves = this.moves.filter((m) => m.player === 1).map((m) => m.text);
    const p2Moves = this.moves.filter((m) => m.player === 2).map((m) => m.text);
    const totalTurns = Math.max(p1Moves.length, p2Moves.length);

    let lines = [];
    for (let i = 0; i < totalTurns; i++) {
      const left = p1Moves[i] ? `P1: ${p1Moves[i]}` : "";
      const right = p2Moves[i] ? ` | P2: ${p2Moves[i]}` : "";
      lines.push(`${i + 1}. ${left}${right}`);
    }
    return lines.join("\n") + "\n";
  }
}

// Utilitário para gerar “notações” simples de jogada
function randomChessMoveText() {
  const pecas = ["Peão", "Torre", "Cavalo", "Bispo", "Rainha", "Rei"];
  const colunas = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const p = pecas[(Math.random() * pecas.length) | 0];
  const c = colunas[(Math.random() * colunas.length) | 0];
  const l = ((Math.random() * 8) | 0) + 1;
  return `${p} → ${c}${l}`;
}

module.exports = ChessGame;
module.exports.randomChessMoveText = randomChessMoveText;

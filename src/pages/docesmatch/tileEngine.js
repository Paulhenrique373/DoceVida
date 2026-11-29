/**
 * Motor de peças do Doces Match (sem React).
 * Cada doce é uma peça com id próprio. Isso permite animar de verdade: a peça troca de lugar,
 * estoura, e as de cima caem (as novas entram por cima do tabuleiro), sem redesenhar tudo.
 *
 * Peça: { id, type, r, c, st, drop, fall, delay, fk, gen }
 *   st: "idle" | "swap" (em troca) | "dying" (estourando) | "enter" (entrando por cima) | "shuffle"
 *   drop: quantas casas a peça caiu (a animação parte de "drop" casas acima e pousa com quique)
 *   fall: duração da queda em segundos; delay: atraso (usado só na entrada da fase)
 *   fk: 0 ou 1, alterna a animação para ela reiniciar em quedas seguidas
 */
import { SIZE } from "./gameLogic";

let counter = 0;
const newId = () => { counter += 1; return counter; };

export const posOf = (t) => t.r * SIZE + t.c;
export const rowOf = (pos) => Math.floor(pos / SIZE);
export const colOf = (pos) => pos % SIZE;

// Quedas mais longas demoram um pouco mais, mas nunca passam de meio segundo.
export const fallSeconds = (rows) => Math.min(0.46, 0.17 + rows * 0.055);

export function tilesFromBoard(board, { intro = false } = {}) {
  return board.map((type, i) => {
    const r = rowOf(i);
    const c = colOf(i);
    return {
      id: newId(), type, r, c,
      st: intro ? "enter" : "idle",
      drop: intro ? SIZE + 1 : 0,
      fall: intro ? fallSeconds(SIZE + 1) : 0,
      delay: intro ? (SIZE - 1 - r) * 0.05 + c * 0.02 : 0,
      fk: 0, gen: 0,
    };
  });
}

// Tempo total da entrada de uma fase nova (ms), para liberar o toque só depois.
export const INTRO_MS = Math.round(((SIZE - 1) * 0.05 + (SIZE - 1) * 0.02 + fallSeconds(SIZE + 1)) * 1000) + 60;

// Tabuleiro lógico a partir das peças (ignora as que estão estourando).
export function boardFromTiles(tiles) {
  const board = Array(SIZE * SIZE).fill(null);
  tiles.forEach((t) => { if (t.st !== "dying") board[posOf(t)] = t.type; });
  return board;
}

// Troca duas casas: as peças deslizam uma para o lugar da outra.
export function swapTiles(tiles, a, b) {
  return tiles.map((t) => {
    if (t.st === "dying") return t;
    const p = posOf(t);
    if (p === a) return { ...t, r: rowOf(b), c: colOf(b), st: "swap", drop: 0 };
    if (p === b) return { ...t, r: rowOf(a), c: colOf(a), st: "swap", drop: 0 };
    return t;
  });
}

export function markDying(tiles, cleared, gen) {
  const set = new Set(cleared);
  return tiles.map((t) => (t.st !== "dying" && set.has(posOf(t)) ? { ...t, st: "dying", gen, drop: 0 } : t));
}

// Gravidade: as peças vivas descem para o fundo da coluna e peças novas entram por cima.
// "after" é o tabuleiro resultante vindo da lógica; os tipos das novas peças saem dele.
export function dropTiles(tiles, after, gen) {
  const out = tiles.filter((t) => t.st === "dying");
  const fk = gen % 2;
  let maxDrop = 0;
  for (let c = 0; c < SIZE; c++) {
    const column = tiles.filter((t) => t.st !== "dying" && t.c === c).sort((a, b) => b.r - a.r);
    column.forEach((t, i) => {
      const r = SIZE - 1 - i;
      const drop = r - t.r;
      maxDrop = Math.max(maxDrop, drop);
      out.push({ ...t, r, st: "idle", drop, fall: drop ? fallSeconds(drop) : 0, delay: 0, fk, gen });
    });
    const fresh = SIZE - column.length;
    for (let r = 0; r < fresh; r++) {
      maxDrop = Math.max(maxDrop, fresh);
      out.push({ id: newId(), type: after[r * SIZE + c], r, c, st: "enter", drop: fresh, fall: fallSeconds(fresh), delay: 0, fk, gen });
    }
  }
  return { tiles: out, maxDrop };
}

// Embaralhar: as peças ficam onde estão e trocam de doce (com um giro).
export function retypeTiles(tiles, board) {
  return tiles.map((t) => (t.st === "dying" ? t : { ...t, type: board[posOf(t)], st: "shuffle", drop: 0 }));
}

// Volta tudo ao estado de descanso (tira o "em troca"/"embaralhando").
export const settleTiles = (tiles) => tiles.map((t) => (t.st === "swap" || t.st === "shuffle" ? { ...t, st: "idle" } : t));

// Média das posições (em fração do tabuleiro, 0..1) — onde mostrar os pontos que sobem.
export function centerOf(cleared) {
  if (!cleared.length) return { x: 0.5, y: 0.5 };
  const x = cleared.reduce((s, p) => s + colOf(p) + 0.5, 0) / cleared.length / SIZE;
  const y = cleared.reduce((s, p) => s + rowOf(p) + 0.5, 0) / cleared.length / SIZE;
  return { x, y };
}

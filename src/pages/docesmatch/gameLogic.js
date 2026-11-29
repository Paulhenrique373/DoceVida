/**
 * Lógica pura do Doces Match (sem React), para poder ser testada.
 * O tabuleiro é uma lista de SIZE*SIZE posições; cada posição guarda o id do doce (0..CANDY_COUNT-1)
 * ou null enquanto a peça está sendo removida.
 */
export const SIZE = 8;
export const CANDY_COUNT = 6;

export const randomCandy = (rng = Math.random) => Math.floor(rng() * CANDY_COUNT);

export const goalForLevel = (level) => 300 + (level - 1) * 200;
// Mais jogadas conforme a fase sobe (o teto evita partidas intermináveis).
export const movesForLevel = (level) => Math.min(30, 20 + Math.floor((level - 1) / 2) * 2);
// Bônus de fase concluída + 1 moeda por jogada que sobrou.
export const levelReward = (level, movesLeft = 0) => 30 + level * 10 + Math.max(0, movesLeft);

export function findMatches(board) {
  const found = new Set();
  for (let r = 0; r < SIZE; r++) {
    let start = 0;
    while (start < SIZE) {
      const value = board[r * SIZE + start];
      let end = start + 1;
      while (end < SIZE && board[r * SIZE + end] === value) end++;
      if (value !== null && end - start >= 3) for (let c = start; c < end; c++) found.add(r * SIZE + c);
      start = end;
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let start = 0;
    while (start < SIZE) {
      const value = board[start * SIZE + c];
      let end = start + 1;
      while (end < SIZE && board[end * SIZE + c] === value) end++;
      if (value !== null && end - start >= 3) for (let r = start; r < end; r++) found.add(r * SIZE + c);
      start = end;
    }
  }
  return found;
}

// Gravidade + reposição: peças caem e as casas vazias do topo recebem doces novos.
export function collapse(board, rng = Math.random) {
  const next = [...board];
  for (let c = 0; c < SIZE; c++) {
    const remaining = [];
    for (let r = SIZE - 1; r >= 0; r--) if (next[r * SIZE + c] !== null) remaining.push(next[r * SIZE + c]);
    for (let r = SIZE - 1; r >= 0; r--) next[r * SIZE + c] = remaining[SIZE - 1 - r] ?? randomCandy(rng);
  }
  return next;
}

const swapped = (board, a, b) => {
  const next = [...board];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
};

// Primeira troca que forma combinação, como [a, b], ou null se o tabuleiro travou.
export function findPossibleMove(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const i = r * SIZE + c;
      if (c < SIZE - 1 && findMatches(swapped(board, i, i + 1)).size) return [i, i + 1];
      if (r < SIZE - 1 && findMatches(swapped(board, i, i + SIZE)).size) return [i, i + SIZE];
    }
  }
  return null;
}

export function makeBoard(rng = Math.random) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const board = Array.from({ length: SIZE * SIZE }, () => randomCandy(rng));
    // Evita combinações prontas no início da partida.
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const i = r * SIZE + c;
        while (
          (c >= 2 && board[i] === board[i - 1] && board[i] === board[i - 2]) ||
          (r >= 2 && board[i] === board[i - SIZE] && board[i] === board[i - 2 * SIZE])
        ) board[i] = randomCandy(rng);
      }
    }
    if (findPossibleMove(board)) return board;
  }
  return Array.from({ length: SIZE * SIZE }, (_, i) => (Math.floor(i / SIZE) + (i % SIZE)) % CANDY_COUNT);
}

// Embaralha as peças existentes até não haver combinações prontas e existir ao menos uma jogada.
export function shuffleBoard(board, rng = Math.random) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const next = [...board];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (!findMatches(next).size && findPossibleMove(next)) return next;
  }
  return makeBoard(rng);
}

// Resolve todas as cascatas. Cada rodada da cadeia vale mais: pontos = peças x 10 x número da rodada.
export function resolveCascades(initial, rng = Math.random, maxPasses = 50) {
  let current = [...initial];
  let gained = 0;
  let longest = 0;
  let chain = 0;
  let cleared = 0;
  const steps = []; // uma entrada por rodada: o tabuleiro antes, os doces que somem, os pontos e o tabuleiro depois
  for (let pass = 0; pass < maxPasses; pass++) {
    const matches = findMatches(current);
    if (!matches.size) break;
    chain++;
    longest = Math.max(longest, matches.size);
    cleared += matches.size;
    const stepGain = matches.size * 10 * chain;
    gained += stepGain;
    const before = [...current];
    const emptied = [...current]; // cópia: o "depois" de uma etapa não pode ser alterado pela etapa seguinte
    matches.forEach((index) => { emptied[index] = null; });
    current = collapse(emptied, rng);
    steps.push({ before, cleared: [...matches], gained: stepGain, after: current });
  }
  return { board: current, gained, longest, chain, cleared, steps };
}

// Doce arco-íris: remove todos os doces do tipo mais comum e resolve as cascatas que surgirem.
export function applyRainbow(board, rng = Math.random) {
  const counts = Array(CANDY_COUNT).fill(0);
  board.forEach((value) => { if (value !== null) counts[value]++; });
  const target = counts.indexOf(Math.max(...counts));
  const removed = counts[target];
  const refilled = collapse(board.map((value) => (value === target ? null : value)), rng);
  const cascade = resolveCascades(refilled, rng);
  const clearedByRainbow = board.map((value, i) => (value === target ? i : -1)).filter((i) => i >= 0);
  const steps = [{ before: [...board], cleared: clearedByRainbow, gained: removed * 10, after: refilled }, ...cascade.steps];
  return {
    steps,
    board: cascade.board,
    target,
    removed,
    gained: removed * 10 + cascade.gained,
    chain: cascade.chain,
    longest: Math.max(removed, cascade.longest),
  };
}

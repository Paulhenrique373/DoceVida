import {
  CANDY_COUNT, SIZE, applyRainbow, collapse, findMatches, findPossibleMove, goalForLevel, levelReward,
  makeBoard, movesForLevel, resolveCascades, shuffleBoard,
} from "./gameLogic";

// Gerador previsível para os testes não dependerem de sorte.
const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const striped = () => Array.from({ length: SIZE * SIZE }, (_, i) => (Math.floor(i / SIZE) + (i % SIZE)) % CANDY_COUNT);

describe("lógica do Doces Match", () => {
  test("findMatches encontra linhas e colunas de 3 ou mais", () => {
    const board = striped();
    expect(findMatches(board).size).toBe(0);
    [0, 1, 2].forEach((i) => { board[i] = 5; });
    [8, 16, 24].forEach((i) => { board[i] = 3; });
    expect([...findMatches(board)].sort((a, b) => a - b)).toEqual([0, 1, 2, 8, 16, 24]);
  });

  test("makeBoard começa sem combinações e com jogada possível", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const board = makeBoard(seeded(seed));
      expect(board).toHaveLength(SIZE * SIZE);
      expect(findMatches(board).size).toBe(0);
      expect(findPossibleMove(board)).not.toBeNull();
    }
  });

  test("findPossibleMove devolve uma troca que realmente combina", () => {
    const board = makeBoard(seeded(7));
    const [a, b] = findPossibleMove(board);
    const next = [...board];
    [next[a], next[b]] = [next[b], next[a]];
    expect(findMatches(next).size).toBeGreaterThan(0);
  });

  test("tabuleiro sem jogadas é detectado e o embaralhar resolve", () => {
    const stuck = striped();
    expect(findPossibleMove(stuck)).toBeNull();
    const board = shuffleBoard(makeBoard(seeded(3)), seeded(9));
    expect(findMatches(board).size).toBe(0);
    expect(findPossibleMove(board)).not.toBeNull();
  });

  test("collapse faz as peças caírem e preenche o topo", () => {
    const board = striped();
    board[SIZE * 7] = null;
    const next = collapse(board, seeded(2));
    expect(next.every((v) => v !== null)).toBe(true);
    expect(next[SIZE * 7]).toBe(board[SIZE * 6]);
  });

  test("resolveCascades termina sem combinações e a cadeia vale mais", () => {
    const board = striped();
    [0, 1, 2].forEach((i) => { board[i] = 5; });
    const result = resolveCascades(board, seeded(4));
    expect(findMatches(result.board).size).toBe(0);
    expect(result.chain).toBeGreaterThanOrEqual(1);
    expect(result.gained).toBeGreaterThanOrEqual(30);
    // Uma combinação simples vale 30 (3 peças x 10 x rodada 1).
    const first = striped();
    [0, 1, 2].forEach((i) => { first[i] = 5; });
    expect(resolveCascades(first, () => 0.99).gained).toBeGreaterThanOrEqual(30);
  });

  test("as etapas da cascata descrevem a explosão e batem com o resultado", () => {
    for (let seed = 1; seed <= 15; seed++) {
      const rng = seeded(seed);
      const board = makeBoard(rng);
      const [a, b] = findPossibleMove(board);
      const swapped = [...board];
      [swapped[a], swapped[b]] = [swapped[b], swapped[a]];
      const result = resolveCascades(swapped, rng);
      expect(result.steps).toHaveLength(result.chain);
      expect(result.steps.reduce((sum, s) => sum + s.gained, 0)).toBe(result.gained);
      expect(result.steps.reduce((sum, s) => sum + s.cleared.length, 0)).toBe(result.cleared);
      result.steps.forEach((step) => {
        expect(step.cleared.every((i) => step.before[i] !== null)).toBe(true);
        expect(step.after.every((v) => v !== null)).toBe(true);
      });
      expect(result.steps[0].before).toEqual(swapped);
      expect(result.steps[result.steps.length - 1].after).toEqual(result.board);
    }
  });

  test("doce arco-íris remove o tipo mais comum e deixa o tabuleiro sem combinações", () => {
    const board = makeBoard(seeded(11));
    const counts = Array(CANDY_COUNT).fill(0);
    board.forEach((v) => { counts[v]++; });
    const result = applyRainbow(board, seeded(5));
    expect(result.removed).toBe(Math.max(...counts));
    expect(result.gained).toBeGreaterThanOrEqual(result.removed * 10);
    expect(findMatches(result.board).size).toBe(0);
    expect(result.steps[0].cleared).toHaveLength(result.removed);
    expect(result.steps[0].before).toEqual(board);
  });

  test("metas, jogadas e recompensa por fase", () => {
    expect(goalForLevel(1)).toBe(300);
    expect(goalForLevel(3)).toBeGreaterThan(goalForLevel(2));
    expect(movesForLevel(1)).toBe(20);
    expect(movesForLevel(100)).toBe(30);
    expect(levelReward(2, 5)).toBe(55);
    expect(levelReward(2, -3)).toBe(50);
  });
});

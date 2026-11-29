import { CANDY_COUNT, SIZE, applyRainbow, findMatches, makeBoard, resolveCascades } from "./gameLogic";
import { boardFromTiles, dropTiles, markDying, posOf, retypeTiles, settleTiles, swapTiles, tilesFromBoard } from "./tileEngine";

const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const striped = () => Array.from({ length: SIZE * SIZE }, (_, i) => (Math.floor(i / SIZE) + (i % SIZE)) % CANDY_COUNT);

describe("motor de peças do Doces Match", () => {
  test("tilesFromBoard e boardFromTiles são inversos", () => {
    const board = makeBoard(seeded(3));
    expect(boardFromTiles(tilesFromBoard(board))).toEqual(board);
  });

  test("swapTiles troca de lugar sem perder as peças", () => {
    const board = striped();
    const tiles = tilesFromBoard(board);
    const swapped = swapTiles(tiles, 0, 1);
    const expected = [...board];
    [expected[0], expected[1]] = [expected[1], expected[0]];
    expect(boardFromTiles(swapped)).toEqual(expected);
    expect(new Set(swapped.map((t) => t.id)).size).toBe(SIZE * SIZE);
    expect(boardFromTiles(settleTiles(swapTiles(swapped, 0, 1)))).toEqual(board);
  });

  test("etapas da lógica reproduzidas nas peças dão sempre o mesmo tabuleiro", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const rng = seeded(seed);
      const board = makeBoard(rng);
      const next = [...board];
      // força uma combinação para ter cascata
      [0, 1, 2].forEach((i) => { next[i] = 2; });
      const result = resolveCascades(next, rng);
      let tiles = tilesFromBoard(next);
      let gen = 0;
      result.steps.forEach((step) => {
        gen += 1;
        expect(boardFromTiles(tiles)).toEqual(step.before);
        const dying = markDying(tiles, step.cleared, gen);
        const { tiles: dropped } = dropTiles(dying, step.after, gen);
        tiles = dropped.filter((t) => t.st !== "dying");
        expect(boardFromTiles(tiles)).toEqual(step.after);
        expect(tiles).toHaveLength(SIZE * SIZE);
        expect(new Set(tiles.map((t) => posOf(t))).size).toBe(SIZE * SIZE);
      });
      expect(boardFromTiles(tiles)).toEqual(result.board);
    }
  });

  test("arco-íris também fecha com o tabuleiro lógico", () => {
    const rng = seeded(7);
    const board = makeBoard(rng);
    const result = applyRainbow(board, rng);
    let tiles = tilesFromBoard(board);
    result.steps.forEach((step, i) => {
      const dying = markDying(tiles, step.cleared, i + 1);
      tiles = dropTiles(dying, step.after, i + 1).tiles.filter((t) => t.st !== "dying");
      expect(boardFromTiles(tiles)).toEqual(step.after);
    });
    expect(findMatches(boardFromTiles(tiles)).size).toBe(findMatches(result.board).size);
  });

  test("quem não se mexe não cai; quem desce guarda a distância; novas entram por cima", () => {
    const board = striped();
    const tiles = tilesFromBoard(board);
    const after = [...board];
    const dying = markDying(tiles, [SIZE * 7], 1); // some a última casa da coluna 0
    for (let r = 7; r > 0; r--) after[r * SIZE] = board[(r - 1) * SIZE];
    after[0] = 4;
    const { tiles: dropped, maxDrop } = dropTiles(dying, after, 1);
    const live = dropped.filter((t) => t.st !== "dying");
    expect(maxDrop).toBe(1);
    expect(live.filter((t) => t.drop > 0)).toHaveLength(8); // 7 que desceram + 1 nova
    expect(live.filter((t) => t.st === "enter")).toHaveLength(1);
    expect(live.filter((t) => t.c !== 0).every((t) => t.drop === 0)).toBe(true);
  });

  test("retypeTiles troca só os doces (embaralhar)", () => {
    const tiles = tilesFromBoard(striped());
    const other = striped().reverse();
    expect(boardFromTiles(retypeTiles(tiles, other))).toEqual(other);
  });
});

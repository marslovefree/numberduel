import { describe, expect, it } from "vitest";
import { createGame2048, isGameOver, move, spawnTile, type Game2048State } from "./game2048";

describe("createGame2048", () => {
  it("creates a 4×4 grid with two tiles", () => {
    const game = createGame2048("test-1");
    expect(game.grid).toHaveLength(4);
    expect(game.grid[0]).toHaveLength(4);
    const tiles = game.grid.flat().filter((v) => v !== 0);
    expect(tiles).toHaveLength(2);
    tiles.forEach((v) => expect([2, 4]).toContain(v));
    expect(game.score).toBe(0);
    expect(game.won).toBe(false);
    expect(game.over).toBe(false);
  });

  it("is deterministic from same seed", () => {
    const a = createGame2048("same");
    const b = createGame2048("same");
    expect(a.grid).toEqual(b.grid);
  });
});

describe("move", () => {
  it("merges equal tiles to the left", () => {
    const state: Game2048State = {
      grid: [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "left");
    expect(result.moved).toBe(true);
    expect(result.gained).toBe(4);
    expect(result.state.score).toBe(4);
    // First row should have a 4 and then a spawned tile
    const firstRowNonZero = result.state.grid[0]!.filter((v) => v !== 0);
    expect(firstRowNonZero).toContain(4);
  });

  it("does not merge tiles that are already different", () => {
    const state: Game2048State = {
      grid: [
        [2, 4, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "left");
    // Tiles are already compacted left, no movement
    expect(result.moved).toBe(false);
    expect(result.gained).toBe(0);
  });

  it("handles right movement correctly", () => {
    const state: Game2048State = {
      grid: [
        [2, 0, 2, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "right");
    expect(result.moved).toBe(true);
    expect(result.gained).toBe(4);
  });

  it("handles up movement correctly", () => {
    const state: Game2048State = {
      grid: [
        [2, 0, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "up");
    expect(result.moved).toBe(true);
    expect(result.gained).toBe(4);
  });

  it("handles down movement correctly", () => {
    const state: Game2048State = {
      grid: [
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [2, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "down");
    expect(result.moved).toBe(true);
    expect(result.gained).toBe(4);
  });

  it("returns moved=false when no tiles can move", () => {
    const state: Game2048State = {
      grid: [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "left");
    expect(result.moved).toBe(false);
  });

  it("does not double-merge a tile in one move", () => {
    const state: Game2048State = {
      grid: [
        [2, 2, 2, 2],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "left");
    expect(result.moved).toBe(true);
    expect(result.gained).toBe(8); // two merges of 4 each
    // After merge: [4, 4, 0, 0] + spawned tile
    const nonZero = result.state.grid[0]!.filter((v) => v !== 0);
    expect(nonZero).toContain(4);
    expect(nonZero.filter((v) => v === 4)).toHaveLength(2);
  });

  it("detects winning at 2048", () => {
    const state: Game2048State = {
      grid: [
        [1024, 1024, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const result = move(state, "left");
    expect(result.state.won).toBe(true);
  });

  it("is deterministic for the same state and move when no rng is injected", () => {
    const state: Game2048State = {
      grid: [
        [2, 0, 2, 0],
        [4, 0, 4, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 12,
      won: false,
      over: false,
    };

    expect(move(state, "left")).toEqual(move(state, "left"));
  });
});

describe("spawnTile", () => {
  it("adds a tile to an empty cell", () => {
    const state: Game2048State = {
      grid: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const rng = () => 0.5;
    const newState = spawnTile(state, rng);
    const tiles = newState.grid.flat().filter((v) => v !== 0);
    expect(tiles).toHaveLength(1);
    expect([2, 4]).toContain(tiles[0]);
  });

  it("does not add a tile when grid is full", () => {
    const state: Game2048State = {
      grid: [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2],
      ],
      score: 0,
      won: false,
      over: false,
    };
    const newState = spawnTile(state, () => 0.5);
    expect(newState.grid).toEqual(state.grid);
  });
});

describe("isGameOver", () => {
  it("returns true when grid is full with no merges", () => {
    const grid = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    expect(isGameOver(grid)).toBe(true);
  });

  it("returns false when there are empty cells", () => {
    const grid = [
      [2, 0, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    expect(isGameOver(grid)).toBe(false);
  });

  it("returns false when adjacent tiles can merge", () => {
    const grid = [
      [2, 2, 4, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    expect(isGameOver(grid)).toBe(false);
  });
});

/**
 * 2048 engine — classic 4×4 sliding tile puzzle.
 *
 * Move tiles in four directions. Same-valued tiles merge when they collide.
 * Each move spawns a new tile (2 with 90% probability, 4 with 10%).
 * Goal: reach the 2048 tile. Game ends when no moves are possible.
 */

export interface Game2048State {
  grid: number[][]; // 4×4, 0 = empty
  score: number;
  won: boolean;
  over: boolean;
}

export type Direction = "up" | "down" | "left" | "right";

const SIZE = 4;

/** Create a new game with two random tiles. */
export function createGame2048(seed: string): Game2048State {
  const rng = seededRandom(seed);
  let state: Game2048State = {
    grid: Array.from({ length: SIZE }, () => new Array(SIZE).fill(0)),
    score: 0,
    won: false,
    over: false,
  };
  state = spawnTile(state, rng);
  state = spawnTile(state, rng);
  return state;
}

/** Process a move. Returns new state, whether tiles actually moved, and points gained. */
export function move(
  state: Game2048State,
  dir: Direction,
  rng: () => number = seededRandom(`${state.score}-${dir}-${state.grid.flat().join(",")}`)
): { state: Game2048State; moved: boolean; gained: number } {
  if (state.over) return { state, moved: false, gained: 0 };

  const grid = state.grid.map((row) => [...row]);
  let gained = 0;

  // Transform grid so we always slide left, then transform back
  const transformed = transformGrid(grid, dir);
  const result = transformed.map((row) => slideAndMerge(row));
  const newGrid = untransformGrid(result.map((r) => r.row), dir);

  // Collect gained points
  for (const r of result) gained += r.gained;

  // Check if anything moved
  const moved = !gridsEqual(state.grid, newGrid);

  if (!moved) return { state, moved: false, gained: 0 };

  const newGrid2 = newGrid.map((row) => [...row]);
  let newState: Game2048State = {
    grid: newGrid2,
    score: state.score + gained,
    won: state.won || newGrid2.some((row) => row.some((v) => v >= 2048)),
    over: false,
  };

  newState = spawnTile(newState, rng);

  // Check game over
  if (!hasMoves(newState.grid)) {
    newState.over = true;
  }

  return { state: newState, moved: true, gained };
}

/** Spawn a random tile (2 or 4) in an empty cell. */
export function spawnTile(state: Game2048State, rng: () => number): Game2048State {
  const empties: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (state.grid[r]![c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return state;

  const [r, c] = empties[Math.floor(rng() * empties.length)]!;
  const value = rng() < 0.9 ? 2 : 4;
  const grid = state.grid.map((row) => [...row]);
  grid[r]![c] = value;

  return { ...state, grid };
}

/** Check if the game is over (no valid moves). */
export function isGameOver(grid: number[][]): boolean {
  return !hasMoves(grid);
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Slide row to the left and merge equal adjacent tiles. Returns merged row + points gained. */
function slideAndMerge(row: number[]): { row: number[]; gained: number } {
  // Remove zeros (slide)
  const tiles = row.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;

  for (let i = 0; i < tiles.length; i++) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
      const val = tiles[i]! * 2;
      merged.push(val);
      gained += val;
      i++; // skip the merged tile
    } else {
      merged.push(tiles[i]!);
    }
  }

  // Pad with zeros
  while (merged.length < SIZE) merged.push(0);
  return { row: merged, gained };
}

/** Transform grid so that the move direction becomes "left". */
function transformGrid(grid: number[][], dir: Direction): number[][] {
  switch (dir) {
    case "left":
      return grid.map((row) => [...row]);
    case "right":
      return grid.map((row) => [...row].reverse());
    case "up": {
      // Transpose so columns become rows
      const result = Array.from({ length: SIZE }, () => new Array(SIZE).fill(0));
      for (let r = 0; r < SIZE; r++)
        for (let c = 0; c < SIZE; c++) result[c]![r] = grid[r]![c]!;
      return result;
    }
    case "down": {
      // Transpose + reverse
      const transposed = Array.from({ length: SIZE }, () => new Array(SIZE).fill(0));
      for (let r = 0; r < SIZE; r++)
        for (let c = 0; c < SIZE; c++) transposed[c]![r] = grid[r]![c]!;
      return transposed.map((row) => [...row].reverse());
    }
  }
}

/** Reverse the transform to get back to original orientation. */
function untransformGrid(grid: number[][], dir: Direction): number[][] {
  switch (dir) {
    case "left":
      return grid.map((row) => [...row]);
    case "right":
      return grid.map((row) => [...row].reverse());
    case "up": {
      const result = Array.from({ length: SIZE }, () => new Array(SIZE).fill(0));
      for (let r = 0; r < SIZE; r++)
        for (let c = 0; c < SIZE; c++) result[c]![r] = grid[r]![c]!;
      return result;
    }
    case "down": {
      const reversed = grid.map((row) => [...row].reverse());
      const result = Array.from({ length: SIZE }, () => new Array(SIZE).fill(0));
      for (let r = 0; r < SIZE; r++)
        for (let c = 0; c < SIZE; c++) result[c]![r] = reversed[r]![c]!;
      return result;
    }
  }
}

function gridsEqual(a: number[][], b: number[][]): boolean {
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (a[r]![c] !== b[r]![c]) return false;
  return true;
}

function hasMoves(grid: number[][]): boolean {
  // Any empty cell = moves available
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (grid[r]![c] === 0) return true;

  // Check for adjacent equal tiles
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r]![c]!;
      if (c + 1 < SIZE && grid[r]![c + 1] === v) return true;
      if (r + 1 < SIZE && grid[r + 1]![c] === v) return true;
    }
  }
  return false;
}

function seededRandom(seed: string): () => number {
  let hash = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    hash = Math.imul(hash ^ seed.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  return () => {
    hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
    hash ^= hash >>> 16;
    return (hash >>> 0) / 4294967296;
  };
}

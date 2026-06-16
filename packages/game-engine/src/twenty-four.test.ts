import { describe, expect, it } from "vitest";
import {
  checkSolution,
  findAllSolutions,
  generateDailyPuzzle,
  generatePuzzle,
  getHint,
} from "./twenty-four";

describe("findAllSolutions", () => {
  it("finds solutions for 1,2,3,4", () => {
    const solutions = findAllSolutions([1, 2, 3, 4]);
    expect(solutions.length).toBeGreaterThan(0);
    // 1*2*3*4 = 24 should be one
    expect(solutions.some((s) => s.displayExpression.includes("×"))).toBe(true);
  });

  it("finds the classic 3,3,8,8 solution", () => {
    const solutions = findAllSolutions([3, 3, 8, 8]);
    expect(solutions.length).toBeGreaterThan(0);
    // The known solution is 8 / (3 - 8/3) = 24
    expect(solutions.some((s) => s.displayExpression.includes("÷"))).toBe(true);
  });

  it("returns empty for unsolvable 1,1,1,1", () => {
    const solutions = findAllSolutions([1, 1, 1, 1]);
    expect(solutions).toHaveLength(0);
  });

  it("finds many solutions for 4,4,4,4", () => {
    // 4+4+4+4 is not 24, but 4*4+4+4 = 24
    const solutions = findAllSolutions([4, 4, 4, 4]);
    expect(solutions.length).toBeGreaterThan(0);
  });
});

describe("checkSolution", () => {
  it("accepts a correct expression", () => {
    const result = checkSolution([1, 2, 3, 4], "1*2*3*4");
    expect(result.ok).toBe(true);
  });

  it("accepts with unicode operators", () => {
    const result = checkSolution([1, 2, 3, 4], "1×2×3×4");
    expect(result.ok).toBe(true);
  });

  it("accepts addition and multiplication mix", () => {
    const result = checkSolution([4, 4, 4, 4], "4*4+4+4");
    expect(result.ok).toBe(true);
  });

  it("rejects when result is not 24", () => {
    const result = checkSolution([1, 2, 3, 4], "1+2+3+4");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("10");
  });

  it("rejects when not all numbers are used", () => {
    const result = checkSolution([1, 2, 3, 4], "2*3*4");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("four");
  });

  it("rejects wrong numbers", () => {
    const result = checkSolution([1, 2, 3, 4], "5*6-3-3");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("given numbers");
  });

  it("rejects invalid characters", () => {
    const result = checkSolution([1, 2, 3, 4], "1*2*3*4; console.log(1)");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("invalid");
  });
});

describe("generatePuzzle", () => {
  it("generates a solvable puzzle deterministically from seed", () => {
    const puzzle = generatePuzzle("test-seed-1");
    const solutions = findAllSolutions(puzzle.numbers);
    expect(solutions.length).toBeGreaterThan(0);
  });

  it("produces the same puzzle for the same seed", () => {
    const a = generatePuzzle("abc");
    const b = generatePuzzle("abc");
    expect(a.numbers).toEqual(b.numbers);
  });

  it("generates different puzzles for different seeds", () => {
    const seeds = ["seed1", "seed2", "seed3", "seed4", "seed5"];
    const puzzles = seeds.map((s) => generatePuzzle(s).numbers.join(","));
    const unique = new Set(puzzles);
    expect(unique.size).toBeGreaterThan(1);
  });
});

describe("generateDailyPuzzle", () => {
  it("is deterministic by date", () => {
    const a = generateDailyPuzzle("2026-06-14");
    const b = generateDailyPuzzle("2026-06-14");
    expect(a.numbers).toEqual(b.numbers);
  });
});

describe("getHint", () => {
  it("returns a partial hint on first use", () => {
    const puzzle = generatePuzzle("hint-test");
    const hint = getHint(puzzle, 0);
    expect(hint).toBeTruthy();
    expect(hint).toContain("...");
    expect(hint).not.toContain("undefined");
    expect(hint).toMatch(/Try starting with: \(\d+[+−×÷]\d+\) \.\.\./);
  });

  it("returns a full solution on second use", () => {
    const puzzle = generatePuzzle("hint-test");
    const hint = getHint(puzzle, 1);
    expect(hint).toBeTruthy();
    expect(hint).toContain("solution");
  });
});

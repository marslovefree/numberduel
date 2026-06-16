/**
 * 24 Game engine.
 *
 * Given four numbers, the player uses +, −, ×, ÷ and parentheses
 * to build an expression equal to 24. Every number must be used exactly once.
 */

export type Operator = "+" | "-" | "*";

export interface TwentyFourPuzzle {
  numbers: [number, number, number, number];
  difficulty: "easy" | "medium" | "hard";
  seed: string;
}

export interface TwentyFourSolution {
  expression: string;
  displayExpression: string;
}

export interface TwentyFourState {
  puzzle: TwentyFourPuzzle;
  status: "playing" | "solved" | "given-up";
  attempts: number;
  hintsUsed: number;
  startedAt: number;
}

const TARGET = 24;
const EPSILON = 1e-9;

/** Generate a puzzle from a seed string (deterministic). */
export function generatePuzzle(seed: string): TwentyFourPuzzle {
  const random = seededRandom(seed);
  const maxAttempts = 500;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const numbers = [
      1 + Math.floor(random() * 9),
      1 + Math.floor(random() * 9),
      1 + Math.floor(random() * 9),
      1 + Math.floor(random() * 9),
    ] as [number, number, number, number];

    const solutions = findAllSolutions(numbers);

    if (solutions.length === 0) {
      continue;
    }

    const difficulty = classifyDifficulty(solutions, numbers);

    // Reject "trivially easy" puzzles (too many solutions) only 50% of the time
    // to keep some easy ones.
    if (difficulty === "easy" && random() < 0.3) {
      continue;
    }

    return { numbers, difficulty, seed };
  }

  // Fallback: a known-good puzzle
  return { numbers: [3, 3, 8, 8], difficulty: "hard", seed };
}

/** Generate a daily puzzle from a date string like "2026-06-14". */
export function generateDailyPuzzle(dateKey: string): TwentyFourPuzzle {
  return generatePuzzle(`daily-${dateKey}`);
}

/**
 * Recursively find all solutions for four numbers.
 * Returns a de-duplicated list of expressions.
 */
export function findAllSolutions(numbers: [number, number, number, number]): TwentyFourSolution[] {
  const results: Map<string, TwentyFourSolution> = new Map();
  const items: Array<{ value: number; expr: string; display: string }> = numbers.map((n) => ({
    value: n,
    expr: `${n}`,
    display: `${n}`,
  }));

  solve(items, results);
  return Array.from(results.values());
}

/** Check whether a user-built expression is valid and equals 24. */
export function checkSolution(
  numbers: [number, number, number, number],
  expression: string
): { ok: boolean; value?: number; reason?: string } {
  // Sanitize
  const cleaned = expression.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");

  // Only allow digits, operators, parens, decimal point
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) {
    return { ok: false, reason: "Expression contains invalid characters." };
  }

  // Extract all numbers from the expression
  const extractedNumbers = cleaned.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];

  // Must use exactly the given numbers (order doesn't matter, each exactly once)
  const sortedGiven = [...numbers].sort((a, b) => a - b);
  const sortedExtracted = [...extractedNumbers].sort((a, b) => a - b);

  if (sortedExtracted.length !== 4) {
    return { ok: false, reason: "You must use all four numbers exactly once." };
  }

  for (let i = 0; i < 4; i += 1) {
    if (sortedGiven[i] !== sortedExtracted[i]) {
      return { ok: false, reason: "You must use the given numbers exactly once each." };
    }
  }

  // Evaluate safely
  let value: number;
  try {
    value = safeEval(cleaned);
  } catch {
    return { ok: false, reason: "Could not evaluate the expression." };
  }

  if (!isFinite(value)) {
    return { ok: false, reason: "The expression does not produce a finite result." };
  }

  if (Math.abs(value - TARGET) < EPSILON) {
    return { ok: true, value: TARGET };
  }

  return { ok: false, value, reason: `The expression equals ${formatNumber(value)}, not 24.` };
}

/** Get a hint for the puzzle: reveal one solution partially. */
export function getHint(puzzle: TwentyFourPuzzle, hintsUsed: number): string | null {
  const solutions = findAllSolutions(puzzle.numbers);
  if (solutions.length === 0) {
    return null;
  }

  const solution = solutions[Math.min(hintsUsed, solutions.length - 1)]!;
  const display = solution.displayExpression;

  // Progressive hints
  if (hintsUsed === 0) {
    return `Try starting with: ${getOpeningMove(display)} ...`;
  }

  return `One solution: ${display}`;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

type SolveItem = { value: number; expr: string; display: string };

function getOpeningMove(displayExpression: string): string {
  const simpleOperation = displayExpression.match(/\(\d+[+−×÷]\d+\)/);
  return simpleOperation?.[0] ?? displayExpression;
}

function solve(items: SolveItem[], results: Map<string, TwentyFourSolution>): void {
  if (items.length === 1) {
    const item = items[0]!;
    if (Math.abs(item.value - TARGET) < EPSILON) {
      const key = item.expr;
      if (!results.has(key)) {
        results.set(key, {
          expression: item.expr,
          displayExpression: item.display,
        });
      }
    }
    return;
  }

  for (let i = 0; i < items.length; i += 1) {
    for (let j = 0; j < items.length; j += 1) {
      if (i === j) continue;

      const a = items[i]!;
      const b = items[j]!;
      const rest = items.filter((_, idx) => idx !== i && idx !== j);

      const candidates: Array<{ value: number; expr: string; display: string }> = [
        { value: a.value + b.value, expr: `(${a.expr}+${b.expr})`, display: `(${a.display}+${b.display})` },
        { value: a.value - b.value, expr: `(${a.expr}-${b.expr})`, display: `(${a.display}−${b.display})` },
        { value: a.value * b.value, expr: `(${a.expr}*${b.expr})`, display: `(${a.display}×${b.display})` },
      ];

      // Division only if non-zero divisor
      if (Math.abs(b.value) > EPSILON) {
        candidates.push({
          value: a.value / b.value,
          expr: `(${a.expr}/${b.expr})`,
          display: `(${a.display}÷${b.display})`,
        });
      }

      for (const c of candidates) {
        solve([...rest, c], results);
      }
    }
  }
}

function classifyDifficulty(
  solutions: TwentyFourSolution[],
  numbers: [number, number, number, number]
): "easy" | "medium" | "hard" {
  // Hard: requires division producing non-integer intermediate results.
  //       E.g., 3,3,8,8 → 8÷(3−8÷3)=24
  const needsFraction = solutions.every((s) => {
    // Check if any solution can be computed without fractional intermediates
    return !hasIntegerOnlyPath(numbers);
  });

  if (needsFraction) {
    return "hard";
  }

  if (solutions.length >= 6) {
    return "easy";
  }

  return "medium";
}

function hasIntegerOnlyPath(numbers: number[]): boolean {
  const items: SolveItem[] = numbers.map((n) => ({
    value: n,
    expr: `${n}`,
    display: `${n}`,
  }));
  return solveIntegerOnly(items);
}

function solveIntegerOnly(items: SolveItem[]): boolean {
  if (items.length === 1) {
    return Math.abs(items[0]!.value - TARGET) < EPSILON;
  }

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i]!;
      const b = items[j]!;
      const rest = items.filter((_, idx) => idx !== i && idx !== j);

      // Addition, subtraction (both orders), multiplication
      const candidates: number[] = [a.value + b.value, a.value * b.value, a.value - b.value, b.value - a.value];

      // Division only if exact integer result
      if (b.value !== 0 && a.value % b.value === 0) {
        candidates.push(a.value / b.value);
      }
      if (a.value !== 0 && b.value % a.value === 0) {
        candidates.push(b.value / a.value);
      }

      for (const val of candidates) {
        const newItem: SolveItem = { value: val, expr: "", display: "" };
        if (solveIntegerOnly([...rest, newItem])) {
          return true;
        }
      }
    }
  }

  return false;
}

function safeEval(expr: string): number {
  // Only allow: digits, +, -, *, /, (, ), .
  if (!/^[0-9+\-*/().]+$/.test(expr)) {
    throw new Error("Invalid characters in expression");
  }

  // Use Function constructor with strict character validation
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${expr})`)();
}

function formatNumber(n: number): string {
  if (Number.isInteger(n)) {
    return `${n}`;
  }
  return n.toFixed(4).replace(/\.?0+$/, "");
}

function seededRandom(seed: string): () => number {
  let hash = 1779033703 ^ seed.length;

  for (let index = 0; index < seed.length; index += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }

  return () => {
    hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
    hash ^= hash >>> 16;
    return (hash >>> 0) / 4294967296;
  };
}

# Number Duel

A collection of free browser-based math games for kids. No ads, no signup, no download.

**Play:** [numberduel.mathmindpuzzles.com](https://numberduel.mathmindpuzzles.com/)

## Games

- [Number Duel](https://numberduel.mathmindpuzzles.com/games/sum-duel/) — two-player arithmetic strategy (add/subtract/multiply/divide)
- [24 Game](https://numberduel.mathmindpuzzles.com/play/24-game/) — four numbers, reach 24
- [KenKen](https://numberduel.mathmindpuzzles.com/games/kenken/) — Sudoku with arithmetic cages
- [2048](https://numberduel.mathmindpuzzles.com/play/2048/) — tile-merging puzzle
- [Mental Math Sprint](https://numberduel.mathmindpuzzles.com/games/mental-math-test/) — 60-second timed challenge
- [Sudoku for Kids](https://numberduel.mathmindpuzzles.com/games/sudoku-for-kids/) — 4x4 and 6x6
- [Math Memory Match](https://numberduel.mathmindpuzzles.com/games/math-memory-game/) — number recognition for preschoolers

## Open-Source Modules

This repo contains the game engine for two of the seven games:

| Module | Description |
|--------|-------------|
| `twenty-four.ts` | 24 Game puzzle generator and expression solver |
| `game2048.ts` | 2048 tile mechanics, move validation, merge logic |

Both are pure TypeScript with zero runtime dependencies — given a game state and a move, the next state is deterministic.

```bash
# Install
pnpm install

# Run tests
pnpm test
```

The remaining modules (Sum Duel, KenKen, Sudoku, Bot AI, etc.) are private.

## Live Site

The production site runs on Cloudflare Workers with React + TypeScript + Vite.
The full bundle is ~110KB gzipped and loads in under 1 second.

- **Play:** [numberduel.mathmindpuzzles.com](https://numberduel.mathmindpuzzles.com/)
- **All Games:** [numberduel.mathmindpuzzles.com/games/free-online-math-games-for-kids/](https://numberduel.mathmindpuzzles.com/games/free-online-math-games-for-kids/)
- **How to Play:** [numberduel.mathmindpuzzles.com/how-to-play/](https://numberduel.mathmindpuzzles.com/how-to-play/)

## License

MIT

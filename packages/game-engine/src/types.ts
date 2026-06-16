export type PlayerId = "p1" | "p2";

export type CellOwner = PlayerId | null;

export type MatchStatus = "playing" | "won" | "draw";

export type GameMode = "sum-duel" | "product-duel" | "fifteen-duel" | "subtraction-duel" | "division-duel";

export interface PlayerState {
  id: PlayerId;
  nickname: string;
  activeNumber: number;
}

export interface BoardCell {
  id: string;
  row: number;
  col: number;
  value: number;
  owner: CellOwner;
}

export interface GameResult {
  status: MatchStatus;
  winnerId: PlayerId | null;
  winningCellIds: string[];
}

export interface GameState {
  mode: GameMode;
  boardSize: number;
  selectableNumbers: number[];
  players: Record<PlayerId, PlayerState>;
  currentPlayerId: PlayerId;
  cells: BoardCell[];
  moveCount: number;
  passCount: number;
  result: GameResult;
}

export type GameAction =
  | {
      kind: "setActiveNumber";
      playerId: PlayerId;
      value: number;
    }
  | {
      kind: "claimCell";
      playerId: PlayerId;
      cellId: string;
      activeNumber?: number;
    }
  | {
      kind: "pass";
      playerId: PlayerId;
    };

export type GameErrorCode =
  | "match_complete"
  | "not_current_player"
  | "invalid_number"
  | "cell_not_found"
  | "cell_claimed"
  | "illegal_move"
  | "pass_not_allowed";

export interface GameError {
  code: GameErrorCode;
  message: string;
}

export type GameActionResult =
  | {
      ok: true;
      state: GameState;
    }
  | {
      ok: false;
      state: GameState;
      error: GameError;
    };

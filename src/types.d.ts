import type { ReactNode } from "react";

declare global {
  type GameDifficulty = "easy" | "medium" | "hard";
  type GameDifficultyFilter = "all" | GameDifficulty;

  type Game = {
    id: number;
    icon: string;
    title: string;
    desc: string;
    href: string;
    badge: string;
    difficulty: GameDifficulty;
  };

  type GameDetailStat = {
    label: string;
    value: string;
  };

  type GameDetailLayoutProps = {
    title: string;
    kicker: string;
    description: string;
    icon: string;
    badge: string;
    stats: GameDetailStat[];
    children: ReactNode;
  };

  type ProvidersProps = {
    children: ReactNode;
  };

  type GuessHistoryItem = {
    guess: number;
    hint: string;
    correct: boolean;
  };

  type SudokuDifficulty = GameDifficulty;
  type SudokuBoard = number[][];
  type SudokuCell = { row: number; col: number } | null;

  type TicTacToePlayer = "X" | "O";
  type TicTacToeCell = TicTacToePlayer | null;

  type ChessSide = "white" | "black";
  type ChessMove = { row: number; col: number };
  type ChessBoard = string[][];
  type ChessSelection = { row: number; col: number } | null;
}

export {};

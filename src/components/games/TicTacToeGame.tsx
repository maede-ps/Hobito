"use client";

import { useMemo, useState } from "react";

type Player = "X" | "O";
type Cell = Player | null;

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function findWinner(board: Cell[]) {
  for (const [a, b, c] of winPatterns) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  return board.every(Boolean) ? "draw" : null;
}

export default function TicTacToeGame() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const winner = useMemo(() => findWinner(board), [board]);

  const status =
    winner === "X"
      ? "بازیکن ۱ با ❌ برنده شد"
      : winner === "O"
        ? "بازیکن ۲ با ◯ برنده شد"
        : winner === "draw"
          ? "بازی مساوی شد"
          : `نوبت ${currentPlayer === "X" ? "❌ بازیکن ۱" : "◯ بازیکن ۲"}`;

  function handleMove(index: number) {
    if (winner || board[index]) return;

    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    const nextWinner = findWinner(nextBoard);

    setBoard(nextBoard);
    if (nextWinner === "X") setScores((value) => ({ ...value, X: value.X + 1 }));
    if (nextWinner === "O") setScores((value) => ({ ...value, O: value.O + 1 }));
    if (nextWinner === "draw") {
      setScores((value) => ({ ...value, draws: value.draws + 1 }));
    }
    if (!nextWinner) setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
  }

  function resetBoard() {
    setBoard(Array(9).fill(null));
    setCurrentPlayer("X");
  }

  function resetAll() {
    resetBoard();
    setScores({ X: 0, O: 0, draws: 0 });
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
      <div className="rounded-[2rem] border border-blue-300/20 bg-[#0a0e1ccc] p-4 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-6">
        <div className="grid grid-cols-3 gap-3 rounded-[1.6rem] bg-black/30 p-3">
          {board.map((cell, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleMove(index)}
              className="aspect-square rounded-3xl border border-blue-300/20 bg-[linear-gradient(145deg,#12172b,#090d1b)] text-4xl font-black text-blue-50 shadow-lg shadow-black/35 transition hover:-translate-y-0.5 hover:border-blue-300/60 hover:bg-[#1c2440] sm:text-6xl"
              aria-label={`خانه ${index + 1}`}
            >
              {cell === "X" ? "❌" : cell === "O" ? "◯" : ""}
            </button>
          ))}
        </div>
      </div>

      <aside className="rounded-[2rem] border border-white/10 bg-white/[0.055] p-5 backdrop-blur-2xl">
        <div className="rounded-full bg-black/30 px-5 py-3 text-center text-lg font-black text-blue-100">
          {status}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-2xl bg-black/25 p-4 text-center">
            <span className="text-slate-400">❌ بازیکن ۱</span>
            <strong className="mt-1 block text-2xl">{scores.X}</strong>
          </div>
          <div className="rounded-2xl bg-black/25 p-4 text-center">
            <span className="text-slate-400">◯ بازیکن ۲</span>
            <strong className="mt-1 block text-2xl">{scores.O}</strong>
          </div>
          <div className="rounded-2xl bg-black/25 p-4 text-center">
            <span className="text-slate-400">مساوی</span>
            <strong className="mt-1 block text-2xl">{scores.draws}</strong>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={resetBoard}
            className="rounded-full bg-blue-600 px-5 py-3 font-bold transition hover:bg-blue-500"
          >
            شروع مجدد
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-full bg-fuchsia-800 px-5 py-3 font-bold transition hover:bg-fuchsia-700"
          >
            ریست امتیازها
          </button>
        </div>
      </aside>
    </section>
  );
}

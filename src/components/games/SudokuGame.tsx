"use client";

import { useMemo, useState } from "react";

type Difficulty = "easy" | "medium" | "hard";
type Board = number[][];
type Cell = { row: number; col: number } | null;

const puzzles: Record<Difficulty, Board> = {
  easy: [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9],
  ],
  medium: [
    [0, 0, 4, 0, 5, 0, 0, 0, 0],
    [9, 0, 0, 7, 3, 4, 6, 0, 0],
    [0, 0, 3, 0, 2, 1, 0, 4, 9],
    [0, 3, 5, 0, 9, 0, 4, 8, 0],
    [6, 0, 0, 5, 0, 2, 0, 0, 7],
    [0, 7, 9, 0, 4, 0, 1, 6, 0],
    [4, 9, 0, 6, 1, 0, 7, 0, 0],
    [0, 0, 7, 9, 8, 3, 0, 0, 1],
    [0, 0, 0, 0, 7, 0, 3, 0, 0],
  ],
  hard: [
    [0, 0, 0, 6, 0, 2, 0, 0, 5],
    [0, 0, 7, 0, 0, 0, 0, 3, 4],
    [2, 0, 0, 0, 9, 0, 1, 0, 0],
    [0, 4, 0, 5, 0, 0, 0, 7, 0],
    [0, 0, 9, 0, 2, 0, 6, 0, 0],
    [0, 1, 0, 0, 0, 7, 0, 9, 0],
    [0, 0, 8, 0, 3, 0, 0, 0, 1],
    [7, 9, 0, 0, 0, 0, 2, 0, 0],
    [5, 0, 0, 9, 0, 6, 0, 0, 0],
  ],
};

const difficultyLabels: Record<Difficulty, string> = {
  easy: "آسان",
  medium: "متوسط",
  hard: "سخت",
};

function copyBoard(board: Board) {
  return board.map((row) => [...row]);
}

function isValid(board: Board, row: number, col: number, num: number) {
  for (let index = 0; index < 9; index++) {
    if (board[row][index] === num) return false;
    if (board[index][col] === num) return false;

    const boxRow = 3 * Math.floor(row / 3) + Math.floor(index / 3);
    const boxCol = 3 * Math.floor(col / 3) + (index % 3);
    if (board[boxRow][boxCol] === num) return false;
  }

  return true;
}

function solveSudoku(board: Board) {
  const solved = copyBoard(board);

  function solve() {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (solved[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(solved, row, col, num)) {
              solved[row][col] = num;
              if (solve()) return true;
              solved[row][col] = 0;
            }
          }

          return false;
        }
      }
    }

    return true;
  }

  solve();
  return solved;
}

function makeGiven(board: Board) {
  return board.map((row) => row.map((value) => value !== 0));
}

export default function SudokuGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [board, setBoard] = useState(() => copyBoard(puzzles.medium));
  const [selectedCell, setSelectedCell] = useState<Cell>(null);
  const [status, setStatus] = useState(
    "حالت متوسط - خانه‌های زرد قابل تغییر نیستند.",
  );
  const solution = useMemo(() => solveSudoku(puzzles[difficulty]), [difficulty]);
  const given = useMemo(() => makeGiven(puzzles[difficulty]), [difficulty]);

  function loadPuzzle(nextDifficulty: Difficulty) {
    setDifficulty(nextDifficulty);
    setBoard(copyBoard(puzzles[nextDifficulty]));
    setSelectedCell(null);
    setStatus(`حالت ${difficultyLabels[nextDifficulty]} - خانه‌های زرد قابل تغییر نیستند.`);
  }

  function selectCell(row: number, col: number) {
    if (given[row][col]) return;
    setSelectedCell({ row, col });
  }

  function checkWin(nextBoard: Board) {
    const isComplete = nextBoard.every((row, rowIndex) =>
      row.every((value, colIndex) => value === solution[rowIndex][colIndex]),
    );
    setStatus(isComplete ? "تبریک! سودوکو رو حل کردی!" : "ادامه بده ...");
  }

  function setNumber(num: number) {
    if (!selectedCell) {
      setStatus("اول یک خانه خالی رو انتخاب کن!");
      return;
    }

    const { row, col } = selectedCell;
    if (given[row][col]) return;

    const nextBoard = copyBoard(board);
    nextBoard[row][col] = num;
    setBoard(nextBoard);
    checkWin(nextBoard);
  }

  function eraseCell() {
    if (!selectedCell) return;

    const { row, col } = selectedCell;
    if (given[row][col]) return;

    const nextBoard = copyBoard(board);
    nextBoard[row][col] = 0;
    setBoard(nextBoard);
    checkWin(nextBoard);
  }

  return (
    <section className="mx-auto w-full max-w-2xl rounded-[2rem] border border-[#3a5280] bg-[#0a0e1ccc] p-5 shadow-2xl shadow-black/45 backdrop-blur-2xl sm:p-7">
      <h2 className="text-center text-3xl font-black text-transparent [background:linear-gradient(135deg,#eef4ff,#b8ceff)] [-webkit-background-clip:text] [background-clip:text]">
        🧩 سودوکو · مینیمال
      </h2>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {(["easy", "medium", "hard"] as Difficulty[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => loadPuzzle(item)}
            className={`rounded-full px-4 py-2 text-sm font-bold text-white transition ${
              difficulty === item
                ? "bg-[#5f3f8a] shadow-lg shadow-violet-500/30"
                : "bg-[#1f2a44] hover:bg-[#314063]"
            }`}
          >
            {item === "easy" ? "🍃" : item === "medium" ? "⚡" : "🔥"}{" "}
            {difficultyLabels[item]}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-9 overflow-hidden rounded-2xl border-2 border-[#4a6388] bg-black/25">
        {board.map((row, rowIndex) =>
          row.map((value, colIndex) => {
            const isGiven = given[rowIndex][colIndex];
            const isSelected =
              selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            const boxBorderRight = colIndex === 2 || colIndex === 5;
            const boxBorderBottom = rowIndex === 2 || rowIndex === 5;

            return (
              <button
                key={`${rowIndex}-${colIndex}`}
                type="button"
                onClick={() => selectCell(rowIndex, colIndex)}
                className={`aspect-square min-h-8 border border-[#2a3a60] text-base font-semibold transition sm:text-2xl ${
                  isGiven
                    ? "bg-[#1a2340] text-[#ffd966]"
                    : "bg-[#0f1322] text-blue-50 hover:bg-[#263a60]"
                } ${isSelected ? "bg-[#3a5f8e] ring-2 ring-inset ring-yellow-300" : ""}`}
                style={{
                  borderRightWidth: boxBorderRight ? 3 : 1,
                  borderBottomWidth: boxBorderBottom ? 3 : 1,
                }}
                aria-label={`خانه ${rowIndex + 1}-${colIndex + 1}`}
              >
                {value === 0 ? "" : value}
              </button>
            );
          }),
        )}
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2">
        {Array.from({ length: 9 }, (_, index) => index + 1).map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => setNumber(num)}
            className="rounded-2xl bg-[#1e2a44] p-3 text-lg font-black text-white transition hover:bg-[#3f5688] sm:text-xl"
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={eraseCell}
          className="col-span-2 rounded-2xl bg-[#5a2a3e] p-3 text-sm font-black text-white transition hover:bg-[#70354d] sm:text-base"
        >
          🗑️ پاک کن
        </button>
      </div>

      <div className="mt-5 rounded-full bg-[#03060e80] px-4 py-3 text-center text-sm leading-6 text-slate-200">
        {status}
      </div>

      <button
        type="button"
        onClick={() => loadPuzzle(difficulty)}
        className="mt-4 w-full rounded-full bg-[#2c4570] px-5 py-3 font-bold text-white transition hover:bg-[#4f71a5]"
      >
        🔄 بازی جدید
      </button>
    </section>
  );
}

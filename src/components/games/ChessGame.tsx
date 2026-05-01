"use client";

import { useState } from "react";

type Side = "white" | "black";
type Move = { row: number; col: number };
type Board = string[][];
type Selection = { row: number; col: number } | null;

const piecesMap: Record<string, string> = {
  r: "♜",
  n: "♞",
  b: "♝",
  q: "♛",
  k: "♚",
  p: "♟",
  R: "♖",
  N: "♘",
  B: "♗",
  Q: "♕",
  K: "♔",
  P: "♙",
};

const initialBoard: Board = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

function copyBoard(board: Board) {
  return board.map((row) => [...row]);
}

function inside(row: number, col: number) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function isPieceWhite(piece: string) {
  return piece === piece.toUpperCase();
}

function getPawnMoves(row: number, col: number, piece: string, board: Board) {
  const moves: Move[] = [];
  const direction = piece === "P" ? -1 : 1;
  const startRow = piece === "P" ? 6 : 1;
  const forward = row + direction;

  if (inside(forward, col) && board[forward][col] === "") {
    moves.push({ row: forward, col });
    const doubleForward = row + direction * 2;
    if (row === startRow && board[doubleForward][col] === "") {
      moves.push({ row: doubleForward, col });
    }
  }

  for (const dc of [-1, 1]) {
    const targetRow = row + direction;
    const targetCol = col + dc;
    if (!inside(targetRow, targetCol)) continue;
    const target = board[targetRow][targetCol];
    if (target && isPieceWhite(target) !== isPieceWhite(piece)) {
      moves.push({ row: targetRow, col: targetCol });
    }
  }

  return moves;
}

function getKnightMoves(row: number, col: number, piece: string, board: Board) {
  const offsets = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  return offsets.reduce<Move[]>((moves, [dr, dc]) => {
    const targetRow = row + dr;
    const targetCol = col + dc;
    if (!inside(targetRow, targetCol)) return moves;
    const target = board[targetRow][targetCol];
    if (!target || isPieceWhite(target) !== isPieceWhite(piece)) {
      moves.push({ row: targetRow, col: targetCol });
    }
    return moves;
  }, []);
}

function getLineMoves(
  row: number,
  col: number,
  piece: string,
  board: Board,
  directions: number[][],
) {
  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    for (let step = 1; step <= 7; step += 1) {
      const targetRow = row + dr * step;
      const targetCol = col + dc * step;
      if (!inside(targetRow, targetCol)) break;
      const target = board[targetRow][targetCol];
      if (!target) {
        moves.push({ row: targetRow, col: targetCol });
      } else {
        if (isPieceWhite(target) !== isPieceWhite(piece)) {
          moves.push({ row: targetRow, col: targetCol });
        }
        break;
      }
    }
  }

  return moves;
}

function getKingMoves(row: number, col: number, piece: string, board: Board) {
  const moves: Move[] = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const targetRow = row + dr;
      const targetCol = col + dc;
      if (!inside(targetRow, targetCol)) continue;
      const target = board[targetRow][targetCol];
      if (!target || isPieceWhite(target) !== isPieceWhite(piece)) {
        moves.push({ row: targetRow, col: targetCol });
      }
    }
  }
  return moves;
}

function getPieceMoves(row: number, col: number, piece: string, board: Board) {
  const lower = piece.toLowerCase();
  if (lower === "p") return getPawnMoves(row, col, piece, board);
  if (lower === "n") return getKnightMoves(row, col, piece, board);
  if (lower === "b") {
    return getLineMoves(row, col, piece, board, [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]);
  }
  if (lower === "r") {
    return getLineMoves(row, col, piece, board, [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]);
  }
  if (lower === "q") {
    return getLineMoves(row, col, piece, board, [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]);
  }
  if (lower === "k") return getKingMoves(row, col, piece, board);
  return [];
}

function findKing(board: Board, sideWhite: boolean) {
  const king = sideWhite ? "K" : "k";
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      if (board[row][col] === king) return { row, col };
    }
  }
  return null;
}

function isSquareAttacked(board: Board, row: number, col: number, byWhite: boolean) {
  for (let pieceRow = 0; pieceRow < 8; pieceRow += 1) {
    for (let pieceCol = 0; pieceCol < 8; pieceCol += 1) {
      const piece = board[pieceRow][pieceCol];
      if (piece && isPieceWhite(piece) === byWhite) {
        if (getPieceMoves(pieceRow, pieceCol, piece, board).some((move) => move.row === row && move.col === col)) {
          return true;
        }
      }
    }
  }
  return false;
}

function isKingSafeAfterMove(
  board: Board,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  sideWhite: boolean,
) {
  const nextBoard = copyBoard(board);
  nextBoard[toRow][toCol] = nextBoard[fromRow][fromCol];
  nextBoard[fromRow][fromCol] = "";
  const king = findKing(nextBoard, sideWhite);
  return king ? !isSquareAttacked(nextBoard, king.row, king.col, !sideWhite) : true;
}

function getValidMovesForPieceAt(row: number, col: number, board: Board, side: Side) {
  const piece = board[row][col];
  if (!piece || isPieceWhite(piece) !== (side === "white")) return [];

  return getPieceMoves(row, col, piece, board).filter((move) =>
    isKingSafeAfterMove(board, row, col, move.row, move.col, side === "white"),
  );
}

function getAllValidMoves(board: Board, side: Side) {
  const moves: { from: Move; to: Move }[] = [];

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      for (const move of getValidMovesForPieceAt(row, col, board, side)) {
        moves.push({ from: { row, col }, to: move });
      }
    }
  }

  return moves;
}

function movePiece(board: Board, from: Move, to: Move) {
  const nextBoard = copyBoard(board);
  nextBoard[to.row][to.col] = nextBoard[from.row][from.col];
  nextBoard[from.row][from.col] = "";

  if (nextBoard[to.row][to.col] === "P" && to.row === 0) nextBoard[to.row][to.col] = "Q";
  if (nextBoard[to.row][to.col] === "p" && to.row === 7) nextBoard[to.row][to.col] = "q";

  return nextBoard;
}

function getStatus(board: Board, side: Side) {
  const moves = getAllValidMoves(board, side);
  if (moves.length > 0) {
    return { gameOver: false, text: `نوبت: ${side === "white" ? "سفید ♔" : "سیاه ♚"}` };
  }

  const king = findKing(board, side === "white");
  if (king && isSquareAttacked(board, king.row, king.col, side !== "white")) {
    return {
      gameOver: true,
      text: `برنده: ${side === "white" ? "سیاه" : "سفید"}؛ کیش و مات`,
    };
  }

  return { gameOver: true, text: "پات؛ بازی مساوی شد" };
}

export default function ChessGame() {
  const [board, setBoard] = useState<Board>(() => copyBoard(initialBoard));
  const [turn, setTurn] = useState<Side>("white");
  const [selected, setSelected] = useState<Selection>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [status, setStatus] = useState("نوبت: سفید ♔");
  const [gameOver, setGameOver] = useState(false);

  function resetGame() {
    setBoard(copyBoard(initialBoard));
    setTurn("white");
    setSelected(null);
    setValidMoves([]);
    setStatus("نوبت: سفید ♔");
    setGameOver(false);
  }

  function runComputerMove(nextBoard: Board) {
    window.setTimeout(() => {
      const moves = getAllValidMoves(nextBoard, "black");
      if (moves.length === 0) {
        const finalStatus = getStatus(nextBoard, "black");
        setStatus(finalStatus.text);
        setGameOver(finalStatus.gameOver);
        return;
      }

      const randomMove = moves[Math.floor(Math.random() * moves.length)];
      const boardAfterAi = movePiece(nextBoard, randomMove.from, randomMove.to);
      const whiteStatus = getStatus(boardAfterAi, "white");
      setBoard(boardAfterAi);
      setTurn("white");
      setStatus(whiteStatus.text);
      setGameOver(whiteStatus.gameOver);
    }, 280);
  }

  function handleSquareClick(row: number, col: number) {
    if (gameOver || turn === "black") return;

    const piece = board[row][col];
    if (!selected) {
      if (piece && isPieceWhite(piece)) {
        setSelected({ row, col });
        setValidMoves(getValidMovesForPieceAt(row, col, board, "white"));
      }
      return;
    }

    const targetIsValid = validMoves.some((move) => move.row === row && move.col === col);
    if (!targetIsValid) {
      if (piece && isPieceWhite(piece)) {
        setSelected({ row, col });
        setValidMoves(getValidMovesForPieceAt(row, col, board, "white"));
      } else {
        setSelected(null);
        setValidMoves([]);
      }
      return;
    }

    const boardAfterUser = movePiece(board, selected, { row, col });
    const blackStatus = getStatus(boardAfterUser, "black");
    setBoard(boardAfterUser);
    setSelected(null);
    setValidMoves([]);
    setStatus(blackStatus.text);
    setTurn("black");
    setGameOver(blackStatus.gameOver);

    if (!blackStatus.gameOver) runComputerMove(boardAfterUser);
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[minmax(0,660px)_1fr]">
      <div className="rounded-[2rem] border border-amber-200/30 bg-[#211a13]/70 p-3 shadow-2xl shadow-black/45 backdrop-blur-2xl sm:p-5">
        <div className="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-2xl border-4 border-[#3a2c1f] bg-[#deb887]">
          {board.map((row, rowIndex) =>
            row.map((piece, colIndex) => {
              const light = (rowIndex + colIndex) % 2 === 0;
              const isSelected = selected?.row === rowIndex && selected.col === colIndex;
              const isValid = validMoves.some(
                (move) => move.row === rowIndex && move.col === colIndex,
              );

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  type="button"
                  onClick={() => handleSquareClick(rowIndex, colIndex)}
                  className={[
                    "relative flex items-center justify-center text-[clamp(1.75rem,7vw,4.3rem)] font-bold transition",
                    light ? "bg-[#f0d9b5]" : "bg-[#b58863]",
                    isSelected ? "!bg-[#b7d968] shadow-[inset_0_0_0_3px_gold]" : "",
                    isValid ? "!bg-[#a2d45e]" : "",
                  ].join(" ")}
                  aria-label={`خانه ${rowIndex + 1}-${colIndex + 1}`}
                >
                  <span className="drop-shadow-md">{piece ? piecesMap[piece] : ""}</span>
                  {isValid && !piece && (
                    <span className="absolute h-3 w-3 rounded-full bg-[#1f3b1a]/70 sm:h-4 sm:w-4" />
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>

      <aside className="rounded-[2rem] border border-white/10 bg-white/[0.055] p-5 backdrop-blur-2xl">
        <div className="rounded-full bg-black/35 px-5 py-3 text-center text-lg font-black text-amber-100">
          {status}
        </div>
        <div className="mt-5 grid gap-3 text-sm leading-7 text-slate-300">
          <div className="rounded-2xl bg-black/25 p-4">
            سفید با شماست. روی مهره کلیک کنید و از خانه‌های روشن‌شده حرکت را انتخاب کنید.
          </div>
          <div className="rounded-2xl bg-black/25 p-4">
            سیاه پس از حرکت شما از میان حرکت‌های قانونی یک پاسخ تصادفی انتخاب می‌کند.
          </div>
          <div className="rounded-2xl bg-black/25 p-4">
            ترفیع پیاده به وزیر فعال است؛ قلعه و آن‌پاسان در این نسخه ساده نشده‌اند.
          </div>
        </div>
        <button
          type="button"
          onClick={resetGame}
          className="mt-5 w-full rounded-full bg-amber-600 px-5 py-3 font-black text-[#211a13] transition hover:bg-amber-400"
        >
          بازی جدید
        </button>
      </aside>
    </section>
  );
}

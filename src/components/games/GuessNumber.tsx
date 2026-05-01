"use client";

import { FormEvent, useEffect, useState } from "react";

type HistoryItem = {
  guess: number;
  hint: string;
  correct: boolean;
};

function makeSecretNumber() {
  return Math.floor(Math.random() * 100) + 1;
}

export default function GuessNumber() {
  const [secretNumber, setSecretNumber] = useState(makeSecretNumber);
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [minLimit, setMinLimit] = useState(1);
  const [maxLimit, setMaxLimit] = useState(100);
  const [message, setMessage] = useState("یک عدد بین ۱ تا ۱۰۰ حدس بزن!");
  const [messageColor, setMessageColor] = useState("#5f8bff");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedScore = window.localStorage.getItem("guessBest");
      if (storedScore) setBestScore(Number(storedScore));
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function startNewGame() {
    setSecretNumber(makeSecretNumber());
    setGuess("");
    setAttempts(0);
    setGameOver(false);
    setMinLimit(1);
    setMaxLimit(100);
    setMessage("بازی جدید! یک عدد حدس بزن.");
    setMessageColor("#5f8bff");
    setHistory([]);
  }

  function submitGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (gameOver) {
      setMessage("بازی تموم شده! دکمه بازی نو رو بزن.");
      return;
    }

    const numericGuess = Number(guess);
    if (!Number.isInteger(numericGuess) || numericGuess < 1 || numericGuess > 100) {
      setMessage("لطفاً یک عدد معتبر بین ۱ تا ۱۰۰ وارد کن!");
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (numericGuess === secretNumber) {
      const isRecord = bestScore === null || nextAttempts < bestScore;
      setGameOver(true);
      setMessageColor("#6fcf97");
      setMessage(
        `درست حدس زدی! عدد ${secretNumber} بود. تو ${nextAttempts} تلاش پیدا کردی.${
          isRecord ? " رکورد جدید!" : ""
        }`,
      );
      setHistory((current) => [
        ...current,
        { guess: numericGuess, hint: "درست", correct: true },
      ]);

      if (isRecord) {
        setBestScore(nextAttempts);
        window.localStorage.setItem("guessBest", String(nextAttempts));
      }
    } else if (numericGuess < secretNumber) {
      setMessage(`عدد ${numericGuess} کوچیک‌تر از عدد مخفی است. بیشتر بگو!`);
      setMinLimit((current) => Math.max(current, numericGuess + 1));
      setHistory((current) => [
        ...current,
        { guess: numericGuess, hint: "بیشتر", correct: false },
      ]);
    } else {
      setMessage(`عدد ${numericGuess} بزرگ‌تر از عدد مخفی است. کمتر بگو!`);
      setMaxLimit((current) => Math.min(current, numericGuess - 1));
      setHistory((current) => [
        ...current,
        { guess: numericGuess, hint: "کمتر", correct: false },
      ]);
    }

    setGuess("");
  }

  return (
    <section className="mx-auto w-full max-w-xl rounded-[2rem] border border-blue-300/30 bg-[#0c101cbf] p-5 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8">
      <div className="text-center">
        <h2 className="text-3xl font-black leading-tight text-transparent [background:linear-gradient(145deg,#eef4ff,#bdd4ff)] [-webkit-background-clip:text] [background-clip:text]">
          🔢 حدس عدد مخفی
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          بین ۱ تا ۱۰۰ · هرچه کمتر حدس بزنی، باهوش‌تری!
        </p>
      </div>

      <div className="mt-7 rounded-[1.5rem] border border-[#2c3f66] bg-[#01031070] p-4 text-center text-lg text-blue-50">
        🎯 محدوده: <span>{minLimit}</span> تا <span>{maxLimit}</span>
      </div>

      <div className="mt-4 rounded-[1.5rem] bg-black/30 p-4 text-center text-3xl font-black tracking-normal text-blue-50">
        {gameOver ? `🔓 عدد مخفی: ${secretNumber}` : "❓ ❓ ❓"}
      </div>

      <form onSubmit={submitGuess} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="number"
          min={1}
          max={100}
          value={guess}
          onChange={(event) => setGuess(event.target.value)}
          placeholder="عدد مورد نظر..."
          className="min-w-0 flex-1 rounded-full border border-[#3e5680] bg-[#0a0f1e] px-5 py-4 text-center text-xl text-blue-50 outline-none transition placeholder:text-slate-500 focus:border-blue-300"
        />
        <button
          type="submit"
          className="rounded-full bg-[#2c4570] px-7 py-4 font-bold text-white transition hover:bg-[#4f71a5]"
        >
          حدس بزن
        </button>
      </form>

      <div
        className="mt-5 rounded-[1.5rem] bg-[#03070faa] px-5 py-4 text-center text-sm leading-7 text-slate-100"
        style={{ borderRight: `4px solid ${messageColor}` }}
      >
        {message}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-black/25 px-4 py-3 text-sm text-slate-300">
        <span>
          📊 تعداد حدس‌ها: <strong className="text-blue-100">{attempts}</strong>
        </span>
        <span>
          🎯 بهترین امتیاز:{" "}
          <strong className="text-blue-100">{bestScore ?? "—"}</strong>
        </span>
        <button
          type="button"
          onClick={startNewGame}
          className="rounded-full bg-[#3a2a5a] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#4b3970]"
        >
          🔄 بازی نو
        </button>
      </div>

      <div className="mt-5 max-h-36 overflow-y-auto rounded-[1.25rem] bg-[#05081299] p-4 text-sm">
        <div className="mb-2 text-blue-200">📜 تاریخچه حدس‌ها:</div>
        {history.length === 0 ? (
          <div className="text-slate-500">—</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {history.map((item, index) => (
              <span
                key={`${item.guess}-${index}`}
                className="rounded-full bg-[#0f1424] px-3 py-1 text-slate-200"
              >
                {item.correct ? "✅" : "🔹"} {item.guess} ({item.hint})
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

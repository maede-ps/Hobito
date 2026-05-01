"use client";

import { useMemo, useState } from "react";

const categories = ["اسم", "فامیل", "میوه", "رنگ", "کشور", "شهر"];
const letters = "آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی".split("");

function randomLetter(usedLetters: string[]) {
  const availableLetters = letters.filter((letter) => !usedLetters.includes(letter));
  const pool = availableLetters.length > 0 ? availableLetters : letters;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function NameGame() {
  const [usedLetters, setUsedLetters] = useState<string[]>([]);
  const [currentLetter, setCurrentLetter] = useState(() => randomLetter([]));
  const [words, setWords] = useState<Record<string, string>>({});
  const [totalScore, setTotalScore] = useState(0);
  const roundScore = useMemo(
    () => categories.filter((category) => words[category]?.trim()).length * 10,
    [words],
  );

  function updateWord(category: string, value: string) {
    setWords((current) => ({ ...current, [category]: value }));
  }

  function newLetter() {
    setCurrentLetter(randomLetter(usedLetters));
    setWords({});
  }

  function submitRound() {
    if (roundScore === 0) return;

    setTotalScore((score) => score + roundScore);
    setUsedLetters((current) =>
      current.includes(currentLetter) ? current : [...current, currentLetter],
    );
    const nextUsed = usedLetters.includes(currentLetter)
      ? usedLetters
      : [...usedLetters, currentLetter];
    setCurrentLetter(randomLetter(nextUsed));
    setWords({});
  }

  function resetGame() {
    setUsedLetters([]);
    setTotalScore(0);
    setWords({});
    setCurrentLetter(randomLetter([]));
  }

  return (
    <section className="rounded-[2rem] border border-blue-300/20 bg-[#0a0e1ccc] p-5 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-7">
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-[1.7rem] border border-white/10 bg-black/25 p-5 text-center">
          <div className="text-sm text-slate-400">حرف انتخابی</div>
          <div className="mx-auto mt-4 flex h-28 w-28 items-center justify-center rounded-full border border-blue-300/25 bg-[#1e2a3a] text-6xl font-black text-blue-50 shadow-xl shadow-blue-950/30">
            {currentLetter}
          </div>
          <div className="mt-5 rounded-2xl bg-white/[0.055] p-4">
            <span className="text-sm text-slate-400">امتیاز کل</span>
            <strong className="mt-1 block text-3xl text-blue-100">{totalScore}</strong>
          </div>
          <div className="mt-4 min-h-14 rounded-2xl bg-black/25 p-3 text-xs leading-6 text-slate-300">
            {usedLetters.length > 0
              ? `حروف استفاده شده: ${usedLetters.join("، ")}`
              : "هنوز حرفی ثبت نشده"}
          </div>
        </aside>

        <div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <label
                key={category}
                className="rounded-3xl border border-white/10 bg-black/20 p-4"
              >
                <span className="block border-b border-blue-200/20 pb-2 text-lg font-bold text-blue-100">
                  {category}
                </span>
                <input
                  value={words[category] ?? ""}
                  onChange={(event) => updateWord(category, event.target.value)}
                  placeholder={`کلمه با «${currentLetter}»`}
                  maxLength={30}
                  className="mt-4 w-full rounded-full border border-white/10 bg-[#1e2538] px-4 py-3 text-center text-white outline-none transition placeholder:text-slate-500 focus:border-blue-300"
                />
                <span className="mt-3 block text-xs text-slate-400">
                  امتیاز این دسته: {words[category]?.trim() ? 10 : 0}
                </span>
              </label>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-black/25 p-3">
            <span className="px-3 text-sm text-slate-300">
              امتیاز این دور: <strong className="text-blue-100">{roundScore}</strong>
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={newLetter}
                className="rounded-full bg-fuchsia-800 px-5 py-3 text-sm font-bold transition hover:bg-fuchsia-700"
              >
                حرف جدید
              </button>
              <button
                type="button"
                onClick={submitRound}
                disabled={roundScore === 0}
                className="rounded-full bg-blue-600 px-5 py-3 text-sm font-bold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
              >
                ثبت امتیازات
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="rounded-full bg-slate-700 px-5 py-3 text-sm font-bold transition hover:bg-slate-600"
              >
                بازی جدید
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

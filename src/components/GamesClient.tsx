"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Game } from "../../types";

type Difficulty = "all" | "easy" | "medium" | "hard";

function DifficultyFilter({
  value,
  onChange,
}: {
  value: Difficulty;
  onChange: (value: Difficulty) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as Difficulty)}
      className="px-4 py-3 rounded-full bg-white/5 border border-white/10 text-sm text-white focus:border-blue-500 focus:outline-none"
    >
      <option value="all">همه سختی‌ها</option>
      <option value="easy">آسان</option>
      <option value="medium">متوسط</option>
      <option value="hard">سخت</option>
    </select>
  );
}

export default function GamesClient({ games }: { games: Game[] }) {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("all");

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesQuery = `${game.title} ${game.desc} ${game.badge}`
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchesDifficulty =
        difficulty === "all" ? true : game.difficulty === difficulty;

      return matchesQuery && matchesDifficulty;
    });
  }, [query, games, difficulty]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-black to-slate-900 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            🎮 ۶ بازی چالش‌برانگیز
          </h1>

          <p className="inline-block px-5 py-2 rounded-full bg-white/10 text-slate-300 text-sm">
            بازی های مهیج با سطوح مختلف
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی بازی..."
              className="w-full max-w-md px-5 py-3 rounded-full bg-white/5 border border-white/10 focus:border-blue-500 focus:outline-none text-sm text-white placeholder:text-slate-500 backdrop-blur-md transition"
            />

            <DifficultyFilter value={difficulty} onChange={setDifficulty} />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className="group rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:-translate-y-2 hover:border-blue-400 hover:bg-white/10 transition-all duration-300 shadow-lg"
            >
              <div className="text-5xl mb-4 text-center group-hover:scale-110 transition">
                {game.icon}
              </div>

              <h2 className="text-2xl font-semibold text-center mb-2">
                {game.title}
              </h2>

              <p className="text-slate-400 text-sm text-center min-h-[60px]">
                {game.desc}
              </p>

              <div className="text-center mt-6">
                <Link
                  href={game.href}
                  className="inline-block bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 px-6 py-2 rounded-full text-sm font-medium shadow-md"
                >
                  شروع بازی
                </Link>
              </div>

              <div className="text-center mt-4 flex justify-center gap-2">
                <span className="text-xs bg-black/40 px-3 py-1 rounded-full text-slate-300 border border-white/10">
                  {game.badge}
                </span>
                <span className="text-xs bg-white/5 px-3 py-1 rounded-full text-slate-300 border border-white/10">
                  {game.difficulty}
                </span>
              </div>
            </div>
          ))}
        </div>

        {filteredGames.length === 0 && (
          <div className="text-center mt-16 text-slate-400">
            هیچ بازی‌ای پیدا نشد 😕
          </div>
        )}
      </div>
    </main>
  );
}

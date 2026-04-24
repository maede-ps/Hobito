import Link from "next/link";

type Game = {
  id: number;
  icon: string;
  title: string;
  desc: string;
  href: string;
  badge: string;
};

import { readFile } from "fs/promises";
import path from "path";

type Game = {
  id: number;
  icon: string;
  title: string;
  desc: string;
  href: string;
  badge: string;
};

async function getGames(): Promise<Game[]> {
  const filePath = path.join(process.cwd(), "public", "games.json");
  const file = await readFile(filePath, "utf-8");
  return JSON.parse(file);
}
export default async function GamesPage() {
  const games = await getGames();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-black to-slate-900 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            🎮 ۶ بازی چالش‌برانگیز
          </h1>

          <p className="inline-block px-5 py-2 rounded-full bg-white/10 text-slate-300 text-sm">
            بازی های مهیج با سطوح مختلف
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <div
              key={game.id}
              className="rounded-3xl border border-blue-900 bg-white/5 backdrop-blur-md p-6 hover:-translate-y-1 hover:border-blue-400 transition"
            >
              <div className="text-5xl mb-4 text-center">{game.icon}</div>

              <h2 className="text-2xl font-semibold text-center mb-2">
                {game.title}
              </h2>

              <p className="text-slate-400 text-sm text-center min-h-[60px]">
                {game.desc}
              </p>

              <div className="text-center mt-5">
                <Link
                  href={game.href}
                  className="inline-block bg-blue-700 hover:bg-blue-600 px-5 py-2 rounded-full"
                >
                  شروع
                </Link>
              </div>

              <div className="text-center mt-4">
                <span className="text-xs bg-black/30 px-3 py-1 rounded-full text-slate-300">
                  {game.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

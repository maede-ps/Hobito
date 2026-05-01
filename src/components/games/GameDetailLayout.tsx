import Link from "next/link";
import type { ReactNode } from "react";

type Stat = {
  label: string;
  value: string;
};

type GameDetailLayoutProps = {
  title: string;
  kicker: string;
  description: string;
  icon: string;
  badge: string;
  stats: Stat[];
  children: ReactNode;
};

export default function GameDetailLayout({
  title,
  kicker,
  description,
  icon,
  badge,
  stats,
  children,
}: GameDetailLayoutProps) {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_20%_20%,#162044_0,#060814_34%,#020207_100%)] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="rounded-[2rem] border border-blue-300/15 bg-white/[0.055] p-5 shadow-2xl shadow-black/35 backdrop-blur-2xl sm:p-7">
          <nav className="mb-7 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
            <Link
              href="/games"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-blue-300/50 hover:bg-white/10"
            >
              بازگشت به بازی‌ها
            </Link>
            <span className="rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-blue-100">
              {badge}
            </span>
          </nav>

          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="mb-3 text-sm font-semibold text-blue-200">{kicker}</p>
              <h1 className="text-4xl font-black leading-tight tracking-normal text-transparent [background:linear-gradient(145deg,#f7fbff,#b8ceff)] [-webkit-background-clip:text] [background-clip:text] sm:text-5xl">
                {icon} {title}
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-8 text-slate-300">
                {description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-3xl border border-white/10 bg-black/20 p-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white/[0.055] px-3 py-4 text-center"
                >
                  <div className="text-xs text-slate-400">{stat.label}</div>
                  <div className="mt-1 text-sm font-bold text-blue-100">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { AdModal } from "@/components/AdModal";

export default function HomePage() {
  const [showAdModal, setShowAdModal] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_18%,#182452_0,#060814_36%,#020207_100%)] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative">
          <div className="absolute -right-10 top-8 h-48 w-48 rounded-full border border-blue-200/10" />
          <div className="absolute left-16 top-0 h-24 w-24 rounded-[2rem] border border-cyan-200/10 rotate-12" />

          <p className="mb-5 inline-flex rounded-full border border-blue-200/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-blue-100 backdrop-blur">
            Hobito
          </p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.25] tracking-normal md:text-7xl">
            بازی‌ها و لینک‌های کاربردی در یک جا
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-9 text-slate-300">
            هم بازی کن، هم لینک‌های مفید پیدا کن — با UI دارک و فارسی.
          </p>

          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ["5", "بازی در لیست"],
              ["🔗", "هاب لینک‌ها"],
              ["RTL", "طراحی فارسی"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-3xl border border-white/10 bg-white/[0.055] p-5 backdrop-blur-xl"
              >
                <div className="text-3xl font-black text-blue-100">{value}</div>
                <div className="mt-1 text-sm text-slate-400">{label}</div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setShowAdModal(true)}
            className="mt-6 flex items-center gap-2 rounded-xl border border-blue-400/20 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-200 transition hover:bg-blue-500/20 hover:border-blue-400/40"
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
              />
            </svg>
            همکاری تبلیغاتی
          </button>
        </section>

        <section className="rounded-[2.2rem] border border-blue-200/15 bg-white/[0.07] p-5 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-7 flex flex-col gap-4">
          {/* Games card */}
          <Link
            href="/games"
            className="group flex items-center gap-4 rounded-2xl border border-blue-400/20 bg-blue-500/10 p-5 transition hover:bg-blue-500/20 hover:border-blue-400/40"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-500/20 text-3xl">
              🎮
            </div>
            <div className="flex-1">
              <div className="text-lg font-black">بازیدون</div>
              <div className="text-sm text-slate-400">
                شطرنج، دوز، اسم فامیل، حدس عدد و بیشتر
              </div>
            </div>
            <svg
              className="w-5 h-5 text-blue-400 opacity-60 group-hover:opacity-100 transition"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>

          {/* Links hub card */}
          <Link
            href="/links"
            className="group flex items-center gap-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-5 transition hover:bg-rose-500/20 hover:border-rose-400/40"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-500/20 text-3xl">
              🔗
            </div>
            <div className="flex-1">
              <div className="text-lg font-black">لینکدون</div>
              <div className="text-sm text-slate-400">
                مجموعه لینک‌های کاربردی دسته‌بندی‌شده
              </div>
            </div>
            <svg
              className="w-5 h-5 text-rose-400 opacity-60 group-hover:opacity-100 transition"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
        </section>
      </div>

      {showAdModal && <AdModal onClose={() => setShowAdModal(false)} />}
    </main>
  );
}

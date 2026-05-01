import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_18%,#182452_0,#060814_36%,#020207_100%)] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative">
          <div className="absolute -right-10 top-8 h-48 w-48 rounded-full border border-blue-200/10" />
          <div className="absolute left-16 top-0 h-24 w-24 rounded-[2rem] border border-cyan-200/10 rotate-12" />

          <p className="mb-5 inline-flex rounded-full border border-blue-200/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-blue-100 backdrop-blur">
            Hobito Gamekade
          </p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.25] tracking-normal text-transparent [background:linear-gradient(145deg,#f8fbff,#a9c4ff)] [-webkit-background-clip:text] [background-clip:text] md:text-7xl">
            ورود به بازیدون با حال‌وهوای گیم‌کده
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-9 text-slate-300">
            صفحه ورود برای دسترسی سریع به بازی‌ها، جستجو، فیلتر و صفحات اختصاصی
            شطرنج، دوز و اسم فامیل با UI دارک و فارسی.
          </p>

          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ["۳", "صفحه بازی آماده"],
              ["۶", "بازی در لیست"],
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
        </section>

        <section className="rounded-[2.2rem] border border-blue-200/15 bg-white/[0.07] p-5 text-center shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-7">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-500/15 text-3xl">
              🎮
            </div>
            <h2 className="text-3xl font-black">شروع بازی‌ها</h2>
            <p className="mt-2 text-sm text-slate-400">
              مستقیم وارد لیست بازی‌ها شو و بازی چهارم، حدس عدد، را هم امتحان کن.
            </p>
          </div>

          <Link
            href="/games"
            className="inline-flex rounded-full bg-blue-600 px-8 py-4 text-center text-lg font-black shadow-xl shadow-blue-950/35 transition hover:bg-blue-500"
          >
            رفتن به بازی‌ها
          </Link>
        </section>
      </div>
    </main>
  );
}

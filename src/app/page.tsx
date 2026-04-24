import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black flex items-center justify-center">
      <Link
        href="/games"
        className="px-8 py-4 text-xl rounded-2xl bg-blue-700 hover:bg-blue-600 text-white font-semibold shadow-xl transition"
      >
        🎮 ورود به بازی‌ها
      </Link>
    </main>
  );
}

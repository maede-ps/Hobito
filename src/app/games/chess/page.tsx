import ChessGame from "@/components/games/ChessGame";
import GameDetailLayout from "@/components/games/GameDetailLayout";

export default function ChessPage() {
  return (
    <GameDetailLayout
      title="شطرنج"
      kicker="استراتژی کلاسیک با حریف فرضی"
      description="منطق حرکت مهره‌ها از صفحه شطرنج Gamekade به React منتقل شده؛ سفید با شماست و سیاه با حرکت تصادفی قانونی پاسخ می‌دهد."
      icon="♜♞"
      badge="استراتژیک"
      stats={[
        { label: "صفحه", value: "۸×۸" },
        { label: "حریف", value: "رایانه" },
        { label: "سطح", value: "سخت" },
      ]}
    >
      <ChessGame />
    </GameDetailLayout>
  );
}

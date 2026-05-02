import GameDetailLayout from "@/components/games/GameDetailLayout";
import TicTacToeGame from "@/components/games/TicTacToeGame";

export default function TicTacToePage() {
  return (
    <GameDetailLayout
      title="دوز هوشمند"
      kicker="بازی سریع دو نفره"
      description="نسخه React شده از صفحه دوز Gamekade با صفحه ۳ در ۳، ثبت برد هر بازیکن، شمارش مساوی‌ها و کنترل کامل شروع مجدد."
      icon="❌◯"
      badge="دو بازیکن"
      stats={[
        { label: "بازیکن", value: "۲ نفر" },
        { label: "زمان", value: "۳ دقیقه" },
        { label: "سطح", value: "آسان" },
      ]}
    >
      <TicTacToeGame />
    </GameDetailLayout>
  );
}

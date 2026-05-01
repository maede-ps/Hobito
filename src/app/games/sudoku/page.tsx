import GameDetailLayout from "@/components/games/GameDetailLayout";
import SudokuGame from "@/components/games/SudokuGame";

export default function SudokuPage() {
  return (
    <GameDetailLayout
      title="سودوکو"
      kicker="بازی پنجم Gamekade"
      description="نسخه React شده از سودوکو Gamekade با سه سطح سختی، انتخاب خانه، عددگذار، پاک‌کن و بررسی حل کامل جدول."
      icon="🧩🔢"
      badge="آسان · متوسط · سخت"
      stats={[
        { label: "جدول", value: "۹ در ۹" },
        { label: "سطح‌ها", value: "۳ حالت" },
        { label: "کنترل", value: "عدد و پاک‌کن" },
      ]}
    >
      <SudokuGame />
    </GameDetailLayout>
  );
}

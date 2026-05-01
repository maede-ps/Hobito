import GameDetailLayout from "@/components/games/GameDetailLayout";
import GuessNumber from "@/components/games/GuessNumber";

export default function GuessNumberPage() {
  return (
    <GameDetailLayout
      title="حدس عدد"
      kicker="بازی چهارم Gamekade"
      description="نسخه React شده از حدس عدد Gamekade با عدد مخفی، محدوده داینامیک، تاریخچه حدس‌ها و ذخیره بهترین رکورد."
      icon="🔢🎯"
      badge="معمای اعداد"
      stats={[
        { label: "محدوده", value: "۱ تا ۱۰۰" },
        { label: "هدف", value: "کمترین حدس" },
        { label: "رکورد", value: "ذخیره محلی" },
      ]}
    >
      <GuessNumber />
    </GameDetailLayout>
  );
}

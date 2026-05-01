import GameDetailLayout from "@/components/games/GameDetailLayout";
import NameGame from "@/components/games/NameGame";

export default function NameGamePage() {
  return (
    <GameDetailLayout
      title="اسم فامیل"
      kicker="بازی کلمات فارسی"
      description="همان حس دارک و مینیمال نسخه HTML، این بار با فرم‌های واکنش‌گرا، حروف تصادفی فارسی، امتیازدهی دوری و سابقه حروف استفاده‌شده."
      icon="📖✏️"
      badge="کلمات"
      stats={[
        { label: "دسته", value: "۶ مورد" },
        { label: "امتیاز", value: "۱۰ تایی" },
        { label: "سطح", value: "آسان" },
      ]}
    >
      <NameGame />
    </GameDetailLayout>
  );
}

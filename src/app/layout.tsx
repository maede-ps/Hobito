import "./globals.css";
import type { Metadata } from "next";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Hobito | بازیدون و لینکدون",
  description:
    "Hobito یک وب‌اپلیکیشن مبتنی بر Next.js و React است که از دو بخش بازیدون (لیست و جستجوی بازی‌ها با جزئیات کامل) و لینکدون (مدیریت و دسته‌بندی لینک‌ها) تشکیل شده است.",
  keywords: [
    "Hobito",
    "بازیدون",
    "لینکدون",
    "بازی",
    "Next.js",
    "React",
    "مدیریت لینک",
    "جستجوی بازی",
  ],
  authors: [{ name: "Hobito Team" }],
  creator: "Hobito",
  publisher: "Hobito",
  openGraph: {
    title: "Hobito | بازیدون و لینکدون",
    description:
      "پلتفرم مدیریت بازی‌ها و لینک‌ها شامل جستجو، فیلتر و دسته‌بندی حرفه‌ای",
    siteName: "Hobito",
    locale: "fa_IR",
    type: "website",
  },
  twitter: {
    title: "Hobito | بازیدون و لینکدون",
    description: "اپلیکیشن مدیریت بازی‌ها و لینک‌ها با Next.js و React",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

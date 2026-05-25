"use client";

import { useState } from "react";
import Link from "next/link";

type Tab = "games" | "categories" | "pending" | "contacts" | "users" | "settings";

const TABS: { id: Tab; label: string; icon?: React.ReactNode }[] = [
  { id: "games", label: "بازی‌ها" },
  { id: "categories", label: "دسته‌بندی‌ها" },
  {
    id: "pending",
    label: "پیشنهادها",
  },
  {
    id: "contacts",
    label: "همکاری",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: "users",
    label: "کاربران",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "تنظیمات",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
      </svg>
    ),
  },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("games");

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl" style={{ fontFamily: "Vazir, Tahoma, sans-serif" }}>
      {/* Topbar */}
      <div className="bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-800">Hobito</span>
          <span className="text-gray-200">|</span>
          <Link
            href="/"
            className="text-xs text-gray-400 hover:text-gray-600 transition flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            مشاهده سایت
          </Link>
        </div>
        <button className="text-xs text-gray-400 hover:text-red-500 transition">
          خروج
        </button>
      </div>

      <div className="max-w-5xl mx-auto p-4">
        {/* Role badge */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className="text-[11px] px-2.5 py-1 rounded-full font-medium"
            style={{ background: "#e11d4815", color: "#e11d48" }}
          >
            مدیر کل
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-5 bg-white border border-gray-100 rounded-xl p-1 w-fit flex-wrap">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? "bg-rose-500 text-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content placeholder */}
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <p className="text-sm text-gray-400">
            محتوای بخش &laquo;{TABS.find(t => t.id === activeTab)?.label}&raquo; اینجا نمایش داده می‌شود
          </p>
        </div>
      </div>
    </div>
  );
}

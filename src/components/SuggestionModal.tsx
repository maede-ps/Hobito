"use client";

import { useState } from "react";
import { type LinkCategory } from "@/contexts/LinksContext";

type SuggestionModalProps = {
  categories: LinkCategory[];
  onClose: () => void;
  themeColor: string;
};

export function SuggestionModal({ categories, onClose, themeColor }: SuggestionModalProps) {
  const [form, setForm] = useState({
    title: "",
    url: "",
    description: "",
    suggested_category: "",
    submitter_name: "",
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) {
      setError("عنوان و لینک الزامی است");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError("خطا در ارسال. لطفاً دوباره تلاش کنید");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative rounded-2xl shadow-2xl w-full max-w-md p-6 z-10"
        style={{ background: "var(--surface, #ffffff)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute left-4 top-4 text-lg transition" style={{ color: "var(--text-subtle, #9ca3af)" }}>
          ✕
        </button>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: themeColor + "15", color: themeColor }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-base" style={{ color: "var(--text, #1a1a1a)" }}>پیشنهاد لینک</h2>
            <p className="text-xs" style={{ color: "var(--text-muted, #6b7280)" }}>لینک مفیدی می‌شناسید؟ برای ما بفرستید</p>
          </div>
        </div>

        {done ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#10b98115" }}>
              <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="font-semibold mb-1" style={{ color: "var(--text, #1a1a1a)" }}>پیشنهاد شما ثبت شد!</p>
            <p className="text-xs mb-4" style={{ color: "var(--text-muted, #6b7280)" }}>پس از بررسی توسط تیم ما اضافه خواهد شد</p>
            <button onClick={onClose} className="px-5 py-2 text-white rounded-xl text-sm font-medium transition" style={{ background: themeColor }}>
              بستن
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            {["عنوان سایت *", "آدرس لینک *"].map((label, i) => (
              <div key={label}>
                <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-muted, #6b7280)" }}>{label}</label>
                <input
                  value={i === 0 ? form.title : form.url}
                  onChange={(e) => setForm((current) => i === 0 ? { ...current, title: e.target.value } : { ...current, url: e.target.value })}
                  placeholder={i === 0 ? "مثال: گوگل" : "https://example.com"}
                  dir={i === 1 ? "ltr" : undefined}
                  className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none transition"
                  style={{ background: "var(--surface-3, #f8f9fa)", borderColor: "var(--border, #e5e7eb)", color: "var(--text, #1a1a1a)" }}
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-muted, #6b7280)" }}>دسته‌بندی پیشنهادی</label>
              <select
                value={form.suggested_category}
                onChange={(e) => setForm((current) => ({ ...current, suggested_category: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none"
                style={{ background: "var(--surface-3, #f8f9fa)", borderColor: "var(--border, #e5e7eb)", color: "var(--text, #1a1a1a)" }}
              >
                <option value="">اختیاری</option>
                {categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-muted, #6b7280)" }}>توضیح کوتاه</label>
              <input
                value={form.description}
                onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))}
                placeholder="در صورت تمایل توضیح دهید"
                className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none"
                style={{ background: "var(--surface-3, #f8f9fa)", borderColor: "var(--border, #e5e7eb)", color: "var(--text, #1a1a1a)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "var(--text-muted, #6b7280)" }}>نام شما</label>
              <input
                value={form.submitter_name}
                onChange={(e) => setForm((current) => ({ ...current, submitter_name: e.target.value }))}
                placeholder="اختیاری"
                className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none"
                style={{ background: "var(--surface-3, #f8f9fa)", borderColor: "var(--border, #e5e7eb)", color: "var(--text, #1a1a1a)" }}
              />
            </div>
            {error && <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-white rounded-xl font-medium text-sm transition disabled:opacity-60"
              style={{ background: themeColor }}
            >
              {loading ? "در حال ارسال..." : "ارسال پیشنهاد"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

const THEME = "#3b82f6";

export function AdModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: "", contact: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.contact.trim()) { setError("اطلاعات تماس الزامی است"); return; }
    setLoading(true); setError("");
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative rounded-2xl shadow-2xl w-full max-w-md p-6 z-10"
        style={{ background: "#13131f", border: "1px solid #2c2c3a" }}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute left-4 top-4 text-lg transition hover:text-white"
          style={{ color: "#606078" }}
        >
          ✕
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#3b82f615", color: "#3b82f6" }}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-base text-white">همکاری تبلیغاتی</h2>
            <p className="text-xs" style={{ color: "#a0a0b8" }}>اطلاعات خود را وارد کنید تا با شما تماس بگیریم</p>
          </div>
        </div>

        {done ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#3b82f615" }}>
              <svg className="w-7 h-7" style={{ color: THEME }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="font-semibold mb-1 text-white">درخواست شما ثبت شد!</p>
            <p className="text-xs mb-4" style={{ color: "#a0a0b8" }}>به زودی با شما تماس خواهیم گرفت</p>
            <button
              onClick={onClose}
              className="px-5 py-2 text-white rounded-xl text-sm font-medium"
              style={{ background: THEME }}
            >
              بستن
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "#a0a0b8" }}>نام / نام شرکت</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="اختیاری"
                className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none transition text-white placeholder:text-[#3a3a4a]"
                style={{ background: "#1e1e2e", borderColor: "#2c2c3a" }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "#a0a0b8" }}>
                ایمیل یا شماره تماس <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                value={form.contact}
                onChange={e => setForm(f => ({ ...f, contact: e.target.value }))}
                placeholder="email@example.com یا ۰۹۱۲..."
                dir="ltr"
                className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none transition text-white placeholder:text-[#3a3a4a]"
                style={{ background: "#1e1e2e", borderColor: "#2c2c3a" }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "#a0a0b8" }}>توضیحات</label>
              <textarea
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                placeholder="نوع همکاری و نیاز خود را توضیح دهید..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none transition resize-none text-white placeholder:text-[#3a3a4a]"
                style={{ background: "#1e1e2e", borderColor: "#2c2c3a" }}
              />
            </div>
            {error && <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-white rounded-xl font-medium text-sm transition disabled:opacity-60"
              style={{ background: THEME }}
            >
              {loading ? "در حال ارسال..." : "ارسال درخواست"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

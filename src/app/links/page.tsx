"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { type LinkItem, useLinks } from "@/contexts/LinksContext";
import { AdModal } from "@/components/AdModal";
import { SuggestionModal } from "@/components/SuggestionModal";

const PRIMARY = "#e11d48";

export default function LinksPage() {
  const { categories, loading } = useLinks();
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdModal, setShowAdModal] = useState(false);
  const [showSuggestionModal, setShowSuggestionModal] = useState(false);
  const isSearching = searchQuery.length > 0;

  // Favorites
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favoritesMode, setFavoritesMode] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hobito_favorites");
      if (saved) setFavorites(new Set(JSON.parse(saved) as string[]));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("hobito_favorites", JSON.stringify([...favorites]));
    } catch {}
  }, [favorites]);

  function toggleFavorite(linkId: string) {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(linkId)) next.delete(linkId);
      else next.add(linkId);
      return next;
    });
  }

  const bg = darkMode
    ? "linear-gradient(135deg, #1a0d12 0%, #120d15 50%, #0e0e16 100%)"
    : `linear-gradient(135deg, ${PRIMARY}12 0%, ${PRIMARY}08 50%, #f8fafc 100%)`;
  const surface = darkMode ? "#17171e" : "#ffffff";
  const surface2 = darkMode ? "#101016" : "#f8f9fa";
  const border = darkMode ? "#2c2c3a" : "#e5e7eb";
  const text = darkMode ? "#eeeef5" : "#1a1a1a";
  const textMuted = darkMode ? "#a0a0b8" : "#6b7280";
  const textFaint = darkMode ? "#3a3a4a" : "#d1d5db";
  const divider = darkMode ? "rgba(255,255,255,0.05)" : "#f3f4f6";
  const pageStyle = {
    minHeight: "100vh",
    background: surface2,
    color: text,
    fontFamily: "Vazir, Tahoma, sans-serif",
    direction: "rtl",
    "--surface": surface,
    "--surface-3": darkMode ? "#1e1e2e" : "#f8f9fa",
    "--border": border,
    "--text": text,
    "--text-muted": textMuted,
    "--text-subtle": darkMode ? "#606078" : "#9ca3af",
  } as CSSProperties & Record<string, string>;

  const filteredCategories = categories
    .map((category) => ({
      ...category,
      links: favoritesMode
        ? category.links.filter(l => favorites.has(l.id))
        : isSearching
          ? category.links.filter(
              (link) =>
                link.title.includes(searchQuery) ||
                link.url.toLowerCase().includes(searchQuery.toLowerCase()),
            )
          : category.links,
    }))
    .filter((category) => category.links.length > 0);

  const renderLinkIcon = (link: LinkItem) => {
    const icon = link.icon || link.title.charAt(0);

    if (icon.startsWith("data:")) {
      return (
        <Image
          src={icon}
          alt=""
          width={24}
          height={24}
          className="w-full h-full rounded-sm object-contain"
          unoptimized
        />
      );
    }

    return icon === "🔗" || icon.startsWith("http")
      ? link.title.charAt(0)
      : icon;
  };

  return (
    <div style={pageStyle}>
      {/* Header */}
      <header
        className="relative overflow-hidden border-b"
        style={{ background: bg, borderColor: border }}
      >
        {/* Ambient orbs */}
        <div
          style={{
            position: "absolute",
            top: "-60px",
            right: "10%",
            width: "220px",
            height: "220px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${PRIMARY}40, transparent 70%)`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-40px",
            left: "20%",
            width: "160px",
            height: "160px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${PRIMARY}22, transparent 70%)`,
            pointerEvents: "none",
          }}
        />

        <div className="max-w-[88%] mx-auto px-4 py-4 flex items-center gap-4 flex-wrap relative">
          {/* Logo + Name */}
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              width="38"
              height="38"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="64" height="64" rx="16" fill={PRIMARY} />
              <path
                d="M28 22 L22 22 C16.48 22 12 26.48 12 32 C12 37.52 16.48 42 22 42 L28 42"
                stroke="#fff"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M36 22 L42 22 C47.52 22 52 26.48 52 32 C52 37.52 47.52 42 42 42 L36 42"
                stroke="#fff"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                x1="24"
                y1="32"
                x2="40"
                y2="32"
                stroke="#fff"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <div
                className="font-bold text-base leading-tight"
                style={{ color: text }}
              >
                همیار لینک
              </div>
              <div
                className="text-[10px] leading-tight"
                style={{ color: textMuted }}
              >
                در دوران قطعی اینترنت بین الملل
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <input
              type="text"
              placeholder="جستجو در لینک‌ها..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (favoritesMode) setFavoritesMode(false);
              }}
              className="w-full px-4 py-2.5 pr-10 rounded-xl border text-sm focus:outline-none transition"
              style={{
                background: surface,
                borderColor: isSearching ? PRIMARY + "60" : border,
                color: text,
                boxShadow: isSearching
                  ? `0 0 0 3px ${PRIMARY}18`
                  : "0 1px 4px rgba(0,0,0,0.06)",
              }}
            />
            {isSearching ? (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                style={{ color: textMuted }}
              >
                <svg
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            ) : (
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: textMuted }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            )}
          </div>

          {/* Favorites toggle */}
          <button
            onClick={() => setFavoritesMode(v => !v)}
            className="shrink-0 relative flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer"
            title={favoritesMode ? "نمایش همه لینک‌ها" : "لینک‌های ذخیره‌شده"}
            style={{
              background: favoritesMode
                ? "#ef4444"
                : darkMode ? "rgba(255,255,255,0.07)" : "rgba(239,68,68,0.08)",
              color: favoritesMode ? "#fff" : "#ef4444",
              boxShadow: favoritesMode ? "0 4px 14px #ef444440" : "none",
            }}
          >
            <svg
              className="w-4 h-4 transition-transform"
              fill={favoritesMode || favorites.size > 0 ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ transform: favoritesMode ? "scale(1.15)" : "scale(1)" }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span className="hidden sm:inline text-xs font-bold">
              {favoritesMode ? "علاقه‌مندی‌ها" : favorites.size > 0 ? String(favorites.size) : ""}
            </span>
          </button>

          {/* Dark mode toggle */}
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="shrink-0 cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center transition"
            title={darkMode ? "روشن" : "تاریک"}
            style={{
              background: darkMode
                ? "rgba(255,255,255,0.08)"
                : "rgba(0,0,0,0.06)",
              color: darkMode ? "#fbbf24" : "#6b7280",
            }}
          >
            {darkMode ? (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>

          {/* Suggest button */}
          <button
            onClick={() => setShowSuggestionModal(true)}
            className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 text-white rounded-xl text-sm font-medium transition cursor-pointer hover:opacity-90 active:scale-95"
            style={{
              background: PRIMARY,
              boxShadow: `0 4px 14px ${PRIMARY}40`,
            }}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            پیشنهاد لینک
          </button>
        </div>
      </header>

      <main
        className="max-w-[88%] mx-auto px-4 py-5"
        style={{ minHeight: "calc(100vh - 200px)" }}
      >
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: PRIMARY + "40", borderTopColor: PRIMARY }} />
              <span className="text-xs" style={{ color: textMuted }}>در حال بارگذاری لینک‌ها...</span>
            </div>
          </div>
        ) : favoritesMode && filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: "#ef444415" }}
            >
              <svg className="w-8 h-8" style={{ color: "#ef4444" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-semibold text-sm" style={{ color: text }}>هنوز لینکی ذخیره نشده</p>
              <p className="text-xs mt-1.5 leading-relaxed" style={{ color: textMuted }}>
                روی آیکون ♡ کنار هر لینک کلیک کنید تا اینجا ذخیره بشه
              </p>
            </div>
            <button
              onClick={() => setFavoritesMode(false)}
              className="text-xs px-4 py-2 rounded-xl font-medium transition cursor-pointer"
              style={{ background: "#ef444415", color: "#ef4444" }}
            >
              بازگشت به همه لینک‌ها
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {filteredCategories.map((category) => {
              const cardBg = darkMode ? surface : "#ffffff";
              const cardBorder = darkMode ? category.color + "35" : category.color + "28";
              const cardShadow = darkMode
                ? `0 2px 12px rgba(0,0,0,0.35), inset 0 0 0 1px ${category.color}20`
                : `0 2px 8px ${category.color}10, 0 1px 3px rgba(0,0,0,0.05)`;
              const headerBg = darkMode
                ? `linear-gradient(135deg, ${category.color}22 0%, ${category.color}10 100%)`
                : `linear-gradient(135deg, ${category.color}12 0%, ${category.color}06 100%)`;

              return (
                <div
                  key={category.id}
                  className="rounded-2xl border flex flex-col transition-shadow duration-200"
                  style={{
                    background: cardBg,
                    borderColor: cardBorder,
                    borderTopColor: category.color,
                    borderTopWidth: "2.5px",
                    height: "320px",
                    boxShadow: cardShadow,
                  }}
                >
                  <div
                    className="flex items-center gap-2 px-3 py-2.5 border-b shrink-0 rounded-t-2xl"
                    style={{
                      borderColor: darkMode ? category.color + "25" : category.color + "15",
                      background: headerBg,
                    }}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold"
                      style={{ backgroundColor: category.color + (darkMode ? "30" : "20"), color: category.color }}
                    >
                      {category.icon}
                    </span>
                    <h2 className="text-xs font-bold flex-1" style={{ color: category.color }}>
                      {category.name}
                    </h2>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                      style={{ backgroundColor: category.color + (darkMode ? "30" : "18"), color: category.color }}
                    >
                      {category.links.length}
                    </span>
                  </div>

                  <div className="overflow-y-auto flex-1">
                    {category.links.map((link, index) => {
                      const s = link.socials;
                      const hasSocials = s && (s.Bale || s.Rubika || s.Eitaa);
                      const isFavorited = favorites.has(link.id);
                      return (
                        <div
                          key={link.id}
                          style={{ borderTop: index > 0 ? `1px solid ${divider}` : "none" }}
                        >
                          <div className="flex items-center gap-1 px-3 py-1.5 group">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 flex items-center gap-2 cursor-pointer min-w-0"
                            >
                              <span
                                className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-[10px] font-bold transition-transform duration-200 group-hover:scale-110"
                                style={{ backgroundColor: category.color + (darkMode ? "25" : "12"), color: category.color }}
                              >
                                {renderLinkIcon(link)}
                              </span>
                              <span
                                className="flex-1 text-xs leading-tight group-hover:font-medium transition-all truncate"
                                style={{ color: text }}
                              >
                                {link.title}
                              </span>
                              <svg
                                className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:-translate-x-0.5"
                                style={{ color: category.color }}
                                fill="none" stroke="currentColor" viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                            {/* Favorite button */}
                            <button
                              onClick={() => toggleFavorite(link.id)}
                              className="shrink-0 w-5 h-5 flex items-center justify-center rounded transition-all cursor-pointer"
                              title={isFavorited ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
                              style={{
                                opacity: isFavorited ? 1 : 0,
                                color: isFavorited ? "#ef4444" : textMuted,
                              }}
                              onMouseEnter={e => { if (!isFavorited) (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                              onMouseLeave={e => { if (!isFavorited) (e.currentTarget as HTMLButtonElement).style.opacity = "0"; }}
                            >
                              <svg
                                className="w-3.5 h-3.5 transition-transform"
                                fill={isFavorited ? "currentColor" : "none"}
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                style={{ transform: isFavorited ? "scale(1.1)" : "scale(1)" }}
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                            </button>
                          </div>
                          {hasSocials && (
                            <div className="flex gap-1 px-3 pb-1.5">
                              {s?.Bale && (
                                <a
                                  href={s.Bale}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[9px] font-bold px-1.5 py-0.5 rounded-md transition hover:opacity-80"
                                  style={{ background: darkMode ? "#00c39225" : "#00c39215", color: "#00b386" }}
                                  onClick={e => e.stopPropagation()}
                                >
                                  بله
                                </a>
                              )}
                              {s?.Rubika && (
                                <a
                                  href={s.Rubika}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[9px] font-bold px-1.5 py-0.5 rounded-md transition hover:opacity-80"
                                  style={{ background: darkMode ? "#7c3aed25" : "#7c3aed15", color: "#7c3aed" }}
                                  onClick={e => e.stopPropagation()}
                                >
                                  روبیکا
                                </a>
                              )}
                              {s?.Eitaa && (
                                <a
                                  href={s.Eitaa}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[9px] font-bold px-1.5 py-0.5 rounded-md transition hover:opacity-80"
                                  style={{ background: darkMode ? "#0891b225" : "#0891b215", color: "#0891b2" }}
                                  onClick={e => e.stopPropagation()}
                                >
                                  ایتا
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className="mt-12 border-t"
        style={{ borderColor: border, background: surface }}
      >
        <div className="max-w-[88%] mx-auto px-4 py-10">
          <div className="flex flex-col sm:flex-row gap-8 items-start">
            {/* Brand */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <svg
                  width="38"
                  height="38"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    width="64"
                    height="64"
                    rx="16"
                    fill={darkMode ? "#ffffff" : "#111827"}
                  />
                  <path
                    d="M28 22 L22 22 C16.48 22 12 26.48 12 32 C12 37.52 16.48 42 22 42 L28 42"
                    stroke={darkMode ? "#111827" : "#ffffff"}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M36 22 L42 22 C47.52 22 52 26.48 52 32 C52 37.52 47.52 42 42 42 L36 42"
                    stroke={darkMode ? "#111827" : "#ffffff"}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="24"
                    y1="32"
                    x2="40"
                    y2="32"
                    stroke={darkMode ? "#111827" : "#ffffff"}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
                <div>
                  <div className="font-bold text-sm" style={{ color: text }}>
                    همیار لینک
                  </div>
                  <div className="text-[11px]" style={{ color: textMuted }}>
                    در دوران قطعی اینترنت
                  </div>
                </div>
              </div>
              <p
                className="text-xs leading-relaxed max-w-xs"
                style={{ color: textMuted }}
              >
                مجموعه‌ای از لینک‌های کاربردی برای استفاده در زمان قطعی اینترنت
                و فیلترینگ
              </p>
            </div>

            {/* Quick links */}
            <div className="flex flex-col gap-2">
              <span
                className="text-xs font-bold mb-1"
                style={{ color: textMuted }}
              >
                دسترسی سریع
              </span>
              <button
                onClick={() => setShowSuggestionModal(true)}
                className="flex items-center gap-2 text-xs transition hover:opacity-70 text-right cursor-pointer"
                style={{ color: textMuted }}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                پیشنهاد لینک جدید
              </button>
              <button
                onClick={() => setShowAdModal(true)}
                className="flex items-center gap-2 text-xs transition hover:opacity-70 text-right cursor-pointer"
                style={{ color: textMuted }}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                  />
                </svg>
                همکاری تبلیغاتی
              </button>
              <Link
                href="/"
                className="flex items-center gap-2 text-xs transition hover:opacity-70 text-right"
                style={{ color: textMuted }}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                بازگشت به هوبیتو
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t" style={{ borderColor: border }}>
          <div className="max-w-[88%] mx-auto px-4 py-3 flex items-center justify-between">
            <span className="text-[11px]" style={{ color: textFaint }}>
              © {new Date().getFullYear()} همیار لینک
            </span>
            <a
              href="/admin"
              className="text-[11px] transition hover:opacity-70"
              style={{ color: textFaint }}
            >
              پنل مدیریت
            </a>
          </div>
        </div>
      </footer>

      {showAdModal && <AdModal onClose={() => setShowAdModal(false)} darkMode={darkMode} />}
      {showSuggestionModal && (
        <SuggestionModal
          categories={categories}
          onClose={() => setShowSuggestionModal(false)}
          themeColor={PRIMARY}
        />
      )}
    </div>
  );
}

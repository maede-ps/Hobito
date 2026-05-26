"use client";

import { useState } from "react";
import Link from "next/link";

type Tab = "games" | "categories" | "pending" | "contacts" | "users" | "settings";
type Role = "superadmin" | "link_manager" | "sales_manager";
type AdminUser = {
  id: number;
  username: string;
  role: Role;
};
type CategoryExample = {
  id: string;
  name: string;
  icon: string;
  color: string;
  links: string[];
};

const ROLE_LABELS: Record<Role, string> = {
  superadmin: "مدیر کل",
  link_manager: "مدیر لینک‌ها",
  sales_manager: "مدیر همکاری",
};

const INITIAL_ADMIN_USERS: AdminUser[] = [
  { id: 1, username: "admin", role: "superadmin" },
  { id: 2, username: "links.manager", role: "link_manager" },
  { id: 3, username: "ads.manager", role: "sales_manager" },
];

const CATEGORY_EXAMPLES: CategoryExample[] = [
  {
    id: "music",
    name: "موسیقی",
    icon: "♪",
    color: "#7c3aed",
    links: ["رادیو جوان", "بیپ تونز", "ساندکلاد", "اسپاتیفای", "موزیک‌فا", "نواک", "موسیقی ما"],
  },
  {
    id: "news",
    name: "خبر و رسانه",
    icon: "خ",
    color: "#2563eb",
    links: ["خبر آنلاین", "ایسنا", "آخرین خبر", "تابناک", "ورزش سه"],
  },
  {
    id: "tools",
    name: "ابزار کاربردی",
    icon: "اب",
    color: "#16a34a",
    links: ["ترجمه گوگل", "تقویم", "هواشناسی", "کوتاه‌کننده لینک"],
  },
  {
    id: "education",
    name: "آموزش",
    icon: "آ",
    color: "#f97316",
    links: ["فرادرس", "مکتب‌خونه", "فرادانش"],
  },
];

const PRESET_COLORS = ["#e11d48", "#2563eb", "#7c3aed", "#16a34a", "#f97316", "#0891b2", "#db2777", "#4f46e5"];

const roleColor = (role: Role) => {
  if (role === "superadmin") return "#e11d48";
  if (role === "link_manager") return "#2563eb";
  return "#8b5cf6";
};

const roleAccessText = (role: Role) => {
  if (role === "superadmin") return "همه بخش‌ها";
  if (role === "link_manager") return "لینک‌ها، دسته‌بندی‌ها، پیشنهادها";
  return "همکاری و تبلیغات";
};

const roleDescription = (role: Role) => {
  if (role === "superadmin") return "دسترسی کامل به همه بخش‌ها";
  if (role === "link_manager") return "لینک‌ها، دسته‌بندی‌ها و پیشنهادها";
  return "فقط بخش همکاری و تبلیغات";
};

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
    label: "مدیریت دسترسی",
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
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [userForm, setUserForm] = useState({ username: "", password: "", role: "link_manager" as Role });
  const [userFormMsg, setUserFormMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const openUserForm = (user?: AdminUser) => {
    setEditingUser(user ?? null);
    setUserForm({
      username: user?.username ?? "",
      password: "",
      role: user?.role ?? "link_manager",
    });
    setUserFormMsg(null);
    setShowUserForm(true);
  };

  const saveUser = () => {
    if (!userForm.username.trim() || (!editingUser && !userForm.password.trim())) {
      setUserFormMsg({ type: "error", text: "نام کاربری و رمز عبور الزامی است" });
      return;
    }

    if (editingUser) {
      setAdminUsers((users) => users.map((user) => user.id === editingUser.id ? { ...user, username: userForm.username.trim(), role: userForm.role } : user));
      setUserFormMsg({ type: "ok", text: "تغییرات ذخیره شد" });
      return;
    }

    setAdminUsers((users) => [
      ...users,
      {
        id: Date.now(),
        username: userForm.username.trim(),
        role: userForm.role,
      },
    ]);
    setUserFormMsg({ type: "ok", text: "کاربر جدید اضافه شد" });
    setTimeout(() => setShowUserForm(false), 500);
  };

  const deleteUser = (id: number) => {
    setAdminUsers((users) => users.filter((user) => user.id !== id));
  };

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

        {activeTab === "categories" ? (
          <div>
            <div className="flex justify-between items-center mb-3">
              <div>
                <span className="text-sm font-bold text-gray-700">دسته‌بندی‌ها</span>
                <span className="text-xs text-gray-400 mr-2">نمونه رابط مدیریت دسته‌بندی‌ها</span>
              </div>
              <button
                onClick={() => setShowCategoryForm(true)}
                className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs hover:bg-rose-600 transition"
              >
                + جدید
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {CATEGORY_EXAMPLES.map((category, index) => {
                const previewLinks = category.links.slice(0, 6);
                const hiddenCount = category.links.length - previewLinks.length;

                return (
                  <div
                    key={category.id}
                    className="bg-white rounded-2xl border flex flex-col shadow-sm transition-all select-none"
                    style={{ borderColor: category.color + "30", height: "280px" }}
                  >
                    <div
                      className="flex items-center gap-2 px-3 py-2.5 border-b shrink-0 rounded-t-2xl"
                      style={{ borderColor: category.color + "18", background: `linear-gradient(135deg, ${category.color}0d 0%, ${category.color}06 100%)` }}
                    >
                      <svg className="w-3 h-3 shrink-0" style={{ color: category.color + "80" }} viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="9" cy="6" r="1.5" /><circle cx="15" cy="6" r="1.5" />
                        <circle cx="9" cy="12" r="1.5" /><circle cx="15" cy="12" r="1.5" />
                        <circle cx="9" cy="18" r="1.5" /><circle cx="15" cy="18" r="1.5" />
                      </svg>
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                        style={{ backgroundColor: category.color + "22", color: category.color }}
                      >
                        {category.icon}
                      </span>
                      <h2 className="text-xs font-bold flex-1 truncate" style={{ color: category.color }}>{category.name}</h2>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0"
                        style={{ backgroundColor: category.color + "15", color: category.color }}
                      >
                        {category.links.length.toLocaleString("fa-IR")}
                      </span>
                    </div>

                    <div className="overflow-y-auto flex-1 divide-y divide-gray-50">
                      {previewLinks.map((link) => (
                        <div key={link} className="flex items-center gap-2 px-3 py-1.5">
                          <span
                            className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-[10px] font-bold"
                            style={{ backgroundColor: category.color + "10", color: category.color }}
                          >
                            {link.charAt(0)}
                          </span>
                          <span className="text-[11px] text-gray-600 truncate flex-1">{link}</span>
                        </div>
                      ))}
                      {hiddenCount > 0 && (
                        <div className="px-3 py-1.5 text-[10px] text-gray-400 text-center">
                          +{hiddenCount.toLocaleString("fa-IR")} لینک دیگر
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between px-3 py-2 border-t shrink-0" style={{ borderColor: category.color + "15" }}>
                      <span className="text-[10px] text-gray-300">#{(index + 1).toLocaleString("fa-IR")}</span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setShowCategoryForm(true)}
                          title="ویرایش"
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 transition"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button title="حذف" className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" /><path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === "users" ? (
          <div>
            <div className="flex justify-between items-center mb-4 gap-3">
              <div>
                <span className="text-sm font-bold text-gray-700">مدیریت کاربران</span>
                <span className="text-xs text-gray-400 mr-2">{adminUsers.length.toLocaleString("fa-IR")} کاربر</span>
              </div>
              <button
                onClick={() => openUserForm()}
                className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs hover:bg-rose-600 transition flex items-center gap-1.5"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                کاربر جدید
              </button>
            </div>

            <div className="space-y-2">
              {adminUsers.map((user) => {
                const color = roleColor(user.role);

                return (
                  <div key={user.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm"
                      style={{ background: color + "15", color }}
                    >
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-gray-800" dir="ltr">{user.username}</span>
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ background: color + "15", color }}
                        >
                          {ROLE_LABELS[user.role]}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        دسترسی: {roleAccessText(user.role)}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => openUserForm(user)}
                        title="ویرایش"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteUser(user.id)}
                        title="حذف"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-sm text-gray-400">
              محتوای بخش &laquo;{TABS.find(t => t.id === activeTab)?.label}&raquo; اینجا نمایش داده می‌شود
            </p>
          </div>
        )}
      </div>

      {showCategoryForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowCategoryForm(false)}>
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold mb-4 text-gray-800">دسته‌بندی جدید</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">نام</label>
                <input
                  type="text"
                  defaultValue="موسیقی"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">آیکون</label>
                <button
                  type="button"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm flex items-center gap-2 hover:border-rose-300 transition"
                >
                  <span className="w-6 h-6 flex items-center justify-center text-violet-600 font-bold">♪</span>
                  <span className="text-gray-500 text-xs">آیکون نمونه</span>
                  <span className="mr-auto text-xs text-gray-400">انتخاب ←</span>
                </button>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-2">رنگ</label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className="w-7 h-7 rounded-full transition"
                      style={{ backgroundColor: color, outline: color === "#7c3aed" ? `3px solid ${color}` : "none", outlineOffset: "2px" }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input type="color" defaultValue="#7c3aed" className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 bg-white shrink-0" />
                  <input
                    type="text"
                    defaultValue="#7c3aed"
                    className="w-28 px-3 py-2 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-rose-200"
                    dir="ltr"
                  />
                  <div className="flex-1 h-9 rounded-xl border border-gray-50 flex items-center justify-center text-xs font-medium" style={{ background: "#7c3aed15", color: "#7c3aed" }}>
                    پیش‌نمایش
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">ترتیب نمایش</label>
                <input
                  type="number"
                  defaultValue={1}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition">ذخیره</button>
                <button type="button" onClick={() => setShowCategoryForm(false)} className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition">انصراف</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUserForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowUserForm(false)}>
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold mb-4 text-gray-800">{editingUser ? "ویرایش کاربر" : "کاربر جدید"}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">نام کاربری <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  value={userForm.username}
                  onChange={(e) => setUserForm((form) => ({ ...form, username: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  dir="ltr"
                  placeholder="username"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  رمز عبور {editingUser ? <span className="text-gray-400">(خالی = بدون تغییر)</span> : <span className="text-rose-500">*</span>}
                </label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) => setUserForm((form) => ({ ...form, password: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  placeholder={editingUser ? "خالی = بدون تغییر" : "رمز عبور"}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-2">سطح دسترسی <span className="text-rose-500">*</span></label>
                <div className="space-y-2">
                  {(["superadmin", "link_manager", "sales_manager"] as Role[]).map((role) => {
                    const color = roleColor(role);

                    return (
                      <label
                        key={role}
                        className="flex items-start gap-3 cursor-pointer p-2.5 rounded-xl border transition"
                        style={{ borderColor: userForm.role === role ? color + "50" : "#f3f4f6", background: userForm.role === role ? color + "08" : "transparent" }}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role}
                          checked={userForm.role === role}
                          onChange={() => setUserForm((form) => ({ ...form, role }))}
                          className="mt-0.5 accent-rose-500"
                        />
                        <div>
                          <div className="text-xs font-semibold" style={{ color: userForm.role === role ? color : "#374151" }}>{ROLE_LABELS[role]}</div>
                          <div className="text-[10px] text-gray-400 mt-0.5">{roleDescription(role)}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
              {userFormMsg && (
                <div className={`text-xs px-3 py-2 rounded-lg ${userFormMsg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                  {userFormMsg.text}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button onClick={saveUser} className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition">ذخیره</button>
                <button onClick={() => setShowUserForm(false)} className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition">انصراف</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

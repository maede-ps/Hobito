"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Tab =
  | "links"
  | "categories"
  | "pending"
  | "contacts"
  | "users"
  | "settings";
type Role = "superadmin" | "link_manager" | "sales_manager";
type AdminUser = {
  id: number;
  username: string;
  role: Role;
};
type Toast = {
  id: number;
  type: "ok" | "error" | "info";
  text: string;
};
type ConfirmDialog = {
  title: string;
  text: string;
  actionText: string;
  onConfirm: () => void | Promise<void>;
};
type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at?: string;
  link_count?: number;
};
type CatForm = {
  name: string;
  icon: string;
  color: string;
  sort_order: number;
};
type SocialLinks = { Bale: string; Rubika: string; Eitaa: string };
type PendingLink = {
  id: string;
  title: string;
  url: string;
  suggested_category?: string;
  submitter_name?: string;
  description?: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};
type AdRequest = {
  id: string;
  name?: string;
  contact: string;
  message?: string;
  created_at: string;
};
type LinkItem = {
  id: string;
  title: string;
  url: string;
  category_id: string;
  sort_order: number;
  icon?: string;
  description?: string;
  is_pinned?: number;
  pin_label?: string;
  has_offer?: number;
  offer_text?: string;
  offer_code?: string;
  offer_type?: string;
  socials?: Partial<SocialLinks>;
  created_at?: string;
};
type LinkForm = {
  title: string;
  url: string;
  category_id: string;
  sort_order: number;
  icon: string;
  description: string;
  is_pinned: boolean;
  pin_label: string;
  has_offer: boolean;
  offer_text: string;
  offer_type: string;
  offer_code: string;
  socials: SocialLinks;
};

const ROLE_LABELS: Record<Role, string> = {
  superadmin: "مدیر کل",
  link_manager: "مدیر لینک‌ها",
  sales_manager: "مدیر همکاری",
};

const PRESET_COLORS = [
  "#e11d48",
  "#2563eb",
  "#7c3aed",
  "#16a34a",
  "#f97316",
  "#0891b2",
  "#db2777",
  "#4f46e5",
];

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
  { id: "links", label: "لینک‌ها" },
  { id: "categories", label: "دسته‌بندی‌ها" },
  {
    id: "pending",
    label: "پیشنهادها",
  },
  {
    id: "contacts",
    label: "همکاری",
    icon: (
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    id: "users",
    label: "مدیریت دسترسی",
    icon: (
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "تنظیمات",
    icon: (
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <circle
          cx="12"
          cy="12"
          r="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </svg>
    ),
  },
];

const ROLE_TABS: Record<Role, Tab[]> = {
  superadmin: [
    "links",
    "categories",
    "pending",
    "contacts",
    "users",
    "settings",
  ],
  link_manager: ["links", "categories", "pending"],
  sales_manager: ["contacts"],
};

const firstTabForRole = (role: Role) => ROLE_TABS[role][0];

const canAccessTab = (role: Role, tab: Tab) => ROLE_TABS[role].includes(tab);

const EMPTY_LINK_FORM: LinkForm = {
  title: "",
  url: "",
  category_id: "",
  sort_order: 1,
  icon: "",
  description: "",
  is_pinned: false,
  pin_label: "",
  has_offer: false,
  offer_text: "",
  offer_type: "code",
  offer_code: "",
  socials: { Bale: "", Rubika: "", Eitaa: "" },
};

export default function AdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("links");
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog | null>(
    null,
  );

  // Categories state
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [dragCatId, setDragCatId] = useState<string | null>(null);
  const [dragOverCatId, setDragOverCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState<CatForm>({
    name: "",
    icon: "📁",
    color: "#e11d48",
    sort_order: 0,
  });
  const [catFormMsg, setCatFormMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [userForm, setUserForm] = useState({
    username: "",
    password: "",
    role: "link_manager" as Role,
  });
  const [userFormMsg, setUserFormMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Links state
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(false);
  const [linkSearch, setLinkSearch] = useState("");
  const [linkFilterCat, setLinkFilterCat] = useState("");
  const [collapsedCats, setCollapsedCats] = useState<Set<string>>(new Set());
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [linkForm, setLinkForm] = useState<LinkForm>(EMPTY_LINK_FORM);
  const [linkFormMsg, setLinkFormMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Pending suggestions
  const [pendingLinks, setPendingLinks] = useState<PendingLink[]>([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [approveCatId, setApproveCatId] = useState("");

  // Ad / partnership requests
  const [adRequests, setAdRequests] = useState<AdRequest[]>([]);
  const [loadingAds, setLoadingAds] = useState(false);

  // Settings
  const [siteSettings, setSiteSettings] = useState({
    site_name: "Hobito",
    site_subtitle: "مجموعه لینک‌های ایرانی",
    contact_email: "",
    theme_color: "#e11d48",
    logo_url: "",
  });
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [secForm, setSecForm] = useState({
    current_password: "",
    new_username: "",
    new_password: "",
    confirm_password: "",
  });
  const [secMsg, setSecMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [secSaving, setSecSaving] = useState(false);

  const showToast = useCallback((type: Toast["type"], text: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((toast) => toast.id !== id)),
      3500,
    );
  }, []);

  const askConfirm = (dialog: ConfirmDialog) => setConfirmDialog(dialog);

  const logout = () => {
    window.localStorage.removeItem("hobito_admin_user");
    router.push("/admin/login");
  };

  const generateFavicon = () => {
    const rawUrl = linkForm.url.trim();
    if (!rawUrl) {
      showToast("error", "ابتدا آدرس لینک را وارد کنید");
      return;
    }
    try {
      const url = new URL(
        /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`,
      );
      const favicon = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(url.hostname)}&sz=128`;
      setLinkForm((form) => ({ ...form, url: url.href, icon: favicon }));
      showToast("ok", "فاوآیکون برای این لینک تنظیم شد");
    } catch {
      showToast("error", "آدرس وارد شده معتبر نیست");
    }
  };

  const saveSettings = async () => {
    setSettingsSaving(true);
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(siteSettings),
    });
    setSettingsSaving(false);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const saveSecuritySettings = async () => {
    if (!secForm.current_password) {
      setSecMsg({ type: "error", text: "رمز فعلی الزامی است" });
      return;
    }
    if (
      secForm.new_password &&
      secForm.new_password !== secForm.confirm_password
    ) {
      setSecMsg({ type: "error", text: "رمز جدید و تکرار آن یکسان نیستند" });
      return;
    }
    setSecSaving(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        _changePassword: true,
        current_password: secForm.current_password,
        new_username: secForm.new_username,
        new_password: secForm.new_password,
      }),
    });
    setSecSaving(false);
    if (res.ok) {
      setSecMsg({ type: "ok", text: "تنظیمات امنیتی ذخیره شد" });
      setSecForm({
        current_password: "",
        new_username: "",
        new_password: "",
        confirm_password: "",
      });
    } else {
      const d = await res.json();
      setSecMsg({ type: "error", text: d.error || "خطا در ذخیره" });
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) =>
      setSiteSettings((s) => ({ ...s, logo_url: ev.target?.result as string }));
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const stored = window.localStorage.getItem("hobito_admin_user");
    if (!stored) {
      router.replace("/admin/login");
      return;
    }
    try {
      const user = JSON.parse(stored) as AdminUser;
      setCurrentUser(user);
      setActiveTab(firstTabForRole(user.role));
    } catch {
      window.localStorage.removeItem("hobito_admin_user");
      router.replace("/admin/login");
      return;
    } finally {
      setAuthChecked(true);
    }
  }, [router]);

  useEffect(() => {
    fetch("/api/admin-users")
      .then((r) => r.json())
      .then((data: AdminUser[]) => setAdminUsers(data))
      .catch(() => showToast("error", "خطا در دریافت کاربران"));
  }, [showToast]);

  useEffect(() => {
    if (currentUser && !canAccessTab(currentUser.role, activeTab)) {
      setActiveTab(firstTabForRole(currentUser.role));
    }
  }, [activeTab, currentUser]);

  useEffect(() => {
    setLoadingLinks(true);
    fetch("/api/links")
      .then((r) => r.json())
      .then((data: LinkItem[]) => {
        setLinks(data);
        setLoadingLinks(false);
      })
      .catch(() => setLoadingLinks(false));
  }, []);

  useEffect(() => {
    setLoadingCategories(true);
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data: Category[]) => {
        setCategories(data);
        setLoadingCategories(false);
      })
      .catch(() => setLoadingCategories(false));
  }, []);

  useEffect(() => {
    setLoadingAds(true);
    fetch("/api/ad-requests")
      .then((r) => r.json())
      .then((data: AdRequest[]) => {
        setAdRequests(data);
        setLoadingAds(false);
      })
      .catch(() => setLoadingAds(false));
  }, []);

  useEffect(() => {
    setLoadingPending(true);
    fetch("/api/suggestions")
      .then((r) => r.json())
      .then((data: PendingLink[]) => {
        setPendingLinks(data);
        setLoadingPending(false);
      })
      .catch(() => setLoadingPending(false));
  }, []);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data: typeof siteSettings) =>
        setSiteSettings((s) => ({ ...s, ...data })),
      )
      .catch(() => {});
  }, []);

  const onCatDrop = async (targetId: string) => {
    if (!dragCatId || dragCatId === targetId) {
      setDragCatId(null);
      setDragOverCatId(null);
      return;
    }
    const from = categories.findIndex((c) => c.id === dragCatId);
    const to = categories.findIndex((c) => c.id === targetId);
    if (from === -1 || to === -1) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    const updated = reordered.map((c, i) => ({ ...c, sort_order: i + 1 }));
    setCategories(updated);
    setDragCatId(null);
    setDragOverCatId(null);
    await Promise.all(
      updated
        .filter(
          (c) =>
            categories.find((o) => o.id === c.id)?.sort_order !== c.sort_order,
        )
        .map((c) =>
          fetch("/api/categories", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: c.id,
              name: c.name,
              icon: c.icon,
              color: c.color,
              sort_order: c.sort_order,
            }),
          }),
        ),
    );
  };

  const openCategoryForm = (cat?: Category) => {
    setEditingCategory(cat ?? null);
    setCatForm({
      name: cat?.name ?? "",
      icon: cat?.icon ?? "📁",
      color: cat?.color ?? "#e11d48",
      sort_order: cat?.sort_order ?? categories.length + 1,
    });
    setCatFormMsg(null);
    setShowCategoryForm(true);
  };

  const saveCategory = async () => {
    if (!catForm.name.trim()) {
      setCatFormMsg({ type: "error", text: "نام دسته‌بندی الزامی است" });
      return;
    }
    if (editingCategory) {
      const res = await fetch("/api/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingCategory.id, ...catForm }),
      });
      if (res.ok) {
        setCategories((cats) =>
          cats.map((c) =>
            c.id === editingCategory.id ? { ...c, ...catForm } : c,
          ),
        );
        setCatFormMsg({ type: "ok", text: "تغییرات ذخیره شد" });
        setTimeout(() => setShowCategoryForm(false), 500);
      }
    } else {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catForm),
      });
      if (res.ok) {
        const { id } = (await res.json()) as { id: string };
        setCategories((cats) =>
          [
            ...cats,
            {
              id,
              ...catForm,
              created_at: new Date().toISOString(),
              link_count: 0,
            },
          ].sort((a, b) => a.sort_order - b.sort_order),
        );
        setCatFormMsg({ type: "ok", text: "دسته‌بندی اضافه شد" });
        setTimeout(() => setShowCategoryForm(false), 500);
      }
    }
  };

  const handleDeleteCategory = async (id: string) => {
    askConfirm({
      title: "حذف دسته‌بندی",
      text: "آیا از حذف این دسته‌بندی مطمئن هستید؟",
      actionText: "حذف",
      onConfirm: async () => {
        await fetch("/api/categories", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        setCategories((cats) => cats.filter((c) => c.id !== id));
        showToast("ok", "دسته‌بندی حذف شد");
      },
    });
  };

  const approvePending = async (id: string) => {
    const res = await fetch("/api/suggestions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status: "approved",
        category_id: approveCatId,
      }),
    });
    if (!res.ok) {
      showToast("error", "خطا در تایید پیشنهاد");
      return;
    }
    const data = (await res.json()) as {
      suggestion: PendingLink;
      link?: LinkItem | null;
    };
    setPendingLinks((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "approved" } : p)),
    );
    if (data.link) setLinks((ls) => [...ls, data.link as LinkItem]);
    setApprovingId(null);
    setApproveCatId("");
    showToast("ok", "پیشنهاد تایید و به لینک‌ها اضافه شد");
  };
  const rejectPending = async (id: string) => {
    setPendingLinks((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "rejected" } : p)),
    );
    await fetch("/api/suggestions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "rejected" }),
    });
    showToast("info", "پیشنهاد رد شد");
  };
  const deletePending = async (id: string) => {
    setPendingLinks((prev) => prev.filter((p) => p.id !== id));
    await fetch("/api/suggestions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    showToast("ok", "پیشنهاد حذف شد");
  };
  const deleteAdRequest = async (id: string) => {
    setAdRequests((prev) => prev.filter((r) => r.id !== id));
    await fetch("/api/ad-requests", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    showToast("ok", "درخواست حذف شد");
  };

  const saveLinkItem = async () => {
    if (
      !linkForm.title.trim() ||
      !linkForm.url.trim() ||
      !linkForm.category_id
    ) {
      setLinkFormMsg({
        type: "error",
        text: "عنوان، آدرس و دسته‌بندی الزامی است",
      });
      return;
    }
    const socials: Partial<SocialLinks> = {};
    if (linkForm.socials.Bale.trim())
      socials.Bale = linkForm.socials.Bale.trim();
    if (linkForm.socials.Rubika.trim())
      socials.Rubika = linkForm.socials.Rubika.trim();
    if (linkForm.socials.Eitaa.trim())
      socials.Eitaa = linkForm.socials.Eitaa.trim();
    const payload = {
      ...linkForm,
      is_pinned: linkForm.is_pinned ? 1 : 0,
      has_offer: linkForm.has_offer ? 1 : 0,
      socials,
    };
    if (editingLink) {
      const res = await fetch("/api/links", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingLink.id, ...payload }),
      });
      if (res.ok) {
        setLinks((ls) =>
          ls.map((l) =>
            l.id === editingLink.id
              ? { ...l, ...payload, id: editingLink.id }
              : l,
          ),
        );
        setLinkFormMsg({ type: "ok", text: "تغییرات ذخیره شد" });
        setTimeout(() => setShowLinkForm(false), 400);
      }
    } else {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const { id } = (await res.json()) as { id: string };
        setLinks((ls) => [
          ...ls,
          { id, ...payload, created_at: new Date().toISOString() },
        ]);
        setLinkFormMsg({ type: "ok", text: "لینک اضافه شد" });
        setTimeout(() => setShowLinkForm(false), 400);
      }
    }
  };

  const handleDeleteLink = async (id: string) => {
    askConfirm({
      title: "حذف لینک",
      text: "آیا از حذف این لینک مطمئن هستید؟",
      actionText: "حذف",
      onConfirm: async () => {
        await fetch("/api/links", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        setLinks((ls) => ls.filter((l) => l.id !== id));
        showToast("ok", "لینک حذف شد");
      },
    });
  };

  const toggleCollapse = (catId: string) => {
    setCollapsedCats((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const openLinkForm = (link?: LinkItem) => {
    setEditingLink(link ?? null);
    setLinkForm(
      link
        ? {
            title: link.title,
            url: link.url,
            category_id: link.category_id,
            sort_order: link.sort_order,
            icon: link.icon ?? "",
            description: link.description ?? "",
            is_pinned: !!link.is_pinned,
            pin_label: link.pin_label ?? "",
            has_offer: !!link.has_offer,
            offer_text: link.offer_text ?? "",
            offer_type: link.offer_type ?? "code",
            offer_code: link.offer_code ?? "",
            socials: {
              Bale: link.socials?.Bale ?? "",
              Rubika: link.socials?.Rubika ?? "",
              Eitaa: link.socials?.Eitaa ?? "",
            },
          }
        : EMPTY_LINK_FORM,
    );
    setLinkFormMsg(null);
    setShowLinkForm(true);
  };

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

  const saveUser = async () => {
    if (
      !userForm.username.trim() ||
      (!editingUser && !userForm.password.trim())
    ) {
      setUserFormMsg({
        type: "error",
        text: "نام کاربری و رمز عبور الزامی است",
      });
      return;
    }

    if (editingUser) {
      const res = await fetch("/api/admin-users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingUser.id,
          username: userForm.username.trim(),
          password: userForm.password,
          role: userForm.role,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setUserFormMsg({
          type: "error",
          text: data.error || "خطا در ذخیره کاربر",
        });
        return;
      }
      const updated = (await res.json()) as AdminUser;
      setAdminUsers((users) =>
        users.map((user) => (user.id === editingUser.id ? updated : user)),
      );
      setUserFormMsg({ type: "ok", text: "تغییرات ذخیره شد" });
      showToast("ok", "کاربر ذخیره شد");
      return;
    }

    const res = await fetch("/api/admin-users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: userForm.username.trim(),
        password: userForm.password,
        role: userForm.role,
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      setUserFormMsg({
        type: "error",
        text: data.error || "خطا در ایجاد کاربر",
      });
      return;
    }
    const created = (await res.json()) as AdminUser;
    setAdminUsers((users) => [...users, created]);
    setUserFormMsg({ type: "ok", text: "کاربر جدید اضافه شد" });
    showToast("ok", "کاربر جدید اضافه شد");
    setTimeout(() => setShowUserForm(false), 500);
  };

  const deleteUser = (id: number) => {
    if (id === 1) {
      showToast("error", "مدیر اصلی از این بخش حذف نمی‌شود");
      return;
    }
    askConfirm({
      title: "حذف کاربر",
      text: "آیا از حذف این کاربر مطمئن هستید؟",
      actionText: "حذف",
      onConfirm: async () => {
        await fetch("/api/admin-users", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        setAdminUsers((users) => users.filter((user) => user.id !== id));
        showToast("ok", "کاربر حذف شد");
      },
    });
  };

  const lq = linkSearch.trim().toLowerCase();
  const visibleTabs = currentUser
    ? TABS.filter((tab) => canAccessTab(currentUser.role, tab.id))
    : [];

  if (!authChecked || !currentUser) {
    return (
      <div
        className="min-h-screen bg-gray-50 flex items-center justify-center text-xs text-gray-500"
        dir="rtl"
      >
        در حال بررسی دسترسی...
      </div>
    );
  }

  return (
    <div
      className="admin-panel min-h-screen bg-gray-50"
      dir="rtl"
      style={{ fontFamily: "Vazir, Tahoma, sans-serif" }}
    >
      {/* Topbar */}
      <div className="bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-800">Hobito</span>
          <span className="text-gray-200">|</span>
          <Link
            href="/"
            className="text-xs text-gray-400 hover:text-gray-600 transition flex items-center gap-1"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            مشاهده سایت
          </Link>
        </div>
        <button
          onClick={logout}
          className="text-xs text-gray-400 hover:text-red-500 transition"
        >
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
            {ROLE_LABELS[currentUser.role]}
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-5 bg-white border border-gray-100 rounded-xl p-1 w-fit flex-wrap">
          {visibleTabs.map((tab) => (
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
              {tab.id === "pending" &&
                pendingLinks.filter((p) => p.status === "pending").length >
                  0 && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-bold min-w-[18px] text-center leading-none"
                    style={{
                      background:
                        activeTab === "pending"
                          ? "rgba(255,255,255,0.3)"
                          : "#f97316",
                      color: activeTab === "pending" ? "#fff" : "#fff",
                    }}
                  >
                    {pendingLinks.filter((p) => p.status === "pending").length}
                  </span>
                )}
              {tab.id === "contacts" && adRequests.length > 0 && (
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded-full font-bold min-w-[18px] text-center leading-none"
                  style={{
                    background:
                      activeTab === "contacts"
                        ? "rgba(255,255,255,0.3)"
                        : "#3b82f6",
                    color: "#fff",
                  }}
                >
                  {adRequests.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === "links" ? (
          <div>
            {/* Toolbar */}
            <div className="flex gap-2 items-center mb-4 flex-wrap">
              <div className="relative flex-1 min-w-[180px]">
                <input
                  type="text"
                  placeholder="جستجو در لینک‌ها..."
                  value={linkSearch}
                  onChange={(e) => setLinkSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white"
                />
                {lq ? (
                  <button
                    onClick={() => setLinkSearch("")}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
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
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400"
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
              <select
                value={linkFilterCat}
                onChange={(e) => setLinkFilterCat(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white text-gray-600"
              >
                <option value="">همه دسته‌بندی‌ها</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => openLinkForm()}
                className="px-3 py-2 bg-rose-500 text-white rounded-xl text-xs hover:bg-rose-600 transition shrink-0 flex items-center gap-1.5"
              >
                <svg
                  className="w-3.5 h-3.5"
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
                لینک جدید
              </button>
            </div>

            {loadingLinks ? (
              <div className="py-12 text-center text-xs text-gray-400">
                در حال بارگذاری لینک‌ها...
              </div>
            ) : (
              <div className="space-y-2">
                {categories
                  .filter((cat) => !linkFilterCat || cat.id === linkFilterCat)
                  .map((cat) => {
                    const catLinks = links
                      .filter((l) => l.category_id === cat.id)
                      .filter(
                        (l) =>
                          !lq ||
                          l.title.toLowerCase().includes(lq) ||
                          l.url.toLowerCase().includes(lq),
                      )
                      .sort(
                        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
                      );

                    if (catLinks.length === 0 && lq) return null;

                    const isCollapsed = collapsedCats.has(cat.id);

                    return (
                      <div
                        key={cat.id}
                        className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                      >
                        <div className="flex items-center gap-2 px-4 py-3">
                          <button
                            onClick={() => toggleCollapse(cat.id)}
                            className="flex items-center gap-2.5 flex-1 min-w-0 text-right hover:opacity-80 transition"
                          >
                            <span
                              className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-sm"
                              style={{
                                backgroundColor: cat.color + "18",
                                color: cat.color,
                              }}
                            >
                              {cat.icon}
                            </span>
                            <span className="text-xs font-bold text-gray-700 truncate">
                              {cat.name}
                            </span>
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0"
                              style={{
                                backgroundColor: cat.color + "15",
                                color: cat.color,
                              }}
                            >
                              {catLinks.length}
                            </span>
                            <svg
                              className="w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform duration-200"
                              style={{
                                transform: isCollapsed
                                  ? "rotate(-90deg)"
                                  : "rotate(0deg)",
                              }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="border-t border-gray-50 p-3">
                            {catLinks.length === 0 ? (
                              <div className="py-4 text-xs text-gray-400 text-center">
                                این دسته‌بندی لینکی ندارد
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                                {catLinks.map((link) => {
                                  const isPinned = !!link.is_pinned;
                                  const hasOffer = !!link.has_offer;

                                  return (
                                    <div
                                      key={link.id}
                                      className="relative group rounded-xl border flex flex-col gap-2 p-3 transition-all overflow-hidden"
                                      style={{
                                        borderColor: isPinned
                                          ? "#f59e0b55"
                                          : hasOffer
                                            ? "#10b98133"
                                            : "#f3f4f6",
                                        background: isPinned
                                          ? "linear-gradient(135deg,#fffbeb,#fefce8)"
                                          : hasOffer
                                            ? "linear-gradient(135deg,#f0fdf4,#f7fffe)"
                                            : "#ffffff",
                                        boxShadow: isPinned
                                          ? "0 1px 6px #f59e0b18"
                                          : "0 1px 3px rgba(0,0,0,0.04)",
                                        borderTopWidth: "2.5px",
                                        borderTopColor: isPinned
                                          ? "#f59e0b"
                                          : hasOffer
                                            ? "#10b981"
                                            : cat.color + "60",
                                      }}
                                    >
                                      <div className="flex items-center gap-2">
                                        <span
                                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold overflow-hidden"
                                          style={{
                                            backgroundColor: cat.color + "15",
                                            color: cat.color,
                                          }}
                                        >
                                          {link.icon?.startsWith("http") ||
                                          link.icon?.startsWith("data:") ? (
                                            <img
                                              src={link.icon}
                                              alt=""
                                              className="w-5 h-5 object-contain"
                                            />
                                          ) : (
                                            link.icon || link.title.charAt(0)
                                          )}
                                        </span>
                                        <div className="flex-1" />
                                        {isPinned && (
                                          <span className="flex items-center gap-0.5 text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full border border-amber-200">
                                            <svg
                                              className="w-2.5 h-2.5"
                                              fill="currentColor"
                                              viewBox="0 0 20 20"
                                            >
                                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                            {link.pin_label || "پین"}
                                          </span>
                                        )}
                                        {hasOffer && (
                                          <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full border border-emerald-200">
                                            آفر
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex-1 min-w-0">
                                        <div className="text-xs font-semibold text-gray-800 leading-tight line-clamp-2">
                                          {link.title}
                                        </div>
                                        <div
                                          className="text-[10px] text-gray-400 truncate mt-0.5"
                                          dir="ltr"
                                        >
                                          {(() => {
                                            try {
                                              return new URL(link.url).hostname;
                                            } catch {
                                              return link.url;
                                            }
                                          })()}
                                        </div>
                                      </div>

                                      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                                        <span className="text-[9px] font-mono text-gray-300">
                                          #{link.sort_order}
                                        </span>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="باز کردن لینک"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              className="w-3.5 h-3.5"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            >
                                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                              <polyline points="15 3 21 3 21 9" />
                                              <line
                                                x1="10"
                                                y1="14"
                                                x2="21"
                                                y2="3"
                                              />
                                            </svg>
                                          </a>
                                          <button
                                            onClick={() => openLinkForm(link)}
                                            title="ویرایش"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 transition"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              className="w-3.5 h-3.5"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            >
                                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                            </svg>
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteLink(link.id)
                                            }
                                            title="حذف"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              className="w-3.5 h-3.5"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            >
                                              <polyline points="3 6 5 6 21 6" />
                                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                              <path d="M10 11v6" />
                                              <path d="M14 11v6" />
                                              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                            </svg>
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        ) : activeTab === "categories" ? (
          <div>
            <div className="flex justify-between items-center mb-3">
              <div>
                <span className="text-sm font-bold text-gray-700">
                  دسته‌بندی‌ها
                </span>
                <span className="text-xs text-gray-400 mr-2">
                  {categories.length.toLocaleString("fa-IR")} دسته‌بندی
                </span>
              </div>
              <button
                onClick={() => openCategoryForm()}
                className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs hover:bg-rose-600 transition"
              >
                + جدید
              </button>
            </div>

            {loadingCategories ? (
              <div className="py-12 text-center text-xs text-gray-400">
                در حال بارگذاری...
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {categories.map((category, index) => (
                  <div
                    key={category.id}
                    draggable
                    onDragStart={() => setDragCatId(category.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverCatId(category.id);
                    }}
                    onDragLeave={() => setDragOverCatId(null)}
                    onDrop={() => onCatDrop(category.id)}
                    onDragEnd={() => {
                      setDragCatId(null);
                      setDragOverCatId(null);
                    }}
                    className="bg-white rounded-2xl border flex flex-col shadow-sm transition-all"
                    style={{
                      borderColor:
                        dragOverCatId === category.id
                          ? category.color + "80"
                          : category.color + "30",
                      opacity: dragCatId === category.id ? 0.45 : 1,
                      boxShadow:
                        dragOverCatId === category.id
                          ? `0 0 0 2px ${category.color}60`
                          : undefined,
                      cursor: "grab",
                    }}
                  >
                    <div
                      className="flex items-center gap-2 px-3 py-2.5 border-b shrink-0 rounded-t-2xl"
                      style={{
                        borderColor: category.color + "18",
                        background: `linear-gradient(135deg, ${category.color}0d 0%, ${category.color}06 100%)`,
                      }}
                    >
                      <svg
                        className="w-3 h-3 text-gray-300 shrink-0"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <circle cx="9" cy="7" r="1.5" />
                        <circle cx="15" cy="7" r="1.5" />
                        <circle cx="9" cy="12" r="1.5" />
                        <circle cx="15" cy="12" r="1.5" />
                        <circle cx="9" cy="17" r="1.5" />
                        <circle cx="15" cy="17" r="1.5" />
                      </svg>
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-sm"
                        style={{
                          backgroundColor: category.color + "22",
                          color: category.color,
                        }}
                      >
                        {category.icon}
                      </span>
                      <h2
                        className="text-xs font-bold flex-1 truncate"
                        style={{ color: category.color }}
                      >
                        {category.name}
                      </h2>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0"
                        style={{
                          backgroundColor: category.color + "15",
                          color: category.color,
                        }}
                      >
                        {(category.link_count ?? 0).toLocaleString("fa-IR")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-3 py-2 shrink-0">
                      <span className="text-[10px] text-gray-300">
                        #{(index + 1).toLocaleString("fa-IR")}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => openCategoryForm(category)}
                          title="ویرایش"
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 transition"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          title="حذف"
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "pending" ? (
          <div>
            <div className="flex justify-between items-center mb-4 gap-3">
              <div>
                <span className="text-sm font-bold text-gray-700">
                  پیشنهادهای لینک
                </span>
                <span className="text-xs text-gray-400 mr-2">
                  {pendingLinks
                    .filter((p) => p.status === "pending")
                    .length.toLocaleString("fa-IR")}{" "}
                  در انتظار بررسی
                </span>
              </div>
            </div>
            {loadingPending ? (
              <div className="flex justify-center py-16">
                <svg
                  className="w-6 h-6 animate-spin text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              </div>
            ) : null}
            <div className="space-y-3">
              {pendingLinks.map((p) => {
                const statusColor =
                  p.status === "approved"
                    ? "#16a34a"
                    : p.status === "rejected"
                      ? "#dc2626"
                      : "#d97706";
                const statusLabel =
                  p.status === "approved"
                    ? "تایید شده"
                    : p.status === "rejected"
                      ? "رد شده"
                      : "در انتظار";
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-gray-100 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-sm font-semibold text-gray-800">
                            {p.title}
                          </span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                            style={{
                              background: statusColor + "15",
                              color: statusColor,
                            }}
                          >
                            {statusLabel}
                          </span>
                          {p.suggested_category && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                              {p.suggested_category}
                            </span>
                          )}
                        </div>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-500 hover:underline block truncate"
                          dir="ltr"
                        >
                          {p.url}
                        </a>
                        {p.submitter_name && (
                          <div className="text-[11px] text-gray-400 mt-1">
                            پیشنهاد دهنده: {p.submitter_name}
                          </div>
                        )}
                        {p.description && (
                          <div className="text-[11px] text-gray-500 mt-0.5">
                            {p.description}
                          </div>
                        )}
                        <div className="text-[10px] text-gray-300 mt-1">
                          {new Date(p.created_at).toLocaleDateString("fa-IR")}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          onClick={() => deletePending(p.id)}
                          title="حذف"
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {p.status === "pending" && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        {approvingId === p.id ? (
                          <div className="flex gap-2 items-center flex-wrap">
                            <select
                              value={approveCatId}
                              onChange={(e) => setApproveCatId(e.target.value)}
                              className="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-green-200 bg-white text-gray-600"
                            >
                              <option value="">انتخاب دسته‌بندی...</option>
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.icon} {c.name}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => approvePending(p.id)}
                              disabled={!approveCatId}
                              className="px-3 py-1.5 text-white rounded-xl text-xs font-medium transition disabled:opacity-50"
                              style={{ background: "#16a34a" }}
                            >
                              تایید نهایی
                            </button>
                            <button
                              onClick={() => {
                                setApprovingId(null);
                                setApproveCatId("");
                              }}
                              className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-xl text-xs font-medium transition hover:bg-gray-200"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setApprovingId(p.id);
                                setApproveCatId("");
                              }}
                              className="px-3 py-1.5 text-white rounded-xl text-xs font-medium transition"
                              style={{ background: "#16a34a" }}
                            >
                              تایید
                            </button>
                            <button
                              onClick={() => rejectPending(p.id)}
                              className="px-3 py-1.5 text-white rounded-xl text-xs font-medium transition"
                              style={{ background: "#dc2626" }}
                            >
                              رد
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {pendingLinks.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                  <p className="text-sm text-gray-400">پیشنهادی وجود ندارد</p>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === "contacts" ? (
          <div>
            <div className="flex justify-between items-center mb-4 gap-3">
              <div>
                <span className="text-sm font-bold text-gray-700">
                  درخواست‌های همکاری تبلیغاتی
                </span>
                <span className="text-xs text-gray-400 mr-2">
                  {adRequests.length.toLocaleString("fa-IR")} درخواست
                </span>
              </div>
            </div>
            {loadingAds ? (
              <div className="flex justify-center py-16">
                <svg
                  className="w-6 h-6 animate-spin text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              </div>
            ) : null}
            <div className="space-y-3">
              {adRequests.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-gray-100 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm"
                      style={{ background: "#3b82f615", color: "#3b82f6" }}
                    >
                      {(r.name || r.contact).charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      {r.name && (
                        <div className="text-sm font-semibold text-gray-800 mb-0.5">
                          {r.name}
                        </div>
                      )}
                      <div
                        className="text-xs text-blue-500 font-mono"
                        dir="ltr"
                      >
                        {r.contact}
                      </div>
                      {r.message && (
                        <div className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                          {r.message}
                        </div>
                      )}
                      <div className="text-[10px] text-gray-300 mt-1">
                        {new Date(r.created_at).toLocaleDateString("fa-IR")}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteAdRequest(r.id)}
                      title="حذف"
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition shrink-0"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
              {adRequests.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                  <p className="text-sm text-gray-400">درخواستی وجود ندارد</p>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === "users" ? (
          <div>
            <div className="flex justify-between items-center mb-4 gap-3">
              <div>
                <span className="text-sm font-bold text-gray-700">
                  مدیریت کاربران
                </span>
                <span className="text-xs text-gray-400 mr-2">
                  {adminUsers.length.toLocaleString("fa-IR")} کاربر
                </span>
              </div>
              <button
                onClick={() => openUserForm()}
                className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-xs hover:bg-rose-600 transition flex items-center gap-1.5"
              >
                <svg
                  className="w-3.5 h-3.5"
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
                کاربر جدید
              </button>
            </div>

            <div className="space-y-2">
              {adminUsers.map((user) => {
                const color = roleColor(user.role);

                return (
                  <div
                    key={user.id}
                    className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm"
                      style={{ background: color + "15", color }}
                    >
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-sm font-semibold text-gray-800"
                          dir="ltr"
                        >
                          {user.username}
                        </span>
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
                            d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteUser(user.id)}
                        title="حذف"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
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
        ) : activeTab === "settings" ? (
          <div className="max-w-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-bold text-gray-700">
                تنظیمات سایت
              </span>
              {settingsSaved && (
                <span className="text-xs text-emerald-600 flex items-center gap-1">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  ذخیره شد
                </span>
              )}
            </div>
            <div className="space-y-4">
              {/* Logo */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h4 className="text-xs font-bold text-gray-600 mb-3">لوگو</h4>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden shrink-0 bg-gray-50">
                    {siteSettings.logo_url ? (
                      <img
                        src={siteSettings.logo_url}
                        alt="logo"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <svg
                        className="w-6 h-6 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="block w-full cursor-pointer">
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium transition">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                          />
                        </svg>
                        آپلود لوگو
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoUpload}
                      />
                    </label>
                    <p className="text-[11px] text-gray-400 mt-1.5">
                      PNG، SVG یا JPG — حداکثر ۱ مگابایت
                    </p>
                    {siteSettings.logo_url && (
                      <button
                        onClick={() =>
                          setSiteSettings((s) => ({ ...s, logo_url: "" }))
                        }
                        className="text-[11px] text-red-400 hover:text-red-600 mt-1 transition"
                      >
                        حذف لوگو
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Name & Tagline */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
                <h4 className="text-xs font-bold text-gray-600">نام و شعار</h4>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    نام سایت
                  </label>
                  <input
                    type="text"
                    value={siteSettings.site_name}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        site_name: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    شعار (زیر نام)
                  </label>
                  <input
                    type="text"
                    value={siteSettings.site_subtitle}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        site_subtitle: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                    placeholder="مثلاً: در دوران قطعی اینترنت"
                  />
                </div>
              </div>

              {/* Contact Email */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h4 className="text-xs font-bold text-gray-600 mb-3">
                  اطلاعات تماس
                </h4>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    ایمیل (نمایش در فوتر)
                  </label>
                  <input
                    type="email"
                    value={siteSettings.contact_email}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        contact_email: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                    placeholder="info@example.com"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Theme Color */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h4 className="text-xs font-bold text-gray-600 mb-3">رنگ تم</h4>
                <div className="flex flex-wrap gap-2.5 mb-3">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() =>
                        setSiteSettings((s) => ({ ...s, theme_color: c }))
                      }
                      className="w-7 h-7 rounded-lg transition"
                      style={{
                        backgroundColor: c,
                        outline:
                          siteSettings.theme_color === c
                            ? `3px solid ${c}`
                            : "none",
                        outlineOffset: "2px",
                        boxShadow:
                          siteSettings.theme_color === c
                            ? `0 0 0 5px ${c}30`
                            : "none",
                      }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    value={siteSettings.theme_color}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        theme_color: e.target.value,
                      }))
                    }
                    className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 bg-white"
                  />
                  <input
                    type="text"
                    value={siteSettings.theme_color}
                    onChange={(e) => {
                      if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value))
                        setSiteSettings((s) => ({
                          ...s,
                          theme_color: e.target.value,
                        }));
                    }}
                    className="w-28 px-3 py-2 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-rose-200"
                    dir="ltr"
                  />
                  <div
                    className="flex-1 h-9 rounded-xl border border-gray-100 flex items-center justify-center text-xs"
                    style={{
                      background: `linear-gradient(135deg, ${siteSettings.theme_color}18, ${siteSettings.theme_color}08)`,
                      color: siteSettings.theme_color,
                    }}
                  >
                    پیش‌نمایش رنگ
                  </div>
                </div>
              </div>

              <button
                onClick={saveSettings}
                disabled={settingsSaving}
                className="w-full py-3 text-white rounded-xl text-sm font-medium transition disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ background: siteSettings.theme_color }}
              >
                {settingsSaving ? (
                  <>
                    <svg
                      className="w-4 h-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    در حال ذخیره...
                  </>
                ) : (
                  "ذخیره تنظیمات"
                )}
              </button>
            </div>

            {/* Security Settings */}
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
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
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <span className="text-sm font-bold text-gray-700">
                  تنظیمات امنیتی
                </span>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-700">
                  برای اعمال هر تغییر، رمز فعلی الزامی است
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    رمز عبور فعلی <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={secForm.current_password}
                    onChange={(e) =>
                      setSecForm((f) => ({
                        ...f,
                        current_password: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
                    placeholder="رمز فعلی را وارد کنید"
                  />
                </div>
                <div className="border-t border-gray-50 pt-3">
                  <label className="block text-xs text-gray-500 mb-1">
                    نام کاربری جدید
                  </label>
                  <input
                    type="text"
                    value={secForm.new_username}
                    onChange={(e) =>
                      setSecForm((f) => ({
                        ...f,
                        new_username: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
                    placeholder="خالی = بدون تغییر"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    رمز عبور جدید
                  </label>
                  <input
                    type="password"
                    value={secForm.new_password}
                    onChange={(e) =>
                      setSecForm((f) => ({
                        ...f,
                        new_password: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
                    placeholder="خالی = بدون تغییر"
                  />
                </div>
                {secForm.new_password && (
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      تکرار رمز جدید
                    </label>
                    <input
                      type="password"
                      value={secForm.confirm_password}
                      onChange={(e) =>
                        setSecForm((f) => ({
                          ...f,
                          confirm_password: e.target.value,
                        }))
                      }
                      className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-slate-200 ${secForm.confirm_password && secForm.confirm_password !== secForm.new_password ? "border-rose-300" : "border-gray-200"}`}
                      placeholder="رمز جدید را تکرار کنید"
                    />
                  </div>
                )}
                {secMsg && (
                  <div
                    className={`text-xs px-3 py-2 rounded-lg ${secMsg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}
                  >
                    {secMsg.text}
                  </div>
                )}
                <button
                  onClick={saveSecuritySettings}
                  disabled={secSaving}
                  className="w-full py-2.5 bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-sm font-medium transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {secSaving ? (
                    <>
                      <svg
                        className="w-4 h-4 animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      در حال ذخیره...
                    </>
                  ) : (
                    <>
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
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      ذخیره تنظیمات امنیتی
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-sm text-gray-400">
              محتوای بخش &laquo;{TABS.find((t) => t.id === activeTab)?.label}
              &raquo; اینجا نمایش داده می‌شود
            </p>
          </div>
        )}
      </div>

      {/* Link Form Modal */}
      {showLinkForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 p-4 overflow-y-auto"
          onClick={() => setShowLinkForm(false)}
        >
          <div
            className="bg-white rounded-2xl p-5 w-full max-w-md my-4 max-h-[calc(100vh-2rem)] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold mb-4 text-gray-800">
              {editingLink ? "ویرایش لینک" : "لینک جدید"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  عنوان
                </label>
                <input
                  type="text"
                  value={linkForm.title}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, title: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  placeholder="نام سایت یا سرویس"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">آدرس</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={linkForm.url}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, url: e.target.value })
                    }
                    dir="ltr"
                    className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                    placeholder="https://"
                  />
                  <button
                    type="button"
                    disabled={!linkForm.url}
                    onClick={generateFavicon}
                    title="دریافت فاوآیکون از سایت"
                    className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-500 hover:border-rose-300 hover:text-rose-500 transition disabled:opacity-40 flex items-center gap-1.5 shrink-0"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    فاوآیکون
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={linkForm.category_id}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, category_id: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  >
                    <option value="">انتخاب کنید</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-20">
                  <label className="block text-xs text-gray-500 mb-1">
                    ترتیب
                  </label>
                  <input
                    type="number"
                    value={linkForm.sort_order}
                    onChange={(e) =>
                      setLinkForm({
                        ...linkForm,
                        sort_order: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  آیکون
                </label>
                <button
                  type="button"
                  onClick={generateFavicon}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm flex items-center gap-2 hover:border-rose-300 transition"
                >
                  <span className="w-6 h-6 flex items-center justify-center text-gray-400 shrink-0 text-xs">
                    {linkForm.icon.startsWith("http") ? (
                      <img
                        src={linkForm.icon}
                        alt=""
                        className="w-5 h-5 object-contain"
                      />
                    ) : (
                      linkForm.icon || "—"
                    )}
                  </span>
                  <span className="text-gray-400 text-xs">
                    {linkForm.icon ? linkForm.icon : "انتخاب نشده"}
                  </span>
                  <span className="mr-auto text-xs text-gray-400 shrink-0">
                    انتخاب ←
                  </span>
                </button>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  توضیحات (اختیاری)
                </label>
                <input
                  type="text"
                  value={linkForm.description}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  placeholder="توضیح کوتاه درباره این لینک"
                />
              </div>

              {/* Pin section */}
              <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkForm.is_pinned}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, is_pinned: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-amber-500"
                  />
                  <span className="text-xs font-medium text-amber-700">
                    پین کردن (تبلیغاتی)
                  </span>
                </label>
                {linkForm.is_pinned && (
                  <input
                    type="text"
                    value={linkForm.pin_label}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, pin_label: e.target.value })
                    }
                    placeholder="برچسب: مثلاً پیشنهادی"
                    className="mt-2 w-full px-3 py-2 rounded-lg border border-amber-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-200"
                  />
                )}
              </div>

              {/* Offer section */}
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkForm.has_offer}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, has_offer: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-emerald-500"
                  />
                  <span className="text-xs font-medium text-emerald-700">
                    آفر / تخفیف / لینک ریفرال
                  </span>
                </label>
                {linkForm.has_offer && (
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      value={linkForm.offer_text}
                      onChange={(e) =>
                        setLinkForm({ ...linkForm, offer_text: e.target.value })
                      }
                      placeholder="توضیح (مثلاً: تخفیف ۲۰٪ یا لینک ریفرال)"
                      className="w-full px-3 py-2 rounded-lg border border-emerald-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                    />
                    <div className="flex gap-2">
                      {[
                        {
                          val: "code",
                          label: "کد / متن",
                          icon: "🏷️",
                          hint: "کپی می‌شه",
                        },
                        {
                          val: "link",
                          label: "لینک ریفرال",
                          icon: "🔗",
                          hint: "باز می‌شه",
                        },
                      ].map((opt) => (
                        <label
                          key={opt.val}
                          className="flex-1 flex items-center gap-2 cursor-pointer p-2 rounded-lg border text-xs transition"
                          style={{
                            borderColor:
                              linkForm.offer_type === opt.val
                                ? "#10b981"
                                : "#d1fae5",
                            background:
                              linkForm.offer_type === opt.val
                                ? "#10b98115"
                                : "white",
                          }}
                        >
                          <input
                            type="radio"
                            name="offer_type"
                            value={opt.val}
                            checked={linkForm.offer_type === opt.val}
                            onChange={() =>
                              setLinkForm({ ...linkForm, offer_type: opt.val })
                            }
                            className="accent-emerald-500"
                          />
                          <span>{opt.icon}</span>
                          <span>
                            <span className="font-medium text-gray-700">
                              {opt.label}
                            </span>
                            <span className="text-gray-400 mr-1">
                              ({opt.hint})
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                    {linkForm.offer_type === "code" ? (
                      <input
                        type="text"
                        value={linkForm.offer_code}
                        onChange={(e) =>
                          setLinkForm({
                            ...linkForm,
                            offer_code: e.target.value,
                          })
                        }
                        placeholder="کد تخفیف یا هر متن دیگری"
                        dir="ltr"
                        className="w-full px-3 py-2 rounded-lg border border-emerald-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                      />
                    ) : (
                      <input
                        type="url"
                        value={linkForm.offer_code}
                        onChange={(e) =>
                          setLinkForm({
                            ...linkForm,
                            offer_code: e.target.value,
                          })
                        }
                        placeholder="https://example.com/ref?code=..."
                        dir="ltr"
                        className="w-full px-3 py-2 rounded-lg border border-emerald-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Socials section */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3 space-y-2">
                <p className="text-xs font-medium text-blue-700">
                  شبکه‌های اجتماعی داخلی (اختیاری)
                </p>
                {(["Bale", "Rubika", "Eitaa"] as const).map((key) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-14 shrink-0">
                      {key === "Bale"
                        ? "بله"
                        : key === "Rubika"
                          ? "روبیکا"
                          : "ایتا"}
                    </span>
                    <input
                      type="url"
                      value={linkForm.socials[key]}
                      onChange={(e) =>
                        setLinkForm({
                          ...linkForm,
                          socials: {
                            ...linkForm.socials,
                            [key]: e.target.value,
                          },
                        })
                      }
                      placeholder="https://"
                      dir="ltr"
                      className="flex-1 px-3 py-2 rounded-lg border border-blue-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
                    />
                  </div>
                ))}
              </div>

              {linkFormMsg && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg ${linkFormMsg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}
                >
                  {linkFormMsg.text}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={saveLinkItem}
                  className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition"
                >
                  ذخیره
                </button>
                <button
                  onClick={() => setShowLinkForm(false)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition"
                >
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCategoryForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={() => setShowCategoryForm(false)}
        >
          <div
            className="bg-white rounded-2xl p-5 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold mb-4 text-gray-800">
              {editingCategory ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  نام <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={(e) =>
                    setCatForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  placeholder="نام دسته‌بندی"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  آیکون
                </label>
                <input
                  type="text"
                  value={catForm.icon}
                  onChange={(e) =>
                    setCatForm((f) => ({ ...f, icon: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  placeholder="یک ایموجی یا نماد وارد کنید"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-2">رنگ</label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCatForm((f) => ({ ...f, color }))}
                      className="w-7 h-7 rounded-full transition"
                      style={{
                        backgroundColor: color,
                        outline:
                          catForm.color === color
                            ? `3px solid ${color}`
                            : "none",
                        outlineOffset: "2px",
                      }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={catForm.color}
                    onChange={(e) =>
                      setCatForm((f) => ({ ...f, color: e.target.value }))
                    }
                    className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 bg-white shrink-0"
                  />
                  <input
                    type="text"
                    value={catForm.color}
                    onChange={(e) =>
                      setCatForm((f) => ({ ...f, color: e.target.value }))
                    }
                    className="w-28 px-3 py-2 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-rose-200"
                    dir="ltr"
                  />
                  <div
                    className="flex-1 h-9 rounded-xl border flex items-center justify-center text-xs font-medium gap-1.5"
                    style={{
                      background: catForm.color + "15",
                      color: catForm.color,
                      borderColor: catForm.color + "30",
                    }}
                  >
                    <span>{catForm.icon}</span>
                    <span className="truncate">
                      {catForm.name || "پیش‌نمایش"}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  ترتیب نمایش
                </label>
                <input
                  type="number"
                  value={catForm.sort_order}
                  onChange={(e) =>
                    setCatForm((f) => ({
                      ...f,
                      sort_order: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
              {catFormMsg && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg ${catFormMsg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}
                >
                  {catFormMsg.text}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={saveCategory}
                  className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition"
                >
                  ذخیره
                </button>
                <button
                  type="button"
                  onClick={() => setShowCategoryForm(false)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition"
                >
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUserForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={() => setShowUserForm(false)}
        >
          <div
            className="bg-white rounded-2xl p-5 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold mb-4 text-gray-800">
              {editingUser ? "ویرایش کاربر" : "کاربر جدید"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  نام کاربری <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={userForm.username}
                  onChange={(e) =>
                    setUserForm((form) => ({
                      ...form,
                      username: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  dir="ltr"
                  placeholder="username"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  رمز عبور{" "}
                  {editingUser ? (
                    <span className="text-gray-400">(خالی = بدون تغییر)</span>
                  ) : (
                    <span className="text-rose-500">*</span>
                  )}
                </label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) =>
                    setUserForm((form) => ({
                      ...form,
                      password: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                  placeholder={editingUser ? "خالی = بدون تغییر" : "رمز عبور"}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  سطح دسترسی <span className="text-rose-500">*</span>
                </label>
                <div className="space-y-2">
                  {(
                    ["superadmin", "link_manager", "sales_manager"] as Role[]
                  ).map((role) => {
                    const color = roleColor(role);

                    return (
                      <label
                        key={role}
                        className="flex items-start gap-3 cursor-pointer p-2.5 rounded-xl border transition"
                        style={{
                          borderColor:
                            userForm.role === role ? color + "50" : "#f3f4f6",
                          background:
                            userForm.role === role
                              ? color + "08"
                              : "transparent",
                        }}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role}
                          checked={userForm.role === role}
                          onChange={() =>
                            setUserForm((form) => ({ ...form, role }))
                          }
                          className="mt-0.5 accent-rose-500"
                        />
                        <div>
                          <div
                            className="text-xs font-semibold"
                            style={{
                              color: userForm.role === role ? color : "#374151",
                            }}
                          >
                            {ROLE_LABELS[role]}
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            {roleDescription(role)}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
              {userFormMsg && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg ${userFormMsg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}
                >
                  {userFormMsg.text}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={saveUser}
                  className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition"
                >
                  ذخیره
                </button>
                <button
                  onClick={() => setShowUserForm(false)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition"
                >
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] p-4"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-gray-800 mb-2">
              {confirmDialog.title}
            </h3>
            <p className="text-xs text-gray-500 leading-6 mb-5">
              {confirmDialog.text}
            </p>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  const action = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  await action();
                }}
                className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition"
              >
                {confirmDialog.actionText}
              </button>
              <button
                onClick={() => setConfirmDialog(null)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200 transition"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed top-4 left-4 z-[70] space-y-2 w-[min(22rem,calc(100vw-2rem))]">
        {toasts.map((toast) => {
          const color =
            toast.type === "ok"
              ? "emerald"
              : toast.type === "error"
                ? "rose"
                : "blue";
          return (
            <div
              key={toast.id}
              className={`rounded-2xl border bg-white px-4 py-3 text-xs shadow-lg ${
                color === "emerald"
                  ? "border-emerald-100 text-emerald-700"
                  : color === "rose"
                    ? "border-rose-100 text-rose-600"
                    : "border-blue-100 text-blue-600"
              }`}
            >
              {toast.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}

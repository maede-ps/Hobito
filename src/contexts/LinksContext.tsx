"use client";

import { createContext, useContext, type ReactNode } from "react";
import linksData from "../../public/links.json";

export type LinkItem = {
  id: string;
  category_id: string;
  title: string;
  url: string;
  icon?: string;
  sort_order?: number;
};

export type LinkCategory = {
  id: string;
  name: string;
  icon: string;
  color: string;
  links: LinkItem[];
};

type LinksContextValue = {
  links: LinkItem[];
  categories: LinkCategory[];
};

const categoryMeta: Record<string, Omit<LinkCategory, "id" | "links">> = {
  c02: { name: "موسیقی", icon: "♪", color: "#7c3aed" },
};

const links = (linksData as LinkItem[]).toSorted(
  (a, b) =>
    (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
    a.title.localeCompare(b.title, "fa"),
);

const categories = Object.entries(
  links.reduce<Record<string, LinkItem[]>>((groups, link) => {
    groups[link.category_id] = [...(groups[link.category_id] ?? []), link];
    return groups;
  }, {}),
).map(([id, categoryLinks]) => ({
  id,
  ...(categoryMeta[id] ?? { name: "دسته‌بندی", icon: "#", color: "#e11d48" }),
  links: categoryLinks,
}));

const LinksContext = createContext<LinksContextValue | null>(null);

export function LinksProvider({ children }: { children: ReactNode }) {
  return (
    <LinksContext.Provider value={{ links, categories }}>
      {children}
    </LinksContext.Provider>
  );
}

export function useLinks() {
  const context = useContext(LinksContext);

  if (!context) {
    throw new Error("useLinks must be used inside LinksProvider");
  }

  return context;
}

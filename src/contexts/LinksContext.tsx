"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type SocialLinks = {
  Bale?: string;
  Rubika?: string;
  Eitaa?: string;
};

export type LinkItem = {
  id: string;
  category_id: string;
  title: string;
  url: string;
  icon?: string;
  sort_order?: number;
  description?: string;
  is_pinned?: number;
  pin_label?: string;
  has_offer?: number;
  socials?: SocialLinks;
};

export type LinkCategory = {
  id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  links: LinkItem[];
};

type LinksContextValue = {
  links: LinkItem[];
  categories: LinkCategory[];
  loading: boolean;
};

const LinksContext = createContext<LinksContextValue | null>(null);

export function LinksProvider({ children }: { children: ReactNode }) {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [categories, setCategories] = useState<LinkCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then(r => r.json()),
      fetch("/api/links?public=1").then(r => r.json()),
    ])
      .then(([cats, lnks]: [Omit<LinkCategory, "links">[], LinkItem[]]) => {
        const sortedLinks = [...lnks].sort(
          (a, b) =>
            (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
            a.title.localeCompare(b.title, "fa"),
        );
        const builtCategories = cats
          .map(cat => ({
            ...cat,
            links: sortedLinks.filter(l => l.category_id === cat.id),
          }))
          .filter(cat => cat.links.length > 0);
        setLinks(sortedLinks);
        setCategories(builtCategories);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <LinksContext.Provider value={{ links, categories, loading }}>
      {children}
    </LinksContext.Provider>
  );
}

export function useLinks() {
  const context = useContext(LinksContext);
  if (!context) throw new Error("useLinks must be used inside LinksProvider");
  return context;
}

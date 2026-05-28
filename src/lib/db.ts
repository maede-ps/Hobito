import fs from 'fs';
import path from 'path';

export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: string;
};

const DATA_DIR = path.join(process.cwd(), 'data');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readCategories(): Category[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(CATEGORIES_FILE)) return [];
    return JSON.parse(fs.readFileSync(CATEGORIES_FILE, 'utf-8')) as Category[];
  } catch {
    return [];
  }
}

function writeCategories(categories: Category[]): void {
  ensureDataDir();
  categories.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2), 'utf-8');
}

export function getCategories(): Category[] {
  return readCategories();
}

export function createCategory(data: Omit<Category, 'id' | 'created_at'> & { id?: string }): string {
  const categories = readCategories();
  const id = data.id || `cat-${crypto.randomUUID().slice(0, 8)}`;
  categories.push({
    id,
    name: data.name,
    icon: data.icon || '📁',
    color: data.color || '#e11d48',
    sort_order: data.sort_order ?? categories.length,
    created_at: new Date().toISOString(),
  });
  writeCategories(categories);
  return id;
}

export function updateCategory(id: string, data: Partial<Omit<Category, 'id' | 'created_at'>>): boolean {
  const categories = readCategories();
  const idx = categories.findIndex(c => c.id === id);
  if (idx === -1) return false;
  categories[idx] = { ...categories[idx], ...data, id, created_at: categories[idx].created_at };
  writeCategories(categories);
  return true;
}

export function deleteCategory(id: string): boolean {
  const categories = readCategories();
  const filtered = categories.filter(c => c.id !== id);
  if (filtered.length === categories.length) return false;
  writeCategories(filtered);
  return true;
}

// ── Links ─────────────────────────────────────────────────────────────

export type SocialLinks = {
  Bale?: string;
  Rubika?: string;
  Eitaa?: string;
};

export type LinkRecord = {
  id: string;
  category_id: string;
  title: string;
  url: string;
  description: string;
  is_pinned: number;
  pin_label: string;
  has_offer: number;
  offer_text: string;
  offer_code: string;
  offer_type: string;
  sort_order: number;
  socials: SocialLinks;
  icon?: string;
  created_at: string;
};

const LINKS_FILE = path.join(process.cwd(), 'public', 'links.json');

function readLinks(): LinkRecord[] {
  try {
    if (!fs.existsSync(LINKS_FILE)) return [];
    return JSON.parse(fs.readFileSync(LINKS_FILE, 'utf-8')) as LinkRecord[];
  } catch {
    return [];
  }
}

function writeLinks(links: LinkRecord[]): void {
  links.sort((a, b) => {
    const catCmp = a.category_id.localeCompare(b.category_id);
    if (catCmp !== 0) return catCmp;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });
  fs.writeFileSync(LINKS_FILE, JSON.stringify(links, null, 2), 'utf-8');
}

// admin list — no icons (keeps response small ~105KB)
export function getLinks(): Omit<LinkRecord, 'icon'>[] {
  return readLinks().map(({ icon: _icon, ...rest }) => rest);
}

// public page — includes icons so favicons render
export function getLinksPublic(): LinkRecord[] {
  return readLinks();
}

export function createLink(data: Omit<LinkRecord, 'id' | 'created_at' | 'icon'>): string {
  const links = readLinks();
  const id = `link-${crypto.randomUUID().slice(0, 8)}`;
  links.push({ id, ...data, icon: '', created_at: new Date().toISOString() });
  writeLinks(links);
  return id;
}

export function updateLink(id: string, data: Partial<Omit<LinkRecord, 'id' | 'created_at' | 'icon'>>): boolean {
  const links = readLinks();
  const idx = links.findIndex(l => l.id === id);
  if (idx === -1) return false;
  links[idx] = { ...links[idx], ...data, id, created_at: links[idx].created_at, icon: links[idx].icon };
  writeLinks(links);
  return true;
}

export function deleteLink(id: string): boolean {
  const links = readLinks();
  const filtered = links.filter(l => l.id !== id);
  if (filtered.length === links.length) return false;
  writeLinks(filtered);
  return true;
}

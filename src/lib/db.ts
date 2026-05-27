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

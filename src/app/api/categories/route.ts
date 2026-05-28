import { NextRequest, NextResponse } from 'next/server';
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/lib/db';
import fs from 'fs';
import path from 'path';

function getLinkCounts(): Record<string, number> {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'links.json'), 'utf-8')) as { category_id: string }[];
    return data.reduce<Record<string, number>>((acc, link) => {
      acc[link.category_id] = (acc[link.category_id] ?? 0) + 1;
      return acc;
    }, {});
  } catch {
    return {};
  }
}

export async function GET() {
  const categories = getCategories();
  const counts = getLinkCounts();
  return NextResponse.json(categories.map(c => ({ ...c, link_count: counts[c.id] ?? 0 })));
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const id = createCategory(data);
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const ok = updateCategory(id, data);
  return NextResponse.json({ ok });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const ok = deleteCategory(id);
  return NextResponse.json({ ok });
}

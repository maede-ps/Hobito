import { NextRequest, NextResponse } from 'next/server';
import { getLinks, getLinksPublic, createLink, updateLink, deleteLink } from '@/lib/db';

export async function GET(req: NextRequest) {
  const isPublic = req.nextUrl.searchParams.get('public') === '1';
  return NextResponse.json(isPublic ? getLinksPublic() : getLinks());
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const id = createLink({
    category_id: data.category_id ?? '',
    title: data.title ?? '',
    url: data.url ?? '',
    description: data.description ?? '',
    is_pinned: data.is_pinned ?? 0,
    pin_label: data.pin_label ?? '',
    has_offer: data.has_offer ?? 0,
    offer_text: data.offer_text ?? '',
    offer_code: data.offer_code ?? '',
    offer_type: data.offer_type ?? 'code',
    sort_order: data.sort_order ?? 0,
    socials: data.socials ?? {},
    icon: data.icon ?? '',
  });
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const ok = updateLink(id, data);
  return NextResponse.json({ ok });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const ok = deleteLink(id);
  return NextResponse.json({ ok });
}

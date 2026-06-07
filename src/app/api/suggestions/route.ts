import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { createLink } from "@/lib/db";

const FILE = path.join(process.cwd(), "data", "suggestions.json");

type Suggestion = {
  id: string; title: string; url: string; description: string;
  suggested_category: string; submitter_name: string;
  status: "pending" | "approved" | "rejected"; created_at: string;
};

function read(): Suggestion[] {
  try { return JSON.parse(fs.readFileSync(FILE, "utf-8")); } catch { return []; }
}
function write(data: Suggestion[]) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET() {
  return NextResponse.json(read());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.title?.trim() || !body.url?.trim())
    return NextResponse.json({ error: "title and url required" }, { status: 400 });
  const record: Suggestion = {
    id: `sug-${crypto.randomUUID().slice(0, 8)}`,
    title: body.title.trim(),
    url: body.url.trim(),
    description: body.description?.trim() ?? "",
    suggested_category: body.suggested_category?.trim() ?? "",
    submitter_name: body.submitter_name?.trim() ?? "",
    status: "pending",
    created_at: new Date().toISOString(),
  };
  const list = read();
  list.unshift(record);
  write(list);
  return NextResponse.json(record, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, status, category_id } = await req.json();
  const list = read();
  const idx = list.findIndex(s => s.id === id);
  if (idx === -1) return NextResponse.json({ error: "not found" }, { status: 404 });
  let createdLink = null;
  if (status === "approved" && list[idx].status !== "approved") {
    if (!category_id) return NextResponse.json({ error: "category_id required" }, { status: 400 });
    const suggestion = list[idx];
    const linkUrl = /^https?:\/\//i.test(suggestion.url) ? suggestion.url : `https://${suggestion.url}`;
    const link = {
      category_id,
      title: suggestion.title,
      url: linkUrl,
      description: suggestion.description ?? "",
      is_pinned: 0,
      pin_label: "",
      has_offer: 0,
      offer_text: "",
      offer_code: "",
      offer_type: "code",
      sort_order: 0,
      socials: {},
      icon: "",
    };
    const linkId = createLink(link);
    createdLink = { id: linkId, ...link, created_at: new Date().toISOString() };
  }
  list[idx].status = status;
  write(list);
  return NextResponse.json({ suggestion: list[idx], link: createdLink });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  write(read().filter(s => s.id !== id));
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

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
  const { id, status } = await req.json();
  const list = read();
  const idx = list.findIndex(s => s.id === id);
  if (idx === -1) return NextResponse.json({ error: "not found" }, { status: 404 });
  list[idx].status = status;
  write(list);
  return NextResponse.json(list[idx]);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  write(read().filter(s => s.id !== id));
  return NextResponse.json({ ok: true });
}

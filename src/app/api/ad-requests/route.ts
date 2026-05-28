import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "ad-requests.json");

type AdRequest = { id: string; name: string; contact: string; message: string; created_at: string };

function read(): AdRequest[] {
  try { return JSON.parse(fs.readFileSync(FILE, "utf-8")); } catch { return []; }
}
function write(data: AdRequest[]) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET() {
  return NextResponse.json(read());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.contact?.trim()) return NextResponse.json({ error: "contact required" }, { status: 400 });
  const record: AdRequest = {
    id: `ad-${crypto.randomUUID().slice(0, 8)}`,
    name: body.name?.trim() ?? "",
    contact: body.contact.trim(),
    message: body.message?.trim() ?? "",
    created_at: new Date().toISOString(),
  };
  const list = read();
  list.unshift(record);
  write(list);
  return NextResponse.json(record, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const list = read().filter(r => r.id !== id);
  write(list);
  return NextResponse.json({ ok: true });
}

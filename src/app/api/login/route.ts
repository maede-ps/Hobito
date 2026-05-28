import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "settings.json");

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  try {
    const s = JSON.parse(fs.readFileSync(FILE, "utf-8"));
    if (username === s.admin_username && password === s.admin_password)
      return NextResponse.json({ ok: true });
  } catch {}
  return NextResponse.json({ error: "نام کاربری یا رمز عبور اشتباه است" }, { status: 401 });
}

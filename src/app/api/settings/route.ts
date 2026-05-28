import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "settings.json");

type Settings = {
  site_name: string; site_subtitle: string; contact_email: string;
  theme_color: string; logo_url: string;
  admin_username: string; admin_password: string;
};

const DEFAULTS: Settings = {
  site_name: "Hobito", site_subtitle: "", contact_email: "",
  theme_color: "#e11d48", logo_url: "",
  admin_username: "admin", admin_password: "admin123",
};

function read(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(FILE, "utf-8")) }; }
  catch { return DEFAULTS; }
}

export async function GET() {
  const { admin_password: _, admin_username: __, ...pub } = read();
  return NextResponse.json(pub);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const current = read();

  // password change: requires current_password, then updates credentials
  if (body._changePassword) {
    if (body.current_password !== current.admin_password)
      return NextResponse.json({ error: "رمز فعلی اشتباه است" }, { status: 400 });
    const updated = {
      ...current,
      ...(body.new_username?.trim() ? { admin_username: body.new_username.trim() } : {}),
      ...(body.new_password ? { admin_password: body.new_password } : {}),
    };
    fs.writeFileSync(FILE, JSON.stringify(updated, null, 2), "utf-8");
    return NextResponse.json({ ok: true });
  }

  // regular settings update — never overwrite credentials via this path
  const { admin_password: _p, admin_username: _u, _changePassword: _c, ...safe } = body;
  const updated = { ...current, ...safe };
  fs.writeFileSync(FILE, JSON.stringify(updated, null, 2), "utf-8");
  const { admin_password: __, admin_username: ___, ...pub } = updated;
  return NextResponse.json(pub);
}

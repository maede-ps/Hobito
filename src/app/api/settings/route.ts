import { NextRequest, NextResponse } from "next/server";
import { readSettings, writeSettings } from "@/lib/adminAuth";

export async function GET() {
  const settings = readSettings();
  const pub = {
    site_name: settings.site_name,
    site_subtitle: settings.site_subtitle,
    contact_email: settings.contact_email,
    theme_color: settings.theme_color,
    logo_url: settings.logo_url,
  };
  return NextResponse.json(pub);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const current = readSettings();

  // password change: requires current_password, then updates credentials
  if (body._changePassword) {
    if (body.current_password !== current.admin_password)
      return NextResponse.json({ error: "رمز فعلی اشتباه است" }, { status: 400 });
    const updated = {
      ...current,
      ...(body.new_username?.trim() ? { admin_username: body.new_username.trim() } : {}),
      ...(body.new_password ? { admin_password: body.new_password } : {}),
    };
    writeSettings(updated);
    return NextResponse.json({ ok: true });
  }

  // regular settings update — never overwrite credentials via this path
  const safe = {
    site_name: body.site_name,
    site_subtitle: body.site_subtitle,
    contact_email: body.contact_email,
    theme_color: body.theme_color,
    logo_url: body.logo_url,
  };
  const updated = { ...current, ...safe };
  writeSettings(updated);
  const pub = {
    site_name: updated.site_name,
    site_subtitle: updated.site_subtitle,
    contact_email: updated.contact_email,
    theme_color: updated.theme_color,
    logo_url: updated.logo_url,
  };
  return NextResponse.json(pub);
}

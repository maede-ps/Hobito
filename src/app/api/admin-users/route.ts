import { NextRequest, NextResponse } from "next/server";
import { type AdminUserRecord, publicAdminUsers, readSettings, writeSettings } from "@/lib/adminAuth";

export async function GET() {
  return NextResponse.json(publicAdminUsers());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const settings = readSettings();
  const username = body.username?.trim();
  const password = body.password;
  const role = body.role;

  if (!username || !password || !["superadmin", "link_manager", "sales_manager"].includes(role)) {
    return NextResponse.json({ error: "اطلاعات کاربر کامل نیست" }, { status: 400 });
  }

  if (username === settings.admin_username || settings.admin_users.some(user => user.username === username)) {
    return NextResponse.json({ error: "این نام کاربری قبلاً ثبت شده است" }, { status: 400 });
  }

  const user: AdminUserRecord = {
    id: Date.now(),
    username,
    password,
    role,
  };

  settings.admin_users = [...settings.admin_users, user];
  writeSettings(settings);

  const publicUser = { id: user.id, username: user.username, role: user.role };
  return NextResponse.json(publicUser, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const settings = readSettings();
  const id = Number(body.id);
  const username = body.username?.trim();
  const role = body.role;
  const idx = settings.admin_users.findIndex(user => user.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "کاربر پیدا نشد" }, { status: 404 });
  }

  if (!username || !["superadmin", "link_manager", "sales_manager"].includes(role)) {
    return NextResponse.json({ error: "اطلاعات کاربر کامل نیست" }, { status: 400 });
  }

  const duplicate = username === settings.admin_username || settings.admin_users.some(user => user.id !== id && user.username === username);
  if (duplicate) {
    return NextResponse.json({ error: "این نام کاربری قبلاً ثبت شده است" }, { status: 400 });
  }

  settings.admin_users[idx] = {
    ...settings.admin_users[idx],
    username,
    role,
    ...(body.password ? { password: body.password } : {}),
  };
  writeSettings(settings);

  const saved = settings.admin_users[idx];
  const publicUser = { id: saved.id, username: saved.username, role: saved.role };
  return NextResponse.json(publicUser);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const settings = readSettings();
  settings.admin_users = settings.admin_users.filter(user => user.id !== Number(id));
  writeSettings(settings);
  return NextResponse.json({ ok: true });
}

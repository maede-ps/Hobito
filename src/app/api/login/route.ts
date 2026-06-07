import { NextRequest, NextResponse } from "next/server";
import { readSettings } from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  const settings = readSettings();
  if (username === settings.admin_username && password === settings.admin_password) {
    return NextResponse.json({ ok: true, user: { id: 1, username, role: "superadmin" } });
  }
  const user = settings.admin_users.find(admin => admin.username === username && admin.password === password);
  if (user) {
    const publicUser = { id: user.id, username: user.username, role: user.role };
    return NextResponse.json({ ok: true, user: publicUser });
  }
  return NextResponse.json({ error: "نام کاربری یا رمز عبور اشتباه است" }, { status: 401 });
}

import fs from "fs";
import path from "path";

export type Role = "superadmin" | "link_manager" | "sales_manager";

export type AdminUserRecord = {
  id: number;
  username: string;
  password: string;
  role: Role;
};

export type PublicAdminUser = Omit<AdminUserRecord, "password">;

export type SettingsWithAdmins = {
  site_name: string;
  site_subtitle: string;
  contact_email: string;
  theme_color: string;
  logo_url: string;
  admin_username: string;
  admin_password: string;
  admin_users: AdminUserRecord[];
};

const FILE = path.join(process.cwd(), "data", "settings.json");

const DEFAULTS: SettingsWithAdmins = {
  site_name: "Hobito",
  site_subtitle: "",
  contact_email: "",
  theme_color: "#e11d48",
  logo_url: "",
  admin_username: "admin",
  admin_password: "admin123",
  admin_users: [],
};

export function readSettings(): SettingsWithAdmins {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf-8"));
    return { ...DEFAULTS, ...parsed, admin_users: parsed.admin_users ?? [] };
  } catch {
    return DEFAULTS;
  }
}

export function writeSettings(settings: SettingsWithAdmins): void {
  fs.writeFileSync(FILE, JSON.stringify(settings, null, 2), "utf-8");
}

export function publicAdminUsers(settings = readSettings()): PublicAdminUser[] {
  const mainAdmin: PublicAdminUser = {
    id: 1,
    username: settings.admin_username,
    role: "superadmin",
  };

  return [
    mainAdmin,
    ...settings.admin_users.map(user => ({
      id: user.id,
      username: user.username,
      role: user.role,
    })),
  ];
}

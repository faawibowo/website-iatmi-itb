"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";

export interface SidebarItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: string[];
}

// Menu items mirror the role table in CLAUDE.md section 7. "semua member"
// means every logged-in user sees it; any other entries are role names that
// gate visibility against the real session's `user.roles` (from /auth/me).
export const sidebarItems: SidebarItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["semua member"],
  },
  {
    href: "/dashboard/posts",
    label: "Kelola Post",
    icon: FileText,
    roles: ["content_creator", "admin", "super_admin"],
  },
  {
    href: "/dashboard/evaluations",
    label: "Evaluations",
    icon: ShieldCheck,
    roles: ["semua member"],
  },
  {
    href: "/dashboard/users",
    label: "Kelola User",
    icon: Users,
    roles: ["admin", "super_admin"],
  },
  // TODO(nafian): tambahkan menu "Divisi" (href "/dashboard/divisions", role admin & super_admin)
  // di sini — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 4", langkah 6. Ikon: pakai `Building2` dari lucide-react.
  {
    href: "/dashboard/roles",
    label: "Roles & Permissions",
    icon: ShieldCheck,
    roles: ["super_admin"],
  },
  {
    href: "/dashboard/profile",
    label: "Profil Saya",
    icon: UserCog,
    roles: ["semua member"],
  },
];

function isItemVisible(item: SidebarItem, roles: string[] | undefined) {
  if (item.roles.includes("semua member")) return true;
  if (!roles) return false;
  return item.roles.some((role) => roles.includes(role));
}

export function DashboardSidebarNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const visibleItems = sidebarItems.filter((item) =>
    isItemVisible(item, user?.roles)
  );

  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
      {visibleItems.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname?.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-neutral-dark/80 hover:bg-muted"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-background md:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-4">
        <Image
          src="/logo/logo-full-color.jpeg"
          alt="Logo IATMI SM ITB"
          width={32}
          height={32}
          className="h-8 w-8 rounded-full object-cover"
        />
        <span className="font-display text-sm italic text-primary">
          IATMI SM ITB
        </span>
      </div>
      <DashboardSidebarNav />
    </aside>
  );
}

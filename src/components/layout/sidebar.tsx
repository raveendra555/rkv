"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Hotel, Calendar, Star, Users,
  DollarSign, BarChart2, Settings, ChevronRight, LogOut, Shield
} from "lucide-react";
import type { Role } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  // Super Admin
  { href: "/super-admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { href: "/super-admin/hotels", label: "All Hotels", icon: <Hotel className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { href: "/super-admin/users", label: "Users", icon: <Users className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { href: "/super-admin/bookings", label: "Bookings", icon: <Calendar className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { href: "/super-admin/reviews", label: "Reviews", icon: <Star className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { href: "/super-admin/commissions", label: "Commissions", icon: <DollarSign className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  { href: "/super-admin/analytics", label: "Analytics", icon: <BarChart2 className="h-4 w-4" />, roles: ["SUPER_ADMIN"] },
  // Admin (Hotel Owner)
  { href: "/admin", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" />, roles: ["ADMIN"] },
  { href: "/admin/hotels", label: "My Hotels", icon: <Hotel className="h-4 w-4" />, roles: ["ADMIN"] },
  { href: "/admin/bookings", label: "Bookings", icon: <Calendar className="h-4 w-4" />, roles: ["ADMIN"] },
  { href: "/admin/analytics", label: "Analytics", icon: <BarChart2 className="h-4 w-4" />, roles: ["ADMIN"] },
  // User
  { href: "/dashboard", label: "My Trips", icon: <Calendar className="h-4 w-4" />, roles: ["USER"] },
  { href: "/dashboard/reviews", label: "My Reviews", icon: <Star className="h-4 w-4" />, roles: ["USER"] },
];

interface SidebarProps {
  role: Role;
  userName: string;
  onLogout: () => void;
}

export function Sidebar({ role, userName, onLogout }: SidebarProps) {
  const pathname = usePathname();

  const filtered = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <aside className="flex h-full w-64 flex-col border-r border-gray-100 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-gray-100 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-luxury-red-700">
          <Shield className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">LuxStay</p>
          <p className="text-xs text-gray-500 capitalize">{role.replace("_", " ").toLowerCase()}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-0.5">
          {filtered.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors group",
                    active
                      ? "bg-luxury-red-50 text-luxury-red-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(active ? "text-luxury-red-700" : "text-gray-400 group-hover:text-gray-600")}>
                      {item.icon}
                    </span>
                    {item.label}
                  </div>
                  {active && <ChevronRight className="h-3.5 w-3.5 text-luxury-red-600" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User & Logout */}
      <div className="border-t border-gray-100 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-luxury-red-700 text-white text-sm font-semibold">
            {userName[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{userName}</p>
            <p className="text-xs text-gray-500 truncate capitalize">{role.replace("_", " ").toLowerCase()}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

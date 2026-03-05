"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Hotel, LogOut, User, BarChart2, ChevronDown } from "lucide-react";
import type { SafeUser } from "@/types";
import { cn } from "@/lib/utils";

interface NavbarProps {
  user?: SafeUser | null;
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dashboardHref =
    user?.role === "SUPER_ADMIN"
      ? "/super-admin"
      : user?.role === "ADMIN"
      ? "/admin"
      : "/dashboard";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-luxury-red-700 shadow-luxury">
            <Hotel className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-luxury-black tracking-tight">
            Lux<span className="text-luxury-red-700">Stay</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/hotels" className="text-sm font-medium text-gray-600 hover:text-luxury-red-700 transition-colors">
            Hotels
          </Link>
          <Link href="/hotels?sortBy=rating" className="text-sm font-medium text-gray-600 hover:text-luxury-red-700 transition-colors">
            Top Rated
          </Link>
        </nav>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-luxury-red-700 flex items-center justify-center text-white text-sm font-semibold">
                  {user.name[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700">{user.name}</span>
                <ChevronDown className={cn("h-4 w-4 text-gray-500 transition-transform", profileOpen && "rotate-180")} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-gray-100 bg-white shadow-card-hover z-50">
                  <div className="p-1">
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setProfileOpen(false)}
                    >
                      <BarChart2 className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setProfileOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 pt-2">
          <nav className="flex flex-col gap-1">
            <Link href="/hotels" className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Hotels</Link>
            {user ? (
              <>
                <Link href={dashboardHref} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Dashboard</Link>
                <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 text-left">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Sign in</Link>
                <Link href="/register" className="rounded-lg px-3 py-2 text-sm font-medium text-luxury-red-700 hover:bg-red-50">Get started</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

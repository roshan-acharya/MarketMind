"use client";

import {
  LayoutDashboard,
  Plus,
  BarChart3,
  BookOpen,
  Image,
  User,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useAppState } from "@/app/context";
import { emptyProfile } from "@/app/lib/data";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "Create", icon: Plus },
  { href: "/result", label: "Results", icon: BarChart3 },
  { href: "/prompts", label: "Prompts", icon: BookOpen },
  { href: "/assets", label: "Assets", icon: Image },
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, setProfile, setOnboarded } = useAppState();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tooltip, setTooltip] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    localStorage.removeItem("marketmind:profileCache");
    setProfile(emptyProfile);
    setOnboarded(false);
    setMenuOpen(false);
    router.push("/");
  }

  const initials = profile.name
    ? profile.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <nav className="fixed left-3 top-1/2 z-50 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-neutral-200 bg-white/80 px-2 py-3 shadow-lg backdrop-blur-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <div key={item.href} className="relative">
            <Link
              href={item.href}
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
                isActive
                  ? "bg-neutral-900 text-white shadow-sm"
                  : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
              }`}
              onMouseEnter={() => setTooltip(item.label)}
              onMouseLeave={() => setTooltip(null)}
            >
              <Icon className="h-4 w-4" />
            </Link>
            {tooltip === item.label && (
              <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 shadow-sm">
                {item.label}
              </span>
            )}
          </div>
        );
      })}

      <div className="my-1 h-px w-6 bg-neutral-200" />

      <div ref={menuRef} className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          onMouseEnter={() => setTooltip("Profile")}
          onMouseLeave={() => setTooltip(null)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          {initials}
        </button>
        {tooltip === "Profile" && (
          <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 shadow-sm">
            Profile
          </span>
        )}
        {menuOpen && (
          <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 min-w-36 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg">
            <div className="border-b border-neutral-100 px-4 py-3">
              <p className="text-sm font-medium text-neutral-900">{profile.name}</p>
              <p className="text-xs text-neutral-500">{profile.category}</p>
            </div>
            <Link
              href="/profile"
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
              onClick={() => setMenuOpen(false)}
            >
              <User className="h-4 w-4" />
              Edit profile
            </Link>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

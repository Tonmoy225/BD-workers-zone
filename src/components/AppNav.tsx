"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { HiOutlineShieldCheck, HiOutlineArrowRightOnRectangle } from "react-icons/hi2";
import {
  HiOutlineHome,
  HiOutlineBell,
  HiOutlineClipboardDocumentList,
  HiOutlineCog6Tooth,
  HiOutlineUserCircle,
  HiOutlineBriefcase,
  HiOutlineDocumentText,
} from "react-icons/hi2";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: HiOutlineHome },
  { href: "/jobs", label: "Challenges", icon: HiOutlineDocumentText },
  { href: "/worker", label: "Worker", icon: HiOutlineBriefcase },
  { href: "/notifications", label: "Alerts", icon: HiOutlineBell },
  { href: "/bookings", label: "Timeline", icon: HiOutlineClipboardDocumentList },
  { href: "/profile", label: "Profile", icon: HiOutlineUserCircle },
  { href: "/settings", label: "Settings", icon: HiOutlineCog6Tooth },
];

export default function AppNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";

  return (
    <>
      {/* Desktop top nav */}
      <header className="hidden md:flex sticky top-0 z-40 items-center justify-between border-b border-brand-100 bg-white/90 px-4 py-3 backdrop-blur xl:px-8">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Logo size={36} withWordmark={false} light={false} />
          <span className="hidden font-display text-lg font-semibold text-brand-700 xl:inline">BD Fixer</span>
        </Link>
        <nav className="flex items-center gap-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`${["/notifications", "/settings"].includes(href) ? "hidden xl:flex" : "flex"} items-center gap-1.5 rounded-full px-2.5 py-2 text-[13px] font-medium transition xl:px-4 xl:text-sm ${
                  active ? "bg-brand-500 text-white shadow-card" : "text-gray-600 hover:bg-brand-50 hover:text-brand-700"
                }`}
              >
                <Icon className="h-4 w-4 xl:h-5 xl:w-5" />
                {label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[13px] font-medium transition xl:px-4 xl:text-sm ${
                pathname.startsWith("/admin")
                  ? "bg-brand-800 text-white shadow-card"
                  : "text-brand-700 hover:bg-brand-50"
              }`}
            >
              <HiOutlineShieldCheck className="h-4 w-4 xl:h-5 xl:w-5" />
              Admin
            </Link>
          )}
          <ThemeToggle compact />
          {session?.user && (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Log out"
              className="flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[13px] font-medium text-gray-600 transition hover:bg-red-50 hover:text-red-600 xl:px-4 xl:text-sm dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <HiOutlineArrowRightOnRectangle className="h-4 w-4 xl:h-5 xl:w-5" />
              <span className="hidden xl:inline">Log out</span>
            </button>
          )}
        </nav>
      </header>

      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between border-b border-brand-100 bg-white/95 px-4 py-2 backdrop-blur dark:border-slate-800 dark:bg-[#101823]/95">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Logo size={28} withWordmark={false} light={false} />
          <span className="font-display text-base font-semibold text-brand-700 dark:text-brand-300">BD Fixer</span>
        </Link>
        <ThemeToggle compact />
      </header>

      {/* Mobile bottom nav — primary destinations only */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-gray-200 bg-white/95 py-2 shadow-nav backdrop-blur">
        {NAV_ITEMS.filter((item) => ["/dashboard", "/jobs", "/worker", "/bookings", "/profile"].includes(item.href)).map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href} className="flex flex-col items-center gap-0.5 px-2 py-1">
              <Icon className={`h-6 w-6 ${active ? "text-brand-500" : "text-gray-400"}`} />
              <span className={`text-[10px] font-medium ${active ? "text-brand-600" : "text-gray-400"}`}>{label}</span>
            </Link>
          );
        })}
        {session?.user && (
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex flex-col items-center gap-0.5 px-2 py-1"
          >
            <HiOutlineArrowRightOnRectangle className="h-6 w-6 text-gray-400" />
            <span className="text-[10px] font-medium text-gray-400">Log out</span>
          </button>
        )}
      </nav>
    </>
  );
}

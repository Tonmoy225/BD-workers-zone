"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import AppNav from "@/components/AppNav";
import DashboardContent from "@/components/DashboardContent";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuthGate } from "@/components/AuthGate";

export default function HomePage() {
  const { data: session } = useSession();
  const { openAuth } = useAuthGate();
  const signedIn = !!session?.user;

  return (
    <div className="min-h-screen bg-background">
      {signedIn ? (
        <AppNav />
      ) : (
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-brand-100 bg-white/95 px-4 py-2.5 backdrop-blur md:px-8 dark:border-slate-800 dark:bg-[#101823]/95">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Logo size={32} withWordmark={false} light={false} />
            <span className="font-display text-lg font-semibold text-brand-700 dark:text-brand-200">BD Fixer</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-medium text-gray-600 md:flex dark:text-slate-300">
            <Link href="/categories" className="hover:text-brand-700">Categories</Link>
            <Link href="/jobs" className="hover:text-brand-700">Challenges</Link>
            <Link href="/workers" className="hover:text-brand-700">Workers</Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 sm:block dark:text-brand-200"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-card hover:bg-brand-600"
            >
              Sign up
            </button>
          </div>
        </header>
      )}

      <DashboardContent publicPreview={!signedIn} />
    </div>
  );
}

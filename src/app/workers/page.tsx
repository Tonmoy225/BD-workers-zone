"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import AppNav from "@/components/AppNav";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import WorkerCard, { type WorkerCardData } from "@/components/WorkerCard";
import { useAuthGate } from "@/components/AuthGate";

export default function WorkersPage() {
  const { data: session } = useSession();
  const { openAuth } = useAuthGate();
  const signedIn = !!session?.user;
  const [workers, setWorkers] = useState<WorkerCardData[] | null>(null);

  useEffect(() => {
    fetch("/api/workers").then((r) => r.json()).then(setWorkers).catch(() => setWorkers([]));
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24">
      {signedIn ? (
        <AppNav />
      ) : (
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-brand-100 bg-white/95 px-4 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-[#101823]/95">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Logo size={32} withWordmark={false} light={false} />
            <span className="font-display text-lg font-semibold text-brand-700 dark:text-brand-200">BD Fixer</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button type="button" onClick={() => openAuth("login")} className="rounded-full px-4 py-2 text-sm font-semibold text-brand-700 dark:text-brand-200">Login</button>
            <button type="button" onClick={() => openAuth("signup")} className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white">Sign up</button>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-5xl px-5 pt-6 md:pt-10">
        <h1 className="font-display text-xl font-bold text-brand-900 dark:text-brand-200">Trusted workers across Bangladesh</h1>
        <p className="mt-1 text-sm text-gray-500">Browse verified workers by trade. Sign in to book, follow or message them.</p>
        {workers === null && <p className="mt-10 text-center text-sm text-gray-400">Loading workers…</p>}
        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {workers?.map((w) => <WorkerCard key={w._id} worker={w} />)}
        </div>
      </main>
    </div>
  );
}

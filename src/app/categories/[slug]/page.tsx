"use client";

import { useEffect, useState, use as usePromise } from "react";
import Link from "next/link";
import { HiMagnifyingGlass, HiChevronLeft, HiOutlineUserCircle } from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { CATEGORY_META } from "@/lib/categories";
import type { Category } from "@/models/Worker";

type WorkerListItem = {
  _id: string;
  name: string;
  phone: string;
  ratePerVisit: number;
  available: boolean;
  photoUrl?: string;
};

export default function CategoryWorkersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = usePromise(params);
  const category = slug as Category;
  const meta = CATEGORY_META[category];

  const [workers, setWorkers] = useState<WorkerListItem[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch(`/api/workers?category=${category}`)
      .then((r) => r.json())
      .then(setWorkers)
      .catch(() => setWorkers([]));
  }, [category]);

  const filtered = (workers ?? []).filter((w) => w.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-3xl px-5 pt-6 md:pt-10">
        <div className="mb-4 flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
          <HiMagnifyingGlass className="h-5 w-5 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search here"
            className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
          />
        </div>

        <h1 className="mb-4 text-center font-display text-lg font-semibold text-brand-800">
          {meta?.label ?? "Workers"} :
        </h1>

        {workers === null && <p className="text-center text-sm text-gray-400">Loading workers…</p>}

        {workers !== null && filtered.length === 0 && (
          <p className="text-center text-sm text-gray-400">No workers found in this category yet.</p>
        )}

        <div className="space-y-3">
          {filtered.map((w) => (
            <Link
              key={w._id}
              href={`/workers/${w._id}`}
              className="flex items-center gap-3 rounded-full bg-brand-500 px-4 py-3 text-white shadow-sm transition hover:bg-brand-600"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
                <HiOutlineUserCircle className="h-6 w-6" />
              </span>
              <span className="flex-1 truncate text-sm font-medium">{w.name}</span>
              <span className="text-xs text-white/80">৳{w.ratePerVisit}</span>
            </Link>
          ))}
        </div>

        <Link
          href="/categories"
          className="mx-auto mt-8 flex w-28 items-center justify-center gap-1 rounded-full bg-gray-200 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-300"
        >
          <HiChevronLeft className="h-4 w-4" /> Back
        </Link>
      </main>
    </div>
  );
}

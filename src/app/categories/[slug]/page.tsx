"use client";

import { useEffect, useState, use as usePromise } from "react";
import Link from "next/link";
import { HiMagnifyingGlass, HiChevronLeft } from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import WorkerCard, { type WorkerCardData } from "@/components/WorkerCard";
import { CATEGORY_META } from "@/lib/categories";
import type { Category } from "@/models/Worker";

export default function CategoryWorkersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = usePromise(params);
  const category = slug as Category;
  const meta = CATEGORY_META[category];

  const [workers, setWorkers] = useState<WorkerCardData[] | null>(null);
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
      <main className="mx-auto max-w-5xl px-5 pt-6 md:pt-10">
        <div className="mb-4 flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
          <HiMagnifyingGlass className="h-5 w-5 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search here"
            className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
          />
        </div>

        <div className="mb-5 text-center">
          <h1 className="font-display text-xl font-semibold text-brand-800">
            {meta?.label ?? "Workers"}
          </h1>
          {meta && <p className="mt-1 text-xs text-gray-500">{meta.tagline} · verified workers near you</p>}
        </div>

        {workers === null && <p className="text-center text-sm text-gray-400">Loading workers…</p>}

        {workers !== null && filtered.length === 0 && (
          <p className="text-center text-sm text-gray-400">No workers found in this category yet.</p>
        )}

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((w) => (
            <WorkerCard key={w._id} worker={w} />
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

"use client";

import { useState } from "react";
import Link from "next/link";
import { HiMagnifyingGlass } from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { CATEGORY_GROUPS, CATEGORY_META } from "@/lib/categories";
import type { Category } from "@/models/Worker";

export default function CategoriesPage() {
  const [query, setQuery] = useState("");

  const entries = Object.entries(CATEGORY_META) as [Category, (typeof CATEGORY_META)[Category]][];
  const filtered = entries.filter(([, meta]) => meta.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-3xl px-5 pt-6 md:pt-10">
        <div className="mb-6 flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
          <HiMagnifyingGlass className="h-5 w-5 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search here"
            className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
          />
        </div>

        {CATEGORY_GROUPS.map((group) => {
          const groupItems = filtered.filter(([, meta]) => meta.group === group);
          if (groupItems.length === 0) return null;

          return (
            <section key={group} className="mb-7">
              <h2 className="mb-3 text-sm font-semibold text-gray-500">{group} :</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {groupItems.map(([slug, meta]) => {
                  const Icon = meta.icon;
                  return (
                    <Link
                      key={slug}
                      href={`/categories/${slug}`}
                      className="flex flex-col items-center gap-2 rounded-2xl border border-gray-100 bg-white py-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{meta.label}</span>
                      <span className="px-2 text-center text-[11px] leading-4 text-gray-400">{meta.tagline}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <p className="mt-10 text-center text-sm text-gray-400">No categories match &ldquo;{query}&rdquo;.</p>
        )}
      </main>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HiChevronLeft, HiOutlineDocumentText } from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { CATEGORY_META } from "@/lib/categories";
import { DIVISIONS } from "@/lib/format";
import type { Category } from "@/models/Worker";

export default function PostJobPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "electrician" as Category,
    budget: "",
    division: "Dhaka" as (typeof DIVISIONS)[number],
    area: "",
    address: "",
    phone: "",
    deadline: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not post your challenge.");
      return;
    }
    router.push(`/jobs/${data._id}`);
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-2xl px-5 pt-6 md:pt-10">
        <Link href="/jobs" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-brand-700">
          <HiChevronLeft className="h-5 w-5" /> Back to challenges
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-white">
            <HiOutlineDocumentText className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold text-brand-900">Post a challenge</h1>
            <p className="text-xs text-gray-500">Describe the work and let verified workers apply.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <Field label="Challenge title">
            <input required minLength={5} value={form.title} onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. AC not cooling in 3-bed flat" className={inputCls} />
          </Field>

          <Field label="What needs to be done?">
            <textarea required minLength={10} rows={4} value={form.description} onChange={(e) => set("description", e.target.value)}
              placeholder="Describe the problem, expected work and anything the worker should bring." className={inputCls} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select value={form.category} onChange={(e) => set("category", e.target.value as Category)} className={inputCls}>
                {(Object.keys(CATEGORY_META) as Category[]).map((slug) => (
                  <option key={slug} value={slug}>{CATEGORY_META[slug].label}</option>
                ))}
              </select>
            </Field>
            <Field label="Budget (BDT ৳)">
              <input required type="number" min={1} value={form.budget} onChange={(e) => set("budget", e.target.value)}
                placeholder="1200" className={inputCls} />
            </Field>
            <Field label="Division">
              <select value={form.division} onChange={(e) => set("division", e.target.value as (typeof DIVISIONS)[number])} className={inputCls}>
                {DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
            <Field label="Area / Thana">
              <input value={form.area} onChange={(e) => set("area", e.target.value)} placeholder="e.g. Banani" className={inputCls} />
            </Field>
          </div>

          <Field label="Detailed address">
            <input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Road, house, landmark" className={inputCls} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact phone">
              <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
            </Field>
            <Field label="Deadline (optional)">
              <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inputCls} />
            </Field>
          </div>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full rounded-full bg-brand-500 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-600 disabled:opacity-60">
            {loading ? "Posting…" : "Post challenge"}
          </button>
        </form>
      </main>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

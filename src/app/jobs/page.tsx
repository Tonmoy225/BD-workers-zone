"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthGate } from "@/components/AuthGate";
import {
  HiOutlineDocumentText,
  HiOutlineMapPin,
  HiOutlinePlus,
  HiOutlineBriefcase,
} from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { CATEGORY_META } from "@/lib/categories";
import { DIVISIONS, formatBDT, timeAgo } from "@/lib/format";
import type { Category } from "@/models/Worker";

type JobItem = {
  _id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  division: string;
  area?: string;
  applicantCount: number;
  createdAt: string;
  deadline?: string;
  status: string;
};

export default function JobsPage() {
  const router = useRouter();
  const { requireAuth } = useAuthGate();
  const [jobs, setJobs] = useState<JobItem[] | null>(null);
  const [category, setCategory] = useState("");
  const [division, setDivision] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({ status: "open" });
    if (category) params.set("category", category);
    if (division) params.set("division", division);
    if (query) params.set("q", query);
    fetch(`/api/jobs?${params}`)
      .then((r) => r.json())
      .then(setJobs)
      .catch(() => setJobs([]));
  }, [category, division, query]);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-5xl px-5 pt-6 md:pt-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Challenges</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-brand-900">Find work that fits your skill</h1>
            <p className="mt-1 text-sm text-gray-500">Open repair, fixing and labour jobs from clients across Bangladesh.</p>
          </div>
          <button
            type="button"
            onClick={() => requireAuth(() => router.push("/jobs/post"))}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-card hover:bg-brand-600"
          >
            <HiOutlinePlus className="h-4 w-4" /> Post a challenge
          </button>
        </div>

        {/* Filters */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search challenges…"
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
          >
            <option value="">All categories</option>
            {(Object.keys(CATEGORY_META) as Category[]).map((slug) => (
              <option key={slug} value={slug}>{CATEGORY_META[slug].label}</option>
            ))}
          </select>
          <select
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
          >
            <option value="">All divisions</option>
            {DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {jobs === null && <p className="mt-8 text-center text-sm text-gray-400">Loading challenges…</p>}

        {jobs !== null && jobs.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow-sm">
            <HiOutlineBriefcase className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">No challenges match your filters yet.</p>
            <Link href="/jobs/post" className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
              Post the first one →
            </Link>
          </div>
        )}

        <div className="mt-5 space-y-3">
          {jobs?.map((job) => {
            const meta = CATEGORY_META[job.category as Category];
            const Icon = meta?.icon ?? HiOutlineDocumentText;
            return (
              <Link
                key={job._id}
                href={`/jobs/${job._id}`}
                className="block rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="truncate font-display text-sm font-semibold text-brand-900">{job.title}</h2>
                      <span className="shrink-0 font-display text-sm font-bold text-brand-700">{formatBDT(job.budget)}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">{job.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                      <span>{meta?.label ?? job.category}</span>
                      <span className="inline-flex items-center gap-1"><HiOutlineMapPin className="h-3 w-3" />{job.area ? `${job.area}, ` : ""}{job.division}</span>
                      <span>{job.applicantCount} applied</span>
                      <span>{timeAgo(job.createdAt)}</span>
                      {job.deadline && <span>Due {new Date(job.deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}

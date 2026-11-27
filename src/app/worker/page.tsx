"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  HiOutlineBriefcase,
  HiOutlineCheckBadge,
  HiOutlineMapPin,
  HiOutlineStar,
  HiOutlineCurrencyDollar,
  HiOutlineArrowRight,
  HiOutlinePencil,
} from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { CATEGORY_META } from "@/lib/categories";
import { DIVISIONS, formatBDT, timeAgo } from "@/lib/format";
import { averageRating, trustLabel, trustScore, type ReviewLike } from "@/lib/trust";
import type { Category } from "@/models/Worker";

type WorkerProfile = {
  _id: string;
  name: string;
  phone: string;
  category: Category;
  skills: Category[];
  bio?: string;
  ratePerVisit: number;
  division: string;
  location: string;
  available: boolean;
  verified: boolean;
  completedJobs: number;
  followerCount: number;
  reviews: ReviewLike[];
};

type JobItem = {
  _id: string;
  title: string;
  category: string;
  budget: number;
  division: string;
  area?: string;
  applicantCount: number;
  createdAt: string;
  status: string;
};

const emptyForm = {
  name: "",
  phone: "",
  category: "electrician" as Category,
  skills: ["electrician"] as Category[],
  bio: "",
  ratePerVisit: "300",
  division: "Dhaka" as (typeof DIVISIONS)[number],
  location: "",
};

export default function WorkerDashboardPage() {
  const [profile, setProfile] = useState<WorkerProfile | null | undefined>(undefined);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState<JobItem[]>([]);
  const [assigned, setAssigned] = useState<JobItem[]>([]);
  const [openJobs, setOpenJobs] = useState<JobItem[]>([]);

  useEffect(() => {
    fetch("/api/worker/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: WorkerProfile | null) => {
        setProfile(data);
        if (data) {
          setForm({
            name: data.name ?? "",
            phone: data.phone ?? "",
            category: data.category ?? "electrician",
            skills: data.skills?.length ? data.skills : [data.category],
            bio: data.bio ?? "",
            ratePerVisit: String(data.ratePerVisit ?? 300),
            division: (data.division as (typeof DIVISIONS)[number]) ?? "Dhaka",
            location: data.location ?? "",
          });
        }
      })
      .catch(() => setProfile(null));

    fetch("/api/jobs?applied=1&status=all").then((r) => (r.ok ? r.json() : [])).then(setApplied).catch(() => setApplied([]));
    fetch("/api/jobs?assigned=1&status=all").then((r) => (r.ok ? r.json() : [])).then(setAssigned).catch(() => setAssigned([]));
    fetch("/api/jobs?status=open").then((r) => r.json()).then(setOpenJobs).catch(() => setOpenJobs([]));
  }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleSkill(slug: Category) {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(slug) ? f.skills.filter((s) => s !== slug) : [...f.skills, slug],
    }));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/worker/me", {
      method: profile ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, ratePerVisit: Number(form.ratePerVisit) }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not save your profile.");
      return;
    }
    setProfile(data);
    setEditing(false);
  }

  async function toggleAvailable() {
    if (!profile) return;
    const res = await fetch("/api/worker/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !profile.available }),
    });
    if (res.ok) setProfile(await res.json());
  }

  const score = profile ? trustScore(profile) : 0;
  const rating = profile ? averageRating(profile.reviews ?? []) : 0;
  const myCategories = new Set<string>(profile?.skills?.length ? profile.skills : profile ? [profile.category] : []);
  const suggested = openJobs.filter((j) => myCategories.has(j.category)).slice(0, 5);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-4xl px-5 pt-6 md:pt-10">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-white">
            <HiOutlineBriefcase className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">For workers</p>
            <h1 className="font-display text-xl font-bold text-brand-900">Worker dashboard</h1>
            <p className="text-xs text-gray-500">Manage your skills, availability and challenges.</p>
          </div>
        </div>

        {profile === undefined && <p className="text-center text-sm text-gray-400">Loading your profile…</p>}

        {/* No profile yet */}
        {profile === null && !editing && (
          <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
            <HiOutlineBriefcase className="mx-auto h-10 w-10 text-brand-300" />
            <h2 className="mt-3 font-display text-lg font-semibold text-brand-900">Create your worker profile</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Add your trade and service area so clients can find you and you can apply to challenges.
            </p>
            <button onClick={() => setEditing(true)}
              className="mt-5 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">
              Get started
            </button>
          </div>
        )}

        {/* Profile summary */}
        {profile && !editing && (
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-semibold text-brand-900">{profile.name}</h2>
                  {profile.verified && <HiOutlineCheckBadge className="h-5 w-5 text-brand-500" />}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {CATEGORY_META[profile.category]?.label ?? profile.category} · {profile.location || profile.division}
                </p>
              </div>
              <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-bold text-brand-700">
                {score} · {trustLabel(score)}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniStat icon={HiOutlineStar} value={rating > 0 ? rating.toFixed(1) : "New"} label="Rating" />
              <MiniStat icon={HiOutlineCheckBadge} value={String(profile.completedJobs)} label="Jobs done" />
              <MiniStat icon={HiOutlineBriefcase} value={String(applied.length)} label="Applied" />
              <MiniStat icon={HiOutlineCurrencyDollar} value={formatBDT(profile.ratePerVisit)} label="Per visit" />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {profile.skills?.map((s) => (
                <span key={s} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                  {CATEGORY_META[s]?.label ?? s}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
              <button onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50">
                <HiOutlinePencil className="h-4 w-4" /> Edit profile
              </button>
              <button onClick={toggleAvailable}
                className={`rounded-full px-4 py-2 text-xs font-semibold ${profile.available ? "bg-gray-100 text-gray-600 hover:bg-gray-200" : "bg-brand-500 text-white hover:bg-brand-600"}`}>
                {profile.available ? "Set as busy" : "I'm available"}
              </button>
            </div>
          </div>
        )}

        {editing && (
          <form onSubmit={save} className="mt-4 space-y-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-base font-semibold text-brand-900">
              {profile ? "Edit your profile" : "Create your worker profile"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name">
                <input required minLength={2} value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Phone">
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
              </Field>
              <Field label="Main trade">
                <select value={form.category} onChange={(e) => set("category", e.target.value as Category)} className={inputCls}>
                  {(Object.keys(CATEGORY_META) as Category[]).map((slug) => (
                    <option key={slug} value={slug}>{CATEGORY_META[slug].label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Division">
                <select value={form.division} onChange={(e) => set("division", e.target.value as (typeof DIVISIONS)[number])} className={inputCls}>
                  {DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Area / thana">
                <input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Mirpur" className={inputCls} />
              </Field>
              <Field label="Rate per visit (BDT)">
                <input type="number" min={0} value={form.ratePerVisit} onChange={(e) => set("ratePerVisit", e.target.value)} className={inputCls} />
              </Field>
            </div>

            <div>
              <span className="mb-2 block text-sm font-medium text-gray-700">Your skills</span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CATEGORY_META) as Category[]).map((slug) => (
                  <button type="button" key={slug} onClick={() => toggleSkill(slug)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      form.skills.includes(slug)
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:border-brand-300"
                    }`}>
                    {CATEGORY_META[slug].label}
                  </button>
                ))}
              </div>
            </div>

            <Field label="Short bio">
              <textarea rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)}
                placeholder="Tell clients about your experience…" className={inputCls} />
            </Field>

            {error && <p className="text-sm font-medium text-red-600">{error}</p>}

            <div className="flex gap-3">
              <button type="submit" disabled={busy}
                className="flex-1 rounded-full bg-brand-500 py-3 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
                {busy ? "Saving…" : profile ? "Save changes" : "Create profile"}
              </button>
              {editing && profile && (
                <button type="button" onClick={() => setEditing(false)}
                  className="rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50">
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        {/* Assigned challenges */}
        <JobSection title="Assigned to you" jobs={assigned} emptyText="No challenges assigned yet." />

        {/* My applications */}
        <JobSection title="My applications" jobs={applied} emptyText="You haven't applied to any challenges yet." showStatus />

        {/* Suggested */}
        {profile && (
          <section className="mt-9">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-brand-900">Challenges for your skills</h2>
              <Link href="/jobs" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
                All challenges <HiOutlineArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-3 space-y-3">
              {suggested.length === 0 && (
                <p className="rounded-2xl bg-white p-5 text-center text-sm text-gray-400 shadow-sm">
                  No open challenges match your skills right now.
                </p>
              )}
              {suggested.map((job) => <JobRow key={job._id} job={job} />)}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function JobRow({ job, showStatus }: { job: JobItem; showStatus?: boolean }) {
  const meta = CATEGORY_META[job.category as Category];
  const Icon = meta?.icon;
  return (
    <Link href={`/jobs/${job._id}`}
      className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-brand-200 hover:shadow-card">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        {Icon ? <Icon className="h-5 w-5" /> : <HiOutlineBriefcase className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-gray-800">{job.title}</p>
        <p className="mt-0.5 flex items-center gap-2 text-[11px] text-gray-500">
          <HiOutlineMapPin className="h-3 w-3" />{job.division} · {timeAgo(job.createdAt)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-brand-700">{formatBDT(job.budget)}</p>
        {showStatus ? (
          <p className="text-[10px] font-medium text-gray-500">{job.status.replace("-", " ")}</p>
        ) : (
          <p className="text-[10px] text-gray-400">{job.applicantCount} applied</p>
        )}
      </div>
    </Link>
  );
}

function JobSection({ title, jobs, emptyText, showStatus }: { title: string; jobs: JobItem[]; emptyText: string; showStatus?: boolean }) {
  return (
    <section className="mt-9">
      <h2 className="font-display text-base font-semibold text-brand-900">{title}</h2>
      <div className="mt-3 space-y-3">
        {jobs.length === 0 && <p className="rounded-2xl bg-white p-5 text-center text-sm text-gray-400 shadow-sm">{emptyText}</p>}
        {jobs.map((job) => <JobRow key={job._id} job={job} showStatus={showStatus} />)}
      </div>
    </section>
  );
}

function MiniStat({ icon: Icon, value, label }: { icon: typeof HiOutlineStar; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-3 text-center">
      <Icon className="mx-auto h-4 w-4 text-brand-500" />
      <p className="mt-1.5 font-display text-sm font-bold text-brand-800">{value}</p>
      <p className="text-[10px] text-gray-500">{label}</p>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

"use client";

import { useEffect, useState, use as usePromise, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HiChevronLeft,
  HiOutlineMapPin,
  HiOutlineClock,
  HiOutlineCurrencyDollar,
  HiOutlineCheckCircle,
  HiOutlineXMark,
  HiOutlinePhone,
} from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { useAuthGate } from "@/components/AuthGate";
import { CATEGORY_META } from "@/lib/categories";
import { formatBDT, formatBDPhone, timeAgo } from "@/lib/format";
import type { Category } from "@/models/Worker";

type Applicant = {
  _id: string;
  userId: string;
  name: string;
  message: string;
  bid: number;
  status: string;
  createdAt: string;
};

type JobDetail = {
  _id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  division: string;
  area?: string;
  address?: string;
  phone?: string;
  deadline?: string;
  clientName: string;
  status: string;
  applicants: Applicant[];
  applicantCount: number;
  createdAt: string;
  isOwner: boolean;
  hasApplied: boolean;
  myApplication?: { status: string; bid: number } | null;
};

const STATUS_LABEL: Record<string, string> = {
  open: "Open",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const router = useRouter();
  const { requireAuth } = useAuthGate();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [bid, setBid] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/jobs/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setJob)
      .catch(() => setFailed(true));
  }, [id]);

  function apply(e: FormEvent) {
    e.preventDefault();
    requireAuth(() => { void submitApplication(); });
  }

  async function submitApplication() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/jobs/${id}/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, bid: bid || 0 }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not apply.");
      return;
    }
    setJob((j) => (j ? { ...j, hasApplied: true, applicantCount: data.applicantCount } : j));
  }

  async function act(action: string, userId?: string) {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, userId }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not update this challenge.");
      return;
    }
    const refreshed = await fetch(`/api/jobs/${id}`).then((r) => r.json());
    setJob(refreshed);
    if (action === "accept") router.refresh();
  }

  if (failed) {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <p className="mt-16 text-center text-sm text-gray-500">This challenge could not be loaded.</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <p className="mt-16 text-center text-sm text-gray-400">Loading challenge…</p>
      </div>
    );
  }

  const meta = CATEGORY_META[job.category as Category];
  const Icon = meta?.icon;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-3xl px-5 pt-6 md:pt-10">
        <Link href="/jobs" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-brand-700">
          <HiChevronLeft className="h-5 w-5" /> All challenges
        </Link>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              job.status === "open" ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-600"
            }`}>{STATUS_LABEL[job.status] ?? job.status}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1 text-xs text-gray-600">
              {Icon && <Icon className="h-3.5 w-3.5" />} {meta?.label ?? job.category}
            </span>
            <span className="text-xs text-gray-400">{timeAgo(job.createdAt)}</span>
          </div>

          <h1 className="mt-4 font-display text-xl font-bold text-brand-900">{job.title}</h1>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">{job.description}</p>

          <div className="mt-5 grid gap-3 rounded-2xl bg-gray-50 p-4 text-xs text-gray-600 sm:grid-cols-2">
            <p className="inline-flex items-center gap-2"><HiOutlineCurrencyDollar className="h-4 w-4 text-brand-500" /> Budget: <strong className="text-brand-700">{formatBDT(job.budget)}</strong></p>
            <p className="inline-flex items-center gap-2"><HiOutlineMapPin className="h-4 w-4 text-brand-500" /> {job.area ? `${job.area}, ` : ""}{job.division}</p>
            <p className="inline-flex items-center gap-2"><HiOutlineClock className="h-4 w-4 text-brand-500" /> Posted {timeAgo(job.createdAt)}</p>
            {job.deadline && <p className="inline-flex items-center gap-2"><HiOutlineClock className="h-4 w-4 text-brand-500" /> Due {new Date(job.deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>}
            <p>Client: <strong>{job.clientName}</strong></p>
            {job.isOwner && job.phone && <p className="inline-flex items-center gap-2"><HiOutlinePhone className="h-4 w-4 text-brand-500" /> {formatBDPhone(job.phone)}</p>}
            {job.isOwner && job.address && <p className="sm:col-span-2">Address: {job.address}</p>}
          </div>
          <p className="mt-3 text-xs text-gray-400">{job.applicantCount} worker{job.applicantCount === 1 ? "" : "s"} applied</p>
        </div>

        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

        {/* Worker: apply */}
        {!job.isOwner && job.status === "open" && !job.hasApplied && (
          <form onSubmit={apply} className="mt-5 space-y-3 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-base font-semibold text-brand-900">Apply for this challenge</h2>
            <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the client how you'd fix it and when you can start…"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-brand-500" />
            <input type="number" min={0} value={bid} onChange={(e) => setBid(e.target.value)}
              placeholder="Your offer in BDT (optional)"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-brand-500" />
            <button type="submit" disabled={busy}
              className="w-full rounded-full bg-brand-500 py-3 text-sm font-semibold text-white shadow-card hover:bg-brand-600 disabled:opacity-60">
              {busy ? "Sending…" : "Send application"}
            </button>
          </form>
        )}

        {!job.isOwner && job.hasApplied && (
          <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50 p-5 text-center">
            <HiOutlineCheckCircle className="mx-auto h-7 w-7 text-brand-600" />
            <p className="mt-2 text-sm font-semibold text-brand-800">Application sent</p>
            <p className="text-xs text-brand-700">Status: {job.myApplication?.status ?? "pending"}. The client will review your proposal.</p>
          </div>
        )}

        {/* Client: manage applicants */}
        {job.isOwner && (
          <div className="mt-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-base font-semibold text-brand-900">Applications ({job.applicantCount})</h2>
            {job.applicants.length === 0 && <p className="mt-3 text-sm text-gray-400">No applications yet.</p>}
            <div className="mt-4 space-y-3">
              {job.applicants.map((a) => (
                <div key={a._id} className="rounded-2xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{a.name}</p>
                      <p className="text-xs text-gray-400">{timeAgo(a.createdAt)}</p>
                    </div>
                    <span className="text-sm font-bold text-brand-700">{formatBDT(a.bid)}</span>
                  </div>
                  {a.message && <p className="mt-2 text-xs leading-5 text-gray-600">{a.message}</p>}
                  {job.status === "open" && a.status === "pending" && (
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => act("accept", a.userId)} disabled={busy}
                        className="flex-1 rounded-full bg-brand-500 py-2 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
                        Accept
                      </button>
                      <button onClick={() => act("reject", a.userId)} disabled={busy}
                        className="flex-1 rounded-full border border-gray-200 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60">
                        Reject
                      </button>
                    </div>
                  )}
                  {a.status !== "pending" && (
                    <p className="mt-3 text-xs font-semibold capitalize text-brand-700">{a.status}</p>
                  )}
                </div>
              ))}
            </div>

            {job.status === "open" && (
              <button onClick={() => act("cancel")} disabled={busy}
                className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-600">
                <HiOutlineXMark className="h-4 w-4" /> Cancel challenge
              </button>
            )}
            {job.status === "in-progress" && (
              <button onClick={() => act("complete")} disabled={busy}
                className="mt-4 w-full rounded-full bg-brand-800 py-3 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-60">
                Mark as completed
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

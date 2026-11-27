"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  HiOutlineShieldCheck,
  HiOutlineUserGroup,
  HiOutlineBriefcase,
  HiOutlineDocumentText,
  HiOutlineCheckBadge,
  HiOutlineTrash,
  HiOutlineArrowLeft,
} from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import SmartImage from "@/components/SmartImage";
import { formatBDT, timeAgo } from "@/lib/format";
import { workerPhoto } from "@/lib/fakeImages";
import { CATEGORY_META } from "@/lib/categories";
import type { Category } from "@/models/Worker";

type Stats = {
  users: number;
  workers: number;
  verifiedWorkers: number;
  jobs: number;
  openJobs: number;
  completedJobs: number;
  applications: number;
  admins: number;
};
type AdminUser = { _id: string; name: string; email: string; role: string; active: boolean; createdAt: string };
type AdminWorker = {
  _id: string;
  name: string;
  phone: string;
  category: string;
  verified: boolean;
  available: boolean;
  completedJobs: number;
  photoUrl: string;
  createdAt: string;
};
type AdminJob = {
  _id: string;
  title: string;
  category: string;
  budget: number;
  status: string;
  clientName: string;
  division: string;
  applicantCount: number;
  createdAt: string;
};
type Data = { stats: Stats; users: AdminUser[]; workers: AdminWorker[]; jobs: AdminJob[] };

const TABS = ["Overview", "Workers", "Challenges", "Users"] as const;
type Tab = (typeof TABS)[number];

export default function AdminPage() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>("Overview");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    fetch("/api/admin")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Access denied");
        return d;
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status]);

  async function mutate(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin", {
      method: body.action === "delete" ? "DELETE" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(d.error ?? "Action failed");
      return;
    }
    load();
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <p className="mt-16 text-center text-sm text-gray-400">Loading admin…</p>
      </div>
    );
  }

  if (status !== "authenticated" || session?.user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <main className="mx-auto max-w-lg px-5 py-20 text-center">
          <HiOutlineShieldCheck className="mx-auto h-12 w-12 text-brand-300" />
          <h1 className="mt-4 font-display text-xl font-bold text-brand-900">Admin access only</h1>
          <p className="mt-2 text-sm text-gray-500">
            Sign in with an admin account to manage BD Fixer.
          </p>
          <Link href="/dashboard" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
            <HiOutlineArrowLeft className="h-4 w-4" /> Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-6xl px-5 pt-6 md:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-white">
              <HiOutlineShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Administration</p>
              <h1 className="font-display text-xl font-bold text-brand-900">Admin panel</h1>
              <p className="text-xs text-gray-500">Manage workers, challenges and accounts.</p>
            </div>
          </div>
          <span className="rounded-full bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700">
            Signed in as admin
          </span>
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">{error}</p>}
        {busy && <p className="mt-3 text-xs text-brand-600">Working…</p>}

        {!data && !error && <p className="mt-10 text-center text-sm text-gray-400">Loading data…</p>}

        {data && (
          <>
            <div className="mt-6 flex gap-2 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    tab === t ? "bg-brand-500 text-white" : "text-gray-600 hover:bg-brand-50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === "Overview" && <Overview data={data} onTab={setTab} />}
            {tab === "Workers" && (
              <TableShell title={`Workers (${data.workers.length})`}>
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-gray-400">
                    <tr><th className="pb-3">Worker</th><th className="pb-3">Category</th><th className="pb-3">Verified</th><th className="pb-3">Available</th><th className="pb-3">Done</th><th className="pb-3" /></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.workers.map((w) => (
                      <tr key={w._id}>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <SmartImage src={w.photoUrl || workerPhoto(w._id)} alt="" label={w.name} className="h-8 w-8 rounded-full object-cover" />
                            <div><p className="font-medium text-gray-800">{w.name}</p><p className="text-[11px] text-gray-400">{w.phone}</p></div>
                          </div>
                        </td>
                        <td className="py-3 text-xs text-gray-600">{CATEGORY_META[w.category as Category]?.label ?? w.category}</td>
                        <td className="py-3"><Toggle on={w.verified} onClick={() => mutate({ entity: "worker", id: w._id, verified: !w.verified })} /></td>
                        <td className="py-3"><Toggle on={w.available} onClick={() => mutate({ entity: "worker", id: w._id, available: !w.available })} /></td>
                        <td className="py-3 text-xs text-gray-600">{w.completedJobs}</td>
                        <td className="py-3 text-right"><DeleteButton onClick={() => mutate({ entity: "worker", id: w._id, action: "delete" })} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableShell>
            )}
            {tab === "Challenges" && (
              <TableShell title={`Challenges (${data.jobs.length})`}>
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-gray-400">
                    <tr><th className="pb-3">Title</th><th className="pb-3">Budget</th><th className="pb-3">Applicants</th><th className="pb-3">Status</th><th className="pb-3" /></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.jobs.map((j) => (
                      <tr key={j._id}>
                        <td className="py-3">
                          <Link href={`/jobs/${j._id}`} className="font-medium text-gray-800 hover:text-brand-700">{j.title}</Link>
                          <p className="text-[11px] text-gray-400">{j.clientName} · {j.division} · {timeAgo(j.createdAt)}</p>
                        </td>
                        <td className="py-3 font-semibold text-brand-700">{formatBDT(j.budget)}</td>
                        <td className="py-3 text-xs text-gray-600">{j.applicantCount}</td>
                        <td className="py-3">
                          <select
                            value={j.status}
                            onChange={(e) => mutate({ entity: "job", id: j._id, status: e.target.value })}
                            className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs outline-none"
                          >
                            <option value="open">Open</option>
                            <option value="in-progress">In progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 text-right"><DeleteButton onClick={() => mutate({ entity: "job", id: j._id, action: "delete" })} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableShell>
            )}
            {tab === "Users" && (
              <TableShell title={`Users (${data.users.length})`}>
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-gray-400">
                    <tr><th className="pb-3">User</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Active</th><th className="pb-3" /></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.users.map((u) => (
                      <tr key={u._id}>
                        <td className="py-3 font-medium text-gray-800">{u.name}</td>
                        <td className="py-3 text-xs text-gray-600">{u.email}</td>
                        <td className="py-3">
                          <select
                            value={u.role}
                            onChange={(e) => mutate({ entity: "user", id: u._id, role: e.target.value })}
                            className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs outline-none"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-3"><Toggle on={u.active} onClick={() => mutate({ entity: "user", id: u._id, active: !u.active })} /></td>
                        <td className="py-3 text-right"><DeleteButton onClick={() => mutate({ entity: "user", id: u._id, action: "delete" })} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableShell>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Overview({ data, onTab }: { data: Data; onTab: (t: Tab) => void }) {
  const cards = [
    { label: "Users", value: data.stats.users, icon: HiOutlineUserGroup, tab: "Users" as Tab },
    { label: "Workers", value: data.stats.workers, icon: HiOutlineBriefcase, tab: "Workers" as Tab },
    { label: "Challenges", value: data.stats.jobs, icon: HiOutlineDocumentText, tab: "Challenges" as Tab },
    { label: "Completed jobs", value: data.stats.completedJobs, icon: HiOutlineCheckBadge, tab: "Challenges" as Tab },
  ];
  return (
    <section className="mt-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tab }) => (
          <button key={label} onClick={() => onTab(tab)} className="rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition hover:border-brand-200 hover:shadow-card">
            <Icon className="h-5 w-5 text-brand-500" />
            <p className="mt-3 font-display text-2xl font-bold text-brand-900">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <InfoCard label="Verified workers" value={`${data.stats.verifiedWorkers} / ${data.stats.workers}`} />
        <InfoCard label="Open challenges" value={data.stats.openJobs} />
        <InfoCard label="Total applications" value={data.stats.applications} />
      </div>
      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-display text-base font-semibold text-brand-900">Recent activity</h2>
        <div className="mt-3 space-y-2">
          {data.jobs.slice(0, 5).map((j) => (
            <Link key={j._id} href={`/jobs/${j._id}`} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm hover:bg-brand-50">
              <span className="truncate text-gray-700">{j.title}</span>
              <span className="ml-3 shrink-0 text-xs font-semibold text-brand-700">{j.status} · {formatBDT(j.budget)}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function InfoCard({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 font-display text-lg font-bold text-brand-800">{value}</p></div>;
}

function TableShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 font-display text-base font-semibold text-brand-900">{title}</h2>
      {children}
    </section>
  );
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${on ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-500"}`}>
      {on ? "Yes" : "No"}
    </button>
  );
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title="Delete" className="rounded-full p-2 text-gray-400 hover:bg-red-50 hover:text-red-600">
      <HiOutlineTrash className="h-4 w-4" />
    </button>
  );
}

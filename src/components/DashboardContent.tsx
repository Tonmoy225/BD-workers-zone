"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  HiOutlineHandRaised,
  HiOutlineDocumentText,
  HiOutlineChartPie,
  HiOutlineBriefcase,
  HiOutlinePhone,
  HiOutlineChatBubbleLeftRight,
  HiOutlineQuestionMarkCircle,
  HiOutlineArrowRight,
  HiOutlineMapPin,
  HiOutlineUserGroup,
  HiOutlineCheckBadge,
  HiArrowRight,
} from "react-icons/hi2";
import WorkerCard, { type WorkerCardData } from "@/components/WorkerCard";
import SmartImage from "@/components/SmartImage";
import { useAuthGate } from "@/components/AuthGate";
import { CATEGORY_META, POPULAR_CATEGORIES } from "@/lib/categories";
import { formatBDT, timeAgo } from "@/lib/format";
import type { Category } from "@/models/Worker";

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

export default function DashboardContent({ publicPreview = false }: { publicPreview?: boolean }) {
  const router = useRouter();
  const { data: session } = useSession();
  const { requireAuth, openAuth } = useAuthGate();
  const [workers, setWorkers] = useState<WorkerCardData[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [myJobs, setMyJobs] = useState<JobItem[]>([]);
  const [banners, setBanners] = useState<{ url: string; fallback: string }[]>([]);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    fetch("/api/workers").then((r) => r.json()).then(setWorkers).catch(() => setWorkers([]));
    fetch("/api/jobs?status=open").then((r) => r.json()).then(setJobs).catch(() => setJobs([]));
    fetch("/api/jobs?mine=1").then((r) => (r.ok ? r.json() : [])).then(setMyJobs).catch(() => setMyJobs([]));
    fetch("/api/fake-images?type=banners&count=4")
      .then((r) => r.json())
      .then((d) => setBanners(d.images ?? []))
      .catch(() => setBanners([]));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % 4), 4500);
    return () => clearInterval(t);
  }, []);

  const signedIn = !!session?.user;
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  const actions = [
    { href: "/categories", label: "Find a worker", icon: HiOutlineHandRaised, tone: "bg-brand-500 text-white hover:bg-brand-600", gated: false },
    { href: "/jobs/post", label: "Post a challenge", icon: HiOutlineDocumentText, tone: "bg-brand-100 text-brand-800 hover:bg-brand-200 dark:bg-brand-900/40 dark:text-brand-200", gated: true },
    { href: "/bookings", label: "Work Timeline", icon: HiOutlineChartPie, tone: "bg-brand-100 text-brand-800 hover:bg-brand-200 dark:bg-brand-900/40 dark:text-brand-200", gated: true },
    { href: "/worker", label: "Worker dashboard", icon: HiOutlineBriefcase, tone: "bg-brand-100 text-brand-800 hover:bg-brand-200 dark:bg-brand-900/40 dark:text-brand-200", gated: true },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-6 md:pt-10">
      {publicPreview && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 dark:border-brand-900 dark:bg-brand-900/20">
          <div>
            <p className="text-sm font-semibold text-brand-800 dark:text-brand-200">You&apos;re viewing a preview</p>
            <p className="text-xs text-brand-700 dark:text-brand-300">Sign in or create an ID to post challenges, apply and manage work.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => openAuth("login")} className="rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600">Login</button>
            <button type="button" onClick={() => openAuth("signup")} className="rounded-full border border-brand-500 px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:text-brand-200">Sign up</button>
          </div>
        </div>
      )}

      {/* Greeting */}
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {session?.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="" className="h-11 w-11 rounded-full object-cover" />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs text-gray-400">{signedIn ? "Assalamu Alaikum" : "Welcome to BD Fixer"}</p>
            <p className="font-display font-semibold text-brand-800 dark:text-brand-200">{signedIn ? firstName : "Guest"}</p>
          </div>
        </div>
        <Link href="/jobs" className="hidden items-center gap-1 text-xs font-semibold text-brand-600 hover:underline sm:flex dark:text-brand-300">
          Browse challenges <HiArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-3xl shadow-card">
        <SmartImage
          src={banners[slide]?.url}
          alt="Local workers at work"
          label="BD"
          className="h-44 w-full object-cover md:h-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900/90 via-brand-800/80 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex w-3/5 max-w-sm flex-col justify-center px-6 text-white md:px-9">
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium">
            <HiOutlineCheckBadge className="h-3.5 w-3.5" /> Verified local workers
          </span>
          <h1 className="mt-3 font-display text-xl font-bold leading-snug md:text-2xl">
            Trusted help, right when you need it.
          </h1>
          <p className="mt-2 text-xs text-white/80">
            Repairs, fixes and hard work — from people who know their trade.
          </p>
          <button
            type="button"
            onClick={() => requireAuth(() => router.push("/jobs/post"))}
            className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            Post a challenge <HiArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="absolute bottom-3 right-4 rounded-full bg-brand-900/70 px-3 py-1 text-[11px] text-white backdrop-blur">
          Bangladesh · 8 divisions
        </div>
      </section>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <StatCard icon={HiOutlineUserGroup} value={String(workers.length)} label="Verified workers" />
        <StatCard icon={HiOutlineBriefcase} value={String(jobs.length)} label="Open challenges" />
        <StatCard icon={HiOutlineDocumentText} value={String(myJobs.length)} label="Your challenges" />
      </div>

      {/* Actions */}
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {actions.map(({ href, label, icon: Icon, tone, gated }) =>
          gated ? (
            <button
              key={href}
              type="button"
              onClick={() => requireAuth(() => router.push(href))}
              className={`flex flex-col items-center gap-2 rounded-2xl py-5 text-center shadow-sm transition hover:-translate-y-0.5 ${tone}`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs font-semibold">{label}</span>
            </button>
          ) : (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-2 rounded-2xl py-5 text-center shadow-sm transition hover:-translate-y-0.5 ${tone}`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs font-semibold">{label}</span>
            </Link>
          )
        )}
      </div>

      {/* Categories */}
      <section className="mt-9">
        <SectionTitle title="Popular categories" href="/categories" />
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {POPULAR_CATEGORIES.map((slug) => {
            const meta = CATEGORY_META[slug as Category];
            const Icon = meta.icon;
            return (
              <Link
                key={slug}
                href={`/categories/${slug}`}
                className="flex flex-col items-center gap-2 rounded-2xl border border-gray-100 bg-white py-5 text-center shadow-sm transition hover:border-brand-200 hover:shadow-card"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-gray-700">{meta.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Open challenges */}
      <section className="mt-9">
        <SectionTitle title="Latest challenges near you" href="/jobs" />
        <div className="mt-3 space-y-3">
          {jobs.length === 0 && (
            <p className="rounded-2xl bg-white p-5 text-center text-sm text-gray-400 shadow-sm">
              No open challenges yet. Be the first to post one!
            </p>
          )}
          {jobs.slice(0, 3).map((job) => {
            const meta = CATEGORY_META[job.category as Category];
            const Icon = meta?.icon;
            return (
              <Link
                key={job._id}
                href={`/jobs/${job._id}`}
                className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-brand-200 hover:shadow-card"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  {Icon ? <Icon className="h-5 w-5" /> : <HiOutlineBriefcase className="h-5 w-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">{job.title}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-[11px] text-gray-500">
                    <span>{meta?.label ?? job.category}</span>
                    <span className="inline-flex items-center gap-0.5"><HiOutlineMapPin className="h-3 w-3" />{job.area ? `${job.area}, ` : ""}{job.division}</span>
                    <span>{timeAgo(job.createdAt)}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-brand-700">{formatBDT(job.budget)}</p>
                  <p className="text-[10px] text-gray-400">{job.applicantCount} applied</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured workers */}
      <section className="mt-9">
        <SectionTitle title="Trusted workers" href="/categories" />
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {workers.slice(0, 3).map((w) => (
            <WorkerCard key={w._id} worker={w} />
          ))}
          {workers.length === 0 && (
            <p className="col-span-full rounded-2xl bg-white p-5 text-center text-sm text-gray-400 shadow-sm">
              Loading workers…
            </p>
          )}
        </div>
      </section>

      {/* Quick access */}
      <div className="mt-8 grid grid-cols-3 gap-3">
        <a href="tel:999" className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-5 text-center shadow-sm transition hover:shadow-md">
          <HiOutlinePhone className="h-6 w-6 text-red-600" />
          <span className="text-xs font-medium text-gray-600">Emergency 999</span>
        </a>
        <button
          type="button"
          onClick={() => requireAuth(() => router.push("/settings"))}
          className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-5 text-center shadow-sm transition hover:shadow-md"
        >
          <HiOutlineChatBubbleLeftRight className="h-6 w-6 text-brand-500" />
          <span className="text-xs font-medium text-gray-600">Online Help</span>
        </button>
        <button
          type="button"
          onClick={() => requireAuth(() => router.push("/settings"))}
          className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-5 text-center shadow-sm transition hover:shadow-md"
        >
          <HiOutlineQuestionMarkCircle className="h-6 w-6 text-brand-500" />
          <span className="text-xs font-medium text-gray-600">Help?</span>
        </button>
      </div>
    </main>
  );
}

function StatCard({ icon: Icon, value, label }: { icon: typeof HiOutlineUserGroup; value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm">
      <Icon className="mx-auto h-5 w-5 text-brand-500" />
      <p className="mt-2 font-display text-lg font-bold text-brand-800">{value}</p>
      <p className="text-[11px] text-gray-500">{label}</p>
    </div>
  );
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="font-display text-base font-semibold text-brand-900">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
        See all <HiArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

"use client";

import { useEffect, useState, use as usePromise } from "react";
import { useRouter } from "next/navigation";
import { HiChevronLeft, HiOutlinePhone, HiOutlineCheckBadge, HiOutlineMapPin, HiStar, HiOutlineStar } from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import { useAuthGate } from "@/components/AuthGate";
import SmartImage from "@/components/SmartImage";
import { workerPhoto } from "@/lib/fakeImages";
import { averageRating, trustLabel, trustScore } from "@/lib/trust";
import { formatBDPhone, formatBDT } from "@/lib/format";

type Review = {
  author: string;
  behavior: string;
  workingSkill: string;
  comment?: string;
};

type WorkerDetail = {
  _id: string;
  name: string;
  phone: string;
  category: string;
  ratePerVisit: number;
  location?: string;
  division?: string;
  photoUrl?: string;
  verified?: boolean;
  completedJobs?: number;
  reviews: Review[];
  followerCount: number;
  isFollowing: boolean;
};

export default function WorkerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const router = useRouter();
  const { requireAuth } = useAuthGate();

  const [worker, setWorker] = useState<WorkerDetail | null>(null);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/workers/${id}`)
      .then((r) => r.json())
      .then(setWorker);
  }, [id]);

  function toggleFollow() {
    if (!worker) return;
    requireAuth(() => { void submitFollow(); });
  }

  async function submitFollow() {
    if (!worker) return;
    setFollowLoading(true);
    const res = await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workerId: worker._id }),
    });
    const data = await res.json();
    setFollowLoading(false);

    if (res.ok) {
      setWorker((w) =>
        w
          ? { ...w, isFollowing: data.following, followerCount: w.followerCount + (data.following ? 1 : -1) }
          : w
      );
    }
  }

  if (!worker) {
    return (
      <div className="min-h-screen bg-background pb-24 md:pb-0">
        <AppNav />
        <p className="mt-10 text-center text-sm text-gray-400">Loading worker profile…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-md px-5 pt-6 md:pt-10">
        <button
          onClick={() => router.back()}
          className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-brand-700"
        >
          <HiChevronLeft className="h-5 w-5" /> Back
        </button>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-brand-50">
              <SmartImage
                src={worker.photoUrl || workerPhoto(worker._id || worker.name)}
                alt={`${worker.name} profile photo`}
                label={worker.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-display text-lg font-semibold text-brand-900">{worker.name}</h1>
                {worker.verified && <HiOutlineCheckBadge className="h-5 w-5 text-brand-500" aria-label="Verified worker" />}
              </div>
              <p className="flex items-center gap-1 text-sm text-gray-500">
                <HiOutlinePhone className="h-4 w-4" /> {formatBDPhone(worker.phone)}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                <HiOutlineMapPin className="h-3.5 w-3.5" />
                {worker.location}{worker.division && worker.location !== worker.division ? `, ${worker.division}` : worker.division || "Bangladesh"}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
              Trust {trustScore(worker)} · {trustLabel(trustScore(worker))}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-600">
              <HiStar className="h-3.5 w-3.5" /> {averageRating(worker.reviews).toFixed(1) || "New"}
            </span>
            <span>{worker.completedJobs ?? 0} jobs completed</span>
            <span>{worker.followerCount} followers</span>
            <span>{formatBDT(worker.ratePerVisit)} / visit</span>
          </div>

          <button
            onClick={toggleFollow}
            disabled={followLoading}
            className={`mt-5 w-full rounded-full py-2.5 text-sm font-semibold shadow-sm transition disabled:opacity-60 ${
              worker.isFollowing
                ? "border-2 border-brand-500 text-brand-600 hover:bg-brand-50"
                : "bg-brand-500 text-white hover:bg-brand-600"
            }`}
          >
            {followLoading ? "…" : worker.isFollowing ? "Following" : "+ Follow"}
          </button>

          <button
            type="button"
            onClick={() => requireAuth(() => router.push(`/payment/${worker._id}`))}
            className="mt-3 block w-full rounded-full bg-brand-800 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
          >
            Book & Pay
          </button>
        </div>

        <h2 className="mb-3 mt-6 text-sm font-semibold text-gray-600">Review :</h2>
        <div className="space-y-3">
          {worker.reviews.length === 0 && (
            <p className="rounded-2xl bg-white p-4 text-center text-sm text-gray-400 shadow-sm">
              No reviews yet — be the first to book and review.
            </p>
          )}
          {worker.reviews.map((r, i) => (
            <div key={i} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <RatingPill label={`${r.behavior} worker`} good={r.behavior === "Excellent"} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <RatingPill label={`${r.behavior} Behavior`} good={r.behavior === "Excellent"} />
                <RatingPill label={`${r.workingSkill} Working Skill`} good={r.workingSkill === "Excellent"} />
              </div>
              {r.comment && <p className="mt-2 text-xs text-gray-500">{r.comment}</p>}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function RatingPill({ label, good }: { label: string; good: boolean }) {
  const Icon = good ? HiStar : HiOutlineStar;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
      <Icon className="h-3.5 w-3.5" /> {label}
    </span>
  );
}

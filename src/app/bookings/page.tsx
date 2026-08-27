"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HiOutlineUserCircle, HiOutlineClipboardDocumentList } from "react-icons/hi2";
import AppNav from "@/components/AppNav";

type FollowedWorker = {
  _id: string;
  name: string;
  category: string;
  phone: string;
  ratePerVisit: number;
};

export default function BookingsPage() {
  const [workers, setWorkers] = useState<FollowedWorker[] | null>(null);

  useEffect(() => {
    fetch("/api/follow")
      .then((r) => (r.ok ? r.json() : []))
      .then(setWorkers);
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-2xl px-5 pt-6 md:pt-10">
        <h1 className="mb-1 font-display text-lg font-semibold text-brand-800">Work Timeline</h1>
        <p className="mb-6 text-sm text-gray-500">Workers you follow, and the ones you&apos;ve booked before.</p>

        {workers === null && <p className="text-center text-sm text-gray-400">Loading…</p>}

        {workers !== null && workers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
            <HiOutlineClipboardDocumentList className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">You&apos;re not following any workers yet.</p>
            <Link href="/categories" className="mt-4 inline-block rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600">
              Find a worker
            </Link>
          </div>
        )}

        <div className="space-y-3">
          {(workers ?? []).map((w) => (
            <Link
              key={w._id}
              href={`/workers/${w._id}`}
              className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-card"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <HiOutlineUserCircle className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{w.name}</p>
                <p className="text-xs capitalize text-gray-400">{w.category.replace("-", " ")}</p>
              </div>
              <span className="text-xs font-medium text-brand-600">৳{w.ratePerVisit}</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

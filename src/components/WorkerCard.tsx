import Link from "next/link";
import { HiOutlineCheckBadge, HiOutlineMapPin, HiOutlineStar, HiOutlineUserCircle } from "react-icons/hi2";
import SmartImage from "@/components/SmartImage";
import { workerPhoto } from "@/lib/fakeImages";
import { formatBDT } from "@/lib/format";
import { averageRating, trustLabel, trustScore, type ReviewLike } from "@/lib/trust";
import { CATEGORY_META } from "@/lib/categories";
import type { Category } from "@/models/Worker";

export type WorkerCardData = {
  _id: string;
  name: string;
  phone?: string;
  category: Category | string;
  ratePerVisit?: number;
  location?: string;
  photoUrl?: string;
  verified?: boolean;
  completedJobs?: number;
  followerCount?: number;
  reviews?: ReviewLike[];
  available?: boolean;
};

export default function WorkerCard({ worker }: { worker: WorkerCardData }) {
  const score = trustScore(worker);
  const rating = averageRating(worker.reviews ?? []);
  const meta = CATEGORY_META[worker.category as Category];
  const Icon = meta?.icon ?? HiOutlineUserCircle;

  return (
    <Link
      href={`/workers/${worker._id}`}
      className="group block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card"
    >
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-brand-50">
          <SmartImage
            src={worker.photoUrl || workerPhoto(worker._id || worker.name)}
            alt={`${worker.name} profile photo`}
            label={worker.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <h3 className="truncate font-display text-sm font-semibold text-brand-900">{worker.name}</h3>
            {worker.verified && (
              <HiOutlineCheckBadge className="h-4 w-4 shrink-0 text-brand-500" aria-label="Verified" />
            )}
          </div>
          <p className="mt-0.5 text-xs text-gray-500">{meta?.label ?? worker.category}</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
            <HiOutlineMapPin className="h-3 w-3" /> {worker.location || "Bangladesh"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-700">
          {score} · {trustLabel(score)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500">
        <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
          <HiOutlineStar className="h-3.5 w-3.5" /> {rating > 0 ? rating.toFixed(1) : "New"}
        </span>
        <span>{worker.completedJobs ?? 0} jobs done</span>
        <span>{worker.followerCount ?? 0} followers</span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="text-sm font-semibold text-brand-700">{formatBDT(worker.ratePerVisit)}<span className="text-xs font-normal text-gray-400"> / visit</span></span>
        <span className={`text-[11px] font-medium ${worker.available === false ? "text-gray-400" : "text-brand-600"}`}>
          {worker.available === false ? "Busy" : "Available now"}
        </span>
      </div>
    </Link>
  );
}

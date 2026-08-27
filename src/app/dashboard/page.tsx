"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  HiOutlineHandRaised,
  HiOutlineChartPie,
  HiOutlinePhone,
  HiOutlineChatBubbleLeftRight,
  HiOutlineQuestionMarkCircle,
} from "react-icons/hi2";
import AppNav from "@/components/AppNav";
import WorkerScene from "@/components/WorkerScene";

const SLIDES: { variant: "team" | "electrician" | "mechanic"; caption: string }[] = [
  { variant: "team", caption: "Verified construction crews" },
  { variant: "electrician", caption: "Certified electricians" },
  { variant: "mechanic", caption: "Trusted mechanics & workshops" },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 3500);
    return () => clearInterval(t);
  }, []);

  const firstName = session?.user?.name?.split(" ")[0] || "there";

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />

      <main className="mx-auto max-w-3xl px-5 pt-6 md:pt-10">
        <div className="mb-5 flex items-center gap-3">
          {session?.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold">
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs text-gray-400">Hello</p>
            <p className="font-display font-semibold text-brand-800">{firstName}</p>
          </div>
        </div>

        {/* Carousel */}
        <div className="relative overflow-hidden rounded-3xl shadow-card">
          <WorkerScene variant={SLIDES[slide].variant} className="h-48 w-full object-cover md:h-64" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-4">
            <p className="text-sm font-medium text-white">{SLIDES[slide].caption}</p>
          </div>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlide(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === slide ? "w-5 bg-white" : "w-1.5 bg-white/50"}`}
              />
            ))}
          </div>
        </div>

        {/* Primary actions */}
        <div className="mt-5 grid grid-cols-2 gap-4">
          <Link
            href="/categories"
            className="flex flex-col items-center gap-2 rounded-2xl bg-brand-500 py-6 text-white shadow-card transition hover:bg-brand-600"
          >
            <HiOutlineHandRaised className="h-7 w-7" />
            <span className="text-sm font-semibold">Find out worker</span>
          </Link>
          <Link
            href="/bookings"
            className="flex flex-col items-center gap-2 rounded-2xl bg-brand-100 py-6 text-brand-800 shadow-card transition hover:bg-brand-200"
          >
            <HiOutlineChartPie className="h-7 w-7" />
            <span className="text-sm font-semibold">Work Timeline</span>
          </Link>
        </div>

        {/* Quick access */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <a
            href="tel:999"
            className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-5 text-center shadow-sm transition hover:shadow-md"
          >
            <HiOutlinePhone className="h-6 w-6 text-accent-red" />
            <span className="text-xs font-medium text-gray-600">Emergency call</span>
          </a>
          <Link
            href="/support"
            className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-5 text-center shadow-sm transition hover:shadow-md"
          >
            <HiOutlineChatBubbleLeftRight className="h-6 w-6 text-brand-500" />
            <span className="text-xs font-medium text-gray-600">Online Help</span>
          </Link>
          <Link
            href="/help"
            className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white py-5 text-center shadow-sm transition hover:shadow-md"
          >
            <HiOutlineQuestionMarkCircle className="h-6 w-6 text-brand-500" />
            <span className="text-xs font-medium text-gray-600">Help?</span>
          </Link>
        </div>
      </main>
    </div>
  );
}

"use client";

import { HiOutlineBellSlash } from "react-icons/hi2";
import AppNav from "@/components/AppNav";

export default function NotificationsPage() {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-2xl px-5 pt-6 md:pt-10">
        <h1 className="mb-6 font-display text-lg font-semibold text-brand-800">Notifications</h1>
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
          <HiOutlineBellSlash className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm text-gray-500">
            You&apos;re all caught up. Booking updates and worker replies will show up here.
          </p>
        </div>
      </main>
    </div>
  );
}

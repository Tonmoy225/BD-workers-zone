"use client";

import { signOut } from "next-auth/react";
import { HiOutlineArrowRightOnRectangle, HiOutlineShieldCheck, HiOutlineBellAlert, HiOutlineLanguage } from "react-icons/hi2";
import AppNav from "@/components/AppNav";

const ROWS = [
  { icon: HiOutlineShieldCheck, label: "Privacy & Security" },
  { icon: HiOutlineBellAlert, label: "Notification preferences" },
  { icon: HiOutlineLanguage, label: "Language — English (BD)" },
];

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-2xl px-5 pt-6 md:pt-10">
        <h1 className="mb-6 font-display text-lg font-semibold text-brand-800">Settings</h1>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {ROWS.map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex w-full items-center gap-3 border-b border-gray-100 px-5 py-4 text-left text-sm text-gray-700 last:border-b-0 hover:bg-gray-50"
            >
              <Icon className="h-5 w-5 text-brand-500" />
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border-2 border-accent-red/30 py-3 text-sm font-semibold text-accent-red transition hover:bg-red-50"
        >
          <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
          Log out
        </button>
      </main>
    </div>
  );
}

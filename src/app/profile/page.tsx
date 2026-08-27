"use client";

import { useEffect, useRef, useState } from "react";
import { HiOutlineUserCircle, HiOutlineCamera } from "react-icons/hi2";
import { useSession } from "next-auth/react";
import AppNav from "@/components/AppNav";

type Profile = {
  name: string;
  email: string;
  address: string;
  avatarUrl?: string;
};

export default function ProfilePage() {
  const { update } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then(setProfile);
  }, []);

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setMessage(null);

    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profile.name, address: profile.address, avatarUrl: profile.avatarUrl }),
    });

    setSaving(false);
    if (res.ok) {
      setMessage("Profile updated.");
      await update();
    } else {
      setMessage("Could not save changes. Please try again.");
    }
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUri = reader.result as string;
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUri }),
      });
      const data = await res.json();
      setUploading(false);
      if (res.ok) {
        setProfile((p) => (p ? { ...p, avatarUrl: data.url } : p));
      } else {
        setMessage(data.error ?? "Upload failed.");
      }
    };
    reader.readAsDataURL(file);
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background pb-24 md:pb-0">
        <AppNav />
        <p className="mt-10 text-center text-sm text-gray-400">Loading profile…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-sm px-5 pt-8 md:pt-12">
        <div className="flex flex-col items-center">
          <button
            onClick={() => fileRef.current?.click()}
            className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-brand-50 text-brand-500 shadow-card"
          >
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <HiOutlineUserCircle className="h-16 w-16" />
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
              <HiOutlineCamera className="h-6 w-6 text-white" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          {uploading && <p className="mt-2 text-xs text-gray-400">Uploading…</p>}
          <h1 className="mt-4 font-display text-xl font-semibold text-brand-800">Profile</h1>
        </div>

        <div className="mt-8 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">User name :</label>
            <input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">User email :</label>
            <input
              value={profile.email}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">User Address :</label>
            <input
              value={profile.address ?? ""}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              placeholder="e.g. Katakhali, Rajshahi"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          {message && <p className="text-center text-xs font-medium text-brand-600">{message}</p>}

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-full bg-brand-500 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-600 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </main>
    </div>
  );
}

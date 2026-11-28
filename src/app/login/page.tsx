"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub, FaFacebook } from "react-icons/fa";
import HeroIllustration from "@/components/HeroIllustration";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid email or password. Please try again.");
      return;
    }
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    router.push(callbackUrl || "/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col bg-brand-gradient">
      {/* Hero */}
      <div className="relative flex flex-col items-center justify-end px-6 pt-10 pb-16">
        <Link href="/dashboard" className="absolute left-6 top-6">
          <Logo size={36} withWordmark={false} />
        </Link>
        <HeroIllustration className="w-full max-w-sm" />
      </div>

      {/* Form card */}
      <div className="flex-1 rounded-t-[2.5rem] bg-white px-6 pb-10 pt-8 shadow-2xl sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="font-display text-2xl font-semibold text-brand-800">Welcome back</h1>
        <p className="mt-1 text-sm text-gray-500">Sign in to find trusted workers near you.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
              User name :
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="username@gmail.com"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
              Password :
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <div className="mt-1 text-right">
              <Link href="/forgot-password" className="text-xs font-medium text-gray-500 hover:text-brand-600">
                Forgot Password ?
              </Link>
            </div>
          </div>

          {error && <p className="text-sm font-medium text-accent-red">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-brand-500 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-600 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Login"}
          </button>

          <Link
            href="/signup"
            className="block w-full rounded-full border-2 border-brand-500 py-3 text-center text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            Sign up
          </Link>
        </form>

        <div className="mt-8 flex items-center gap-3 text-xs text-gray-400">
          <span className="h-px flex-1 bg-gray-200" />
          or continue with
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            aria-label="Continue with Google"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 shadow-sm transition hover:shadow-md"
          >
            <FcGoogle className="h-5 w-5" />
          </button>
          <button
            onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
            aria-label="Continue with GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-gray-900 shadow-sm transition hover:shadow-md"
          >
            <FaGithub className="h-5 w-5 text-white" />
          </button>
          <button
            onClick={() => signIn("facebook", { callbackUrl: "/dashboard" })}
            aria-label="Continue with Facebook"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 shadow-sm transition hover:shadow-md"
          >
            <FaFacebook className="h-5 w-5 text-[#1877F2]" />
          </button>
        </div>
      </div>
    </main>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { HiXMark } from "react-icons/hi2";
import Logo from "@/components/Logo";

type Mode = "login" | "signup";

type GateContextValue = {
  /** Run an action now if signed in, otherwise show the login/signup modal and run it after auth. */
  requireAuth: (action?: () => void) => boolean;
  /** Open the modal directly in a chosen mode. */
  openAuth: (mode?: Mode, action?: () => void) => void;
};

const GateContext = createContext<GateContextValue>({
  requireAuth: () => false,
  openAuth: () => {},
});

export function useAuthGate() {
  return useContext(GateContext);
}

export function AuthGateProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });

  const openAuth = useCallback((nextMode: Mode = "login", action?: () => void) => {
    setMode(nextMode);
    setPending(() => action ?? null);
    setError(null);
    setOpen(true);
  }, []);

  const requireAuth = useCallback(
    (action?: () => void) => {
      if (status === "authenticated") {
        action?.();
        return true;
      }
      openAuth("login", action);
      return false;
    },
    [status, openAuth]
  );

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "signup") {
      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      setBusy(true);
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      setBusy(false);
      if (!res.ok) {
        setError(data.error ?? "Could not create your account.");
        return;
      }
    }

    setBusy(true);
    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setBusy(false);

    if (!res?.ok) {
      setError(mode === "signup" ? "Account created — please sign in with your password." : "Invalid email or password.");
      return;
    }

    setOpen(false);
    setForm({ name: "", email: "", password: "", confirmPassword: "" });
    const action = pending;
    setPending(null);
    if (action) action();
    else router.refresh();
  }

  return (
    <GateContext.Provider value={{ requireAuth, openAuth }}>
      {children}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#121b28]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
            >
              <HiXMark className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center">
              <Logo size={40} withWordmark={false} light={false} />
              <h2 className="mt-3 font-display text-lg font-bold text-brand-900 dark:text-brand-200">
                {mode === "login" ? "Welcome back" : "Create New ID"}
              </h2>
              <p className="mt-1 text-center text-xs text-gray-500 dark:text-slate-400">
                {mode === "login"
                  ? "Sign in to continue where you left off."
                  : "Join BD Fixer to post challenges and find work."}
              </p>
            </div>

            <div className="mt-5 flex rounded-full bg-gray-100 p-1 dark:bg-slate-800">
              {(["login", "signup"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setMode(m); setError(null); }}
                  className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
                    mode === m
                      ? "bg-brand-500 text-white shadow-sm"
                      : "text-gray-600 dark:text-slate-300"
                  }`}
                >
                  {m === "login" ? "Login" : "Sign up"}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="mt-5 space-y-3">
              {mode === "signup" && (
                <input
                  required
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800"
                />
              )}
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                required
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800"
              />
              {mode === "signup" && (
                <input
                  required
                  type="password"
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={(e) => set("confirmPassword", e.target.value)}
                  placeholder="Re-type password"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800"
                />
              )}

              {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-brand-500 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
              >
                {busy ? "Please wait…" : mode === "login" ? "Login" : "Create account"}
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] text-gray-400">
              You can also use the full{" "}
              <button type="button" onClick={() => { setOpen(false); router.push("/login"); }} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
                login
              </button>{" "}
              or{" "}
              <button type="button" onClick={() => { setOpen(false); router.push("/signup"); }} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
                sign up
              </button>{" "}
              pages.
            </p>
          </div>
        </div>
      )}
    </GateContext.Provider>
  );
}

"use client";

import { useEffect, useState, use as usePromise } from "react";
import { useRouter } from "next/navigation";
import { HiChevronLeft } from "react-icons/hi2";
import AppNav from "@/components/AppNav";

type PaymentMethod = "bkash" | "nagad" | "rocket" | "card";

const METHODS: { id: PaymentMethod; label: string; color: string }[] = [
  { id: "bkash", label: "bKash", color: "#E2136E" },
  { id: "nagad", label: "Nagad", color: "#F6921E" },
  { id: "rocket", label: "Rocket", color: "#8A1E9E" },
  { id: "card", label: "Card", color: "#0f8a56" },
];

type Step = "select" | "number" | "confirm" | "success";

export default function PaymentPage({ params }: { params: Promise<{ workerId: string }> }) {
  const { workerId } = usePromise(params);
  const router = useRouter();

  const [worker, setWorker] = useState<{ name: string; ratePerVisit: number } | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("bkash");
  const [step, setStep] = useState<Step>("select");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");

  useEffect(() => {
    fetch(`/api/workers/${workerId}`)
      .then((r) => r.json())
      .then((w) => setWorker({ name: w.name, ratePerVisit: w.ratePerVisit }));
  }, [workerId]);

  const methodMeta = METHODS.find((m) => m.id === method)!;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppNav />
      <main className="mx-auto max-w-sm px-5 pt-6 md:pt-10">
        <button
          onClick={() => (step === "select" ? router.back() : setStep("select"))}
          className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-brand-700"
        >
          <HiChevronLeft className="h-5 w-5" /> Back
        </button>

        {step === "select" && (
          <>
            <div className="rounded-3xl bg-brand-gradient p-6 text-center text-white shadow-card">
              <p className="text-xs uppercase tracking-wide text-white/80">Pay to get this service</p>
              <p className="mt-2 font-display text-2xl font-bold">৳{worker?.ratePerVisit ?? "—"}</p>
              <p className="mt-1 text-sm text-white/85">{worker?.name}</p>
            </div>

            <h2 className="mb-3 mt-6 text-sm font-semibold text-gray-600">Choose Payment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`rounded-2xl border-2 px-4 py-5 text-sm font-semibold shadow-sm transition ${
                    method === m.id ? "border-brand-500 bg-brand-50" : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                  style={{ color: m.color }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep("number")}
              className="mt-8 w-full rounded-full bg-brand-500 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-600"
            >
              Continue with {methodMeta.label}
            </button>
          </>
        )}

        {step === "number" && (
          <div className="overflow-hidden rounded-3xl shadow-card">
            <div className="px-5 py-4 text-center text-sm font-semibold text-white" style={{ background: methodMeta.color }}>
              PAYMENT
            </div>
            <div className="space-y-4 bg-white p-6">
              <p className="text-center text-xs text-gray-400">
                {methodMeta.label} Account verification. Redirecting to Merchant Website in 5s.
              </p>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">Your {methodMeta.label} account number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 01XXXXXXXXX"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />
              </div>
              <button
                onClick={() => setStep("confirm")}
                disabled={phone.length < 6}
                className="w-full rounded-full py-3 text-sm font-semibold text-white shadow-sm transition disabled:opacity-50"
                style={{ background: methodMeta.color }}
              >
                Confirm
              </button>
            </div>
          </div>
        )}

        {step === "confirm" && (
          <div className="overflow-hidden rounded-3xl shadow-card">
            <div className="px-5 py-4 text-center text-sm font-semibold text-white" style={{ background: methodMeta.color }}>
              PAYMENT
            </div>
            <div className="space-y-4 bg-white p-6">
              <p className="text-center text-xs text-gray-500">
                Enter your {methodMeta.label} PIN to pay <strong>৳{worker?.ratePerVisit}</strong>
              </p>
              <input
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 5))}
                type="password"
                inputMode="numeric"
                placeholder="•••••"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-center text-lg tracking-[0.5em] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              <button
                onClick={() => setStep("success")}
                disabled={pin.length < 4}
                className="w-full rounded-full py-3 text-sm font-semibold text-white shadow-sm transition disabled:opacity-50"
                style={{ background: methodMeta.color }}
              >
                Confirm &amp; Pay
              </button>
              <p className="text-center text-[11px] text-gray-400">
                This is a demo checkout UI. Wire up the real {methodMeta.label} Merchant/Tokenized Checkout API in{" "}
                <code>/api/payment</code> to process live payments.
              </p>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="rounded-3xl bg-brand-gradient p-8 text-center text-white shadow-card">
            <p className="text-lg font-display font-bold">PAID ৳{worker?.ratePerVisit} TO GET THIS SERVICE</p>
            <p className="mt-2 text-sm text-white/85">{worker?.name} has been notified and will contact you shortly.</p>
            <button
              onClick={() => router.push("/bookings")}
              className="mt-6 w-full rounded-full bg-white py-3 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-gray-100"
            >
              View Work Timeline
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

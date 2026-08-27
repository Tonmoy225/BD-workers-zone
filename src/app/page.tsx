"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Logo from "@/components/Logo";

export default function SplashPage() {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === "loading") return;
    const timer = setTimeout(() => {
      router.replace(status === "authenticated" ? "/dashboard" : "/login");
    }, 1100);
    return () => clearTimeout(timer);
  }, [status, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-gradient-soft px-6">
      <Logo size={96} />
      <div className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-white/30">
        <div className="h-full w-1/2 animate-[loading_1.1s_ease-in-out_infinite] rounded-full bg-white" />
      </div>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </main>
  );
}

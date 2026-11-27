"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import { AuthGateProvider } from "@/components/AuthGate";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <AuthGateProvider>{children}</AuthGateProvider>
    </SessionProvider>
  );
}

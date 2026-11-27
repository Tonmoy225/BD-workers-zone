import type { Session } from "next-auth";

/** The signed-in user's Mongo id (set in the JWT callback). */
export function sessionUserId(session: Session | null): string | null {
  return session?.user?.id ?? null;
}

export function isAdmin(session: Session | null): boolean {
  return session?.user?.role === "admin";
}

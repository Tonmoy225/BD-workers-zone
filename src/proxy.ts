import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

// Browsing (/, /categories, /workers, /jobs) is public.
// Only account actions and personal areas require a session.
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/profile",
  "/bookings",
  "/notifications",
  "/settings",
  "/worker",
  "/jobs/post",
  "/admin",
];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));

  if (isProtected && !req.auth) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/bookings/:path*",
    "/notifications/:path*",
    "/settings/:path*",
    "/worker/:path*",
    "/jobs/post/:path*",
    "/admin/:path*",
  ],
};

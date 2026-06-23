import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const sessionCookieName = "better-auth.session_token";
  const secureSessionCookieName = "__Secure-better-auth.session_token";
  
  const sessionToken = 
    request.cookies.get(sessionCookieName)?.value || 
    request.cookies.get(secureSessionCookieName)?.value;

  const { pathname } = request.nextUrl;
  
  // Define route flags
  const isProtectedRoute = 
    pathname.startsWith("/timer") ||
    pathname.startsWith("/dashboard") || 
    pathname.startsWith("/profile") || 
    pathname.startsWith("/groups") ||
    pathname.startsWith("/leaderboard");
    
  const isAuthRoute = 
    pathname.startsWith("/signin") || 
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  // 1. If trying to access protected pages and not logged in, redirect to Sign In
  if (isProtectedRoute && !sessionToken) {
    const signInUrl = new URL("/signin", request.url);
    // Save current path to redirect back after login
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 2. If logged in and trying to access auth pages (sign-in/sign-up), redirect to Dashboard
  if (isAuthRoute && sessionToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// Specify the paths this proxy intercepts
export const config = {
  matcher: [
    "/timer",
    "/dashboard/:path*",
    "/profile/:path*",
    "/groups/:path*",
    "/leaderboard/:path*",
    "/signin",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ],
};

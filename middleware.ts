import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Where a signed-in user without full access is sent, by `profileStatus` (set at sign-in in lib/auth.ts).
// A missing status (e.g. a session from before this existed) is treated as an error.
const STATUS_PAGES: Record<string, string> = {
    "unlinked": "/link-profile",
    "not-whitelisted": "/not-whitelisted",
    "error": "/something-went-wrong",
};

// Reachable by any signed-in user regardless of profile status: the status pages themselves,
// the post-link interstitial, and the Microsoft linking flow (plus its test page).
const ALWAYS_ALLOWED = [
    ...Object.values(STATUS_PAGES),
    "/profile-linked",
    "/entra-test",
    "/azure/callback",
    "/api/entra",
    "/api/profile",
];

const isAlwaysAllowed = (pathname: string) =>
    ALWAYS_ALLOWED.some((p) => pathname === p || pathname.startsWith(p + "/"));

export default withAuth(function middleware(req) {
    const { pathname } = req.nextUrl;
    const status = req.nextauth.token?.profileStatus;
    if (status === "whitelisted" || isAlwaysAllowed(pathname)) {
        return NextResponse.next();
    }
    if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden", profileStatus: status ?? "error" }, { status: 403 });
    }
    const target = (typeof status === "string" && STATUS_PAGES[status]) || STATUS_PAGES.error;
    return NextResponse.redirect(new URL(target, req.url));
}, {
    // Must match `pages.signIn` in lib/auth.ts; withAuth lets this path through unauthenticated.
    pages: { signIn: "/signin" },
});

export const config = {
    matcher: ["/((?!api/auth|_next|stats/version|favicon.ico).*)"],
};

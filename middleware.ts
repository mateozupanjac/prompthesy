import { NextResponse, type NextRequest } from "next/server";

// An optimistic check: it only looks for a session cookie, so it can run on the
// edge without the database. Pages and API routes verify the session itself
// (`requireUser`, `getCurrentUser`) before touching any data.
const SESSION_COOKIES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
];

export function middleware(request: NextRequest) {
  if (SESSION_COOKIES.some((name) => request.cookies.has(name))) {
    return NextResponse.next();
  }
  const login = new URL("/login", request.url);
  const from = request.nextUrl.pathname + request.nextUrl.search;

  if (from !== "/") login.searchParams.set("from", from);

  return NextResponse.redirect(login);
}

export const config = {
  // Everything except sign-in, public pages, the API (which answers 401 itself) and static files
  matcher: ["/((?!login|about|styleguide|api|_next|favicon.ico|.*\\..*).*)"],
};

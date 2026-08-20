import { NextResponse, type NextRequest } from "next/server";

// A cheap first gate only: the cookie's presence says nothing about its validity, so the
// API stays the real authority and answers 401 when it has expired.
export function middleware(request: NextRequest) {
  if (request.cookies.has("JSESSIONID")) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/search/:path*", "/recipe/:path*"],
};

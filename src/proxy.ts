import { NextResponse, type NextRequest } from "next/server";
import protectedSlugs from "@/generated/protected.json";
import { UNLOCK_COOKIE, verifyUnlockToken } from "@/lib/auth";

/**
 * Gate protected case studies (and their images under /media) behind the shared-password cookie.
 * The pages themselves are prerendered; this runs before any HTML or RSC payload is served.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const slug = pathname.match(/^\/work\/([^/]+)\/?$/)?.[1];
  const isMedia = pathname.startsWith("/media/");
  if (!isMedia && !(slug && (protectedSlugs as string[]).includes(slug))) return NextResponse.next();

  if (await verifyUnlockToken(request.cookies.get(UNLOCK_COOKIE)?.value)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  if (isMedia) return new NextResponse("Unauthorized", { status: 401 });

  const url = request.nextUrl.clone();
  url.pathname = "/unlock";
  // Keep the query (e.g. ?part=il, the open tab), so unlocking lands where the link pointed.
  url.search = `?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/work/:slug", "/media/:path*"],
};

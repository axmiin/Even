import { NextRequest, NextResponse } from "next/server";

// Everything on the root domain itself (no subdomain, or "www")
// is the marketing site / owner login / dashboard / super-admin area.
// Anything else — "huvan-cafe.<root>" — is a tenant's public menu,
// served from app/sites/[subdomain]/... without the visitor ever
// seeing that path.

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost";

function extractSubdomain(host: string): string | null {
  // Strip port, e.g. "huvan-cafe.localhost:3000" -> "huvan-cafe.localhost"
  const hostname = host.split(":")[0];

  if (hostname === ROOT_DOMAIN || hostname === `www.${ROOT_DOMAIN}`) {
    return null;
  }

  const suffix = `.${ROOT_DOMAIN}`;
  if (hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length);
    // Guard against "www.huvan-cafe.localhost" or empty labels
    if (sub && sub !== "www") return sub;
  }

  return null;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const subdomain = extractSubdomain(host);

  if (!subdomain) {
    // Root domain: marketing / login / dashboard / admin routes
    // pass through untouched.
    return NextResponse.next();
  }

  // Tenant request: rewrite "huvan-cafe.localhost:3000/foo"
  // internally to "/sites/huvan-cafe/foo" while the browser's
  // address bar keeps showing the original URL.
  const url = request.nextUrl.clone();
  url.pathname = `/sites/${subdomain}${request.nextUrl.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - /_next (Next.js internals)
     * - static files (images, etc.)
     */
    "/((?!_next|favicon.ico).*)",
  ],
};

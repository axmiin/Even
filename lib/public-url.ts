import { headers } from "next/headers";

// Works out the right public menu URL for wherever this is
// currently deployed, so the dashboard and marketing page never
// hardcode a URL shape that only works in one environment.
export async function getPublicMenuUrl(subdomain: string) {
  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;

  if (rootDomain && rootDomain !== "localhost") {
    // Real domain configured — true subdomain-per-restaurant.
    return `https://${subdomain}.${rootDomain}`;
  }

  if (host.includes("localhost")) {
    // Local dev — *.localhost subdomains work automatically.
    return `http://${subdomain}.${host}`;
  }

  // Deployed somewhere without a wildcard domain yet (e.g. a
  // workers.dev URL) — fall back to the direct path, which
  // always works regardless of subdomain support.
  return `https://${host}/sites/${subdomain}`;
}

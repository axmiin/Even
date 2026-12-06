import { headers } from "next/headers";
import { getOwnerRestaurant } from "@/lib/owner-data";
import LogoutButton from "./LogoutButton";

async function getPublicMenuUrl(subdomain: string) {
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

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const restaurant = await getOwnerRestaurant();

  if (!restaurant) {
    return (
      <div style={{ padding: "40px 20px", maxWidth: 480, margin: "0 auto" }}>
        <p>
          No restaurant is linked to your account yet. If you believe this is
          a mistake, contact support.
        </p>
        <LogoutButton />
      </div>
    );
  }

  const accessUntil = new Date(restaurant.access_until);
  const daysLeft = Math.ceil(
    (accessUntil.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const expired = daysLeft < 0;

  const publicUrl = await getPublicMenuUrl(restaurant.subdomain);

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 28,
        }}
      >
        <h1 style={{ fontSize: 22, margin: 0 }}>{restaurant.name}</h1>
        <LogoutButton />
      </div>

      <div
        style={{
          border: "1px solid #e6dcc5",
          borderRadius: 10,
          padding: 20,
          marginBottom: 20,
        }}
      >
        <Row label="Public menu">
          <a href={publicUrl} target="_blank" rel="noreferrer">
            {publicUrl}
          </a>
        </Row>
        <Row label="Status">
          <StatusBadge status={restaurant.status} expired={expired} />
        </Row>
        <Row label={expired ? "Expired" : "Access until"}>
          {accessUntil.toLocaleDateString()}{" "}
          {!expired && <span style={{ color: "#6e6457" }}>({daysLeft} days left)</span>}
        </Row>
        <Row label="Menu views">{restaurant.view_count}</Row>
        <Row label="Currency">{restaurant.currency}</Row>
      </div>

      <nav style={{ display: "flex", gap: 10 }}>
        <NavCard href="/dashboard/menu" title="Menu" desc="Categories, items, CSV import/export" />
        <NavCard href="/dashboard/settings" title="Settings" desc="Restaurant profile, logo" />
      </nav>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "8px 0",
        borderBottom: "1px solid #f1ece0",
        fontSize: 14,
      }}
    >
      <span style={{ color: "#6e6457" }}>{label}</span>
      <span>{children}</span>
    </div>
  );
}

function StatusBadge({ status, expired }: { status: string; expired: boolean }) {
  const effective = expired ? "disabled" : status;
  const colors: Record<string, string> = {
    trial: "#b9821f",
    active: "#1a7a4c",
    disabled: "#a3342b",
  };
  return (
    <span style={{ color: colors[effective] || "#23201b", fontWeight: 600 }}>
      {effective === "disabled" && expired ? "expired" : effective}
    </span>
  );
}

function NavCard({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <a
      href={href}
      style={{
        flex: 1,
        display: "block",
        border: "1px solid #e6dcc5",
        borderRadius: 10,
        padding: 16,
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: "#6e6457" }}>{desc}</div>
    </a>
  );
}

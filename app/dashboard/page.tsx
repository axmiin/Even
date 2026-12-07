import { getOwnerRestaurant } from "@/lib/owner-data";
import { getPublicMenuUrl } from "@/lib/public-url";
import CopyLink from "./CopyLink";
import EmptyState from "./EmptyState";
import styles from "./dashboard.module.css";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const restaurant = await getOwnerRestaurant();

  if (!restaurant) {
    return (
      <EmptyState
        title="No restaurant linked yet"
        body="We couldn't find a restaurant for this account. If you think this is a mistake, please contact support."
      />
    );
  }

  const accessUntil = new Date(restaurant.access_until);
  const daysLeft = Math.ceil(
    (accessUntil.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const expired = daysLeft < 0;
  const effectiveStatus = expired ? "expired" : restaurant.status;

  const publicUrl = await getPublicMenuUrl(restaurant.subdomain);
  const displayUrl = publicUrl.replace(/^https?:\/\//, "");

  return (
    <div className={styles.container}>
      <div className={styles.pageHead}>
        <div className={styles.identity}>
          {restaurant.logo_url ? (
            <img src={restaurant.logo_url} alt="" className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback} aria-hidden="true">
              {restaurant.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1>{restaurant.name}</h1>
            <span className={`badge badge-${effectiveStatus}`}>
              {effectiveStatus === "trial" ? "Free trial" : effectiveStatus}
            </span>
          </div>
        </div>
      </div>

      {(expired || restaurant.status === "disabled") && (
        <div className={`alert alert-error ${styles.banner}`} role="status">
          {expired
            ? "Your access has expired, so customers can't see your menu right now. Contact us to renew."
            : "Your menu is currently disabled and hidden from customers. Contact us to reactivate it."}
        </div>
      )}

      <section className={`card ${styles.linkCard}`}>
        <div className={styles.linkText}>
          <div className={styles.cardLabel}>Your public menu</div>
          <a href={publicUrl} target="_blank" rel="noreferrer" className={styles.url}>
            {displayUrl}
          </a>
          <p className="muted" style={{ margin: "4px 0 0", fontSize: 13.5 }}>
            Share this link or print it on a table card.
          </p>
        </div>
        <div className={styles.linkActions}>
          <CopyLink url={publicUrl} />
          <a href={publicUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
            Open
          </a>
        </div>
      </section>

      <section className={styles.stats}>
        <Stat label="Menu views" value={restaurant.view_count.toLocaleString()} />
        <Stat
          label={expired ? "Expired on" : "Access until"}
          value={accessUntil.toLocaleDateString(undefined, {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
          note={expired ? undefined : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`}
        />
        <Stat label="Currency" value={restaurant.currency} />
      </section>

      <h2 className={styles.sectionTitle}>Manage</h2>
      <section className={styles.quickLinks}>
        <QuickLink
          href="/dashboard/menu"
          title="Edit menu"
          desc="Categories, items, prices and photos. Import or export as CSV."
          icon={<path d="M4 6h16M4 12h10M4 18h16" />}
        />
        <QuickLink
          href="/dashboard/settings"
          title="Restaurant settings"
          desc="Name, currency and logo."
          icon={
            <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.5 7.5 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.5 7.5 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z" />
          }
        />
      </section>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className={`card ${styles.stat}`}>
      <div className={styles.cardLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
      {note && <div className={styles.statNote}>{note}</div>}
    </div>
  );
}

function QuickLink({
  href,
  title,
  desc,
  icon,
}: {
  href: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
}) {
  return (
    <a href={href} className={`card ${styles.quickLink}`}>
      <span className={styles.quickIcon}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {icon}
        </svg>
      </span>
      <span style={{ flex: 1 }}>
        <span className={styles.quickTitle}>{title}</span>
        <span className={styles.quickDesc}>{desc}</span>
      </span>
      <span className={styles.chevron} aria-hidden="true">
        &rarr;
      </span>
    </a>
  );
}

import ThemeToggle from "@/app/components/ThemeToggle";
import { getOwnerRestaurant } from "@/lib/owner-data";
import { getPublicMenuUrl } from "@/lib/public-url";
import Logo from "../components/Logo";
import DashboardNav from "./DashboardNav";
import LogoutButton from "./LogoutButton";
import styles from "./dashboard.module.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const restaurant = await getOwnerRestaurant();
  const publicUrl = restaurant
    ? await getPublicMenuUrl(restaurant.subdomain)
    : null;

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.topbarLeft}>
            <Logo href="/dashboard" />
            {restaurant && <DashboardNav />}
          </div>
          <div className={styles.topbarRight}>
            <ThemeToggle />
            {publicUrl && (
              <a
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className={`btn btn-sm ${styles.viewMenuBtn}`}
              >
                <ExternalIcon />
                <span>View menu</span>
              </a>
            )}
            <LogoutButton />
          </div>
        </div>
        {restaurant && (
          <div className={styles.mobileNav}>
            <DashboardNav />
          </div>
        )}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

function ExternalIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

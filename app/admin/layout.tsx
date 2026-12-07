import Logo from "../components/Logo";
import LogoutButton from "../dashboard/LogoutButton";
import styles from "../dashboard/dashboard.module.css";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner} style={{ maxWidth: 1200 }}>
          <div className={styles.topbarLeft}>
            <Logo href="/admin" />
            <span className="badge" style={{ textTransform: "none" }}>
              Super admin
            </span>
          </div>
          <div className={styles.topbarRight}>
            <a href="/dashboard" className="btn btn-ghost btn-sm">
              Dashboard
            </a>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

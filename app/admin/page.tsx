import { createClient } from "@/lib/supabase/server";
import type { Restaurant } from "@/lib/types";
import { disableRestaurant, extendOneYear, reactivateRestaurant } from "./actions";
import styles from "../dashboard/dashboard.module.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("restaurants")
    .select("*")
    .order("created_at", { ascending: false });

  const restaurants = (data as Restaurant[]) || [];
  const now = new Date();
  const live = restaurants.filter(
    (r) => r.status !== "disabled" && new Date(r.access_until) >= now
  ).length;

  return (
    <div className={styles.container} style={{ maxWidth: 1200 }}>
      <div className={styles.pageHead}>
        <div>
          <h1>All restaurants</h1>
          <p className={styles.pageSub}>
            {restaurants.length} total · {live} live
          </p>
        </div>
      </div>

      <div className={`card ${styles.tableWrap}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Restaurant</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Access until</th>
              <th style={{ textAlign: "right" }}>Views</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {restaurants.map((r) => {
              const expired = new Date(r.access_until) < now;
              const status = expired ? "expired" : r.status;
              return (
                <tr key={r.id}>
                  <td>
                    <div className={styles.strong}>{r.name}</div>
                    <div className={styles.sub}>{r.subdomain}</div>
                  </td>
                  <td>
                    <div>{r.contact_name}</div>
                    <div className={styles.sub}>{r.contact_email}</div>
                    {r.contact_phone && <div className={styles.sub}>{r.contact_phone}</div>}
                  </td>
                  <td>
                    <span className={`badge badge-${status}`}>{status}</span>
                  </td>
                  <td className={styles.num} style={{ whiteSpace: "nowrap" }}>
                    {new Date(r.access_until).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className={styles.num} style={{ textAlign: "right" }}>
                    {r.view_count.toLocaleString()}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <form action={extendOneYear}>
                        <input type="hidden" name="id" value={r.id} />
                        <button className="btn btn-sm">Extend 1 yr</button>
                      </form>
                      {r.status !== "disabled" ? (
                        <form action={disableRestaurant}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className="btn btn-sm btn-danger">Disable</button>
                        </form>
                      ) : (
                        <form action={reactivateRestaurant}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className="btn btn-sm">Reactivate</button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {restaurants.length === 0 && (
          <p className="muted" style={{ padding: 24, margin: 0, textAlign: "center" }}>
            No restaurants have signed up yet.
          </p>
        )}
      </div>
    </div>
  );
}

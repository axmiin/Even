import { createClient } from "@/lib/supabase/server";
import type { Restaurant } from "@/lib/types";
import { disableRestaurant, extendOneYear, reactivateRestaurant } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("restaurants")
    .select("*")
    .order("created_at", { ascending: false });

  const restaurants = (data as Restaurant[]) || [];

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 22, marginBottom: 20 }}>All restaurants</h1>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #e6dcc5" }}>
            <Th>Restaurant</Th>
            <Th>Subdomain</Th>
            <Th>Contact</Th>
            <Th>Status</Th>
            <Th>Access until</Th>
            <Th>Views</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {restaurants.map((r) => {
            const expired = new Date(r.access_until) < new Date();
            return (
              <tr key={r.id} style={{ borderBottom: "1px solid #f1ece0" }}>
                <Td>{r.name}</Td>
                <Td>{r.subdomain}</Td>
                <Td>
                  <div>{r.contact_name}</div>
                  <div style={{ color: "#6e6457" }}>{r.contact_email}</div>
                  {r.contact_phone && (
                    <div style={{ color: "#6e6457" }}>{r.contact_phone}</div>
                  )}
                </Td>
                <Td>
                  {expired ? "expired" : r.status}
                </Td>
                <Td>{new Date(r.access_until).toLocaleDateString()}</Td>
                <Td>{r.view_count}</Td>
                <Td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <form action={extendOneYear}>
                      <input type="hidden" name="id" value={r.id} />
                      <ActionButton>Extend 1yr</ActionButton>
                    </form>
                    {r.status !== "disabled" ? (
                      <form action={disableRestaurant}>
                        <input type="hidden" name="id" value={r.id} />
                        <ActionButton danger>Disable</ActionButton>
                      </form>
                    ) : (
                      <form action={reactivateRestaurant}>
                        <input type="hidden" name="id" value={r.id} />
                        <ActionButton>Reactivate</ActionButton>
                      </form>
                    )}
                  </div>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {restaurants.length === 0 && (
        <p style={{ color: "#6e6457" }}>No restaurants have signed up yet.</p>
      )}
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th style={{ padding: "8px 10px" }}>{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td style={{ padding: "8px 10px", verticalAlign: "top" }}>{children}</td>;
}

function ActionButton({
  children,
  danger,
}: {
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      style={{
        padding: "5px 10px",
        fontSize: 12,
        fontWeight: 600,
        borderRadius: 5,
        border: "1px solid " + (danger ? "#e3b6b1" : "#d8d2c2"),
        background: danger ? "#fdeeee" : "#fff",
        color: danger ? "#a3342b" : "#23201b",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

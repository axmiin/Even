export const dynamic = "force-dynamic";

import { getOwnerRestaurant } from "@/lib/owner-data";
import LogoUpload from "./LogoUpload";
import { updateRestaurantProfile } from "./actions";

const CURRENCIES = ["MVR", "USD", "EUR", "GBP", "INR", "LKR"];

export default async function SettingsPage() {
  const restaurant = await getOwnerRestaurant();

  if (!restaurant) {
    return (
      <div style={{ padding: "40px 20px", maxWidth: 480, margin: "0 auto" }}>
        <p>No restaurant is linked to your account yet.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "32px 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: 22, margin: 0 }}>Settings</h1>
        <a href="/dashboard" style={{ fontSize: 13 }}>
          &larr; Back
        </a>
      </div>

      <div
        style={{
          border: "1px solid #e6dcc5",
          borderRadius: 10,
          padding: 20,
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Logo</div>
        <LogoUpload restaurantId={restaurant.id} currentUrl={restaurant.logo_url} />
      </div>

      <form
        action={updateRestaurantProfile}
        style={{
          border: "1px solid #e6dcc5",
          borderRadius: 10,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <input type="hidden" name="id" value={restaurant.id} />

        <div>
          <label style={labelStyle}>Restaurant name</label>
          <input
            name="name"
            defaultValue={restaurant.name}
            required
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Currency</label>
          <select name="currency" defaultValue={restaurant.currency} style={inputStyle}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Subdomain</label>
          <div style={{ fontSize: 14, color: "#6e6457" }}>
            {restaurant.subdomain}{" "}
            <span style={{ fontSize: 12 }}>(contact support to change this)</span>
          </div>
        </div>

        <button
          type="submit"
          style={{
            padding: "10px 16px",
            fontSize: 14,
            fontWeight: 600,
            background: "#0e4749",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            alignSelf: "flex-start",
          }}
        >
          Save changes
        </button>
      </form>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "9px 11px",
  fontSize: 14,
  border: "1px solid #d8d2c2",
  borderRadius: 6,
  font: "inherit",
};

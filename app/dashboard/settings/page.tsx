export const dynamic = "force-dynamic";

import { getOwnerRestaurant, getOwnerMenu } from "@/lib/owner-data";
import QrCard from "./QrCard";
import MenuPdfCard from "./MenuPdfCard";
import { getPublicMenuUrl } from "@/lib/public-url";
import LogoUpload from "./LogoUpload";
import { updateRestaurantProfile } from "./actions";
import EmptyState from "../EmptyState";
import styles from "../dashboard.module.css";

const CURRENCIES = ["MVR", "USD", "EUR", "GBP", "INR", "LKR"];

export default async function SettingsPage() {
  const restaurant = await getOwnerRestaurant();

  if (!restaurant) {
    return (
      <EmptyState
        title="No restaurant linked yet"
        body="We couldn't find a restaurant for this account."
      />
    );
  }

  const publicUrl = await getPublicMenuUrl(restaurant.subdomain);
  const categories = await getOwnerMenu(restaurant.id);

  return (
    <div className={styles.narrow} style={{ maxWidth: 720 }}>
      <div className={styles.pageHead}>
        <div>
          <h1>Settings</h1>
          <p className={styles.pageSub}>How your restaurant appears to customers.</p>
        </div>
      </div>

      <section className={`card ${styles.settingsCard}`}>
        <h2>Logo</h2>
        <p>Shown at the top of your public menu. A square image works best.</p>
        <LogoUpload restaurantId={restaurant.id} currentUrl={restaurant.logo_url} />
      </section>

      <QrCard url={publicUrl} name={restaurant.name} logoUrl={restaurant.logo_url} />

      <MenuPdfCard
        url={publicUrl}
        name={restaurant.name}
        currency={restaurant.currency}
        logoUrl={restaurant.logo_url}
        categories={categories}
      />

      <form action={updateRestaurantProfile} className={`card ${styles.settingsCard}`}>
        <h2>Restaurant details</h2>
        <p>Changes appear on your menu straight away.</p>
        <input type="hidden" name="id" value={restaurant.id} />

        <div className={styles.fields}>
          <div>
            <label htmlFor="name" className="label">
              Restaurant name
            </label>
            <input
              id="name"
              name="name"
              defaultValue={restaurant.name}
              required
              className="input"
            />
          </div>

          <div>
            <label htmlFor="currency" className="label">
              Currency
            </label>
            <select
              id="currency"
              name="currency"
              defaultValue={restaurant.currency}
              className="input"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="label">Menu address</span>
            <div className={styles.readonly}>{restaurant.subdomain}</div>
            <div className="hint">Contact support to change your address.</div>
          </div>
        </div>

        <div className={styles.formFooter} style={{ marginTop: 24 }}>
          <button type="submit" className="btn btn-primary">
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}

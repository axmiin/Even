import { getMenu, getPublicRestaurant, recordView } from "@/lib/public-menu";
import MenuView from "./MenuView";
import styles from "./MenuView.module.css";

export default async function PublicMenuPage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const restaurant = await getPublicRestaurant(subdomain);

  if (!restaurant) {
    return (
      <main className={styles.state}>
        <div>
          <h1>Menu not found</h1>
          <p>There&apos;s no menu at this address.</p>
        </div>
      </main>
    );
  }

  if (restaurant.status === "disabled") {
    return (
      <main className={styles.state}>
        <div>
          <h1>{restaurant.name}</h1>
          <p>This menu is currently unavailable.</p>
        </div>
      </main>
    );
  }

  const categories = await getMenu(restaurant.id);

  // Fire-and-forget: don't make the customer wait on this.
  recordView(subdomain);

  return <MenuView restaurant={restaurant} categories={categories} />;
}

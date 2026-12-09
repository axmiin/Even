import { createClient } from "./supabase/server";
import type { Category, PublicRestaurant } from "./types";

// Uses the get_public_restaurant() Postgres function — it only
// ever returns name/logo/currency/status, never contact details,
// no matter what this code does with the result.
export async function getPublicRestaurant(
  subdomain: string
): Promise<PublicRestaurant | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("get_public_restaurant", { p_subdomain: subdomain })
    .maybeSingle();

  if (error || !data) return null;
  return data as PublicRestaurant;
}

export async function getMenu(restaurantId: string): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, name, image_url, sort_order, menu_items(id, name, description, price, sold_out, is_special, is_popular, is_best_seller, sort_order)"
    )
    .eq("restaurant_id", restaurantId)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];

  // menu_items also needs sorting within each category
  return (data as Category[]).map((cat) => ({
    ...cat,
    menu_items: [...cat.menu_items].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));
}

export async function recordView(subdomain: string) {
  const supabase = await createClient();
  await supabase.rpc("increment_menu_view", { p_subdomain: subdomain });
}

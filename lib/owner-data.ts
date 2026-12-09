import { createClient } from "./supabase/server";
import type { Category, Restaurant } from "./types";

export async function getOwnerRestaurant(): Promise<Restaurant | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("restaurants")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error || !data) return null;
  return data as Restaurant;
}

export async function getOwnerMenu(restaurantId: string): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, name, image_url, sort_order, menu_items(id, name, description, price, sold_out, is_special, is_popular, is_best_seller, sort_order)"
    )
    .eq("restaurant_id", restaurantId)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];

  return (data as Category[]).map((cat) => ({
    ...cat,
    menu_items: [...cat.menu_items].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

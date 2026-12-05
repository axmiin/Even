import { createClient } from "./supabase/server";
import type { Restaurant } from "./types";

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

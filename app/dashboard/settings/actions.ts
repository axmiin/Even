"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const CURRENCIES = ["MVR", "USD", "EUR", "GBP", "INR", "LKR"];

export async function updateRestaurantProfile(formData: FormData) {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  const currency = formData.get("currency") as string;

  if (!name || !CURRENCIES.includes(currency)) return;

  const supabase = await createClient();
  await supabase.from("restaurants").update({ name, currency }).eq("id", id);

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
}

export async function setRestaurantLogo(restaurantId: string, logoUrl: string) {
  const supabase = await createClient();
  await supabase
    .from("restaurants")
    .update({ logo_url: logoUrl })
    .eq("id", restaurantId);

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
}

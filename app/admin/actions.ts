"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function extendOneYear(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();

  await supabase
    .from("restaurants")
    .update({
      status: "active",
      access_until: new Date(
        Date.now() + 365 * 24 * 60 * 60 * 1000
      ).toISOString(),
    })
    .eq("id", id);

  revalidatePath("/admin");
}

export async function disableRestaurant(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();

  await supabase.from("restaurants").update({ status: "disabled" }).eq("id", id);

  revalidatePath("/admin");
}

export async function reactivateRestaurant(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();

  await supabase.from("restaurants").update({ status: "active" }).eq("id", id);

  revalidatePath("/admin");
}

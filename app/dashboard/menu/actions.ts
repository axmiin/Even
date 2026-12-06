"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// ---------- Categories ----------

export async function addCategory(formData: FormData) {
  const restaurantId = formData.get("restaurant_id") as string;
  const name = (formData.get("name") as string)?.trim();
  if (!name) return;

  const supabase = await createClient();

  const { count } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true })
    .eq("restaurant_id", restaurantId);

  await supabase.from("categories").insert({
    restaurant_id: restaurantId,
    name,
    sort_order: count ?? 0,
  });

  revalidatePath("/dashboard/menu");
}

export async function renameCategory(formData: FormData) {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  if (!name) return;

  const supabase = await createClient();
  await supabase.from("categories").update({ name }).eq("id", id);
  revalidatePath("/dashboard/menu");
}

export async function deleteCategory(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();
  await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/dashboard/menu");
}

export async function setCategoryImage(categoryId: string, imageUrl: string) {
  const supabase = await createClient();
  await supabase
    .from("categories")
    .update({ image_url: imageUrl })
    .eq("id", categoryId);
  revalidatePath("/dashboard/menu");
}

export async function moveCategory(formData: FormData) {
  const restaurantId = formData.get("restaurant_id") as string;
  const id = formData.get("id") as string;
  const direction = formData.get("direction") as "up" | "down";

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, sort_order")
    .eq("restaurant_id", restaurantId)
    .order("sort_order", { ascending: true });

  if (!data) return;
  const index = data.findIndex((c) => c.id === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapIndex < 0 || swapIndex >= data.length) return;

  const a = data[index];
  const b = data[swapIndex];

  await supabase.from("categories").update({ sort_order: b.sort_order }).eq("id", a.id);
  await supabase.from("categories").update({ sort_order: a.sort_order }).eq("id", b.id);

  revalidatePath("/dashboard/menu");
}

// ---------- CSV import (merge: update/add, never delete) ----------

type CsvRow = {
  category: string;
  name: string;
  description?: string;
  price: string | number;
};

export async function importMenuRows(restaurantId: string, rows: CsvRow[]) {
  const supabase = await createClient();

  const { data: existingCategories } = await supabase
    .from("categories")
    .select("id, name, sort_order")
    .eq("restaurant_id", restaurantId);

  const categoryByName = new Map(
    (existingCategories || []).map((c) => [c.name.trim().toLowerCase(), c])
  );
  let nextCategorySort = existingCategories?.length ?? 0;

  let updated = 0;
  let added = 0;
  let skipped = 0;

  for (const row of rows) {
    const categoryName = (row.category || "").trim();
    const itemName = (row.name || "").trim();
    const price = parseFloat(String(row.price));

    if (!categoryName || !itemName || isNaN(price)) {
      skipped++;
      continue;
    }

    const key = categoryName.toLowerCase();
    let category = categoryByName.get(key);

    if (!category) {
      const { data: newCat } = await supabase
        .from("categories")
        .insert({
          restaurant_id: restaurantId,
          name: categoryName,
          sort_order: nextCategorySort++,
        })
        .select("id, name, sort_order")
        .single();

      if (!newCat) {
        skipped++;
        continue;
      }
      category = newCat;
      categoryByName.set(key, category);
    }

    const { data: existingItem } = await supabase
      .from("menu_items")
      .select("id")
      .eq("category_id", category.id)
      .ilike("name", itemName)
      .maybeSingle();

    const description = (row.description || "").trim() || null;

    if (existingItem) {
      await supabase
        .from("menu_items")
        .update({ description, price })
        .eq("id", existingItem.id);
      updated++;
    } else {
      const { count } = await supabase
        .from("menu_items")
        .select("id", { count: "exact", head: true })
        .eq("category_id", category.id);

      await supabase.from("menu_items").insert({
        category_id: category.id,
        name: itemName,
        description,
        price,
        sort_order: count ?? 0,
      });
      added++;
    }
  }

  revalidatePath("/dashboard/menu");
  return { updated, added, skipped };
}

// ---------- Items ----------

export async function addItem(formData: FormData) {
  const categoryId = formData.get("category_id") as string;
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const price = parseFloat(formData.get("price") as string) || 0;
  if (!name) return;

  const supabase = await createClient();

  const { count } = await supabase
    .from("menu_items")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  await supabase.from("menu_items").insert({
    category_id: categoryId,
    name,
    description,
    price,
    sort_order: count ?? 0,
  });

  revalidatePath("/dashboard/menu");
}

export async function updateItem(formData: FormData) {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const price = parseFloat(formData.get("price") as string) || 0;
  if (!name) return;

  const supabase = await createClient();
  await supabase
    .from("menu_items")
    .update({ name, description, price })
    .eq("id", id);

  revalidatePath("/dashboard/menu");
}

export async function deleteItem(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();
  await supabase.from("menu_items").delete().eq("id", id);
  revalidatePath("/dashboard/menu");
}

export async function moveItem(formData: FormData) {
  const categoryId = formData.get("category_id") as string;
  const id = formData.get("id") as string;
  const direction = formData.get("direction") as "up" | "down";

  const supabase = await createClient();
  const { data } = await supabase
    .from("menu_items")
    .select("id, sort_order")
    .eq("category_id", categoryId)
    .order("sort_order", { ascending: true });

  if (!data) return;
  const index = data.findIndex((i) => i.id === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapIndex < 0 || swapIndex >= data.length) return;

  const a = data[index];
  const b = data[swapIndex];

  await supabase.from("menu_items").update({ sort_order: b.sort_order }).eq("id", a.id);
  await supabase.from("menu_items").update({ sort_order: a.sort_order }).eq("id", b.id);

  revalidatePath("/dashboard/menu");
}

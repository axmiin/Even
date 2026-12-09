"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  cleanRows,
  newCategoryNames,
  planItems,
  type CsvRow,
  type ExistingItem,
} from "@/lib/menu-import";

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

const BATCH = 500;

export async function importMenuRows(restaurantId: string, rows: CsvRow[]) {
  const supabase = await createClient();
  const { clean, skipped: skippedInvalid } = cleanRows(rows);

  // 1. Existing categories (one query), then create any missing ones in bulk.
  const { data: existingCategories } = await supabase
    .from("categories")
    .select("id, name, sort_order")
    .eq("restaurant_id", restaurantId);

  const categoryIdByKey = new Map<string, string>(
    (existingCategories || []).map((c) => [c.name.trim().toLowerCase(), c.id])
  );

  const missing = newCategoryNames(clean, new Set(categoryIdByKey.keys()));
  if (missing.length > 0) {
    const start = existingCategories?.length ?? 0;
    const { data: created } = await supabase
      .from("categories")
      .insert(
        missing.map((name, i) => ({
          restaurant_id: restaurantId,
          name,
          sort_order: start + i,
        }))
      )
      .select("id, name");
    for (const c of created || []) {
      categoryIdByKey.set(c.name.trim().toLowerCase(), c.id);
    }
  }

  // 2. Existing items in those categories (paged: the API returns at most
  //    1000 rows per request).
  const categoryIds = [...new Set(categoryIdByKey.values())];
  const existingItems: ExistingItem[] = [];
  for (let from = 0; categoryIds.length > 0; from += 1000) {
    const { data } = await supabase
      .from("menu_items")
      .select("id, category_id, name, sort_order")
      .in("category_id", categoryIds)
      .order("id")
      .range(from, from + 999);
    existingItems.push(...((data as ExistingItem[]) || []));
    if (!data || data.length < 1000) break;
  }

  // 3. Decide in memory, then write in bulk.
  const plan = planItems(clean, categoryIdByKey, existingItems);

  for (let i = 0; i < plan.updates.length; i += BATCH) {
    await supabase
      .from("menu_items")
      .upsert(plan.updates.slice(i, i + BATCH), { onConflict: "id" });
  }
  for (let i = 0; i < plan.inserts.length; i += BATCH) {
    await supabase.from("menu_items").insert(plan.inserts.slice(i, i + BATCH));
  }

  revalidatePath("/dashboard/menu");
  return {
    updated: plan.updated,
    added: plan.added,
    skipped: skippedInvalid + plan.skipped,
  };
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
  const sold_out = formData.get("sold_out") === "on";
  const is_special = formData.get("is_special") === "on";
  const is_popular = formData.get("is_popular") === "on";
  const is_best_seller = formData.get("is_best_seller") === "on";
  if (!name) return;

  const supabase = await createClient();
  await supabase
    .from("menu_items")
    .update({ name, description, price, sold_out, is_special, is_popular, is_best_seller })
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

// ---------- Drag-and-drop ordering ----------
// RLS limits each update to rows the signed-in owner owns.

export async function reorderCategories(ids: string[]) {
  const supabase = await createClient();
  await Promise.all(
    ids.map((id, i) => supabase.from("categories").update({ sort_order: i }).eq("id", id))
  );
  revalidatePath("/dashboard/menu");
}

export async function reorderItems(ids: string[]) {
  const supabase = await createClient();
  await Promise.all(
    ids.map((id, i) => supabase.from("menu_items").update({ sort_order: i }).eq("id", id))
  );
  revalidatePath("/dashboard/menu");
}

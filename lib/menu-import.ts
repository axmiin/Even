// Pure planning logic for the CSV menu import, kept free of any database calls
// so the import can run in a handful of bulk queries instead of several
// queries per row (Cloudflare's free plan allows only ~50 outgoing requests
// per invocation, so a 200-row file used to blow the limit).

export type CsvRow = {
  category: string;
  name: string;
  description?: string;
  price: string | number;
};

export type CleanRow = {
  categoryName: string;
  categoryKey: string;
  itemName: string;
  itemKey: string;
  description: string | null;
  price: number;
};

export type ExistingItem = {
  id: string;
  category_id: string;
  name: string;
  sort_order: number;
};

export type ItemUpdate = {
  id: string;
  category_id: string;
  name: string;
  sort_order: number;
  description: string | null;
  price: number;
};

export type ItemInsert = {
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  sort_order: number;
};

export function cleanRows(rows: CsvRow[]): { clean: CleanRow[]; skipped: number } {
  const clean: CleanRow[] = [];
  let skipped = 0;
  for (const row of rows) {
    const categoryName = (row.category || "").trim();
    const itemName = (row.name || "").trim();
    const price = parseFloat(String(row.price));
    if (!categoryName || !itemName || isNaN(price)) {
      skipped++;
      continue;
    }
    clean.push({
      categoryName,
      categoryKey: categoryName.toLowerCase(),
      itemName,
      itemKey: itemName.toLowerCase(),
      description: (row.description || "").trim() || null,
      price,
    });
  }
  return { clean, skipped };
}

/** Category names in the file that don't exist yet, in first-seen order. */
export function newCategoryNames(
  clean: CleanRow[],
  existingKeys: Set<string>
): string[] {
  const seen = new Set(existingKeys);
  const names: string[] = [];
  for (const row of clean) {
    if (!seen.has(row.categoryKey)) {
      seen.add(row.categoryKey);
      names.push(row.categoryName);
    }
  }
  return names;
}

/**
 * Decide, in memory, which rows update an existing item and which add a new
 * one. A name that repeats within the file updates the earlier row (last wins).
 */
export function planItems(
  clean: CleanRow[],
  categoryIdByKey: Map<string, string>,
  existingItems: ExistingItem[]
) {
  const byCategoryAndName = new Map<string, ExistingItem>();
  const countByCategory = new Map<string, number>();
  for (const item of existingItems) {
    byCategoryAndName.set(`${item.category_id}|${item.name.trim().toLowerCase()}`, item);
    countByCategory.set(item.category_id, (countByCategory.get(item.category_id) ?? 0) + 1);
  }

  const updates = new Map<string, ItemUpdate>();
  const inserts = new Map<string, ItemInsert>();
  let updated = 0;
  let added = 0;
  let skipped = 0;

  for (const row of clean) {
    const categoryId = categoryIdByKey.get(row.categoryKey);
    if (!categoryId) {
      skipped++;
      continue;
    }
    const key = `${categoryId}|${row.itemKey}`;

    const pending = inserts.get(key);
    if (pending) {
      pending.description = row.description;
      pending.price = row.price;
      updated++;
      continue;
    }

    const existing = byCategoryAndName.get(key);
    if (existing) {
      updates.set(existing.id, {
        id: existing.id,
        category_id: existing.category_id,
        name: existing.name,
        sort_order: existing.sort_order,
        description: row.description,
        price: row.price,
      });
      updated++;
      continue;
    }

    const sortOrder = countByCategory.get(categoryId) ?? 0;
    countByCategory.set(categoryId, sortOrder + 1);
    inserts.set(key, {
      category_id: categoryId,
      name: row.itemName,
      description: row.description,
      price: row.price,
      sort_order: sortOrder,
    });
    added++;
  }

  return {
    updates: [...updates.values()],
    inserts: [...inserts.values()],
    updated,
    added,
    skipped,
  };
}

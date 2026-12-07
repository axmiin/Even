"use client";

import { useState } from "react";
import { updateItem } from "./actions";
import type { MenuItem } from "@/lib/types";
import styles from "../dashboard.module.css";

export default function EditableItem({
  item,
  currency,
}: {
  item: MenuItem;
  currency: string;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <form
        action={async (formData) => {
          await updateItem(formData);
          setEditing(false);
        }}
        className={styles.editForm}
        onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
      >
        <input type="hidden" name="id" value={item.id} />
        <input
          name="name"
          defaultValue={item.name}
          placeholder="Item name"
          aria-label="Item name"
          autoFocus
          className="input input-sm"
        />
        <input
          name="description"
          defaultValue={item.description ?? ""}
          placeholder="Description (optional)"
          aria-label="Description"
          className="input input-sm"
        />
        <div className={styles.editRow}>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            defaultValue={item.price}
            placeholder="Price"
            aria-label="Price"
            className={`input input-sm ${styles.priceInput}`}
            style={{ width: 120 }}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost btn-sm">
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className={styles.editTrigger}
      title="Click to edit"
      style={{ display: "flex", gap: 16, alignItems: "baseline" }}
    >
      <span style={{ flex: 1, minWidth: 0 }}>
        <span className={styles.itemName} style={{ display: "block" }}>
          {item.name}
        </span>
        {item.description && (
          <span className={styles.itemDesc} style={{ display: "block" }}>
            {item.description}
          </span>
        )}
      </span>
      <span className={styles.price}>
        <span className="muted" style={{ fontSize: 12, fontWeight: 500, marginRight: 4 }}>
          {currency}
        </span>
        {item.price}
      </span>
    </button>
  );
}

"use client";

import { useRef } from "react";
import { addItem } from "./actions";
import { Plus } from "@/app/components/icons";
import styles from "../dashboard.module.css";

export default function AddItemForm({ categoryId }: { categoryId: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await addItem(formData);
        formRef.current?.reset();
      }}
      className={styles.addRow}
    >
      <input type="hidden" name="category_id" value={categoryId} />
      <input
        name="name"
        placeholder="New item name"
        aria-label="Item name"
        required
        className="input input-sm"
      />
      <input
        name="description"
        placeholder="Description (optional)"
        aria-label="Description"
        className="input input-sm"
      />
      <input
        name="price"
        type="number"
        step="0.01"
        min="0"
        inputMode="decimal"
        placeholder="Price"
        aria-label="Price"
        required
        className={`input input-sm ${styles.priceInput}`}
      />
      <button type="submit" className="btn btn-sm">
        <Plus size={14} /> Add item
      </button>
    </form>
  );
}

"use client";

import { useRef } from "react";
import { addCategory } from "./actions";
import { Plus } from "@/app/components/icons";
import styles from "../dashboard.module.css";

export default function AddCategoryForm({ restaurantId }: { restaurantId: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await addCategory(formData);
        formRef.current?.reset();
      }}
      className={styles.addRow}
    >
      <input type="hidden" name="restaurant_id" value={restaurantId} />
      <label htmlFor="new-category" className="sr-only">
        Category name
      </label>
      <input
        id="new-category"
        name="name"
        placeholder="Category name, e.g. Desserts"
        required
        className="input"
      />
      <button type="submit" className="btn btn-primary">
        <Plus /> Add category
      </button>
    </form>
  );
}

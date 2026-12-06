"use client";

import { useRef } from "react";
import { addCategory } from "./actions";

export default function AddCategoryForm({ restaurantId }: { restaurantId: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await addCategory(formData);
        formRef.current?.reset();
      }}
      style={{ display: "flex", gap: 8, marginTop: 8 }}
    >
      <input type="hidden" name="restaurant_id" value={restaurantId} />
      <input
        name="name"
        placeholder="New category name (e.g. Desserts)"
        required
        style={{
          flex: 1,
          padding: "8px 10px",
          fontSize: 13,
          border: "1px solid #d8d2c2",
          borderRadius: 6,
          font: "inherit",
        }}
      />
      <button
        type="submit"
        style={{
          padding: "8px 14px",
          fontSize: 13,
          fontWeight: 600,
          background: "#0e4749",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        Add category
      </button>
    </form>
  );
}

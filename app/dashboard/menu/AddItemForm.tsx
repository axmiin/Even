"use client";

import { useRef } from "react";
import { addItem } from "./actions";

export default function AddItemForm({ categoryId }: { categoryId: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await addItem(formData);
        formRef.current?.reset();
      }}
      style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}
    >
      <input type="hidden" name="category_id" value={categoryId} />
      <input
        name="name"
        placeholder="Item name"
        required
        style={{ ...inputStyle, flex: "1 1 140px" }}
      />
      <input
        name="description"
        placeholder="Description (optional)"
        style={{ ...inputStyle, flex: "1 1 160px" }}
      />
      <input
        name="price"
        type="number"
        step="0.01"
        placeholder="Price"
        required
        style={{ ...inputStyle, width: 90 }}
      />
      <button type="submit" style={buttonStyle}>
        Add item
      </button>
    </form>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "7px 9px",
  fontSize: 13,
  border: "1px solid #d8d2c2",
  borderRadius: 5,
  font: "inherit",
};

const buttonStyle: React.CSSProperties = {
  padding: "7px 12px",
  fontSize: 13,
  fontWeight: 600,
  background: "#fff",
  border: "1px solid #0e4749",
  color: "#0e4749",
  borderRadius: 5,
  cursor: "pointer",
};

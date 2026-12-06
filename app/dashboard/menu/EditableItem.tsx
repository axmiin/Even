"use client";

import { useState } from "react";
import { updateItem } from "./actions";
import type { MenuItem } from "@/lib/types";

export default function EditableItem({ item }: { item: MenuItem }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <form
        action={async (formData) => {
          await updateItem(formData);
          setEditing(false);
        }}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          padding: "10px 0",
          borderBottom: "1px solid #f1ece0",
        }}
      >
        <input type="hidden" name="id" value={item.id} />
        <input
          name="name"
          defaultValue={item.name}
          placeholder="Item name"
          autoFocus
          style={inputStyle}
        />
        <input
          name="description"
          defaultValue={item.description ?? ""}
          placeholder="Description (optional)"
          style={inputStyle}
        />
        <input
          name="price"
          type="number"
          step="0.01"
          defaultValue={item.price}
          placeholder="Price"
          style={{ ...inputStyle, maxWidth: 120 }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ fontSize: 12 }}>
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)} style={{ fontSize: 12 }}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 0",
        borderBottom: "1px solid #f1ece0",
      }}
    >
      <button
        onClick={() => setEditing(true)}
        style={{
          background: "none",
          border: "none",
          padding: 0,
          font: "inherit",
          textAlign: "left",
          cursor: "pointer",
          flex: 1,
        }}
        title="Click to edit"
      >
        <div style={{ fontWeight: 500 }}>{item.name}</div>
        {item.description && (
          <div style={{ fontSize: 12.5, color: "#6e6457" }}>{item.description}</div>
        )}
      </button>
      <div style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
        {item.price}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "6px 8px",
  fontSize: 13,
  border: "1px solid #d8d2c2",
  borderRadius: 5,
  font: "inherit",
};

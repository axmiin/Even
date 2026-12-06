"use client";

import { useState } from "react";
import { renameCategory } from "./actions";

export default function EditableCategoryName({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        style={{
          background: "none",
          border: "none",
          padding: 0,
          font: "inherit",
          fontWeight: 600,
          fontSize: 16,
          cursor: "pointer",
          textAlign: "left",
        }}
        title="Click to rename"
      >
        {name}
      </button>
    );
  }

  return (
    <form
      action={async (formData) => {
        await renameCategory(formData);
        setEditing(false);
      }}
      style={{ display: "flex", gap: 6 }}
    >
      <input type="hidden" name="id" value={id} />
      <input
        name="name"
        defaultValue={name}
        autoFocus
        style={{
          font: "inherit",
          fontWeight: 600,
          fontSize: 16,
          border: "1px solid #d8d2c2",
          borderRadius: 4,
          padding: "2px 6px",
        }}
      />
      <button type="submit" style={{ fontSize: 12 }}>
        Save
      </button>
      <button type="button" onClick={() => setEditing(false)} style={{ fontSize: 12 }}>
        Cancel
      </button>
    </form>
  );
}

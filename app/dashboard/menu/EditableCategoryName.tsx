"use client";

import { useState } from "react";
import { renameCategory } from "./actions";
import styles from "../dashboard.module.css";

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
        className={`${styles.editTrigger} ${styles.catName}`}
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
      className={styles.editRow}
    >
      <input type="hidden" name="id" value={id} />
      <input
        name="name"
        defaultValue={name}
        aria-label="Category name"
        autoFocus
        className="input input-sm"
        style={{ flex: "1 1 180px", fontWeight: 600 }}
        onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
      />
      <button type="submit" className="btn btn-primary btn-sm">
        Save
      </button>
      <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost btn-sm">
        Cancel
      </button>
    </form>
  );
}

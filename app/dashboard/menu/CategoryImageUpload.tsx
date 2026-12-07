"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { setCategoryImage } from "./actions";
import { ImageIcon } from "@/app/components/icons";
import styles from "../dashboard.module.css";

export default function CategoryImageUpload({
  restaurantId,
  categoryId,
  currentUrl,
}: {
  restaurantId: string;
  categoryId: string;
  currentUrl: string | null;
}) {
  const supabase = createClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const ext = file.name.split(".").pop();
    const path = `${restaurantId}/${categoryId}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("category-images")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("category-images").getPublicUrl(path);
    await setCategoryImage(categoryId, data.publicUrl);

    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label
        className={`${styles.thumb} ${currentUrl ? styles.thumbFilled : ""} ${
          uploading ? styles.thumbBusy : ""
        }`}
        title={currentUrl ? "Change category photo" : "Add category photo"}
      >
        {currentUrl ? <img src={currentUrl} alt="" /> : <ImageIcon size={20} />}
        <span className={styles.thumbOverlay}>
          {uploading ? "Uploading…" : currentUrl ? "Change" : "Add"}
        </span>
        <span className="sr-only">
          {currentUrl ? "Change category photo" : "Add category photo"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="sr-only"
        />
      </label>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}

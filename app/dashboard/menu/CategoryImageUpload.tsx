"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { setCategoryImage } from "./actions";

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
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {currentUrl ? (
        <img
          src={currentUrl}
          alt=""
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            objectFit: "cover",
            border: "1px solid #e6dcc5",
          }}
        />
      ) : (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            border: "1px dashed #d8d2c2",
          }}
        />
      )}
      <label style={{ fontSize: 12, cursor: "pointer", color: "#0e4749", fontWeight: 600 }}>
        {uploading ? "Uploading…" : currentUrl ? "Change image" : "Add image"}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          style={{ display: "none" }}
        />
      </label>
      {error && <span style={{ fontSize: 12, color: "#a3342b" }}>{error}</span>}
    </div>
  );
}

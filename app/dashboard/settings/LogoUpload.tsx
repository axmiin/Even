"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { setRestaurantLogo } from "./actions";

export default function LogoUpload({
  restaurantId,
  currentUrl,
}: {
  restaurantId: string;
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
    const path = `${restaurantId}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("restaurant-logos")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("restaurant-logos").getPublicUrl(path);
    await setRestaurantLogo(restaurantId, data.publicUrl);

    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {currentUrl ? (
        <img
          src={currentUrl}
          alt="Logo"
          style={{
            width: 64,
            height: 64,
            borderRadius: 10,
            objectFit: "cover",
            border: "1px solid #e6dcc5",
          }}
        />
      ) : (
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 10,
            border: "1px dashed #d8d2c2",
          }}
        />
      )}
      <label style={{ fontSize: 13, cursor: "pointer", color: "#0e4749", fontWeight: 600 }}>
        {uploading ? "Uploading…" : currentUrl ? "Change logo" : "Upload logo"}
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

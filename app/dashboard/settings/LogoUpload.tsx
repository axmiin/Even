"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { setRestaurantLogo } from "./actions";
import { ImageIcon } from "@/app/components/icons";
import styles from "../dashboard.module.css";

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
    <div>
      <div className={styles.logoRow}>
        {currentUrl ? (
          <img src={currentUrl} alt="Current logo" className={styles.logoPreview} />
        ) : (
          <div className={styles.logoEmpty}>
            <ImageIcon size={22} />
          </div>
        )}
        <label className="btn btn-sm" style={{ cursor: "pointer" }}>
          {uploading ? "Uploading…" : currentUrl ? "Change logo" : "Upload logo"}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="sr-only"
          />
        </label>
      </div>
      {error && (
        <div className="alert alert-error" role="alert" style={{ marginTop: 12 }}>
          {error}
        </div>
      )}
    </div>
  );
}

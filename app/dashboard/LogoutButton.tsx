"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        padding: "8px 14px",
        fontSize: 13,
        fontWeight: 600,
        background: "transparent",
        border: "1px solid #d8d2c2",
        borderRadius: 6,
        cursor: "pointer",
      }}
    >
      Log out
    </button>
  );
}

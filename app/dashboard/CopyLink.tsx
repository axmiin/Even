"use client";

import { useState } from "react";

export default function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable — the link is still visible to copy by hand.
    }
  }

  return (
    <button type="button" onClick={copy} className="btn btn-sm" aria-live="polite">
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

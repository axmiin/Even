"use client";

import { useEffect, useState } from "react";
import { TEMPLATES, renderMenuPdf, type TemplateKey } from "@/lib/menu-pdf";
import type { Category } from "@/lib/types";
import styles from "../dashboard.module.css";

export default function MenuPdfCard({
  url,
  name,
  currency,
  logoUrl,
  categories,
}: {
  url: string;
  name: string;
  currency: string;
  logoUrl?: string | null;
  categories: Category[];
}) {
  const [tpl, setTpl] = useState<TemplateKey>("modern");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLogo(null);
    if (!logoUrl) return;
    let live = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => live && setLogo(img);
    img.src = logoUrl;
    return () => {
      live = false;
    };
  }, [logoUrl]);

  async function download() {
    setBusy(true);
    setError("");
    try {
      const blob = await renderMenuPdf({ name, currency, url, logo, categories }, tpl);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "menu"}-menu-${tpl}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      setError("Couldn't create the PDF. Please try again.");
    }
    setBusy(false);
  }

  const empty = categories.every((c) => c.menu_items.length === 0);
  return (
    <section className={`card ${styles.settingsCard}`}>
      <h2>Printable menu</h2>
      <p>An A4 PDF of your current menu with your logo and QR code, ready to print.</p>
      <label htmlFor="pdf-template" className="label">
        Style
      </label>
      <select id="pdf-template" className="input" value={tpl} onChange={(e) => setTpl(e.target.value as TemplateKey)}>
        {(Object.keys(TEMPLATES) as TemplateKey[]).map((k) => (
          <option key={k} value={k}>
            {TEMPLATES[k].label} — {TEMPLATES[k].blurb}
          </option>
        ))}
      </select>
      <div style={{ marginTop: 20, display: "flex", gap: 12, alignItems: "center" }}>
        <button type="button" className="btn btn-primary" onClick={download} disabled={busy || empty}>
          {busy ? "Creating…" : "Download menu PDF"}
        </button>
        {empty && <span className="hint">Add menu items first.</span>}
        {error && <span className="hint">{error}</span>}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import styles from "../dashboard.module.css";

// Orientations, in millimetres. Rendered at 300 dpi.
const LAYOUTS = {
  portrait: { label: "Portrait", w: 148, h: 210 },
  landscape: { label: "Landscape", w: 210, h: 148 },
  square: { label: "Square", w: 120, h: 120 },
} as const;
type LayoutKey = keyof typeof LAYOUTS;

const DPI = 300;
const px = (mm: number) => Math.round((mm / 25.4) * DPI);
const ACCENT = "#c2410c";
const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';

function luminance(hex: string) {
  const v = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}

const SWATCHES = ["#ffffff", "#fff7ed", "#f5f5f4", "#fde68a", "#c2410c", "#1c1917"];

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function draw(
  canvas: HTMLCanvasElement,
  key: LayoutKey,
  url: string,
  name: string,
  bg: string,
  logo: HTMLImageElement | null,
) {
  const { w, h } = LAYOUTS[key];
  const W = px(w);
  const H = px(h);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  // Black on light backgrounds, white when the colour is dark enough that black would not scan.
  const dark = luminance(bg) < 0.18;
  const fg = dark ? "#ffffff" : "#000000";
  const text = dark ? "#ffffff" : "#1c1917";
  const muted = dark ? "rgba(255,255,255,0.75)" : "#57534e";
  const rule = dark ? "#ffffff" : ACCENT;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Card outline.
  const inset = Math.round(Math.min(W, H) * 0.03);
  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = Math.max(4, Math.round(Math.min(W, H) * 0.005));
  rr(ctx, inset, inset, W - inset * 2, H - inset * 2, Math.min(W, H) * 0.045);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const qr = qrcode(0, "Q");
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const quiet = 4; // modules of quiet zone, per spec
  const total = n + quiet * 2;
  const shown = url.replace(/^https?:\/\//, "");
  const land = key === "landscape";
  const sq = key === "square";
  const hasLogo = !!logo;

  const target = land ? H * 0.74 : sq ? W * (hasLogo ? 0.56 : 0.52) : W * (hasLogo ? 0.68 : 0.72);
  const cell = Math.floor(target / total);
  const qrBox = cell * total;
  const qx = land ? Math.round(W * 0.08) : Math.round((W - qrBox) / 2);
  const qy = land
    ? Math.round((H - qrBox) / 2)
    : Math.round(H * (sq ? (hasLogo ? 0.235 : 0.26) : hasLogo ? 0.29 : 0.3));

  // Rounded outline sits on the edge of the quiet zone, so it never touches the code.
  ctx.strokeStyle = fg;
  ctx.lineWidth = Math.max(4, Math.round(cell * 0.45));
  const half = ctx.lineWidth / 2;
  rr(ctx, qx + half, qy + half, qrBox - ctx.lineWidth, qrBox - ctx.lineWidth, cell * 3);
  ctx.stroke();

  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.isDark(r, c))
        ctx.fillRect(qx + (c + quiet) * cell, qy + (r + quiet) * cell, cell, cell);

  const fit = (t: string, weight: number, size: number, max: number) => {
    let sz = size;
    ctx.font = `${weight} ${sz}px ${FONT}`;
    while (ctx.measureText(t).width > max && sz > 20) {
      sz -= 4;
      ctx.font = `${weight} ${sz}px ${FONT}`;
    }
  };
  // Draw the logo in its own shape: fit inside a bounded box, no crop or clip.
  const drawLogo = (x: number, cy: number, maxW: number, maxH: number, left = false): number => {
    if (!logo) return 0;
    const k = Math.min(maxW / logo.width, maxH / logo.height);
    const lw = logo.width * k;
    const lh = logo.height * k;
    const lx = left ? x : x - lw / 2;
    // Keep the logo's own shape; soften the corners of rectangular or square logos.
    ctx.save();
    rr(ctx, lx, cy - lh / 2, lw, lh, Math.min(lw, lh) * 0.16);
    ctx.clip();
    ctx.drawImage(logo, lx, cy - lh / 2, lw, lh);
    ctx.restore();
    return lw;
  };
  ctx.textBaseline = "middle";

  if (land) {
    const tx = qx + qrBox + W * 0.04;
    const tw = W - tx - W * 0.08;
    ctx.textAlign = "left";
    const d = H * 0.2;
    drawLogo(tx, H * 0.27, Math.min(tw, d * 2), d, true);
    const dy = hasLogo ? 0.14 : 0;
    ctx.fillStyle = text;
    fit(name, 800, W * 0.045, tw);
    ctx.fillText(name, tx, H * (0.34 + dy));
    ctx.fillStyle = rule;
    ctx.fillRect(tx, H * (0.43 + dy), W * 0.1, Math.max(6, H * 0.006));
    ctx.fillStyle = text;
    fit("Scan to view our menu", 600, W * 0.045, tw);
    ctx.fillText("Scan to view our menu", tx, H * (0.54 + dy));
    ctx.fillStyle = muted;
    fit(shown, 500, W * 0.03, tw);
    ctx.fillText(shown, tx, H * (0.63 + dy));
    return;
  }

  ctx.textAlign = "center";
  const ny = hasLogo ? (sq ? 0.118 : 0.2) : sq ? 0.12 : 0.14;
  const ry = hasLogo ? (sq ? 0.195 : 0.245) : sq ? 0.185 : 0.2;
  ctx.fillStyle = text;
  // Name is the same size as the caption (it only shrinks if it would not fit).
  fit(name, 800, W * 0.06, sq && hasLogo ? W * 0.55 : W * 0.8);
  if (sq && hasLogo) {
    // Square: logo on the left, on the same row as the name.
    const lh = W * 0.11;
    const k = Math.min((W * 0.2) / logo!.width, lh / logo!.height);
    const lw = logo!.width * k;
    const gap = W * 0.03;
    const nw = ctx.measureText(name).width;
    const x0 = (W - (lw + gap + nw)) / 2;
    drawLogo(x0, H * ny, W * 0.2, lh, true);
    ctx.textAlign = "left";
    ctx.fillText(name, x0 + lw + gap, H * ny);
    ctx.textAlign = "center";
  } else {
    if (hasLogo) drawLogo(W / 2, H * 0.095, W * 0.4, W * 0.15);
    ctx.fillText(name, W / 2, H * ny);
  }
  ctx.fillStyle = rule;
  ctx.fillRect(W / 2 - W * 0.06, H * ry, W * 0.12, Math.max(6, H * 0.004));
  ctx.fillStyle = text;
  fit("Scan to view our menu", 600, W * 0.06, W * 0.8);
  ctx.fillText("Scan to view our menu", W / 2, qy + qrBox + H * (sq ? (hasLogo ? 0.065 : 0.07) : hasLogo ? 0.055 : 0.06));
  ctx.fillStyle = muted;
  fit(shown, 500, W * 0.038, W * 0.8);
  ctx.fillText(shown, W / 2, qy + qrBox + H * (sq ? (hasLogo ? 0.125 : 0.135) : hasLogo ? 0.105 : 0.115));
}

function dataUrlToBytes(dataUrl: string) {
  const bin = atob(dataUrl.split(",")[1]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// Minimal single-page PDF with the page rendered as one JPEG image.
function buildPdf(jpeg: Uint8Array, pxW: number, pxH: number, wMm: number, hMm: number) {
  const pw = ((wMm / 25.4) * 72).toFixed(2);
  const ph = ((hMm / 25.4) * 72).toFixed(2);
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const push = (b: Uint8Array | string) => {
    const u = typeof b === "string" ? enc.encode(b) : b;
    parts.push(u);
    len += u.length;
  };
  const obj = (i: number, body: string | Uint8Array[]) => {
    offsets[i] = len;
    push(`${i} 0 obj\n`);
    if (typeof body === "string") push(body);
    else body.forEach(push);
    push("\nendobj\n");
  };
  push("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>`,
  );
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  obj(4, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  obj(5, [
    enc.encode(
      `<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    ),
    jpeg,
    enc.encode("\nendstream"),
  ]);
  const xref = len;
  push("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

function save(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function QrCard({ url, name, logoUrl }: { url: string; name: string; logoUrl?: string | null }) {
  const [layout, setLayout] = useState<LayoutKey>("portrait");
  const [bg, setBg] = useState("#ffffff");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load the logo with CORS so the canvas stays exportable; skip it quietly if that fails.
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
  const slug = useMemo(
    () => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "menu",
    [name],
  );

  useEffect(() => {
    let live = true;
    const render = () => live && canvasRef.current && draw(canvasRef.current, layout, url, name, bg, logo);
    render();
    document.fonts?.ready.then(render);
    return () => {
      live = false;
    };
  }, [layout, url, name, bg, logo]);

  function png() {
    canvasRef.current?.toBlob((b) => b && save(b, `${slug}-qr-${layout}.png`), "image/png");
  }

  function pdf() {
    const c = canvasRef.current;
    if (!c) return;
    const { w, h } = LAYOUTS[layout];
    const jpeg = dataUrlToBytes(c.toDataURL("image/jpeg", 0.95));
    save(buildPdf(jpeg, c.width, c.height, w, h), `${slug}-qr-${layout}.pdf`);
  }

  const { w, h } = LAYOUTS[layout];
  return (
    <section className={`card ${styles.settingsCard}`}>
      <h2>QR code</h2>
      <p>Print it and place it on tables, windows or receipts. It always opens your live menu.</p>
      <label htmlFor="qr-layout" className="label">
        Orientation
      </label>
      <select
        id="qr-layout"
        className="input"
        value={layout}
        onChange={(e) => setLayout(e.target.value as LayoutKey)}
      >
        {(Object.keys(LAYOUTS) as LayoutKey[]).map((k) => (
          <option key={k} value={k}>
            {LAYOUTS[k].label}
          </option>
        ))}
      </select>
      <span className="label" style={{ marginTop: 16, display: "block" }}>
        Background colour
      </span>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setBg(c)}
            aria-label={`Use ${c}`}
            aria-pressed={bg === c}
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: c,
              border: "1px solid var(--border)",
              outline: bg === c ? "2px solid var(--accent, #c2410c)" : "none",
              outlineOffset: 2,
              cursor: "pointer",
            }}
          />
        ))}
        <label
          aria-label="Custom background colour"
          style={{
            position: "relative",
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)",
            border: "1px solid var(--border)",
            cursor: "pointer",
            overflow: "hidden",
          }}
        >
          <input
            type="color"
            value={bg}
            onChange={(e) => setBg(e.target.value)}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
          />
        </label>
      </div>
      <div style={{ margin: "20px 0", display: "flex", justifyContent: "center" }}>
        <canvas
          ref={canvasRef}
          aria-label={`QR code print preview linking to ${url}`}
          style={{
            width: "100%",
            maxWidth: layout === "landscape" ? 360 : 260,
            aspectRatio: `${w} / ${h}`,
            border: "1px solid var(--border)",
            borderRadius: 8,
            background: "#fff",
          }}
        />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="btn btn-primary" onClick={png}>
          Download PNG
        </button>
        <button type="button" className="btn" onClick={pdf}>
          Download PDF
        </button>
      </div>
    </section>
  );
}

// Client-side printable menu: draws A4 pages on canvas, then packs them into a multi-page PDF.
import qrcode from "qrcode-generator";
import type { Category } from "./types";

export type TemplateKey = "classic" | "modern" | "midnight";

type Theme = {
  label: string;
  blurb: string;
  bg: string;
  text: string;
  muted: string;
  accent: string;
  heading: string; // font family for names and headings
  body: string;
  columns: 1 | 2;
  center: boolean;
  caps: boolean; // uppercase category headings
};

const SANS = 'Poppins, system-ui, sans-serif';
const SERIF = SANS;

async function loadPoppins() {
  if (!document.getElementById("pdf-poppins")) {
    const l = document.createElement("link");
    l.id = "pdf-poppins";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(l);
  }
  try {
    await Promise.all([400, 500, 600, 700, 800].map((w) => document.fonts.load(`${w} 16px Poppins`)));
  } catch {}
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}

export const TEMPLATES: Record<TemplateKey, Theme> = {
  classic: {
    label: "Classic",
    blurb: "Warm cream, centered, one column",
    bg: "#fbf6ec",
    text: "#2a2118",
    muted: "#7a6a58",
    accent: "#9a3412",
    heading: SERIF,
    body: SERIF,
    columns: 1,
    center: true,
    caps: true,
  },
  modern: {
    label: "Modern",
    blurb: "Clean white, orange accent, two columns",
    bg: "#ffffff",
    text: "#1c1917",
    muted: "#78716c",
    accent: "#c2410c",
    heading: SANS,
    body: SANS,
    columns: 2,
    center: false,
    caps: false,
  },
  midnight: {
    label: "Midnight",
    blurb: "Dark with gold details, one column",
    bg: "#16130f",
    text: "#f5efe3",
    muted: "#a89f8f",
    accent: "#d4a853",
    heading: SERIF,
    body: SANS,
    columns: 1,
    center: true,
    caps: true,
  },
};

export type PdfInput = {
  name: string;
  currency: string;
  url: string;
  logo: HTMLImageElement | null;
  categories: Category[];
};

const W_MM = 210;
const H_MM = 297;
const DPI = 200; // plenty for print, keeps the file small
const S = DPI / 25.4; // px per mm

function price(p: number) {
  return Number.isInteger(Number(p)) ? String(p) : Number(p).toFixed(2);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, lines: number): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > max && cur) {
      out.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) out.push(cur);
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    let last = kept[lines - 1];
    while (last.length > 1 && ctx.measureText(last + "…").width > max) last = last.slice(0, -1);
    kept[lines - 1] = last + "…";
    return kept;
  }
  return out;
}

function drawQr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number, fg: string, bg: string) {
  const qr = qrcode(0, "Q");
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const quiet = 2;
  const cell = size / (n + quiet * 2);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) ctx.fillRect(x + (c + quiet) * cell, y + (r + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
}

function drawLogo(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, cx: number, y: number, maxW: number, maxH: number, left?: boolean) {
  const k = Math.min(maxW / logo.width, maxH / logo.height);
  const w = logo.width * k;
  const h = logo.height * k;
  const x = left ? cx : cx - w / 2;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.14);
  ctx.clip();
  ctx.drawImage(logo, x, y, w, h);
  ctx.restore();
  return { w, h };
}

export async function renderMenuPdf(input: PdfInput, key: TemplateKey): Promise<Blob> {
  await loadPoppins();
  const images = new Map<string, HTMLImageElement>();
  await Promise.all(
    input.categories.map(async (c) => {
      if (!c.image_url) return;
      const img = await loadImage(c.image_url);
      if (img) images.set(c.id, img);
    }),
  );
  const t = TEMPLATES[key];
  const { name, currency, url, logo } = input;
  const cats = input.categories
    .map((c) => ({ ...c, menu_items: c.menu_items.filter((i) => !i.sold_out) }))
    .filter((c) => c.menu_items.length > 0);

  const PW = Math.round(W_MM * S);
  const PH = Math.round(H_MM * S);
  const M = 16 * S; // page margin
  const footerH = 12 * S;
  const jpegs: Uint8Array[] = [];

  let canvas!: HTMLCanvasElement;
  let ctx!: CanvasRenderingContext2D;
  let top = 0;
  let bottom = 0;
  let colW = 0;
  let gap = 0;
  let col = 0;
  let y = 0;
  let pageNo = 0;
  let maxY = 0;

  const flush = () => {
    const b64 = canvas.toDataURL("image/jpeg", 0.92).split(",")[1];
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    jpegs.push(u);
  };

  const newPage = () => {
    if (pageNo) flush();
    pageNo++;
    canvas = document.createElement("canvas");
    canvas.width = PW;
    canvas.height = PH;
    ctx = canvas.getContext("2d")!;
    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, PW, PH);
    ctx.textBaseline = "alphabetic";

    // Frame
    ctx.strokeStyle = t.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 0.35 * S;
    ctx.strokeRect(7 * S, 7 * S, PW - 14 * S, PH - 14 * S);
    ctx.globalAlpha = 1;

    // Header
    let hy = M;
    ctx.textAlign = t.center ? "center" : "left";
    const hx = t.center ? PW / 2 : M;
    if (pageNo === 1) {
      if (logo) {
        const { h } = drawLogo(ctx, logo, hx, hy, 40 * S, 24 * S, !t.center);
        hy += h + 6 * S;
      }
      let size = 13 * S;
      ctx.font = `800 ${size}px ${t.heading}`;
      while (ctx.measureText(name).width > PW - 2 * M && size > 6 * S) {
        size -= S;
        ctx.font = `800 ${size}px ${t.heading}`;
      }
      ctx.fillStyle = t.text;
      hy += size * 0.8;
      ctx.fillText(t.caps ? name.toUpperCase() : name, hx, hy);
      hy += 4 * S;
      ctx.fillStyle = t.accent;
      ctx.fillRect(t.center ? PW / 2 - 10 * S : M, hy, 20 * S, 0.8 * S);
      hy += 9 * S;
    } else {
      ctx.font = `700 ${4 * S}px ${t.heading}`;
      ctx.fillStyle = t.muted;
      ctx.fillText(t.caps ? name.toUpperCase() : name, hx, hy + 3 * S);
      hy += 10 * S;
    }
    top = hy;
    bottom = PH - M - footerH;

    // Footer: promotes the platform
    ctx.fillStyle = t.accent;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(M, PH - M - 7 * S, PW - 2 * M, 0.3 * S);
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    ctx.fillStyle = t.muted;
    ctx.font = `500 ${3 * S}px ${t.body}`;
    ctx.fillText("Made with Even · digital menus for restaurants", PW / 2, PH - M - 2 * S);
    ctx.textAlign = "left";

    gap = 10 * S;
    colW = (PW - 2 * M - (t.columns - 1) * gap) / t.columns;
    col = 0;
    y = top;
    maxY = top;
  };

  const colX = () => M + col * (colW + gap);
  const advance = (need: number) => {
    if (y + need <= bottom) return;
    if (col + 1 < t.columns) {
      col++;
      y = top;
    } else newPage();
  };

  const itemFont = 4 * S;
  const descFont = 3.2 * S;
  const itemHeight = (desc: string | null) => {
    ctx.font = `400 ${descFont}px ${t.body}`;
    const n = desc ? wrap(ctx, desc, colW, 2).length : 0;
    return itemFont * 1.35 + n * descFont * 1.4 + 4 * S;
  };
  const bannerH = 20 * S;
  const headingFor = (id: string) => (images.has(id) ? bannerH + 5 * S : 12 * S);

  newPage();
  for (const cat of cats) {
    advance(headingFor(cat.id) + itemHeight(cat.menu_items[0].description));
    const align = t.center && t.columns === 1;
    const cx = align ? PW / 2 : colX();
    const bimg = images.get(cat.id);
    const title = t.caps ? cat.name.toUpperCase() : cat.name;
    const ls = ctx as CanvasRenderingContext2D & { letterSpacing: string };
    if (bimg) {
      const bx = align ? PW / 2 - colW / 2 : colX();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, y, colW, bannerH, 3 * S);
      ctx.clip();
      const k = Math.max(colW / bimg.width, bannerH / bimg.height);
      const dw = bimg.width * k;
      const dh = bimg.height * k;
      ctx.drawImage(bimg, bx + (colW - dw) / 2, y + (bannerH - dh) / 2, dw, dh);
      const g = ctx.createLinearGradient(0, y, 0, y + bannerH);
      g.addColorStop(0, "rgba(0,0,0,0.15)");
      g.addColorStop(1, "rgba(0,0,0,0.65)");
      ctx.fillStyle = g;
      ctx.fillRect(bx, y, colW, bannerH);
      ctx.restore();
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 ${5.6 * S}px ${t.heading}`;
      ls.letterSpacing = t.caps ? `${0.4 * S}px` : "0px";
      ctx.fillText(title, bx + 4 * S, y + bannerH - 4.5 * S);
      ls.letterSpacing = "0px";
      y += bannerH + 5 * S;
    } else {
      ctx.textAlign = align ? "center" : "left";
      ctx.fillStyle = t.accent;
      ctx.font = `800 ${5.2 * S}px ${t.heading}`;
      ls.letterSpacing = t.caps ? `${0.5 * S}px` : "0px";
      y += 5.2 * S;
      ctx.fillText(title, cx, y);
      ls.letterSpacing = "0px";
      y += 2.5 * S;
      ctx.fillRect(align ? PW / 2 - colW / 2 : colX(), y, colW, 0.3 * S);
      y += 4.5 * S;
    }

    for (const item of cat.menu_items) {
      const h = itemHeight(item.description);
      advance(h);
      const x = colX();
      y += itemFont;
      ctx.textAlign = "left";
      ctx.fillStyle = t.text;
      ctx.font = `700 ${itemFont}px ${t.heading}`;
      const label = `${item.name}`;
      const p = `${price(item.price)}`;
      ctx.textAlign = "right";
      ctx.font = `800 ${itemFont}px ${t.heading}`;
      const pw = ctx.measureText(p).width;
      ctx.fillStyle = t.accent;
      ctx.fillText(p, x + colW, y);
      ctx.textAlign = "left";
      ctx.fillStyle = t.text;
      ctx.font = `700 ${itemFont}px ${t.heading}`;
      let nm = label;
      const maxName = colW - pw - 4 * S;
      while (nm.length > 1 && ctx.measureText(nm).width > maxName) nm = nm.slice(0, -1);
      if (nm !== label) nm = nm.slice(0, -1) + "…";
      ctx.fillText(nm, x, y);
      // Badges as small inline labels after the name.
      let bx = x + ctx.measureText(nm).width + 2.5 * S;
      const tags = [
        item.is_special && "Chef’s pick",
        item.is_best_seller && "Best seller",
        item.is_popular && "Popular",
      ].filter(Boolean) as string[];
      ctx.font = `700 ${2.4 * S}px ${t.body}`;
      for (const tag of tags) {
        const tw = ctx.measureText(tag).width + 3 * S;
        if (bx + tw > x + colW - pw - 2 * S) break;
        ctx.strokeStyle = t.accent;
        ctx.lineWidth = 0.25 * S;
        ctx.beginPath();
        ctx.roundRect(bx, y - 3.1 * S, tw, 4 * S, 2 * S);
        ctx.stroke();
        ctx.fillStyle = t.accent;
        ctx.fillText(tag, bx + 1.5 * S, y - 0.3 * S);
        bx += tw + 1.5 * S;
      }
      if (item.description) {
        ctx.font = `400 ${descFont}px ${t.body}`;
        ctx.fillStyle = t.muted;
        for (const line of wrap(ctx, item.description, colW, 2)) {
          y += descFont * 1.4;
          ctx.fillText(line, x, y);
        }
      }
      y += 4 * S;
      maxY = Math.max(maxY, y);
    }
    y += 3 * S;
    maxY = Math.max(maxY, y);
  }

  // QR code once, at the end of the menu.
  const qs = 30 * S;
  if (maxY + qs + 14 * S > bottom) newPage();
  {
    const qy = bottom - qs;
    ctx.fillStyle = t.accent;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(M, qy - 6 * S, PW - 2 * M, 0.3 * S);
    ctx.globalAlpha = 1;
    drawQr(ctx, url, PW - M - qs, qy, qs, key === "midnight" ? "#16130f" : "#000000", "#ffffff");
    ctx.textAlign = "left";
    ctx.fillStyle = t.text;
    ctx.font = `700 ${5 * S}px ${t.heading}`;
    ctx.fillText("Scan for our live menu", M, qy + 11 * S);
    ctx.fillStyle = t.muted;
    ctx.font = `500 ${3.4 * S}px ${t.body}`;
    ctx.fillText(url.replace(/^https?:\/\//, ""), M, qy + 17 * S);
    ctx.fillText(`All prices in ${currency}`, M, qy + 22 * S);
  }
  flush();
  return buildPdf(jpegs, PW, PH);
}

function buildPdf(pages: Uint8Array[], pxW: number, pxH: number) {
  const pw = ((W_MM / 25.4) * 72).toFixed(2);
  const ph = ((H_MM / 25.4) * 72).toFixed(2);
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const push = (b: Uint8Array | string) => {
    const u = typeof b === "string" ? enc.encode(b) : b;
    parts.push(u);
    len += u.length;
  };
  const n = pages.length;
  // Objects: 1 catalog, 2 pages, then per page: page, content, image.
  const obj = (i: number, body: string | Uint8Array[]) => {
    offsets[i] = len;
    push(`${i} 0 obj\n`);
    if (typeof body === "string") push(body);
    else body.forEach(push);
    push("\nendobj\n");
  };
  push("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] /Count ${n} >>`);
  pages.forEach((jpeg, i) => {
    const p = 3 + i * 3;
    obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents ${p + 1} 0 R /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> >>`);
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(p + 1, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    obj(p + 2, [
      enc.encode(`<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
      jpeg,
      enc.encode("\nendstream"),
    ]);
  });
  const total = 3 + n * 3;
  const xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

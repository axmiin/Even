"use client";

import { useRef, useState } from "react";
import Papa from "papaparse";
import { importMenuRows } from "./actions";
import type { Category } from "@/lib/types";

export default function CsvTools({
  restaurantId,
  categories,
}: {
  restaurantId: string;
  categories: Category[];
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  function handleExport() {
    const rows = categories.flatMap((cat) =>
      cat.menu_items.map((item) => ({
        category: cat.name,
        name: item.name,
        description: item.description ?? "",
        price: item.price,
      }))
    );

    const csv = Papa.unparse(rows, {
      columns: ["category", "name", "description", "price"],
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "menu.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setError(null);
    setStatus(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const rows = results.data as {
            category: string;
            name: string;
            description?: string;
            price: string;
          }[];

          if (
            rows.length === 0 ||
            !("category" in rows[0]) ||
            !("name" in rows[0]) ||
            !("price" in rows[0])
          ) {
            setError(
              'CSV must have columns: category, name, description, price (got: ' +
                (results.meta.fields?.join(", ") || "none") +
                ")"
            );
            setImporting(false);
            return;
          }

          const { updated, added, skipped } = await importMenuRows(restaurantId, rows);
          setStatus(
            `Done — ${added} item${added === 1 ? "" : "s"} added, ${updated} updated` +
              (skipped ? `, ${skipped} row${skipped === 1 ? "" : "s"} skipped (missing data)` : "")
          );
        } catch (err) {
          setError("Import failed — please check the file and try again.");
        } finally {
          setImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      },
      error: () => {
        setError("Couldn't read that file as CSV.");
        setImporting(false);
      },
    });
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        border: "1px solid #e6dcc5",
        borderRadius: 10,
        padding: 14,
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={handleExport} style={btnStyle}>
          Download CSV
        </button>
        <button onClick={handleImportClick} disabled={importing} style={btnStyle}>
          {importing ? "Importing…" : "Upload CSV"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFile}
          style={{ display: "none" }}
        />
        <span style={{ fontSize: 12, color: "#6e6457" }}>
          Upload updates matching items by name and adds new ones — it never deletes existing items.
        </span>
      </div>
      {status && <div style={{ fontSize: 12.5, color: "#1a7a4c" }}>{status}</div>}
      {error && <div style={{ fontSize: 12.5, color: "#a3342b" }}>{error}</div>}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: "7px 12px",
  fontSize: 13,
  fontWeight: 600,
  background: "#fff",
  border: "1px solid #0e4749",
  color: "#0e4749",
  borderRadius: 6,
  cursor: "pointer",
};

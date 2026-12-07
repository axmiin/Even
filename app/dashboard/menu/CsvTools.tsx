"use client";

import { useRef, useState } from "react";
import Papa from "papaparse";
import { importMenuRows } from "./actions";
import type { Category } from "@/lib/types";
import { Download, Upload } from "@/app/components/icons";
import styles from "../dashboard.module.css";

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
    <div className={`card ${styles.toolbar}`}>
      <div className={styles.toolbarNote}>
        <strong style={{ color: "var(--ink)", fontWeight: 600 }}>Bulk edit with a spreadsheet.</strong>{" "}
        Uploading updates items with matching names and adds new ones. It never
        deletes anything.
      </div>
      <div className={styles.toolbarButtons}>
        <button onClick={handleExport} className="btn btn-sm">
          <Download size={14} /> Download CSV
        </button>
        <button onClick={handleImportClick} disabled={importing} className="btn btn-sm">
          <Upload size={14} /> {importing ? "Importing…" : "Upload CSV"}
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFile}
        className="sr-only"
        tabIndex={-1}
      />
      {status && (
        <div className={`alert alert-success ${styles.toolbarStatus}`} role="status">
          {status}
        </div>
      )}
      {error && (
        <div className={`alert alert-error ${styles.toolbarStatus}`} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}

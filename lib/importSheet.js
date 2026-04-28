"use client";

import * as XLSX from "xlsx";
import { format, isValid, parse, parseISO } from "date-fns";

function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function coerceDate(value) {
  if (value == null || value === "") return null;
  if (value instanceof Date && isValid(value)) {
    return format(value, "yyyy-MM-dd");
  }
  // xlsx returns numbers when cellDates is false; we set cellDates true so should be Date
  if (typeof value === "number") {
    // Excel serial date
    const epoch = new Date(Math.round((value - 25569) * 86400 * 1000));
    if (isValid(epoch)) return format(epoch, "yyyy-MM-dd");
  }
  if (typeof value === "string") {
    // Try ISO first
    const iso = parseISO(value);
    if (isValid(iso)) return format(iso, "yyyy-MM-dd");
    const tryFormats = [
      "yyyy-MM-dd",
      "MM/dd/yyyy",
      "M/d/yyyy",
      "dd/MM/yyyy",
      "d/M/yyyy",
      "MMM d, yyyy",
    ];
    for (const f of tryFormats) {
      const p = parse(value, f, new Date());
      if (isValid(p)) return format(p, "yyyy-MM-dd");
    }
  }
  return null;
}

function coerceNumber(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number") return value;
  const cleaned = String(value).replace(/[^0-9.\-]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export async function readExcelFile(file) {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { cellDates: true });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
  return { rows, sheetName };
}

export function validateAgainstSchema(rows, schema) {
  const cols = schema.columns;
  const labelMap = {};
  cols.forEach((c) => {
    labelMap[normalize(c.label)] = c;
    labelMap[normalize(c.key)] = c;
  });

  const errors = [];
  const records = [];

  rows.forEach((row, idx) => {
    const record = {};
    const rowErrors = [];

    cols.forEach((col) => {
      const sourceKey = Object.keys(row).find((k) => {
        const n = normalize(k);
        return n === normalize(col.label) || n === normalize(col.key);
      });
      let v = sourceKey != null ? row[sourceKey] : "";

      if (col.type === "date") {
        const parsed = coerceDate(v);
        if (col.required && !parsed) rowErrors.push(`Missing or invalid ${col.label}`);
        record[col.key] = parsed;
      } else if (col.type === "number") {
        const parsed = coerceNumber(v);
        if (col.required && parsed == null) rowErrors.push(`Missing or invalid ${col.label}`);
        record[col.key] = parsed;
      } else {
        const s = v == null ? "" : String(v).trim();
        if (col.required && !s) rowErrors.push(`Missing ${col.label}`);
        record[col.key] = s;
      }
    });

    if (rowErrors.length) {
      errors.push({ row: idx + 2, messages: rowErrors });
    } else {
      records.push(record);
    }
  });

  return { records, errors, total: rows.length };
}

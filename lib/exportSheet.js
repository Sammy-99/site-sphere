"use client";

import * as XLSX from "xlsx";

export function exportToExcel(rows, filename = "export.xlsx", sheetName = "Sheet1") {
  if (!Array.isArray(rows) || rows.length === 0) {
    rows = [{}];
  }
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

export function exportTemplate(columns, filename = "template.xlsx", sheetName = "Template") {
  const headerRow = {};
  columns.forEach((c) => {
    headerRow[c.label] = "";
  });
  exportToExcel([headerRow], filename, sheetName);
}

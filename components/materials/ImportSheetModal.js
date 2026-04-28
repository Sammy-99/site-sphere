"use client";

import { useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { schemaFor, getMaterialType } from "@/lib/schemas";
import { readExcelFile, validateAgainstSchema } from "@/lib/importSheet";
import { exportTemplate } from "@/lib/exportSheet";
import { formatDate } from "@/lib/utils";

export function ImportSheetModal({ open, onClose, onCommit, materialId }) {
  const matType = getMaterialType(materialId);
  const schema = schemaFor(materialId);
  const inputRef = useRef(null);

  const [filename, setFilename] = useState("");
  const [parsing, setParsing] = useState(false);
  const [result, setResult] = useState(null); // { records, errors, total }

  const reset = () => {
    setFilename("");
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = async (file) => {
    if (!file) return;
    setParsing(true);
    try {
      const { rows } = await readExcelFile(file);
      const validated = validateAgainstSchema(rows, schema);
      setFilename(file.name);
      setResult(validated);
    } catch (e) {
      setResult({ records: [], errors: [{ row: 0, messages: ["Could not read file: " + (e?.message || e)] }], total: 0 });
    } finally {
      setParsing(false);
    }
  };

  const onCommitClick = () => {
    if (!result?.records?.length) return;
    onCommit(result.records);
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Import ${matType?.label} sheet`}
      description={`Upload an .xlsx with ${schema.columns.length} columns. Each material has its own template.`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={onCommitClick}
            disabled={!result?.records?.length}
          >
            Import {result?.records?.length || 0} rows
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-line bg-surface-muted/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-ink">Expected columns</p>
              <p className="text-xs text-ink-mute">
                Column names are case-insensitive. Required fields are marked *.
              </p>
            </div>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() =>
                exportTemplate(
                  schema.columns,
                  `${matType?.id}-template.xlsx`,
                  `${matType?.label} template`
                )
              }
            >
              Download template
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {schema.columns.map((c) => (
              <span
                key={c.key}
                className="chip border border-line bg-surface text-ink-soft"
              >
                {c.label}
                {c.required ? "*" : ""}
              </span>
            ))}
          </div>
        </div>

        <label
          htmlFor="import-file"
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center hover:border-brand-300 hover:bg-brand-50/40"
        >
          <FileSpreadsheet className="h-8 w-8 text-brand-600" />
          <p className="mt-3 text-sm font-medium text-ink">
            {filename ? filename : "Drop or browse for .xlsx"}
          </p>
          <p className="mt-0.5 text-xs text-ink-mute">
            We’ll preview matches and flag issues before import.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white">
            <Upload className="h-4 w-4" />
            {parsing ? "Reading…" : "Choose file"}
          </span>
          <input
            ref={inputRef}
            id="import-file"
            type="file"
            className="hidden"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>

        {result ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <span className="chip border border-accent-100 bg-accent-50 text-accent-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {result.records.length} valid
              </span>
              {result.errors.length > 0 ? (
                <span className="chip border border-danger-100 bg-danger-50 text-danger-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {result.errors.length} with issues
                </span>
              ) : null}
              <span className="text-ink-mute">{result.total} total rows</span>
            </div>

            {result.errors.length > 0 ? (
              <div className="max-h-40 overflow-y-auto rounded-xl border border-danger-100 bg-danger-50/40 p-3 text-xs text-danger-700">
                <p className="font-medium">Rows with issues (skipped):</p>
                <ul className="mt-2 space-y-1">
                  {result.errors.slice(0, 10).map((e, i) => (
                    <li key={i}>
                      Row {e.row}: {e.messages.join(", ")}
                    </li>
                  ))}
                </ul>
                {result.errors.length > 10 ? (
                  <p className="mt-1 italic">
                    …and {result.errors.length - 10} more.
                  </p>
                ) : null}
              </div>
            ) : null}

            {result.records.length > 0 ? (
              <div className="max-h-56 overflow-auto rounded-xl border border-line">
                <table className="table-base min-w-full">
                  <thead>
                    <tr>
                      {schema.columns.map((c) => (
                        <th key={c.key}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.records.slice(0, 6).map((r, i) => (
                      <tr key={i}>
                        {schema.columns.map((c) => (
                          <td key={c.key}>
                            {c.type === "date"
                              ? formatDate(r[c.key])
                              : r[c.key] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.records.length > 6 ? (
                  <p className="px-4 py-2 text-xs text-ink-mute">
                    Showing 6 of {result.records.length} rows.
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

export default ImportSheetModal;

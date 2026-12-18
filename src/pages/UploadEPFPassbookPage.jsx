import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearEPFError,
  clearEPFImportPreview,
  confirmEPFImport,
  previewEPFImport,
} from "../store/epfPassbookSlice";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_EXTENSIONS = new Set(["pdf", "csv", "xls", "xlsx"]);

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (value) => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const contributionColumns = [
  ["EPF wages", "epf_wages"],
  ["EPS wages", "eps_wages"],
  ["Employee", "employee_contribution"],
  ["Employer", "employer_contribution"],
  ["Pension", "pension_contribution"],
];

export default function UploadEPFPassbookPage() {
  const dispatch = useDispatch();
  const {
    error,
    importPreview,
    importPreviewing,
    importing,
    importResult,
  } = useSelector((state) => state.epfPassbook);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");

  function chooseFile(event) {
    const selected = event.target.files?.[0] || null;
    setFileError("");
    dispatch(clearEPFError());
    dispatch(clearEPFImportPreview());
    setFile(null);
    if (!selected) return;

    const extension = selected.name.split(".").pop()?.toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(extension)) {
      setFileError("Choose a PDF, CSV, XLS, or XLSX file.");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setFileError("Files must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFile(selected);
  }

  async function createPreview(event) {
    event.preventDefault();
    if (!file) return;
    try {
      await dispatch(previewEPFImport(file)).unwrap();
    } catch {
      // The rejected action displays the API error in the page banner.
    }
  }

  async function confirmImport() {
    if (!importPreview?.contributions?.length) return;
    try {
      await dispatch(
        confirmEPFImport(importPreview.contributions),
      ).unwrap();
    } catch {
      // The rejected action displays the API error in the page banner.
    }
  }

  function clearPreview() {
    dispatch(clearEPFImportPreview());
    setFile(null);
  }

  return (
    <>
      <section className="page-intro">
        <span className="section-label">INPUT DATA</span>
        <h2>Upload EPF Passbook</h2>
        <p>Preview and import your EPF contribution history.</p>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={() => dispatch(clearEPFError())}>Dismiss</button>
        </div>
      )}

      {importResult && !importPreview && (
        <div className="investment-import-success" role="status">
          <CheckCircle2 size={19} aria-hidden="true" />
          <span>
            Imported {importResult.imported_count}{" "}
            {importResult.imported_count === 1 ? "row" : "rows"}.
            {importResult.skipped_duplicates > 0 &&
              ` Skipped ${importResult.skipped_duplicates} duplicate ${
                importResult.skipped_duplicates === 1 ? "row" : "rows"
              }.`}
          </span>
          <Link to="/reports/epf-passbook">View contribution history</Link>
        </div>
      )}

      <section className="investment-upload-layout">
        <article className="panel investment-upload-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">EPF STATEMENT IMPORT</span>
              <h3>Select an EPF passbook</h3>
              <p>PDF, CSV, or Excel · Up to 10 MB · Maximum 500 rows</p>
            </div>
            <span className="heading-icon">
              <Upload size={19} />
            </span>
          </div>

          <form onSubmit={createPreview} className="investment-upload-form">
            <label className="investment-file-picker">
              {file?.name.toLowerCase().endsWith(".pdf") ? (
                <FileText size={25} aria-hidden="true" />
              ) : (
                <FileSpreadsheet size={25} aria-hidden="true" />
              )}
              <strong>{file?.name || "Choose an EPF passbook file"}</strong>
              <span>
                {file
                  ? `${(file.size / 1024).toFixed(1)} KB selected`
                  : "PDF, CSV, XLS, or XLSX"}
              </span>
              <input
                type="file"
                accept=".pdf,.csv,.xls,.xlsx,application/pdf,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={chooseFile}
              />
            </label>

            {fileError && (
              <div className="form-error" role="alert">
                {fileError}
              </div>
            )}

            <div className="investment-template">
              PDF must contain selectable text and an EPF table. Spreadsheet
              columns: <strong>Date</strong>, <strong>Type</strong>,{" "}
              <strong>Employee</strong>, and <strong>Employer</strong>.
              Wage, pension, wage-month, and particulars columns are optional.
            </div>

            <div className="investment-upload-actions">
              <button
                className="primary-button"
                type="submit"
                disabled={!file || importPreviewing || importing}
              >
                {importPreviewing ? (
                  <RefreshCw size={17} className="spin" />
                ) : (
                  <Upload size={16} />
                )}
                {importPreviewing ? "Reading file..." : "Preview file"}
              </button>
              {importPreview && (
                <button
                  className="secondary-button"
                  type="button"
                  onClick={clearPreview}
                  disabled={importing}
                >
                  Choose another file
                </button>
              )}
            </div>
          </form>
        </article>

        <aside className="investment-upload-guidance">
          <span className="investment-guidance-icon">
            <CheckCircle2 size={19} aria-hidden="true" />
          </span>
          <h3>Review before import</h3>
          <p>
            No data is saved at preview time. Confirm the parsed contribution
            rows before they are added to your account.
          </p>
          <p>
            Exact duplicate rows are skipped. Scanned PDFs require OCR and are
            not supported.
          </p>
          <Link to="/reports/epf-passbook">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to EPF history
          </Link>
        </aside>
      </section>

      {importPreview && (
        <section className="panel investment-preview-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">EPF IMPORT PREVIEW</span>
              <h3>{importPreview.count} rows ready for review</h3>
              <p>Contribution data is not saved until you confirm.</p>
            </div>
            <span className="heading-icon">
              <FileSpreadsheet size={19} />
            </span>
          </div>

          {importPreview.issues?.length > 0 && (
            <div className="investment-import-issues" role="status">
              <strong>{importPreview.issues.length} rows skipped</strong>
              <ul>
                {importPreview.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="table-wrapper">
            <table className="epf-contribution-table">
              <thead>
                <tr>
                  <th>Transaction date</th>
                  <th>Wage month</th>
                  <th>Type</th>
                  <th>Particulars</th>
                  {contributionColumns.map(([label]) => (
                    <th className="text-right" key={label}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {importPreview.contributions.map((row, index) => (
                  <tr
                    key={`${row.transaction_date}-${row.transaction_type}-${index}`}
                  >
                    <td>{formatDate(row.transaction_date)}</td>
                    <td>{row.wage_month || "—"}</td>
                    <td>{row.transaction_type}</td>
                    <td>{row.particulars || "—"}</td>
                    {contributionColumns.map(([label, field]) => (
                      <td className="text-right" key={label}>
                        {currency(row[field])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="investment-confirm-row">
            <span>
              Import adds rows to your EPF history; it does not change your
              mutual fund holdings.
            </span>
            <button
              className="primary-button"
              type="button"
              onClick={confirmImport}
              disabled={importing || !importPreview.contributions.length}
            >
              {importing ? (
                <RefreshCw size={17} className="spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}
              {importing
                ? "Importing..."
                : `Confirm import (${importPreview.contributions.length})`}
            </button>
          </div>
        </section>
      )}
    </>
  );
}

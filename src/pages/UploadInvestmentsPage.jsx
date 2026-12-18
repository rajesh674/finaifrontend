import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  FileSpreadsheet,
  RefreshCw,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearMutualFundImportPreview,
  clearMutualFundsError,
  confirmMutualFundImport,
  previewMutualFundImport,
} from "../store/mutualFundsSlice";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_EXTENSIONS = new Set(["pdf", "csv", "xls", "xlsx"]);

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const unitsFormat = (units) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 }).format(
    Number(units) || 0,
  );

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

export default function UploadInvestmentsPage() {
  const dispatch = useDispatch();
  const {
    error,
    importPreview,
    importPreviewing,
    importing,
    importResult,
  } = useSelector((state) => state.mutualFunds);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");

  function chooseFile(event) {
    const selected = event.target.files?.[0] || null;
    setFileError("");
    dispatch(clearMutualFundsError());
    dispatch(clearMutualFundImportPreview());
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
      await dispatch(previewMutualFundImport(file)).unwrap();
    } catch {
      // The rejected action displays the API error in the page banner.
    }
  }

  async function confirmImport() {
    if (!importPreview?.holdings?.length) return;
    try {
      await dispatch(confirmMutualFundImport(importPreview.holdings)).unwrap();
    } catch {
      // The rejected action displays the API error in the page banner.
    }
  }

  function clearPreview() {
    dispatch(clearMutualFundImportPreview());
    setFile(null);
  }

  return (
    <>
      <section className="page-intro">
        <span className="section-label">INPUT DATA</span>
        <h2>Upload Investments</h2>
        <p>
          Import mutual fund purchase rows from a PDF or spreadsheet into your
          portfolio.
        </p>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={() => dispatch(clearMutualFundsError())}>
            Dismiss
          </button>
        </div>
      )}

      {importResult && !importPreview && (
        <div className="investment-import-success" role="status">
          <CheckCircle2 size={19} aria-hidden="true" />
          <span>
            Imported {importResult.imported_count}{" "}
            {importResult.imported_count === 1 ? "holding" : "holdings"}.
            {importResult.skipped_duplicates > 0 &&
              ` Skipped ${importResult.skipped_duplicates} duplicate ${
                importResult.skipped_duplicates === 1 ? "row" : "rows"
              }.`}
          </span>
          <Link to="/analyze/mutual-funds">View mutual funds</Link>
        </div>
      )}

      <section className="investment-upload-layout">
        <article className="panel investment-upload-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">INVESTMENT IMPORT</span>
              <h3>Select an investment file</h3>
              <p>PDF, CSV, or Excel · Up to 10 MB · Maximum 500 rows</p>
            </div>
            <span className="heading-icon">
              <FileText size={19} />
            </span>
          </div>

          <form onSubmit={createPreview} className="investment-upload-form">
            <label className="investment-file-picker">
              {file?.name.toLowerCase().endsWith(".pdf") ? (
                <FileText size={25} aria-hidden="true" />
              ) : (
                <FileSpreadsheet size={25} aria-hidden="true" />
              )}
              <strong>{file?.name || "Choose a PDF or spreadsheet"}</strong>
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
              Required columns: <strong>Fund Name</strong>, <strong>Units</strong>,{" "}
              <strong>Purchase NAV</strong>, and <strong>Purchase Date</strong>.
              Optional: <strong>Category</strong>.
              <br />
              Uploading an EPF passbook?{" "}
              <Link to="/input-data/upload-epf-passbook">
                Use the EPF passbook uploader
              </Link>
              .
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
            Nothing is saved when you select a file. Check the preview and
            confirm before adding rows to your account.
          </p>
          <p>
            Exact duplicate purchases already in your account will be skipped.
            Other rows are retained as separate purchase entries.
          </p>
          <Link to="/analyze/mutual-funds">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to mutual funds
          </Link>
        </aside>
      </section>

      {importPreview && (
        <section className="panel investment-preview-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">IMPORT PREVIEW</span>
              <h3>{importPreview.count} investment rows ready for review</h3>
              <p>
                Review the rows and any skipped items before confirming this
                import.
              </p>
            </div>
            <span className="heading-icon">
              <FileSpreadsheet size={19} />
            </span>
          </div>

          {importPreview.issues?.length > 0 && (
            <div className="investment-import-issues" role="status">
              <strong>
                {importPreview.issues.length}{" "}
                {importPreview.issues.length === 1 ? "row" : "rows"} skipped
              </strong>
              <ul>
                {importPreview.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="table-wrapper">
            <table className="mutual-fund-table">
              <thead>
                <tr>
                  <th>Fund</th>
                  <th>Purchase date</th>
                  <th className="text-right">Units</th>
                  <th className="text-right">Purchase NAV</th>
                  <th className="text-right">Invested cost</th>
                </tr>
              </thead>
              <tbody>
                {importPreview.holdings.map((holding, index) => (
                  <tr key={`${holding.fund_name}-${holding.purchase_date}-${index}`}>
                    <td>
                      <div className="mutual-fund-name">
                        <strong>{holding.fund_name}</strong>
                        <span>{holding.category}</span>
                      </div>
                    </td>
                    <td>{formatDate(holding.purchase_date)}</td>
                    <td className="text-right">{unitsFormat(holding.units)}</td>
                    <td className="text-right">
                      {currency(holding.purchase_nav)}
                    </td>
                    <td className="text-right mutual-fund-cost">
                      {currency(holding.units * holding.purchase_nav)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="investment-confirm-row">
            <span>
              Importing adds these purchase entries; existing data is not
              replaced.
            </span>
            <button
              className="primary-button"
              type="button"
              onClick={confirmImport}
              disabled={importing || !importPreview.holdings.length}
            >
              {importing ? (
                <RefreshCw size={17} className="spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}
              {importing
                ? "Importing..."
                : `Confirm import (${importPreview.holdings.length})`}
            </button>
          </div>
        </section>
      )}
    </>
  );
}

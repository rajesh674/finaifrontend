import { useRef, useState } from "react";
import {
  Check,
  FileImage,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export default function StatementImport({
  preview,
  previewing,
  importing,
  onPreview,
  onConfirm,
  onClear,
}) {
  const [file, setFile] = useState(null);
  const [validationError, setValidationError] = useState("");
  const fileInput = useRef(null);
  const isImageFile =
    file?.type.startsWith("image/") ||
    /\.(png|jpe?g|webp)$/i.test(file?.name || "");

  async function handlePreview(event) {
    event.preventDefault();
    if (!file) return;
    if (isImageFile) return;

    if (file.size > 10 * 1024 * 1024) {
      setValidationError("Choose a file smaller than 10 MB.");
      return;
    }

    setValidationError("");
    const success = await onPreview(file);
    if (success) {
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function clearPreview() {
    setFile(null);
    setValidationError("");
    if (fileInput.current) fileInput.current.value = "";
    onClear();
  }

  return (
    <article className="panel import-panel">
      <div className="section-heading">
        <div>
          <span className="section-label">IMPORT STATEMENT</span>
          <h3>Upload transactions</h3>
          <p>Preview statement rows before adding them to your account.</p>
        </div>
        <span className="heading-icon import-icon">
          <Upload size={19} />
        </span>
      </div>

      <form className="import-form" onSubmit={handlePreview}>
        <label className="import-file-control">
          <span>
            {isImageFile ? (
              <FileImage size={18} />
            ) : (
              <FileSpreadsheet size={18} />
            )}
            {file
              ? file.name
              : "Choose PDF, CSV, XLS, XLSX, or an image"}
          </span>
          <input
            ref={fileInput}
            type="file"
            accept=".pdf,.csv,.xls,.xlsx,.png,.jpg,.jpeg,.webp,application/pdf,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,image/png,image/jpeg,image/webp"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setValidationError("");
              onClear();
            }}
          />
        </label>
        <button
          className="primary-button import-preview-button"
          type="submit"
          disabled={!file || isImageFile || previewing || importing}
        >
          {previewing ? (
            <RefreshCw size={16} className="spin" />
          ) : (
            <FileText size={16} />
          )}
          {previewing ? "Reading file..." : "Preview rows"}
        </button>
      </form>

      <p className="import-help">
        Maximum 10 MB and 500 transactions. Scanned PDFs (image-only) are not
        supported. PDF extraction works best when each transaction is on one
        line with its amount at the end. Review dates, amounts, and types before
        importing.
      </p>

      {isImageFile && (
        <div className="image-import-notice" role="status">
          <FileImage size={17} />
          <span>
            <strong>Image selected</strong>
            Image statement parsing is coming soon. This file hasn&apos;t been
            uploaded or imported.
          </span>
        </div>
      )}

      {validationError && (
        <div className="form-error" role="alert">{validationError}</div>
      )}

      {preview && (
        <div className="import-preview">
          <div className="import-preview-heading">
            <div>
              <strong>Preview · {preview.count} transaction(s)</strong>
              <span>Nothing is saved until you confirm.</span>
            </div>
            <button
              type="button"
              className="import-clear-button"
              onClick={clearPreview}
              aria-label="Discard preview"
              title="Discard preview"
              disabled={importing}
            >
              <X size={17} />
            </button>
          </div>

          {preview.issues?.length > 0 && (
            <div className="import-warnings" role="status">
              <strong>{preview.issues.length} row(s) need attention</strong>
              <ul>
                {preview.issues.slice(0, 5).map((issue, index) => (
                  <li key={`${issue}-${index}`}>{issue}</li>
                ))}
                {preview.issues.length > 5 && (
                  <li>And {preview.issues.length - 5} more skipped rows.</li>
                )}
              </ul>
            </div>
          )}

          <div className="import-table-wrap">
            <table className="import-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {preview.transactions.map((transaction, index) => (
                  <tr key={`${transaction.date}-${index}`}>
                    <td>{transaction.date}</td>
                    <td>{transaction.description}</td>
                    <td>{transaction.category}</td>
                    <td>
                      <span className={`type-pill ${transaction.type}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td className={`text-right transaction-amount ${transaction.type}`}>
                      {money(transaction.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            className="primary-button import-confirm-button"
            disabled={importing || !preview.transactions.length}
            onClick={onConfirm}
          >
            {importing ? (
              <RefreshCw size={16} className="spin" />
            ) : (
              <Check size={16} />
            )}
            {importing
              ? "Importing..."
              : `Import ${preview.count} transaction(s)`}
          </button>
        </div>
      )}
    </article>
  );
}

import { Receipt } from "lucide-react";
import StatementImport from "../components/StatementImport";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";

export default function TransactionsPage({
  transactions,
  loading,
  saving,
  deletingId,
  addTransaction,
  deleteTransaction,
  importPreview,
  importLoading,
  importing,
  previewUpload,
  confirmUpload,
  clearImportPreview,
}) {
  return (
    <>
      <section className="page-intro">
        <span className="section-label">YOUR ACTIVITY</span>
        <h2>Transactions</h2>
        <p>Record income and expenses, and keep an eye on your activity.</p>
      </section>

      <StatementImport
        preview={importPreview}
        previewing={importLoading}
        importing={importing}
        onPreview={previewUpload}
        onConfirm={confirmUpload}
        onClear={clearImportPreview}
      />

      <section className="transactions-page-grid">
        <TransactionForm onSubmit={addTransaction} saving={saving} />
        <article className="panel transactions-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">TRANSACTION HISTORY</span>
              <h3>All transactions</h3>
              <p>{transactions.length} records in your workspace.</p>
            </div>
            <span className="heading-icon">
              <Receipt size={19} />
            </span>
          </div>
          <TransactionTable
            transactions={transactions}
            loading={loading}
            deletingId={deletingId}
            onDelete={deleteTransaction}
          />
        </article>
      </section>
    </>
  );
}

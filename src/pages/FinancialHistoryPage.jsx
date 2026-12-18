import { History } from "lucide-react";
import { Link } from "react-router-dom";
import MonthlyCashflowChart from "../components/MonthlyCashflowChart";
import TransactionTable from "../components/TransactionTable";

export default function FinancialHistoryPage({
  transactions,
  loading,
  deletingId,
  deleteTransaction,
}) {
  const sortedTransactions = [...transactions].sort((left, right) =>
    (right.date || "").localeCompare(left.date || ""),
  );

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">YOUR FINANCIAL TIMELINE</span>
        <h2>History</h2>
        <p>
          Follow your recorded income and expenses month by month, then review
          the transactions behind them.
        </p>
      </section>

      <MonthlyCashflowChart transactions={transactions} loading={loading} />

      <section className="panel transactions-panel financial-history-transactions">
        <div className="section-heading">
          <div>
            <span className="section-label">TRANSACTION RECORD</span>
            <h3>All transactions</h3>
            <p>
              {loading
                ? "Loading your saved transaction history."
                : `${sortedTransactions.length} saved ${
                    sortedTransactions.length === 1 ? "transaction" : "transactions"
                  }, newest first.`}
            </p>
          </div>
          <Link className="records-count records-link" to="/transactions">
            <History size={14} aria-hidden="true" />
            Manage transactions
          </Link>
        </div>
        <TransactionTable
          transactions={sortedTransactions}
          loading={loading}
          deletingId={deletingId}
          onDelete={deleteTransaction}
        />
      </section>
    </>
  );
}

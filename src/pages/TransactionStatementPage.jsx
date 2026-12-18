import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Receipt, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import TransactionTable from "../components/TransactionTable";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function StatementSummary({ icon: Icon, label, value, detail, tone }) {
  return (
    <article className={`wealth-summary-card wealth-${tone}`}>
      <span className="wealth-summary-icon">
        <Icon size={19} aria-hidden="true" />
      </span>
      <span className="wealth-summary-label">{label}</span>
      <strong>{value}</strong>
      <span className="wealth-summary-detail">{detail}</span>
    </article>
  );
}

export default function TransactionStatementPage({ transactions, loading }) {
  const records = transactions ?? [];
  const sortedTransactions = useMemo(
    () =>
      [...records].sort((left, right) =>
        (right.date || "").localeCompare(left.date || ""),
      ),
    [records],
  );
  const totals = useMemo(
    () =>
      records.reduce(
        (summary, transaction) => {
          const amount = Number(transaction.amount) || 0;
          if (transaction.type?.toLowerCase() === "income") {
            summary.income += amount;
          } else if (transaction.type?.toLowerCase() === "expense") {
            summary.expenses += amount;
          }
          return summary;
        },
        { income: 0, expenses: 0 },
      ),
    [records],
  );

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · ACCOUNT ACTIVITY</span>
        <h2>Transaction Statement</h2>
        <p>
          Review income and expenses recorded in your FinAI account, with a
          chronological ledger of saved transactions.
        </p>
      </section>

      <div className="mutual-fund-note transaction-statement-note" role="note">
        <Receipt size={17} aria-hidden="true" />
        <span>
          This statement includes only transactions saved or imported into
          FinAI. It may not include all activity from your bank or other
          accounts and is not an official bank statement.
        </span>
      </div>

      <section
        className="wealth-summary-grid transaction-statement-summary"
        aria-label="Transaction statement summary"
      >
        <StatementSummary
          icon={ArrowDownRight}
          label="Recorded income"
          value={loading ? "Loading..." : money(totals.income)}
          detail="All saved income transactions"
          tone="teal"
        />
        <StatementSummary
          icon={ArrowUpRight}
          label="Recorded expenses"
          value={loading ? "Loading..." : money(totals.expenses)}
          detail="All saved expense transactions"
          tone="orange"
        />
        <StatementSummary
          icon={Wallet}
          label="Net cash flow"
          value={loading ? "Loading..." : money(totals.income - totals.expenses)}
          detail="Recorded income minus expenses"
          tone="purple"
        />
        <StatementSummary
          icon={Receipt}
          label="Transactions"
          value={loading ? "Loading..." : records.length.toLocaleString("en-IN")}
          detail="Saved transaction records"
          tone="blue"
        />
      </section>

      <section className="panel transactions-panel transaction-statement-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">TRANSACTION LEDGER</span>
            <h3>All transactions</h3>
            <p>
              {loading
                ? "Loading your saved transaction statement."
                : `${records.length} saved ${
                    records.length === 1 ? "transaction" : "transactions"
                  }, newest first.`}
            </p>
          </div>
          <Link className="records-count records-link" to="/transactions">
            <Receipt size={14} aria-hidden="true" />
            Manage transactions
          </Link>
        </div>
        <TransactionTable
          transactions={sortedTransactions}
          loading={loading}
        />
      </section>
    </>
  );
}

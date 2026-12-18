import { ArrowDownRight, ArrowUpRight, Receipt, RefreshCw, Trash2 } from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function TransactionTable({
  transactions,
  loading,
  deletingId,
  onDelete,
  limit,
}) {
  const rows = limit ? transactions.slice(0, limit) : transactions;

  return (
    <div className="table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Date</th>
            <th>Category</th>
            <th>Type</th>
            <th className="text-right">Amount</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((transaction) => (
            <tr key={transaction.id}>
              <td>
                <div className="transaction-description">
                  <span className={`transaction-symbol ${transaction.type}`}>
                    {transaction.type === "income" ? (
                      <ArrowDownRight size={17} />
                    ) : (
                      <ArrowUpRight size={17} />
                    )}
                  </span>
                  <strong>{transaction.description}</strong>
                </div>
              </td>
              <td>{formatDate(transaction.date)}</td>
              <td>
                <span className="category-pill">
                  {transaction.category || "Other"}
                </span>
              </td>
              <td>
                <span className={`type-pill ${transaction.type}`}>
                  {transaction.type}
                </span>
              </td>
              <td
                className={`text-right transaction-amount ${transaction.type}`}
              >
                {transaction.type === "income" ? "+" : "−"}
                {money(transaction.amount)}
              </td>
              <td>
                {onDelete && (
                  <button
                    className="delete-button"
                    onClick={() => onDelete(transaction.id)}
                    disabled={deletingId === transaction.id}
                    aria-label={`Delete ${transaction.description}`}
                    title="Delete transaction"
                  >
                    {deletingId === transaction.id ? (
                      <RefreshCw size={16} className="spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!rows.length && !loading && (
        <div className="empty-state table-empty">
          <Receipt size={30} />
          <strong>No transactions found</strong>
          <p>Your transactions will appear here after you add them.</p>
        </div>
      )}
      {loading && <div className="loading-state">Loading transactions...</div>}
    </div>
  );
}

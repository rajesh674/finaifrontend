import { useEffect } from "react";
import {
  ArrowUpRight,
  FileSpreadsheet,
  RefreshCw,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import TransactionTable from "../components/TransactionTable";
import { loadEPFContributions } from "../store/epfPassbookSlice";
import { loadMutualFunds } from "../store/mutualFundsSlice";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

function DatasetPanel({ title, label, count, loading, error, link, children }) {
  return (
    <section className="panel uploads-dataset-panel">
      <div className="section-heading">
        <div>
          <span className="section-label">{label}</span>
          <h3>{title}</h3>
          <p>
            {loading
              ? "Loading saved records..."
              : error
                ? "Records could not be loaded."
                : `${count} saved ${count === 1 ? "record" : "records"}.`}
          </p>
        </div>
        <Link className="records-count records-link" to={link}>
          View details
        </Link>
      </div>
      {error ? (
        <div className="empty-state uploads-dataset-empty">
          <strong>Could not load these records</strong>
          <p>{error}</p>
        </div>
      ) : loading ? (
        <div className="loading-state">Loading records...</div>
      ) : (
        children
      )}
    </section>
  );
}

export default function ViewUploadsPage({
  transactions = [],
  loading: transactionsLoading,
  error: transactionsError,
  loadData,
}) {
  const dispatch = useDispatch();
  const mutualFunds = useSelector((state) => state.mutualFunds);
  const epfPassbook = useSelector((state) => state.epfPassbook);

  useEffect(() => {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }, [dispatch]);

  const sortedTransactions = [...transactions].sort((left, right) =>
    (right.date || "").localeCompare(left.date || ""),
  );
  const sortedHoldings = [...mutualFunds.holdings].sort((left, right) =>
    (right.purchase_date || "").localeCompare(left.purchase_date || ""),
  );
  const sortedContributions = [...epfPassbook.contributions].sort((left, right) =>
    (right.transaction_date || "").localeCompare(left.transaction_date || ""),
  );
  const anyError = Boolean(transactionsError || mutualFunds.error || epfPassbook.error);
  const anyLoading =
    transactionsLoading || mutualFunds.loading || epfPassbook.loading;

  function retryLoads() {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
    loadData?.();
  }

  return (
    <>
      <section className="page-intro">
        <span className="section-label">INPUT DATA</span>
        <h2>View Uploads</h2>
        <p>
          Review saved transaction, mutual fund, and EPF records added to your
          FinAI account.
        </p>
      </section>

      <div className="mutual-fund-note uploads-history-note" role="note">
        <FileSpreadsheet size={17} aria-hidden="true" />
        <span>
          This page shows the records currently saved in FinAI. Original
          uploaded files and filenames are not retained, so this is not a
          file-by-file upload history. Transaction and mutual fund records may
          also include entries added manually.
        </span>
      </div>

      {anyError && (
        <div className="error-banner overall-portfolio-error" role="alert">
          <div>
            {transactionsError && <p>Transactions: {transactionsError}</p>}
            {mutualFunds.error && <p>Mutual funds: {mutualFunds.error}</p>}
            {epfPassbook.error && <p>EPF passbook: {epfPassbook.error}</p>}
          </div>
          <button type="button" onClick={retryLoads}>
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <section className="wealth-summary-grid uploads-summary-grid" aria-label="Saved record counts">
        <article className="wealth-summary-card wealth-blue">
          <span className="wealth-summary-icon"><ArrowUpRight size={19} aria-hidden="true" /></span>
          <span className="wealth-summary-label">Transactions</span>
          <strong>{transactionsLoading ? "Loading..." : transactions.length}</strong>
          <span className="wealth-summary-detail">Saved transaction rows</span>
        </article>
        <article className="wealth-summary-card wealth-purple">
          <span className="wealth-summary-icon"><Upload size={19} aria-hidden="true" /></span>
          <span className="wealth-summary-label">Mutual fund records</span>
          <strong>{mutualFunds.loading ? "Loading..." : mutualFunds.holdings.length}</strong>
          <span className="wealth-summary-detail">Saved purchase entries</span>
        </article>
        <article className="wealth-summary-card wealth-teal">
          <span className="wealth-summary-icon"><FileSpreadsheet size={19} aria-hidden="true" /></span>
          <span className="wealth-summary-label">EPF records</span>
          <strong>{epfPassbook.loading ? "Loading..." : epfPassbook.contributions.length}</strong>
          <span className="wealth-summary-detail">Saved passbook rows</span>
        </article>
      </section>

      <DatasetPanel
        title="Transactions"
        label="BANK STATEMENTS · MANUAL ENTRIES"
        count={transactions.length}
        loading={transactionsLoading}
        error={transactionsError}
        link="/reports/transaction-statement"
      >
        <TransactionTable
          transactions={sortedTransactions.slice(0, 8)}
          loading={false}
        />
        {sortedTransactions.length > 8 && (
          <p className="uploads-more-note">
            Showing 8 of {sortedTransactions.length} records.{" "}
            <Link to="/reports/transaction-statement">View all transactions</Link>
          </p>
        )}
      </DatasetPanel>

      <DatasetPanel
        title="Mutual fund purchases"
        label="INVESTMENT IMPORTS · MANUAL RECORDS"
        count={sortedHoldings.length}
        loading={mutualFunds.loading}
        error={mutualFunds.error}
        link="/reports/holding-statement"
      >
        {sortedHoldings.length ? (
          <div className="wealth-table-wrap">
            <table className="wealth-table uploads-record-table">
              <thead>
                <tr>
                  <th>Fund</th>
                  <th>Date</th>
                  <th className="text-right">Units</th>
                  <th className="text-right">Purchase cost</th>
                </tr>
              </thead>
              <tbody>
                {sortedHoldings.slice(0, 8).map((holding) => (
                  <tr key={holding.id}>
                    <td><strong>{holding.fund_name}</strong></td>
                    <td>{formatDate(holding.purchase_date)}</td>
                    <td className="text-right">
                      {Number(holding.units || 0).toLocaleString("en-IN", {
                        maximumFractionDigits: 4,
                      })}
                    </td>
                    <td className="text-right">
                      {money(holding.invested_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sortedHoldings.length > 8 && (
              <p className="uploads-more-note">
                Showing 8 of {sortedHoldings.length} records.
              </p>
            )}
          </div>
        ) : (
          <div className="empty-state uploads-dataset-empty">
            <strong>No mutual fund records saved</strong>
            <p>Import a statement or add a holding to see it here.</p>
          </div>
        )}
      </DatasetPanel>

      <DatasetPanel
        title="EPF passbook contributions"
        label="EPF PASSBOOK IMPORTS"
        count={sortedContributions.length}
        loading={epfPassbook.loading}
        error={epfPassbook.error}
        link="/reports/epf-passbook"
      >
        {sortedContributions.length ? (
          <div className="wealth-table-wrap">
            <table className="wealth-table uploads-record-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Wage month</th>
                  <th>Particulars</th>
                  <th>Type</th>
                  <th className="text-right">Contributions</th>
                </tr>
              </thead>
              <tbody>
                {sortedContributions.slice(0, 8).map((row) => (
                  <tr key={row.id}>
                    <td>{formatDate(row.transaction_date)}</td>
                    <td>{row.wage_month || "—"}</td>
                    <td>{row.particulars || "—"}</td>
                    <td>{row.transaction_type || "—"}</td>
                    <td className="text-right">
                      {money(
                        Number(row.employee_contribution || 0) +
                          Number(row.employer_contribution || 0) +
                          Number(row.pension_contribution || 0),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sortedContributions.length > 8 && (
              <p className="uploads-more-note">
                Showing 8 of {sortedContributions.length} records.
              </p>
            )}
          </div>
        ) : (
          <div className="empty-state uploads-dataset-empty">
            <strong>No EPF passbook records saved</strong>
            <p>Upload an EPF passbook to see its contribution rows here.</p>
          </div>
        )}
      </DatasetPanel>

      {!anyLoading && !anyError && !transactions.length &&
        !mutualFunds.holdings.length && !epfPassbook.contributions.length && (
          <div className="uploads-empty-actions">
            <Link className="primary-button" to="/input-data/upload-investments">
              <Upload size={15} aria-hidden="true" />
              Upload investment statement
            </Link>
            <Link className="secondary-button" to="/input-data/upload-epf-passbook">
              <FileSpreadsheet size={15} aria-hidden="true" />
              Upload EPF passbook
            </Link>
          </div>
        )}
    </>
  );
}

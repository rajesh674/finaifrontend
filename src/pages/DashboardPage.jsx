import { useEffect } from "react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  Landmark,
  PiggyBank,
  Sparkles,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ExpenseBreakdown from "../components/ExpenseBreakdown";
import MonthlyCashflowChart from "../components/MonthlyCashflowChart";
import MetricCard from "../components/MetricCard";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";
import { loadEPFContributions } from "../store/epfPassbookSlice";
import { loadMutualFunds } from "../store/mutualFundsSlice";
import {
  getEpfNetContributions,
  getMutualFundPurchaseCost,
} from "../utils/portfolioTotals";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const demoOverview = {
  income: 125000,
  expenses: 84250,
  mutualFunds: 425000,
  epf: 185000,
};

const demoBalance = demoOverview.income - demoOverview.expenses;
const demoSavingsRate = ((demoBalance / demoOverview.income) * 100).toFixed(1);
const demoInvestments = demoOverview.mutualFunds + demoOverview.epf;

function DemoOverviewMetric({ icon: Icon, label, value, detail, tone }) {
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

export default function DashboardPage({
  summary,
  transactions,
  loading,
  saving,
  deletingId,
  addTransaction,
  deleteTransaction,
}) {
  const dispatch = useDispatch();
  const mutualFunds = useSelector((state) => state.mutualFunds);
  const epfPassbook = useSelector((state) => state.epfPassbook);

  useEffect(() => {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }, [dispatch]);

  const mutualFundCost = getMutualFundPurchaseCost(mutualFunds.holdings);
  const epfNetContributions = getEpfNetContributions(
    epfPassbook.contributions,
  );
  const portfolioLoading = mutualFunds.loading || epfPassbook.loading;
  const portfolioError = mutualFunds.error || epfPassbook.error;
  const trackedInvestmentTotal = mutualFundCost + epfNetContributions;

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            <Sparkles size={14} /> YOUR MONEY, MADE CLEARER
          </span>
          <h2>Take control of your financial journey.</h2>
          <p>
            Track your income, understand your expenses, and get helpful
            insights from your AI finance assistant.
          </p>
        </div>
        <div className="hero-date">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </div>
        <div className="hero-decoration">
          <CircleDollarSign size={115} />
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard
          icon={<Wallet />}
          label="Total income"
          value={money(summary?.income)}
          tone="teal"
          detail="Recorded income"
          loading={loading}
        />
        <MetricCard
          icon={<TrendingDown />}
          label="Total expenses"
          value={money(summary?.expenses)}
          tone="orange"
          detail="Recorded spending"
          loading={loading}
        />
        <MetricCard
          icon={<PiggyBank />}
          label="Remaining balance"
          value={money(summary?.balance)}
          tone="blue"
          detail="Income minus expenses"
          loading={loading}
        />
        <MetricCard
          icon={<Sparkles />}
          label="Savings rate"
          value={`${summary?.savings_rate ?? 0}%`}
          tone="purple"
          detail="Based on recorded income"
          loading={loading}
        />
      </section>

      <section className="panel dashboard-portfolio-overview">
        <div className="section-heading">
          <div>
            <span className="section-label">SAVED INVESTMENTS</span>
            <h3>Your tracked portfolio</h3>
            <p>Mutual fund purchase cost and EPF passbook contributions.</p>
          </div>
          <Link className="records-count records-link" to="/analyze/overall">
            Full portfolio insight
          </Link>
        </div>
        {portfolioError && (
          <div className="error-banner dashboard-portfolio-error" role="alert">
            Investment totals could not be fully loaded: {portfolioError}
          </div>
        )}
        <div className="dashboard-portfolio-metrics">
          <article className="wealth-summary-card wealth-purple">
            <span className="wealth-summary-icon">
              <ChartNoAxesCombined size={19} aria-hidden="true" />
            </span>
            <span className="wealth-summary-label">Tracked total</span>
            <strong>
              {portfolioLoading
                ? "Loading..."
                : portfolioError
                  ? "Incomplete"
                  : money(trackedInvestmentTotal)}
            </strong>
            <span className="wealth-summary-detail">
              Not a live market value or complete net worth
            </span>
          </article>
          <article className="wealth-summary-card wealth-blue">
            <span className="wealth-summary-icon">
              <Wallet size={19} aria-hidden="true" />
            </span>
            <span className="wealth-summary-label">Mutual funds</span>
            <strong>
              {portfolioLoading
                ? "Loading..."
                : mutualFunds.error
                  ? "Unavailable"
                  : money(mutualFundCost)}
            </strong>
            <span className="wealth-summary-detail">
              Purchase cost · {mutualFunds.holdings.length} saved entries
            </span>
          </article>
          <article className="wealth-summary-card wealth-teal">
            <span className="wealth-summary-icon">
              <Landmark size={19} aria-hidden="true" />
            </span>
            <span className="wealth-summary-label">EPF contributions</span>
            <strong>
              {portfolioLoading
                ? "Loading..."
                : epfPassbook.error
                  ? "Unavailable"
                  : money(epfNetContributions)}
            </strong>
            <span className="wealth-summary-detail">
              Net saved contributions · {epfPassbook.contributions.length} rows
            </span>
          </article>
        </div>
      </section>

      <section
        className="panel financial-overview-demo"
        aria-label="Illustrative financial overview example"
      >
        <div className="section-heading">
          <div>
            <span className="section-label">DEMO · NOT YOUR ACCOUNT DATA</span>
            <h3>Example financial overview</h3>
            <p>
              Sample monthly cash flow and investment figures demonstrate the
              dashboard. They are illustrative only and are not included in
              your live metrics, charts, or saved records.
            </p>
          </div>
          <span className="financial-overview-demo-badge">Illustrative only</span>
        </div>
        <div className="financial-overview-demo-grid">
          <DemoOverviewMetric
            icon={Wallet}
            label="Sample monthly income"
            value={money(demoOverview.income)}
            detail="Example recorded income"
            tone="teal"
          />
          <DemoOverviewMetric
            icon={TrendingDown}
            label="Sample monthly expenses"
            value={money(demoOverview.expenses)}
            detail="Example recorded spending"
            tone="orange"
          />
          <DemoOverviewMetric
            icon={PiggyBank}
            label="Sample remaining balance"
            value={money(demoBalance)}
            detail="Income minus expenses"
            tone="blue"
          />
          <DemoOverviewMetric
            icon={Sparkles}
            label="Sample savings rate"
            value={`${demoSavingsRate}%`}
            detail="Balance divided by income"
            tone="purple"
          />
          <DemoOverviewMetric
            icon={ChartNoAxesCombined}
            label="Sample mutual funds"
            value={money(demoOverview.mutualFunds)}
            detail="Illustrative purchase-cost amount"
            tone="blue"
          />
          <DemoOverviewMetric
            icon={Landmark}
            label="Sample EPF"
            value={money(demoOverview.epf)}
            detail="Illustrative contribution amount"
            tone="teal"
          />
        </div>
        <p className="financial-overview-demo-footnote">
          Example investment figures are not current valuations. Cash flow
          represents a sample month; it is not a forecast or financial advice.
          <span> Sample investment total: {money(demoInvestments)}.</span>
        </p>
      </section>

      <section className="dashboard-grid">
        <ExpenseBreakdown summary={summary} loading={loading} />
        <TransactionForm onSubmit={addTransaction} saving={saving} />
      </section>

      <MonthlyCashflowChart transactions={transactions} loading={loading} />

      <section className="panel transactions-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">YOUR ACTIVITY</span>
            <h3>Recent transactions</h3>
            <p>Review your recorded financial activity.</p>
          </div>
          <Link className="records-count records-link" to="/transactions">
            View all · {transactions.length} records
          </Link>
        </div>
        <TransactionTable
          transactions={transactions}
          loading={loading}
          deletingId={deletingId}
          onDelete={deleteTransaction}
          limit={5}
        />
      </section>
    </>
  );
}

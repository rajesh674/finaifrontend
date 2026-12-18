import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  ChartNoAxesCombined,
  CircleHelp,
  Lightbulb,
  Receipt,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const monthFormat = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
});

const dateMonth = (dateString) => {
  const match = dateString?.match(/^(\d{4})-(\d{2})/);
  if (!match) return null;
  const monthNumber = Number(match[2]);
  if (monthNumber < 1 || monthNumber > 12) return null;
  const date = new Date(Number(match[1]), monthNumber - 1, 1);
  return {
    key: `${match[1]}-${match[2]}`,
    label: monthFormat.format(date),
  };
};

function SummaryCard({ icon: Icon, label, value, detail, tone }) {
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

export default function AlpysOpinionPage({
  transactions = [],
  loading = false,
  error = "",
  loadData,
}) {
  const totals = transactions.reduce(
    (result, transaction) => {
      const amount = Number(transaction.amount) || 0;
      if (transaction.type?.toLowerCase() === "income") {
        result.income += amount;
      } else if (transaction.type?.toLowerCase() === "expense") {
        result.expenses += amount;
      }
      return result;
    },
    { income: 0, expenses: 0 },
  );
  const balance = totals.income - totals.expenses;
  const savingsRate = totals.income
    ? (balance / totals.income) * 100
    : null;

  const expenseByCategory = Object.entries(
    transactions.reduce((categories, transaction) => {
      if (transaction.type?.toLowerCase() !== "expense") return categories;
      const category = transaction.category?.trim() || "Uncategorized";
      categories[category] =
        (categories[category] || 0) + (Number(transaction.amount) || 0);
      return categories;
    }, {}),
  ).sort((left, right) => right[1] - left[1]);
  const highestExpense = expenseByCategory[0];

  const monthlyData = Object.values(
    transactions.reduce((months, transaction) => {
      const date = dateMonth(transaction.date);
      if (!date) return months;
      if (!months[date.key]) {
        months[date.key] = {
          key: date.key,
          month: date.label,
          income: 0,
          expenses: 0,
        };
      }
      if (transaction.type?.toLowerCase() === "income") {
        months[date.key].income += Number(transaction.amount) || 0;
      } else if (transaction.type?.toLowerCase() === "expense") {
        months[date.key].expenses += Number(transaction.amount) || 0;
      }
      return months;
    }, {}),
  ).sort((left, right) => left.key.localeCompare(right.key));

  const insights = [];
  if (transactions.length && totals.income > 0) {
    if (balance >= 0) {
      insights.push({
        icon: ArrowUpRight,
        tone: "positive",
        title: "Recorded income is ahead of expenses",
        detail: `${money(balance)} net balance across the transactions currently recorded.`,
      });
    } else {
      insights.push({
        icon: AlertCircle,
        tone: "caution",
        title: "Recorded expenses exceed income",
        detail: `${money(Math.abs(balance))} difference across the transactions currently recorded.`,
      });
    }
    if (savingsRate !== null) {
      insights.push({
        icon: Wallet,
        tone: "neutral",
        title: "Recorded savings rate",
        detail: `${savingsRate.toFixed(1)}% based only on the saved income and expenses.`,
      });
    }
  }
  if (highestExpense && totals.expenses > 0) {
    insights.push({
      icon: ArrowDownRight,
      tone: "neutral",
      title: `${highestExpense[0]} is your largest recorded expense category`,
      detail: `${money(highestExpense[1])} (${((highestExpense[1] / totals.expenses) * 100).toFixed(1)}% of recorded expenses).`,
    });
  }
  if (monthlyData.length === 1) {
    insights.push({
      icon: CircleHelp,
      tone: "neutral",
      title: "Only one month has dated transactions",
      detail: "Monthly patterns become more useful as you record additional months.",
    });
  }

  const averageMonthlyExpenses = monthlyData.length
    ? totals.expenses / monthlyData.length
    : 0;

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">ANALYZE · PERSONAL INSIGHTS</span>
        <h2>Alpy’s Opinion</h2>
        <p>
          A plain-language snapshot of the income and expenses you’ve recorded
          in FinAI.
        </p>
      </section>

      <div className="mutual-fund-note opinion-disclaimer" role="note">
        <Bot size={17} aria-hidden="true" />
        <span>
          These observations describe recorded transactions only. Missing or
          incomplete entries can change the picture. They are educational
          insights, not financial, investment, or tax advice.
        </span>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          {loadData && (
            <button type="button" onClick={loadData}>
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          )}
        </div>
      )}

      <section className="wealth-summary-grid" aria-label="Recorded cashflow overview">
        <SummaryCard
          icon={Wallet}
          label="Recorded income"
          value={loading ? "Loading..." : money(totals.income)}
          detail="All saved income transactions"
          tone="teal"
        />
        <SummaryCard
          icon={Receipt}
          label="Recorded expenses"
          value={loading ? "Loading..." : money(totals.expenses)}
          detail="All saved expense transactions"
          tone="orange"
        />
        <SummaryCard
          icon={ChartNoAxesCombined}
          label="Net recorded balance"
          value={loading ? "Loading..." : money(balance)}
          detail="Recorded income less expenses"
          tone={balance >= 0 ? "purple" : "orange"}
        />
        <SummaryCard
          icon={Lightbulb}
          label="Average monthly expenses"
          value={loading ? "Loading..." : money(averageMonthlyExpenses)}
          detail={`${monthlyData.length} month${monthlyData.length === 1 ? "" : "s"} with dated records`}
          tone="blue"
        />
      </section>

      {loading ? (
        <div className="panel loading-state">Analyzing your recorded transactions...</div>
      ) : transactions.length === 0 ? (
        <article className="panel opinion-empty-state">
          <span className="coming-soon-icon">
            <Lightbulb size={20} aria-hidden="true" />
          </span>
          <div>
            <h3>Alpy needs recorded activity to form an opinion</h3>
            <p>
              Add or import income and expense transactions first. The insights
              here will be calculated from your own saved records.
            </p>
            <Link className="primary-button" to="/transactions">
              <Receipt size={16} aria-hidden="true" />
              Add transactions
            </Link>
          </div>
        </article>
      ) : (
        <>
          <section className="wealth-report-grid">
            <article className="panel wealth-report-panel">
              <div className="section-heading">
                <div>
                  <span className="section-label">CASHFLOW PATTERN</span>
                  <h3>Income and expenses by month</h3>
                  <p>Monthly totals from all dated saved transactions.</p>
                </div>
                <span className="heading-icon">
                  <ChartNoAxesCombined size={19} aria-hidden="true" />
                </span>
              </div>
              {monthlyData.length ? (
                <div className="wealth-trend-chart">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={monthlyData}
                      margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
                    >
                      <CartesianGrid stroke="#edf0f3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#82909d", fontSize: 10 }}
                      />
                      <YAxis
                        tickFormatter={(value) => money(value)}
                        tickLine={false}
                        axisLine={false}
                        width={86}
                        tick={{ fill: "#82909d", fontSize: 10 }}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          money(value),
                          name === "income" ? "Income" : "Expenses",
                        ]}
                        contentStyle={{
                          borderRadius: 10,
                          border: "1px solid #e8edf2",
                          fontSize: 12,
                        }}
                      />
                      <Legend
                        formatter={(name) =>
                          name === "income" ? "Income" : "Expenses"
                        }
                      />
                      <Bar
                        dataKey="income"
                        name="income"
                        fill="#10a7a0"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="expenses"
                        name="expenses"
                        fill="#f2a541"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="empty-state opinion-chart-empty">
                  <span>No dated activity to plot</span>
                  <p>Transactions with dates will appear in the trend chart.</p>
                </div>
              )}
            </article>

            <article className="panel wealth-report-panel">
              <div className="section-heading">
                <div>
                  <span className="section-label">ALPY’S OBSERVATIONS</span>
                  <h3>What your recorded data shows</h3>
                  <p>Simple calculations based on the saved transactions.</p>
                </div>
                <span className="heading-icon">
                  <Lightbulb size={19} aria-hidden="true" />
                </span>
              </div>
              {insights.length ? (
                <div className="opinion-insights">
                  {insights.map((insight) => {
                    const Icon = insight.icon;
                    return (
                      <div
                        className={`opinion-insight opinion-insight-${insight.tone}`}
                        key={insight.title}
                      >
                        <span>
                          <Icon size={17} aria-hidden="true" />
                        </span>
                        <div>
                          <strong>{insight.title}</strong>
                          <p>{insight.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state opinion-chart-empty">
                  <span>Not enough income and expense data yet</span>
                  <p>Record both income and expenses to see a cashflow observation.</p>
                </div>
              )}
            </article>
          </section>

          <article className="panel opinion-category-panel">
            <div className="section-heading">
              <div>
                <span className="section-label">SPENDING SNAPSHOT</span>
                <h3>Recorded expenses by category</h3>
                <p>Ranked by total expense amount across all saved transactions.</p>
              </div>
              <Link className="records-count records-link" to="/transactions">
                Review transactions
              </Link>
            </div>
            {expenseByCategory.length ? (
              <div className="opinion-category-list">
                {expenseByCategory.slice(0, 6).map(([category, amount], index) => {
                  const percentage = totals.expenses
                    ? (amount / totals.expenses) * 100
                    : 0;
                  return (
                    <div className="opinion-category-row" key={category}>
                      <div className="opinion-category-label">
                        <span>{index + 1}</span>
                        <strong>{category}</strong>
                        <b>{money(amount)}</b>
                      </div>
                      <div
                        className="opinion-category-track"
                        aria-label={`${category}: ${percentage.toFixed(1)}% of recorded expenses`}
                      >
                        <div style={{ width: `${percentage}%` }} />
                      </div>
                      <small>{percentage.toFixed(1)}% of recorded expenses</small>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state opinion-chart-empty">
                <span>No expense transactions recorded</span>
                <p>Recorded expense categories will appear here.</p>
              </div>
            )}
          </article>
        </>
      )}
    </>
  );
}

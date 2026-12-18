import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartNoAxesCombined,
  CircleHelp,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function getMonthKey(date) {
  const match = typeof date === "string" && date.match(/^(\d{4})-(\d{2})/);
  if (!match) return null;
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? `${match[1]}-${match[2]}` : null;
}

function getBaseline(transactions) {
  const months = new Map();
  for (const transaction of transactions) {
    const key = getMonthKey(transaction.date);
    if (!key) continue;

    if (!months.has(key)) months.set(key, { income: 0, expenses: 0 });
    const month = months.get(key);
    const amount = Number(transaction.amount) || 0;
    if (transaction.type?.toLowerCase() === "income") {
      month.income += amount;
    } else if (transaction.type?.toLowerCase() === "expense") {
      month.expenses += amount;
    }
  }

  const monthlyTotals = [...months.values()];
  if (!monthlyTotals.length) return null;

  return {
    activeMonths: monthlyTotals.length,
    income:
      monthlyTotals.reduce((total, month) => total + month.income, 0) /
      monthlyTotals.length,
    expenses:
      monthlyTotals.reduce((total, month) => total + month.expenses, 0) /
      monthlyTotals.length,
  };
}

function SensitivityMetric({ icon: Icon, label, value, detail, tone }) {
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

export default function SensitivityAnalysisPage({
  transactions = [],
  loading = false,
}) {
  const [incomeChange, setIncomeChange] = useState(0);
  const [expenseChange, setExpenseChange] = useState(0);
  const [horizon, setHorizon] = useState(12);

  const baseline = useMemo(() => getBaseline(transactions), [transactions]);
  const projectedIncome = baseline
    ? baseline.income * (1 + incomeChange / 100)
    : 0;
  const projectedExpenses = baseline
    ? Math.max(0, baseline.expenses * (1 + expenseChange / 100))
    : 0;
  const baseMonthlyNet = baseline
    ? baseline.income - baseline.expenses
    : 0;
  const scenarioMonthlyNet = projectedIncome - projectedExpenses;
  const monthlyDifference = scenarioMonthlyNet - baseMonthlyNet;
  const annualDifference = monthlyDifference * horizon;
  const projectedSavingsRate = projectedIncome > 0
    ? (scenarioMonthlyNet / projectedIncome) * 100
    : null;

  const projection = Array.from({ length: horizon }, (_, index) => {
    const month = index + 1;
    return {
      month: `Month ${month}`,
      baseline: baseMonthlyNet * month,
      scenario: scenarioMonthlyNet * month,
    };
  });

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">EXPLORE · WHAT-IF PLANNING</span>
        <h2>Sensitivity Analysis</h2>
        <p>
          Explore how changes to your recorded average income and expenses may
          affect your future cash flow.
        </p>
      </section>

      <div className="mutual-fund-note sensitivity-disclaimer" role="note">
        <CircleHelp size={17} aria-hidden="true" />
        <span>
          This is a hypothetical cash-flow scenario, not a forecast or financial
          advice. It assumes your selected monthly changes stay constant for
          the chosen horizon. It excludes investment returns, inflation, taxes,
          and any starting account balance.
        </span>
      </div>

      {loading ? (
        <div className="panel loading-state">Loading your saved transactions...</div>
      ) : !baseline ? (
        <section className="panel empty-state sensitivity-empty">
          <span><ChartNoAxesCombined size={25} aria-hidden="true" /></span>
          <strong>No dated transactions to analyze yet</strong>
          <p>
            Add income or expense transactions with valid dates to create a
            recorded monthly baseline for what-if scenarios.
          </p>
        </section>
      ) : (
        <>
          <section className="sensitivity-layout">
            <article className="panel sensitivity-controls">
              <div className="section-heading">
                <div>
                  <span className="section-label">ADJUST ASSUMPTIONS</span>
                  <h3>What would change?</h3>
                  <p>Changes apply to your recorded monthly averages.</p>
                </div>
                <span className="heading-icon">
                  <SlidersHorizontal size={19} aria-hidden="true" />
                </span>
              </div>

              <label className="sensitivity-control">
                <span>
                  <strong>Monthly income change</strong>
                  <b className={incomeChange >= 0 ? "positive" : "negative"}>
                    {incomeChange > 0 ? "+" : ""}{incomeChange}%
                  </b>
                </span>
                <input
                  type="range"
                  aria-label="Monthly income change"
                  min="-50"
                  max="100"
                  step="5"
                  value={incomeChange}
                  onChange={(event) => setIncomeChange(Number(event.target.value))}
                />
                <small>
                  {money(baseline.income)} average → {money(projectedIncome)} / month
                </small>
              </label>

              <label className="sensitivity-control">
                <span>
                  <strong>Monthly expense change</strong>
                  <b className={expenseChange <= 0 ? "positive" : "negative"}>
                    {expenseChange > 0 ? "+" : ""}{expenseChange}%
                  </b>
                </span>
                <input
                  type="range"
                  aria-label="Monthly expense change"
                  min="-50"
                  max="100"
                  step="5"
                  value={expenseChange}
                  onChange={(event) => setExpenseChange(Number(event.target.value))}
                />
                <small>
                  Negative values reduce spending · {money(baseline.expenses)} average
                  {" → "}{money(projectedExpenses)} / month
                </small>
              </label>

              <label className="sensitivity-horizon">
                Projection period
                <select
                  aria-label="Projection period"
                  value={horizon}
                  onChange={(event) => setHorizon(Number(event.target.value))}
                >
                  <option value={6}>6 months</option>
                  <option value={12}>12 months</option>
                  <option value={24}>24 months</option>
                </select>
              </label>
            </article>

            <article className="panel sensitivity-results">
              <div className="section-heading">
                <div>
                  <span className="section-label">SCENARIO RESULT</span>
                  <h3>Estimated monthly cash flow</h3>
                  <p>Calculated from selected changes.</p>
                </div>
              </div>
              <div className="sensitivity-result-highlight">
                <span>
                  <Wallet size={17} aria-hidden="true" />
                  Scenario monthly net
                </span>
                <strong className={scenarioMonthlyNet >= 0 ? "positive" : "negative"}>
                  {money(scenarioMonthlyNet)}
                </strong>
                <small>
                  {scenarioMonthlyNet >= 0
                    ? "Income exceeds expenses in this scenario."
                    : "Expenses exceed income in this scenario."}
                </small>
              </div>
              <div className="sensitivity-result-list">
                <div>
                  <span>Recorded baseline monthly net</span>
                  <strong>{money(baseMonthlyNet)}</strong>
                </div>
                <div>
                  <span>Change to monthly net</span>
                  <strong className={monthlyDifference >= 0 ? "positive" : "negative"}>
                    {monthlyDifference > 0 ? "+" : ""}{money(monthlyDifference)}
                  </strong>
                </div>
                <div>
                  <span>Change over {horizon} months</span>
                  <strong className={annualDifference >= 0 ? "positive" : "negative"}>
                    {annualDifference > 0 ? "+" : ""}{money(annualDifference)}
                  </strong>
                </div>
                <div>
                  <span>Scenario savings rate</span>
                  <strong>
                    {projectedSavingsRate === null
                      ? "Not available"
                      : `${projectedSavingsRate.toFixed(1)}%`}
                  </strong>
                </div>
              </div>
            </article>
          </section>

          <section className="panel sensitivity-chart-panel">
            <div className="section-heading">
              <div>
                <span className="section-label">CUMULATIVE CASH FLOW</span>
                <h3>Baseline vs. your scenario</h3>
                <p>
                  Cumulative monthly net difference from a zero starting point;
                  no balances or returns are assumed.
                </p>
              </div>
              <span className="heading-icon">
                {monthlyDifference >= 0 ? (
                  <TrendingUp size={19} aria-hidden="true" />
                ) : (
                  <TrendingDown size={19} aria-hidden="true" />
                )}
              </span>
            </div>
            <div
              className="sensitivity-chart"
              role="region"
              aria-label="Cumulative baseline and scenario cash flow chart"
            >
              <ResponsiveContainer width="100%" height={310}>
                <ComposedChart
                  data={projection}
                  margin={{ top: 8, right: 20, left: 8, bottom: 4 }}
                >
                  <CartesianGrid stroke="#edf1f3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#82909a", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={20}
                  />
                  <YAxis
                    tickFormatter={(value) =>
                      new Intl.NumberFormat("en-IN", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(value)
                    }
                    tick={{ fill: "#82909a", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={50}
                  />
                  <Tooltip
                    formatter={(value, name) => [money(value), name]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 11,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                  <Area
                    type="monotone"
                    dataKey="scenario"
                    name="Scenario"
                    stroke="#7050a0"
                    fill="#7050a0"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    name="Recorded baseline"
                    stroke="#0d9488"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          <p className="sensitivity-source-note">
            Baseline uses {baseline.activeMonths} month
            {baseline.activeMonths === 1 ? "" : "s"} with dated transactions
            ({money(baseline.income)} average income and{" "}
            {money(baseline.expenses)} average expenses per active month).
            Missing or incomplete transaction records can change these results.
          </p>
        </>
      )}
    </>
  );
}

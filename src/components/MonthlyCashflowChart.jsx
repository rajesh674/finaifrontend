import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesCombined } from "lucide-react";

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
  return month >= 1 && month <= 12
    ? `${match[1]}-${match[2]}`
    : null;
}

function buildMonthlyHistory(transactions) {
  const totals = new Map();
  for (const transaction of transactions) {
    const key = getMonthKey(transaction.date);
    if (!key) continue;

    if (!totals.has(key)) {
      const [year, month] = key.split("-").map(Number);
      totals.set(key, {
        key,
        month: new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        }),
        income: 0,
        expenses: 0,
      });
    }

    const month = totals.get(key);
    const amount = Number(transaction.amount) || 0;
    if (transaction.type?.toLowerCase() === "income") {
      month.income += amount;
    } else if (transaction.type?.toLowerCase() === "expense") {
      month.expenses += amount;
    }
  }

  return [...totals.values()]
    .sort((left, right) => left.key.localeCompare(right.key))
    .map((month) => ({
      ...month,
      net: month.income - month.expenses,
    }));
}

export default function MonthlyCashflowChart({ transactions, loading }) {
  const [range, setRange] = useState("12");
  const history = useMemo(
    () => buildMonthlyHistory(transactions),
    [transactions],
  );
  const visibleHistory =
    range === "all" ? history : history.slice(-Number(range));
  const hasHistory = visibleHistory.length > 0;
  const chartWidth = Math.max(680, visibleHistory.length * 72);

  return (
    <section className="panel cashflow-history-panel">
      <div className="section-heading">
        <div>
          <span className="section-label">FINANCIAL HISTORY</span>
          <h3>Monthly cash flow</h3>
          <p>Income and expenses from your recorded transactions over time.</p>
        </div>
        <label className="cashflow-range">
          History range
          <select
            aria-label="Financial history range"
            value={range}
            onChange={(event) => setRange(event.target.value)}
          >
            <option value="6">Latest 6 months</option>
            <option value="12">Latest 12 months</option>
            <option value="all">All history</option>
          </select>
        </label>
      </div>

      {loading ? (
        <div className="loading-state">Loading your financial history...</div>
      ) : hasHistory ? (
        <>
          <div
            className="cashflow-chart-scroll"
            role="region"
            aria-label="Monthly income, expenses, and net cash flow chart"
            tabIndex={0}
          >
            <div style={{ width: chartWidth, height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={visibleHistory}
                  margin={{ top: 8, right: 18, left: 8, bottom: 4 }}
                >
                  <CartesianGrid stroke="#edf1f3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#82909a", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={12}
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
                    width={48}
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
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#10a7a0"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#ed9562"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                  <Line
                    type="monotone"
                    dataKey="net"
                    name="Net cash flow"
                    stroke="#7050a0"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
          <p className="cashflow-history-note">
            Based only on saved transactions with valid dates. Months with no
            recorded activity are not shown; this is not a forecast.
          </p>
        </>
      ) : (
        <div className="empty-state cashflow-history-empty">
          <span><ChartNoAxesCombined size={25} aria-hidden="true" /></span>
          <strong>No dated cash-flow history yet</strong>
          <p>
            Add income or expense transactions with dates to see a month-by-month
            history here.
          </p>
        </div>
      )}
    </section>
  );
}

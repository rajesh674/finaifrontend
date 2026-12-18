import { TrendingUp } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = [
  "#0d9488",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#22c55e",
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function ExpenseBreakdown({ summary, loading }) {
  const chartData = Object.entries(summary?.category_expenses || {})
    .map(([name, value]) => ({ name, value: Number(value) }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <article className="panel chart-panel">
      <div className="section-heading">
        <div>
          <span className="section-label">SPENDING ANALYTICS</span>
          <h3>Expense breakdown</h3>
          <p>Understand where your money goes.</p>
        </div>
        <span className="heading-icon">
          <TrendingUp size={19} />
        </span>
      </div>

      {loading ? (
        <div className="loading-state">Loading analytics...</div>
      ) : chartData.length ? (
        <div className="chart-layout">
          <div className="donut-chart">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={72}
                  outerRadius={103}
                  paddingAngle={4}
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => money(value)}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="chart-center">
              <span>Total expenses</span>
              <strong>{money(summary?.expenses)}</strong>
            </div>
          </div>

          <div className="chart-legend">
            {chartData.map((item, index) => {
              const percentage = summary?.expenses
                ? (item.value / summary.expenses) * 100
                : 0;

              return (
                <div className="legend-item" key={item.name}>
                  <div className="legend-top">
                    <span className="legend-name">
                      <i
                        style={{ background: COLORS[index % COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <strong>{money(item.value)}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                        background: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                  <span className="legend-percentage">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <span>No expense data yet</span>
          <p>Add expense transactions to see your breakdown.</p>
        </div>
      )}
    </article>
  );
}

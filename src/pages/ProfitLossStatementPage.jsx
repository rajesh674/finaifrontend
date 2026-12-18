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
import {
  Banknote,
  CircleDollarSign,
  FileChartColumn,
  PiggyBank,
  Receipt,
} from "lucide-react";

const incomeItems = [
  { name: "Salary and wages", amount: 1_560_000 },
  { name: "Interest income", amount: 50_000 },
  { name: "Dividends", amount: 25_000 },
  { name: "Freelance income", amount: 125_000 },
  { name: "Other income", amount: 40_000 },
];

const expenseItems = [
  { name: "Housing and rent", amount: 360_000 },
  { name: "Groceries and dining", amount: 180_000 },
  { name: "Transport", amount: 84_000 },
  { name: "Healthcare", amount: 48_000 },
  { name: "Utilities and subscriptions", amount: 72_000 },
  { name: "Education", amount: 120_000 },
  { name: "Travel and leisure", amount: 120_000 },
  { name: "Taxes and fees", amount: 96_000 },
];

const quarterlyData = [
  { quarter: "Q1", income: 420_000, expenses: 252_000 },
  { quarter: "Q2", income: 450_000, expenses: 270_000 },
  { quarter: "Q3", income: 450_000, expenses: 270_000 },
  { quarter: "Q4", income: 480_000, expenses: 288_000 },
].map((quarter) => ({
  ...quarter,
  net: quarter.income - quarter.expenses,
}));

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const totalIncome = incomeItems.reduce((sum, item) => sum + item.amount, 0);
const totalExpenses = expenseItems.reduce((sum, item) => sum + item.amount, 0);
const netSurplus = totalIncome - totalExpenses;
const savingsRate = (netSurplus / totalIncome) * 100;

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

function StatementTable({ title, label, icon: Icon, items, total, tone }) {
  return (
    <article className="panel wealth-report-panel">
      <div className="section-heading">
        <div>
          <span className="section-label">{label}</span>
          <h3>{title}</h3>
          <p>Illustrative FY 2025–26 amounts.</p>
        </div>
        <span className={`heading-icon wealth-statement-icon-${tone}`}>
          <Icon size={19} aria-hidden="true" />
        </span>
      </div>
      <div className="wealth-table-wrap">
        <table className="wealth-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Annual amount</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                <td>{money(item.amount)}</td>
                <td>{((item.amount / total) * 100).toFixed(1)}%</td>
              </tr>
            ))}
            <tr className="tax-schedule-total">
              <td>Total</td>
              <td>{money(total)}</td>
              <td>100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}

export default function ProfitLossStatementPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · ANNUAL SUMMARY</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Profit Loss Statement</h2>
        <p>
          Sample personal income and expenses for FY 2025–26, with quarterly
          cashflow and annual category summaries.
        </p>
      </section>

      <div className="mutual-fund-note tax-wealth-disclaimer" role="note">
        <FileChartColumn size={17} aria-hidden="true" />
        <span>
          This demonstration uses fictional amounts and is not connected to
          your transactions. It is an informational personal-finance summary,
          not audited accounts, tax reporting, or financial advice.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Sample profit and loss summary">
        <SummaryCard
          icon={Banknote}
          label="Total income"
          value={money(totalIncome)}
          detail="Sample FY 2025–26 income"
          tone="purple"
        />
        <SummaryCard
          icon={Receipt}
          label="Total expenses"
          value={money(totalExpenses)}
          detail="Sample annual spending"
          tone="orange"
        />
        <SummaryCard
          icon={CircleDollarSign}
          label="Net surplus"
          value={money(netSurplus)}
          detail="Income less expenses"
          tone="teal"
        />
        <SummaryCard
          icon={PiggyBank}
          label="Savings rate"
          value={`${savingsRate.toFixed(1)}%`}
          detail="Net surplus as share of income"
          tone="blue"
        />
      </section>

      <article className="panel wealth-report-panel profit-loss-trend-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">QUARTERLY PERFORMANCE</span>
            <h3>Sample income, expenses, and surplus</h3>
            <p>
              Quarterly income and expenses are shown as bars; the line
              represents the net surplus.
            </p>
          </div>
          <span className="heading-icon">
            <FileChartColumn size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-trend-chart">
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart
              data={quarterlyData}
              margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
            >
              <CartesianGrid stroke="#edf0f3" vertical={false} />
              <XAxis
                dataKey="quarter"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#82909d", fontSize: 11 }}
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
                  ({ income: "Income", expenses: "Expenses", net: "Net surplus" })[name],
                ]}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #e8edf2",
                  fontSize: 12,
                }}
              />
              <Legend
                formatter={(value) =>
                  ({ income: "Income", expenses: "Expenses", net: "Net surplus" })[value]
                }
              />
              <Bar dataKey="income" name="income" fill="#10a7a0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="expenses" fill="#f2a541" radius={[4, 4, 0, 0]} />
              <Line
                type="monotone"
                dataKey="net"
                name="net"
                stroke="#593285"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </article>

      <section className="wealth-report-grid wealth-details-grid">
        <StatementTable
          title="Income schedule"
          label="SAMPLE INCOME"
          icon={Banknote}
          items={incomeItems}
          total={totalIncome}
          tone="income"
        />
        <StatementTable
          title="Expense schedule"
          label="SAMPLE EXPENSES"
          icon={Receipt}
          items={expenseItems}
          total={totalExpenses}
          tone="expenses"
        />
      </section>

      <article className="panel wealth-report-panel profit-loss-result">
        <span>Sample net surplus for FY 2025–26</span>
        <strong>{money(totalIncome)} − {money(totalExpenses)} = {money(netSurplus)}</strong>
      </article>
    </>
  );
}

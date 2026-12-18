import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownLeft,
  Banknote,
  ChartNoAxesCombined,
  FileSpreadsheet,
  Landmark,
  Wallet,
} from "lucide-react";

const holdings = [
  {
    name: "Example Large Cap Fund",
    type: "Mutual fund",
    account: "NSDL · XX4821",
    units: 1240.5,
    price: 186.42,
    value: 231_220,
    change: 8.4,
    color: "#593285",
  },
  {
    name: "Example Index Fund",
    type: "Mutual fund",
    account: "NSDL · XX4821",
    units: 875.25,
    price: 242.18,
    value: 211_952,
    change: 6.1,
    color: "#10a7a0",
  },
  {
    name: "ABC Industries Ltd.",
    type: "Equity",
    account: "NSDL · XX4821",
    units: 350,
    price: 842.6,
    value: 294_910,
    change: -2.3,
    color: "#5288d8",
  },
  {
    name: "Example Banking ETF",
    type: "ETF",
    account: "NSDL · XX4821",
    units: 420,
    price: 512.75,
    value: 215_355,
    change: 4.7,
    color: "#f2a541",
  },
  {
    name: "XYZ Technologies Ltd.",
    type: "Equity",
    account: "NSDL · XX4821",
    units: 180,
    price: 1264.3,
    value: 227_574,
    change: 11.2,
    color: "#df7186",
  },
];

const transactions = [
  { date: "2026-12-10", name: "Example Large Cap Fund", type: "Purchase", units: 25, amount: 4500 },
  { date: "2026-11-24", name: "ABC Industries Ltd.", type: "Credit", units: 50, amount: 42130 },
  { date: "2026-10-18", name: "Example Banking ETF", type: "Purchase", units: 40, amount: 20120 },
  { date: "2026-09-06", name: "XYZ Technologies Ltd.", type: "Sale", units: -10, amount: 11940 },
];

const quarterlyValue = [
  { quarter: "Q1", value: 965_000 },
  { quarter: "Q2", value: 1_025_000 },
  { quarter: "Q3", value: 1_094_000 },
  { quarter: "Q4", value: 1_181_011 },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const quantity = (value) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(
    Number(value) || 0,
  );

const totalValue = holdings.reduce((sum, item) => sum + item.value, 0);
const totalCost = 1_048_000;
const totalGain = totalValue - totalCost;
const allocation = Object.values(
  holdings.reduce((groups, item) => {
    if (!groups[item.type]) {
      groups[item.type] = { name: item.type, value: 0, color: item.color };
    }
    groups[item.type].value += item.value;
    return groups;
  }, {}),
);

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

export default function NSDLECASPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · DEPOSITORY STATEMENT</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>NSDL e-CAS</h2>
        <p>
          Consolidated demat and mutual fund statement overview for the sample
          period 1 April–31 December 2026.
        </p>
      </section>

      <div className="mutual-fund-note tax-wealth-disclaimer" role="note">
        <FileSpreadsheet size={17} aria-hidden="true" />
        <span>
          This is a sample dashboard, not an actual NSDL statement. Holdings,
          prices, account details, and transactions are fictional and are not
          connected to your investments.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Sample e-CAS summary">
        <SummaryCard
          icon={Wallet}
          label="Portfolio value"
          value={money(totalValue)}
          detail="As of 31 Dec 2026 · sample"
          tone="purple"
        />
        <SummaryCard
          icon={Banknote}
          label="Invested value"
          value={money(totalCost)}
          detail={`${holdings.length} sample holdings`}
          tone="blue"
        />
        <SummaryCard
          icon={ChartNoAxesCombined}
          label="Unrealized gain"
          value={money(totalGain)}
          detail={`${((totalGain / totalCost) * 100).toFixed(1)}% sample return`}
          tone="teal"
        />
        <SummaryCard
          icon={Landmark}
          label="Demat account"
          value="XX4821"
          detail="NSDL · masked sample account"
          tone="orange"
        />
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">HOLDINGS MIX</span>
              <h3>Sample portfolio allocation</h3>
              <p>Illustrative market value grouped by instrument type.</p>
            </div>
            <span className="heading-icon">
              <Landmark size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-allocation-layout">
            <div className="wealth-pie">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={allocation}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={66}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {allocation.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [money(value), "Sample market value"]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="wealth-pie-total">
                <span>Portfolio</span>
                <strong>{money(totalValue)}</strong>
              </div>
            </div>
            <div className="wealth-allocation-legend">
              {allocation.map((item) => (
                <div className="wealth-legend-row" key={item.name}>
                  <span>
                    <i style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <strong>{money(item.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">PORTFOLIO VALUE</span>
              <h3>Sample quarterly trend</h3>
              <p>Illustrative period-end valuation trend.</p>
            </div>
            <span className="heading-icon">
              <ChartNoAxesCombined size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-trend-chart">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={quarterlyValue}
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
                  formatter={(value) => [money(value), "Sample portfolio value"]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="value"
                  name="Portfolio value"
                  fill="#593285"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <article className="panel wealth-report-panel bond-holdings-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">SAMPLE CONSOLIDATED HOLDINGS</span>
            <h3>Demat and mutual fund positions</h3>
            <p>Illustrative units and valuations as at 31 December 2026.</p>
          </div>
          <span className="heading-icon">
            <Wallet size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-table-wrap">
          <table className="wealth-table bond-holdings-table">
            <thead>
              <tr>
                <th>Security / scheme</th>
                <th>Type</th>
                <th>Account</th>
                <th>Units</th>
                <th>Sample price</th>
                <th>Market value</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((item) => (
                <tr key={item.name}>
                  <td>{item.name}</td>
                  <td>{item.type}</td>
                  <td>{item.account}</td>
                  <td>{quantity(item.units)}</td>
                  <td>{money(item.price)}</td>
                  <td>{money(item.value)}</td>
                  <td className={item.change >= 0 ? "ecas-positive" : "ecas-negative"}>
                    {item.change >= 0 ? "+" : ""}
                    {item.change.toFixed(1)}%
                  </td>
                </tr>
              ))}
              <tr className="tax-schedule-total">
                <td colSpan="5">Total sample portfolio value</td>
                <td>{money(totalValue)}</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <article className="panel wealth-report-panel bond-holdings-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">STATEMENT ACTIVITY</span>
            <h3>Recent sample transactions</h3>
            <p>Example credits, purchases, and sales during the statement period.</p>
          </div>
          <span className="heading-icon">
            <ArrowDownLeft size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-table-wrap">
          <table className="wealth-table bond-holdings-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Security / scheme</th>
                <th>Activity</th>
                <th>Units</th>
                <th>Sample amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={`${transaction.date}-${transaction.name}`}>
                  <td>
                    {new Date(`${transaction.date}T00:00:00`).toLocaleDateString(
                      "en-IN",
                      { day: "2-digit", month: "short", year: "numeric" },
                    )}
                  </td>
                  <td>{transaction.name}</td>
                  <td>{transaction.type}</td>
                  <td>{quantity(transaction.units)}</td>
                  <td>{money(transaction.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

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
  BadgeIndianRupee,
  CalendarDays,
  CircleDollarSign,
  FileSpreadsheet,
  TrendingUp,
} from "lucide-react";

const transactions = [
  {
    date: "2025-05-14",
    asset: "Example Large Cap Fund",
    type: "Equity mutual fund",
    term: "Short-term",
    proceeds: 184_000,
    cost: 162_000,
    gain: 22_000,
  },
  {
    date: "2025-07-28",
    asset: "Sample Nifty Index Fund",
    type: "Equity mutual fund",
    term: "Long-term",
    proceeds: 325_000,
    cost: 268_000,
    gain: 57_000,
  },
  {
    date: "2025-09-11",
    asset: "ABC Industries Ltd.",
    type: "Listed equity",
    term: "Short-term",
    proceeds: 142_500,
    cost: 151_000,
    gain: -8_500,
  },
  {
    date: "2025-11-06",
    asset: "Example Banking ETF",
    type: "ETF",
    term: "Long-term",
    proceeds: 218_000,
    cost: 176_000,
    gain: 42_000,
  },
  {
    date: "2026-01-19",
    asset: "XYZ Technologies Ltd.",
    type: "Listed equity",
    term: "Short-term",
    proceeds: 96_000,
    cost: 83_500,
    gain: 12_500,
  },
  {
    date: "2026-03-04",
    asset: "Example Balanced Fund",
    type: "Equity mutual fund",
    term: "Long-term",
    proceeds: 276_000,
    cost: 219_000,
    gain: 57_000,
  },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const totalProceeds = transactions.reduce(
  (total, item) => total + item.proceeds,
  0,
);
const totalCost = transactions.reduce((total, item) => total + item.cost, 0);
const totalGain = transactions.reduce((total, item) => total + item.gain, 0);
const shortTermGain = transactions
  .filter((item) => item.term === "Short-term")
  .reduce((total, item) => total + item.gain, 0);
const longTermGain = transactions
  .filter((item) => item.term === "Long-term")
  .reduce((total, item) => total + item.gain, 0);
const termMix = [
  { name: "Short-term net gain", value: Math.max(shortTermGain, 0), color: "#10a7a0" },
  { name: "Long-term gain", value: Math.max(longTermGain, 0), color: "#593285" },
];
const categoryData = Object.values(
  transactions.reduce((categories, item) => {
    if (!categories[item.type]) {
      categories[item.type] = { category: item.type, gains: 0, losses: 0 };
    }
    if (item.gain >= 0) categories[item.type].gains += item.gain;
    else categories[item.type].losses += Math.abs(item.gain);
    return categories;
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

export default function CapitalGainsStatementPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · INVESTMENT SUMMARY</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Capital Gains Statement</h2>
        <p>
          Example realized gains and losses for FY 2025–26, based on the sample
          transactions below.
        </p>
      </section>

      <div className="mutual-fund-note tax-wealth-disclaimer" role="note">
        <FileSpreadsheet size={17} aria-hidden="true" />
        <span>
          This is a demonstration statement, not a tax computation or filing.
          Holding-period classification and tax treatment depend on applicable
          rules and individual circumstances. Verify with a qualified tax
          professional.
        </span>
      </div>

      <section
        className="wealth-summary-grid"
        aria-label="Sample capital gains summary"
      >
        <SummaryCard
          icon={CircleDollarSign}
          label="Sale proceeds"
          value={money(totalProceeds)}
          detail={`${transactions.length} sample sales`}
          tone="purple"
        />
        <SummaryCard
          icon={CalendarDays}
          label="Cost of acquisition"
          value={money(totalCost)}
          detail="Sample purchase cost"
          tone="blue"
        />
        <SummaryCard
          icon={TrendingUp}
          label="Net realized gain"
          value={money(totalGain)}
          detail="After sample realized loss"
          tone="teal"
        />
        <SummaryCard
          icon={BadgeIndianRupee}
          label="Long-term net gain"
          value={money(longTermGain)}
          detail={`${money(shortTermGain)} short-term net gain`}
          tone="orange"
        />
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">GAIN CLASSIFICATION</span>
              <h3>Sample net gains by holding period</h3>
              <p>Illustrative long-term and short-term realized gains.</p>
            </div>
            <span className="heading-icon">
              <CalendarDays size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-allocation-layout">
            <div className="wealth-pie">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={termMix}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={66}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {termMix.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [money(value), "Sample net gain"]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="wealth-pie-total">
                <span>Net gain</span>
                <strong>{money(totalGain)}</strong>
              </div>
            </div>
            <div className="wealth-allocation-legend">
              <div className="wealth-legend-row">
                <span>
                  <i style={{ backgroundColor: "#10a7a0" }} />
                  Short-term net
                </span>
                <strong>{money(shortTermGain)}</strong>
              </div>
              <div className="wealth-legend-row">
                <span>
                  <i style={{ backgroundColor: "#593285" }} />
                  Long-term net
                </span>
                <strong>{money(longTermGain)}</strong>
              </div>
              <div className="wealth-legend-row">
                <span>Realized loss included</span>
                <strong>{money(-8_500)}</strong>
              </div>
            </div>
          </div>
        </article>

        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">GAIN & LOSS BY ASSET</span>
              <h3>Sample asset-class results</h3>
              <p>Gross positive gains and losses shown separately.</p>
            </div>
            <span className="heading-icon">
              <TrendingUp size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-trend-chart">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={categoryData}
                margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
              >
                <CartesianGrid stroke="#edf0f3" vertical={false} />
                <XAxis
                  dataKey="category"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#82909d", fontSize: 10 }}
                />
                <YAxis
                  tickFormatter={(value) => money(value)}
                  tickLine={false}
                  axisLine={false}
                  width={82}
                  tick={{ fill: "#82909d", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    money(value),
                    name === "gains" ? "Gross gains" : "Gross losses",
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Legend
                  formatter={(value) =>
                    value === "gains" ? "Gross gains" : "Gross losses"
                  }
                />
                <Bar
                  dataKey="gains"
                  name="gains"
                  fill="#10a7a0"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="losses"
                  name="losses"
                  fill="#df7186"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <article className="panel wealth-report-panel bond-holdings-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">REALIZED TRANSACTIONS</span>
            <h3>Capital gains detail</h3>
            <p>Sample sale proceeds less sample acquisition cost.</p>
          </div>
          <span className="heading-icon">
            <FileSpreadsheet size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-table-wrap">
          <table className="wealth-table capital-gains-table">
            <thead>
              <tr>
                <th>Sale date</th>
                <th>Asset</th>
                <th>Asset class</th>
                <th>Sample term</th>
                <th>Sale proceeds</th>
                <th>Acquisition cost</th>
                <th>Realized gain / (loss)</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr key={`${item.date}-${item.asset}`}>
                  <td>
                    {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                      "en-IN",
                      { day: "2-digit", month: "short", year: "numeric" },
                    )}
                  </td>
                  <td>{item.asset}</td>
                  <td>{item.type}</td>
                  <td>{item.term}</td>
                  <td>{money(item.proceeds)}</td>
                  <td>{money(item.cost)}</td>
                  <td className={item.gain >= 0 ? "ecas-positive" : "ecas-negative"}>
                    {item.gain < 0 ? `(${money(Math.abs(item.gain))})` : money(item.gain)}
                  </td>
                </tr>
              ))}
              <tr className="tax-schedule-total">
                <td colSpan="4">Statement total · sample</td>
                <td>{money(totalProceeds)}</td>
                <td>{money(totalCost)}</td>
                <td>{money(totalGain)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

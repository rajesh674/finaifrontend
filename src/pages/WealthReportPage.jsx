import {
  Area,
  AreaChart,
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
  ArrowDownRight,
  ArrowUpRight,
  BadgeIndianRupee,
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  CreditCard,
  Wallet,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const assets = [
  { name: "Mutual funds", value: 1_850_000, color: "#593285" },
  { name: "Stocks", value: 1_200_000, color: "#10a7a0" },
  { name: "EPF & retirement", value: 760_000, color: "#5288d8" },
  { name: "Fixed deposits", value: 540_000, color: "#f2a541" },
  { name: "Cash & savings", value: 310_000, color: "#df7186" },
  { name: "Other assets", value: 200_000, color: "#8ba6a2" },
];

const liabilities = [
  { name: "Home loan", value: 620_000 },
  { name: "Vehicle loan", value: 95_000 },
  { name: "Credit card", value: 25_000 },
];

const netWorthHistory = [
  { year: "2021", assets: 2_650_000, liabilities: 1_050_000, netWorth: 1_600_000 },
  { year: "2022", assets: 3_120_000, liabilities: 970_000, netWorth: 2_150_000 },
  { year: "2023", assets: 3_650_000, liabilities: 890_000, netWorth: 2_760_000 },
  { year: "2024", assets: 4_120_000, liabilities: 830_000, netWorth: 3_290_000 },
  { year: "2025", assets: 4_550_000, liabilities: 790_000, netWorth: 3_760_000 },
  { year: "2026", assets: 4_860_000, liabilities: 740_000, netWorth: 4_120_000 },
];

const totalAssets = assets.reduce((total, asset) => total + asset.value, 0);
const totalLiabilities = liabilities.reduce(
  (total, liability) => total + liability.value,
  0,
);
const netWorth = totalAssets - totalLiabilities;

function SummaryCard({ icon: Icon, label, value, detail, tone, change }) {
  return (
    <article className={`wealth-summary-card wealth-${tone}`}>
      <span className="wealth-summary-icon">
        <Icon size={19} aria-hidden="true" />
      </span>
      <span className="wealth-summary-label">{label}</span>
      <strong>{value}</strong>
      <span className="wealth-summary-detail">
        {change === "down" ? (
          <ArrowDownRight size={14} aria-hidden="true" />
        ) : (
          <ArrowUpRight size={14} aria-hidden="true" />
        )}
        {detail}
      </span>
    </article>
  );
}

export default function WealthReportPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · SAMPLE</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Wealth Report</h2>
        <p>
          A sample view of assets, liabilities, and net worth over time. These
          figures are for demonstration only and are not your financial data.
        </p>
      </section>

      <section className="wealth-summary-grid" aria-label="Sample wealth summary">
        <SummaryCard
          icon={Wallet}
          label="Total assets"
          value={money(totalAssets)}
          detail="Across 6 asset classes"
          tone="purple"
        />
        <SummaryCard
          icon={CreditCard}
          label="Total liabilities"
          value={money(totalLiabilities)}
          detail="Across 3 liabilities"
          tone="orange"
          change="down"
        />
        <SummaryCard
          icon={CircleDollarSign}
          label="Net worth"
          value={money(netWorth)}
          detail="Assets minus liabilities"
          tone="teal"
        />
        <SummaryCard
          icon={ChartNoAxesCombined}
          label="Net worth growth"
          value="9.6%"
          detail="Sample year-over-year"
          tone="blue"
        />
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">ASSET ALLOCATION</span>
              <h3>Where the sample wealth is held</h3>
              <p>Illustrative split of total assets by category.</p>
            </div>
            <span className="heading-icon">
              <Building2 size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-allocation-layout">
            <div className="wealth-pie">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={assets}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={66}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {assets.map((asset) => (
                      <Cell key={asset.name} fill={asset.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [money(value), "Sample value"]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="wealth-pie-total">
                <span>Sample assets</span>
                <strong>{money(totalAssets)}</strong>
              </div>
            </div>
            <div className="wealth-allocation-legend">
              {assets.map((asset) => (
                <div className="wealth-legend-row" key={asset.name}>
                  <span>
                    <i style={{ backgroundColor: asset.color }} />
                    {asset.name}
                  </span>
                  <strong>{money(asset.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">NET WORTH TREND</span>
              <h3>Sample financial position</h3>
              <p>Illustrative assets, liabilities, and net worth by year.</p>
            </div>
            <span className="heading-icon">
              <BadgeIndianRupee size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-trend-chart">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={netWorthHistory}
                margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
              >
                <CartesianGrid stroke="#edf0f3" vertical={false} />
                <XAxis
                  dataKey="year"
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
                    ({
                      assets: "Assets",
                      liabilities: "Liabilities",
                      netWorth: "Net worth",
                    })[name],
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Legend
                  formatter={(value) =>
                    ({
                      assets: "Assets",
                      liabilities: "Liabilities",
                      netWorth: "Net worth",
                    })[value]
                  }
                />
                <Area
                  type="monotone"
                  dataKey="assets"
                  name="assets"
                  stroke="#10a7a0"
                  fill="#10a7a0"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="netWorth"
                  name="netWorth"
                  stroke="#593285"
                  fill="#593285"
                  fillOpacity={0.12}
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="liabilities"
                  name="liabilities"
                  stroke="#e98b43"
                  fill="#e98b43"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="wealth-report-grid wealth-details-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">ASSET DETAILS</span>
              <h3>Sample assets</h3>
            </div>
            <strong className="wealth-table-total">{money(totalAssets)}</strong>
          </div>
          <div className="wealth-table-wrap">
            <table className="wealth-table">
              <thead>
                <tr>
                  <th>Asset category</th>
                  <th>Value</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.name}>
                    <td>
                      <span className="wealth-table-category">
                        <i style={{ backgroundColor: asset.color }} />
                        {asset.name}
                      </span>
                    </td>
                    <td>{money(asset.value)}</td>
                    <td>{((asset.value / totalAssets) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">LIABILITY DETAILS</span>
              <h3>Sample liabilities</h3>
            </div>
            <strong className="wealth-table-total">{money(totalLiabilities)}</strong>
          </div>
          <div className="wealth-table-wrap">
            <table className="wealth-table">
              <thead>
                <tr>
                  <th>Liability</th>
                  <th>Outstanding</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {liabilities.map((liability) => (
                  <tr key={liability.name}>
                    <td>{liability.name}</td>
                    <td>{money(liability.value)}</td>
                    <td>
                      {((liability.value / totalLiabilities) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="wealth-report-note">
            Replace these illustrative figures with imported or manually
            recorded data when connecting this report to your accounts.
          </p>
        </article>
      </section>
    </>
  );
}

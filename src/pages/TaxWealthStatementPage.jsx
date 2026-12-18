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
  BadgeIndianRupee,
  Building2,
  CircleDollarSign,
  CreditCard,
  FileCheck2,
  Landmark,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const assetSchedules = [
  {
    title: "Immovable property",
    icon: Building2,
    color: "#593285",
    items: [
      { name: "Residential property · sample", value: 8_500_000 },
      { name: "Land / other property · sample", value: 1_250_000 },
    ],
  },
  {
    title: "Financial assets",
    icon: Landmark,
    color: "#10a7a0",
    items: [
      { name: "Listed shares · sample", value: 2_100_000 },
      { name: "Mutual funds · sample", value: 2_450_000 },
      { name: "Bank deposits and cash · sample", value: 850_000 },
    ],
  },
  {
    title: "Retirement and other assets",
    icon: CircleDollarSign,
    color: "#5288d8",
    items: [
      { name: "EPF / retirement balance · sample", value: 2_300_000 },
      { name: "Vehicles and personal assets · sample", value: 1_100_000 },
      { name: "Other assets · sample", value: 350_000 },
    ],
  },
];

const liabilities = [
  { name: "Home loan outstanding · sample", value: 4_200_000 },
  { name: "Vehicle loan outstanding · sample", value: 350_000 },
  { name: "Other liabilities · sample", value: 50_000 },
];

const priorYear = { year: "FY 2024–25", assets: 15_400_000, liabilities: 5_200_000 };
const currentYear = { year: "FY 2025–26", assets: 18_900_000, liabilities: 4_600_000 };

const totalAssets = assetSchedules.reduce(
  (total, schedule) =>
    total + schedule.items.reduce((subtotal, item) => subtotal + item.value, 0),
  0,
);
const totalLiabilities = liabilities.reduce(
  (total, item) => total + item.value,
  0,
);
const netWealth = totalAssets - totalLiabilities;
const priorNetWealth = priorYear.assets - priorYear.liabilities;
const netWealthChange = netWealth - priorNetWealth;
const netWealthGrowth = (netWealthChange / priorNetWealth) * 100;
const assetMix = assetSchedules.map((schedule) => ({
  name: schedule.title,
  value: schedule.items.reduce((total, item) => total + item.value, 0),
  color: schedule.color,
}));
const comparisonData = [
  { year: priorYear.year, assets: priorYear.assets, liabilities: priorYear.liabilities, netWealth: priorNetWealth },
  { year: currentYear.year, assets: currentYear.assets, liabilities: currentYear.liabilities, netWealth },
];

function TaxSummaryCard({ icon: Icon, label, value, detail, tone }) {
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

function ScheduleTable({ title, icon: Icon, color, items, total }) {
  return (
    <article className="panel wealth-report-panel tax-schedule">
      <div className="section-heading">
        <div>
          <span className="section-label">ASSET SCHEDULE</span>
          <h3>{title}</h3>
        </div>
        <span className="heading-icon" style={{ color }}>
          <Icon size={19} aria-hidden="true" />
        </span>
      </div>
      <div className="wealth-table-wrap">
        <table className="wealth-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Sample value</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                <td>{money(item.value)}</td>
              </tr>
            ))}
            <tr className="tax-schedule-total">
              <td>Schedule total</td>
              <td>{money(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}

export default function TaxWealthStatementPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · SAMPLE</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Tax Wealth Statement</h2>
        <p>
          A sample year-end summary of assets and liabilities as at 31 March
          2026. All values are illustrative and are not linked to your accounts.
        </p>
      </section>

      <div className="mutual-fund-note tax-wealth-disclaimer" role="note">
        <FileCheck2 size={17} aria-hidden="true" />
        <span>
          Demonstration statement only—not an official tax filing, valuation,
          or tax advice. Confirm asset values and reporting requirements with a
          qualified tax professional.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Sample tax wealth totals">
        <TaxSummaryCard
          icon={Building2}
          label="Total assets"
          value={money(totalAssets)}
          detail="As at 31 March 2026 · sample"
          tone="purple"
        />
        <TaxSummaryCard
          icon={CreditCard}
          label="Total liabilities"
          value={money(totalLiabilities)}
          detail="Outstanding balances · sample"
          tone="orange"
        />
        <TaxSummaryCard
          icon={BadgeIndianRupee}
          label="Net wealth"
          value={money(netWealth)}
          detail="Assets less liabilities · sample"
          tone="teal"
        />
        <TaxSummaryCard
          icon={CircleDollarSign}
          label="Year-over-year change"
          value={`${netWealthGrowth.toFixed(1)}%`}
          detail={`${money(netWealthChange)} sample increase`}
          tone="blue"
        />
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">ASSET COMPOSITION</span>
              <h3>Sample asset mix</h3>
              <p>Illustrative values by statement schedule.</p>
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
                    data={assetMix}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={66}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {assetMix.map((item) => (
                      <Cell key={item.name} fill={item.color} />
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
              {assetMix.map((item) => (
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
              <span className="section-label">YEAR COMPARISON</span>
              <h3>Sample wealth position</h3>
              <p>Illustrative assets, liabilities, and net wealth.</p>
            </div>
            <span className="heading-icon">
              <BadgeIndianRupee size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-trend-chart">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={comparisonData}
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
                    ({ assets: "Assets", liabilities: "Liabilities", netWealth: "Net wealth" })[name],
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Legend
                  formatter={(value) =>
                    ({ assets: "Assets", liabilities: "Liabilities", netWealth: "Net wealth" })[value]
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
                  dataKey="netWealth"
                  name="netWealth"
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
        {assetSchedules.map((schedule) => (
          <ScheduleTable
            key={schedule.title}
            {...schedule}
            total={schedule.items.reduce((sum, item) => sum + item.value, 0)}
          />
        ))}
        <article className="panel wealth-report-panel tax-schedule">
          <div className="section-heading">
            <div>
              <span className="section-label">LIABILITY SCHEDULE</span>
              <h3>Sample liabilities</h3>
            </div>
            <span className="heading-icon">
              <CreditCard size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-table-wrap">
            <table className="wealth-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Sample value</th>
                </tr>
              </thead>
              <tbody>
                {liabilities.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{money(item.value)}</td>
                  </tr>
                ))}
                <tr className="tax-schedule-total">
                  <td>Schedule total</td>
                  <td>{money(totalLiabilities)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="tax-net-wealth-row">
            <span>Net wealth · sample</span>
            <strong>{money(netWealth)}</strong>
          </div>
        </article>
      </section>
    </>
  );
}

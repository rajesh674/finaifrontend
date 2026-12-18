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
  Activity,
  BriefcaseBusiness,
  CircleDollarSign,
  TrendingUp,
} from "lucide-react";
import { sampleStockProducts as holdings } from "../data/investmentExamples";

const quarterlyValues = [
  { quarter: "Q1", cost: 475_000, value: 492_000 },
  { quarter: "Q2", cost: 475_000, value: 508_000 },
  { quarter: "Q3", cost: 475_000, value: 521_000 },
  { quarter: "Q4", cost: 475_000, value: 535_090 },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const units = (value) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(
    Number(value) || 0,
  );

const getCost = (holding) => holding.quantity * holding.averageCost;
const getValue = (holding) => holding.quantity * holding.marketPrice;
const getGain = (holding) => getValue(holding) - getCost(holding);
const totalCost = holdings.reduce((sum, holding) => sum + getCost(holding), 0);
const totalValue = holdings.reduce((sum, holding) => sum + getValue(holding), 0);
const totalGain = totalValue - totalCost;
const returnPercent = (totalGain / totalCost) * 100;
const sectorAllocation = Object.values(
  holdings.reduce((sectors, holding) => {
    if (!sectors[holding.sector]) {
      sectors[holding.sector] = {
        name: holding.sector,
        value: 0,
        color: holding.color,
      };
    }
    sectors[holding.sector].value += getValue(holding);
    return sectors;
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

export default function StocksPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">PORTFOLIO INSIGHT</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Stocks</h2>
        <p>
          Example equity holdings with sample cost basis, market prices, and
          sector allocation.
        </p>
      </section>

      <div className="mutual-fund-note tax-wealth-disclaimer" role="note">
        <Activity size={17} aria-hidden="true" />
        <span>
          All company names, symbols, quantities, and prices are fictional
          examples. Valuations and returns are not live market data, not linked
          to your accounts, and not investment advice.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Sample stock portfolio summary">
        <SummaryCard
          icon={BriefcaseBusiness}
          label="Sample market value"
          value={money(totalValue)}
          detail={`${holdings.length} fictional holdings`}
          tone="purple"
        />
        <SummaryCard
          icon={CircleDollarSign}
          label="Sample invested cost"
          value={money(totalCost)}
          detail="Units × average sample cost"
          tone="blue"
        />
        <SummaryCard
          icon={TrendingUp}
          label="Unrealized gain / (loss)"
          value={money(totalGain)}
          detail="Sample market value less cost"
          tone={totalGain >= 0 ? "teal" : "orange"}
        />
        <SummaryCard
          icon={Activity}
          label="Sample return"
          value={`${returnPercent.toFixed(2)}%`}
          detail="Unrealized gain ÷ sample cost"
          tone="orange"
        />
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">SECTOR MIX</span>
              <h3>Sample portfolio allocation</h3>
              <p>Allocation by fictional market value.</p>
            </div>
            <span className="heading-icon">
              <BriefcaseBusiness size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-allocation-layout">
            <div className="wealth-pie">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={sectorAllocation}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={66}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {sectorAllocation.map((item) => (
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
                <span>Sample value</span>
                <strong>{money(totalValue)}</strong>
              </div>
            </div>
            <div className="wealth-allocation-legend">
              {sectorAllocation.map((item) => (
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
              <span className="section-label">SAMPLE PERFORMANCE</span>
              <h3>Quarterly value vs. cost</h3>
              <p>Illustrative quarter-end sample portfolio figures.</p>
            </div>
            <span className="heading-icon">
              <TrendingUp size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-trend-chart">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={quarterlyValues}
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
                    name === "cost" ? "Sample invested cost" : "Sample market value",
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Legend
                  formatter={(name) =>
                    name === "cost" ? "Sample invested cost" : "Sample market value"
                  }
                />
                <Bar
                  dataKey="cost"
                  name="cost"
                  fill="#a998bd"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="value"
                  name="value"
                  fill="#10a7a0"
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
            <span className="section-label">SAMPLE HOLDINGS</span>
            <h3>Stock positions</h3>
            <p>Fictional quantities and prices for UI demonstration only.</p>
          </div>
          <span className="heading-icon">
            <BriefcaseBusiness size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-table-wrap">
          <table className="wealth-table bond-holdings-table">
            <thead>
              <tr>
                <th>Company / symbol</th>
                <th>Sector</th>
                <th>Quantity</th>
                <th>Average cost</th>
                <th>Sample price</th>
                <th>Invested cost</th>
                <th>Sample market value</th>
                <th>Unrealized gain / (loss)</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((holding) => {
                const gain = getGain(holding);
                return (
                  <tr key={holding.symbol}>
                    <td>
                      {holding.name}
                      <span className="stocks-symbol">{holding.symbol}</span>
                    </td>
                    <td>{holding.sector}</td>
                    <td>{units(holding.quantity)}</td>
                    <td>{money(holding.averageCost)}</td>
                    <td>{money(holding.marketPrice)}</td>
                    <td>{money(getCost(holding))}</td>
                    <td>{money(getValue(holding))}</td>
                    <td className={gain >= 0 ? "ecas-positive" : "ecas-negative"}>
                      {gain < 0
                        ? `(${money(Math.abs(gain))})`
                        : money(gain)}
                    </td>
                  </tr>
                );
              })}
              <tr className="tax-schedule-total">
                <td colSpan="5">Sample portfolio total</td>
                <td>{money(totalCost)}</td>
                <td>{money(totalValue)}</td>
                <td>
                  {totalGain < 0
                    ? `(${money(Math.abs(totalGain))})`
                    : money(totalGain)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

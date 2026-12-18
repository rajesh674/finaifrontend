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
  BadgeCheck,
  CalendarClock,
  CircleDollarSign,
  Landmark,
  Percent,
} from "lucide-react";
import { Link } from "react-router-dom";
import { sampleBondProducts as bonds } from "../data/investmentExamples";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const principalTotal = bonds.reduce((total, bond) => total + bond.principal, 0);
const annualCoupon = bonds.reduce(
  (total, bond) => total + (bond.principal * bond.coupon) / 100,
  0,
);
const weightedCoupon = (annualCoupon / principalTotal) * 100;
const allocation = Object.values(
  bonds.reduce((groups, bond) => {
    if (!groups[bond.type]) {
      groups[bond.type] = { name: bond.type, value: 0, color: bond.color };
    }
    groups[bond.type].value += bond.principal;
    return groups;
  }, {}),
);

const maturityData = Array.from({ length: 8 }, (_, index) => {
  const year = 2026 + index;
  const activeBonds = bonds.filter((bond) => bond.maturity >= year);
  return {
    year: String(year),
    coupons: activeBonds.reduce(
      (total, bond) => total + (bond.principal * bond.coupon) / 100,
      0,
    ),
    principal: bonds
      .filter((bond) => bond.maturity === year)
      .reduce((total, bond) => total + bond.principal, 0),
  };
});

export default function BondsPage() {
  return (
    <>
      <section className="page-intro">
        <span className="section-label">PORTFOLIO INSIGHT</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Bonds</h2>
        <p>
          Explore a sample fixed-income portfolio, estimated coupon income,
          asset mix, and upcoming maturities.
        </p>
      </section>

      <div className="mutual-fund-note" role="note">
        <CircleDollarSign size={17} aria-hidden="true" />
        <span>
          All holdings, yields, ratings, and projections on this page are
          examples only. They are not live prices or investment advice.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Sample bond totals">
        <article className="wealth-summary-card wealth-purple">
          <span className="wealth-summary-icon">
            <Landmark size={19} aria-hidden="true" />
          </span>
          <span className="wealth-summary-label">Sample principal</span>
          <strong>{money(principalTotal)}</strong>
          <span className="wealth-summary-detail">Across {bonds.length} bonds</span>
        </article>
        <article className="wealth-summary-card wealth-teal">
          <span className="wealth-summary-icon">
            <CircleDollarSign size={19} aria-hidden="true" />
          </span>
          <span className="wealth-summary-label">Estimated annual coupons</span>
          <strong>{money(annualCoupon)}</strong>
          <span className="wealth-summary-detail">Before tax, assuming full-year holding</span>
        </article>
        <article className="wealth-summary-card wealth-blue">
          <span className="wealth-summary-icon">
            <Percent size={19} aria-hidden="true" />
          </span>
          <span className="wealth-summary-label">Weighted coupon rate</span>
          <strong>{weightedCoupon.toFixed(2)}%</strong>
          <span className="wealth-summary-detail">Weighted by sample principal</span>
        </article>
        <article className="wealth-summary-card wealth-orange">
          <span className="wealth-summary-icon">
            <CalendarClock size={19} aria-hidden="true" />
          </span>
          <span className="wealth-summary-label">Next sample maturity</span>
          <strong>2029</strong>
          <span className="wealth-summary-detail">Example Corp. bond</span>
        </article>
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">BOND ALLOCATION</span>
              <h3>Sample principal by type</h3>
              <p>Illustrative split of the sample bond holdings.</p>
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
                    formatter={(value) => [money(value), "Sample principal"]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="wealth-pie-total">
                <span>Principal</span>
                <strong>{money(principalTotal)}</strong>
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
              <span className="section-label">MATURITY & COUPON OUTLOOK</span>
              <h3>Illustrative annual cashflows</h3>
              <p>
                Sample annual coupon estimates and principal returned at
                maturity.
              </p>
            </div>
            <span className="heading-icon">
              <CalendarClock size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-trend-chart">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={maturityData}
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
                    name === "coupons" ? "Estimated coupons" : "Maturing principal",
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Legend
                  formatter={(value) =>
                    value === "coupons" ? "Estimated coupons" : "Maturing principal"
                  }
                />
                <Bar
                  dataKey="coupons"
                  name="coupons"
                  stackId="cashflow"
                  fill="#10a7a0"
                />
                <Bar
                  dataKey="principal"
                  name="principal"
                  stackId="cashflow"
                  fill="#593285"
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
            <h3>Bond portfolio details</h3>
            <p>Example coupon rates and maturity dates for demonstration.</p>
          </div>
          <span className="heading-icon">
            <BadgeCheck size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-table-wrap">
          <table className="wealth-table bond-holdings-table">
            <thead>
              <tr>
                <th>Bond / issuer</th>
                <th>Type</th>
                <th>Principal</th>
                <th>Coupon</th>
                <th>Annual coupon</th>
                <th>Maturity</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {bonds.map((bond) => (
                <tr key={bond.name}>
                  <td>{bond.name}</td>
                  <td>{bond.type}</td>
                  <td>{money(bond.principal)}</td>
                  <td>{bond.coupon.toFixed(2)}%</td>
                  <td>{money((bond.principal * bond.coupon) / 100)}</td>
                  <td>{bond.maturity}</td>
                  <td>{bond.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
      <div className="bond-order-link-row">
        <Link className="primary-button" to="/invest/place-order">
          Preview a bond order
        </Link>
      </div>
    </>
  );
}

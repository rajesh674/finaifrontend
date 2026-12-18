import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Banknote,
  CalendarClock,
  CircleDollarSign,
  Landmark,
} from "lucide-react";

const bonds = [
  {
    name: "Government of India 7.10% 2031",
    issuer: "Government of India",
    principal: 500_000,
    coupon: 7.1,
    maturity: 2031,
  },
  {
    name: "NHAI 7.35% 2033",
    issuer: "NHAI",
    principal: 300_000,
    coupon: 7.35,
    maturity: 2033,
  },
  {
    name: "RBI Floating Rate Bond 2030",
    issuer: "RBI",
    principal: 250_000,
    coupon: 8.05,
    maturity: 2030,
  },
  {
    name: "Example Corp. AAA 2029",
    issuer: "Example Corp.",
    principal: 200_000,
    coupon: 8.4,
    maturity: 2029,
  },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const principalTotal = bonds.reduce((sum, bond) => sum + bond.principal, 0);
const annualCouponTotal = bonds.reduce(
  (sum, bond) => sum + (bond.principal * bond.coupon) / 100,
  0,
);
const nextMaturity = Math.min(...bonds.map((bond) => bond.maturity));

const yearlyCashflows = Array.from({ length: 8 }, (_, index) => {
  const year = 2026 + index;
  const activeBonds = bonds.filter((bond) => year <= bond.maturity);
  return {
    year: String(year),
    coupons: activeBonds.reduce(
      (sum, bond) => sum + (bond.principal * bond.coupon) / 100,
      0,
    ),
    principal: bonds
      .filter((bond) => bond.maturity === year)
      .reduce((sum, bond) => sum + bond.principal, 0),
  };
});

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

export default function BondCashflowsPage() {
  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">PORTFOLIO INSIGHT</span>
        <span className="wealth-demo-badge">Illustrative dummy data</span>
        <h2>Bond Cashflows</h2>
        <p>
          Estimated annualized coupons and principal maturity years for the
          sample fixed-income portfolio.
        </p>
      </section>

      <div className="mutual-fund-note tax-wealth-disclaimer" role="note">
        <CalendarClock size={17} aria-hidden="true" />
        <span>
          Cashflows are examples based on sample principal and coupon rates.
          Annual coupon figures are not payment-date schedules or guaranteed
          returns. Actual frequency, dates, floating rates, accrued interest,
          taxes, and redemption amounts depend on the bond terms.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Sample bond cashflow summary">
        <SummaryCard
          icon={Landmark}
          label="Sample principal"
          value={money(principalTotal)}
          detail={`${bonds.length} illustrative bonds`}
          tone="purple"
        />
        <SummaryCard
          icon={Banknote}
          label="Indicative annual coupons"
          value={money(annualCouponTotal)}
          detail="Assuming full-year principal outstanding"
          tone="teal"
        />
        <SummaryCard
          icon={CalendarClock}
          label="Next sample maturity"
          value={String(nextMaturity)}
          detail="Example Corp. bond"
          tone="blue"
        />
        <SummaryCard
          icon={CircleDollarSign}
          label="Bonds tracked"
          value={String(bonds.length)}
          detail="Sample schedule only"
          tone="orange"
        />
      </section>

      <article className="panel wealth-report-panel bond-cashflow-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">ESTIMATED CASHFLOW OUTLOOK</span>
            <h3>Annual coupons and maturity principal</h3>
            <p>
              Coupon estimates are shown for each year the example bond is
              outstanding; principal is shown in its stated maturity year.
            </p>
          </div>
          <span className="heading-icon">
            <CalendarClock size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-trend-chart">
          <ResponsiveContainer width="100%" height={340}>
            <BarChart
              data={yearlyCashflows}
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
                width={88}
                tick={{ fill: "#82909d", fontSize: 10 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  money(value),
                  name === "coupons"
                    ? "Indicative coupons"
                    : "Maturing principal",
                ]}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #e8edf2",
                  fontSize: 12,
                }}
              />
              <Legend
                formatter={(name) =>
                  name === "coupons"
                    ? "Indicative coupons"
                    : "Maturing principal"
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

      <article className="panel wealth-report-panel bond-holdings-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">BOND-LEVEL ESTIMATES</span>
            <h3>Indicative coupon and maturity details</h3>
            <p>
              Annual coupon is calculated as sample principal × sample coupon
              rate.
            </p>
          </div>
          <span className="heading-icon">
            <Landmark size={19} aria-hidden="true" />
          </span>
        </div>
        <div className="wealth-table-wrap">
          <table className="wealth-table bond-holdings-table">
            <thead>
              <tr>
                <th>Bond</th>
                <th>Issuer</th>
                <th>Sample principal</th>
                <th>Sample coupon rate</th>
                <th>Annualized coupon estimate</th>
                <th>Maturity year</th>
              </tr>
            </thead>
            <tbody>
              {bonds.map((bond) => (
                <tr key={bond.name}>
                  <td>{bond.name}</td>
                  <td>{bond.issuer}</td>
                  <td>{money(bond.principal)}</td>
                  <td>{bond.coupon.toFixed(2)}%</td>
                  <td>{money((bond.principal * bond.coupon) / 100)}</td>
                  <td>{bond.maturity}</td>
                </tr>
              ))}
              <tr className="tax-schedule-total">
                <td colSpan="2">Sample total / weighted rate</td>
                <td>{money(principalTotal)}</td>
                <td>
                  {((annualCouponTotal / principalTotal) * 100).toFixed(2)}%
                </td>
                <td>{money(annualCouponTotal)}</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

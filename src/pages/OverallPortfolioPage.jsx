import { useEffect } from "react";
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
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CircleDollarSign,
  Landmark,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { loadEPFContributions } from "../store/epfPassbookSlice";
import { loadMutualFunds } from "../store/mutualFundsSlice";
import {
  getEpfNetContributions,
  getMutualFundPurchaseCost,
} from "../utils/portfolioTotals";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const monthParts = (row) => {
  const wageMonth = row.wage_month?.match(/^([A-Za-z]{3})[- ]?(\d{4})$/);
  if (wageMonth) {
    const monthIndex = monthLabels.findIndex(
      (month) => month.toLowerCase() === wageMonth[1].toLowerCase(),
    );
    if (monthIndex >= 0) {
      return {
        key: `${wageMonth[2]}-${String(monthIndex + 1).padStart(2, "0")}`,
        label: `${wageMonth[1]}-${wageMonth[2]}`,
      };
    }
  }
  const date = row.purchase_date || row.transaction_date;
  const match = date?.match(/^(\d{4})-(\d{2})/);
  return match
    ? {
        key: `${match[1]}-${match[2]}`,
        label: `${monthLabels[Number(match[2]) - 1]}-${match[1]}`,
      }
    : null;
};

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

export default function OverallPortfolioPage() {
  const dispatch = useDispatch();
  const mutualFunds = useSelector((state) => state.mutualFunds);
  const epfPassbook = useSelector((state) => state.epfPassbook);

  useEffect(() => {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }, [dispatch]);

  const hasError = Boolean(mutualFunds.error || epfPassbook.error);
  const loading = mutualFunds.loading || epfPassbook.loading;
  const holdings = mutualFunds.holdings;
  const contributions = epfPassbook.contributions;

  const mutualFundCost = getMutualFundPurchaseCost(holdings);
  const epfRecordedTotal = getEpfNetContributions(contributions);
  const trackedTotal = mutualFundCost + epfRecordedTotal;
  const allocation = [
    { name: "Mutual funds · purchase cost", value: mutualFundCost, color: "#593285" },
    { name: "EPF · net contributions", value: epfRecordedTotal, color: "#10a7a0" },
  ].filter((item) => item.value > 0);

  const monthlyData = Object.values(
    [
      ...holdings.map((holding) => ({
        ...monthParts(holding),
        mutualFunds: Number(holding.invested_amount || 0),
        epf: 0,
      })),
      ...contributions.map((row) => {
        const month = monthParts(row);
        const direction =
          row.transaction_type.trim().toUpperCase() === "DR" ? -1 : 1;
        return {
          ...month,
          mutualFunds: 0,
          epf:
            direction *
            (Number(row.employee_contribution || 0) +
              Number(row.employer_contribution || 0) +
              Number(row.pension_contribution || 0)),
        };
      }),
    ].reduce((months, item) => {
      if (!item.key) return months;
      if (!months[item.key]) {
        months[item.key] = {
          key: item.key,
          month: item.label,
          mutualFunds: 0,
          epf: 0,
        };
      }
      months[item.key].mutualFunds += item.mutualFunds;
      months[item.key].epf += item.epf;
      return months;
    }, {}),
  ).sort((left, right) => left.key.localeCompare(right.key));

  function retryLoads() {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">PORTFOLIO INSIGHT</span>
        <h2>Overall Portfolio</h2>
        <p>
          Overview of your saved mutual fund purchase costs and EPF passbook
          contributions.
        </p>
      </section>

      <div className="mutual-fund-note overall-portfolio-note" role="note">
        <ChartNoAxesCombined size={17} aria-hidden="true" />
        <span>
          These totals include only data recorded in FinAI: mutual funds are
          shown at purchase cost, and EPF is the net sum of saved contributions.
          This is not a current market valuation or complete net-worth figure.
          Stocks, bonds, cash, and other assets are not included here.
        </span>
      </div>

      {hasError && (
        <div className="error-banner overall-portfolio-error" role="alert">
          <div>
            {mutualFunds.error && <p>Mutual funds: {mutualFunds.error}</p>}
            {epfPassbook.error && <p>EPF passbook: {epfPassbook.error}</p>}
          </div>
          <button type="button" onClick={retryLoads}>
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <section className="wealth-summary-grid" aria-label="Tracked investment totals">
        <SummaryCard
          icon={Wallet}
          label="Tracked total"
          value={loading ? "Loading..." : hasError ? "Incomplete" : money(trackedTotal)}
          detail="Mutual fund purchase cost + EPF net contributions"
          tone="purple"
        />
        <SummaryCard
          icon={BriefcaseBusiness}
          label="Mutual funds · purchase cost"
          value={loading ? "Loading..." : mutualFunds.error ? "Unavailable" : money(mutualFundCost)}
          detail={`${holdings.length} saved purchase entries`}
          tone="blue"
        />
        <SummaryCard
          icon={Landmark}
          label="EPF · net contributions"
          value={loading ? "Loading..." : epfPassbook.error ? "Unavailable" : money(epfRecordedTotal)}
          detail={`${contributions.length} saved passbook rows`}
          tone="teal"
        />
        <SummaryCard
          icon={CircleDollarSign}
          label="Tracked categories"
          value={loading ? "Loading..." : `${allocation.length} of 2`}
          detail="Mutual funds and EPF"
          tone="orange"
        />
      </section>

      {loading ? (
        <div className="panel loading-state">Loading your saved portfolio data...</div>
      ) : hasError ? (
        <div className="panel empty-state overall-portfolio-empty">
          <span>Portfolio charts are unavailable</span>
          <p>Refresh the data sources above to see a complete overview.</p>
        </div>
      ) : !holdings.length && !contributions.length ? (
        <div className="panel empty-state overall-portfolio-empty">
          <span>No investment records yet</span>
          <p>Add mutual fund purchases or upload an EPF passbook to populate your portfolio overview.</p>
        </div>
      ) : (
        <section className="wealth-report-grid">
          <article className="panel wealth-report-panel">
            <div className="section-heading">
              <div>
                <span className="section-label">RECORDED ALLOCATION</span>
                <h3>Tracked value by source</h3>
                <p>Recorded purchase cost and EPF net contributions.</p>
              </div>
              <span className="heading-icon">
                <Wallet size={19} aria-hidden="true" />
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
                      formatter={(value) => [money(value), "Recorded amount"]}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #e8edf2",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="wealth-pie-total">
                  <span>Tracked total</span>
                  <strong>{money(trackedTotal)}</strong>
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
                <span className="section-label">SAVED ACTIVITY</span>
                <h3>Monthly recorded amounts</h3>
                <p>
                  Mutual fund purchase costs and EPF contributions by month,
                  across all years.
                </p>
              </div>
              <span className="heading-icon">
                <ChartNoAxesCombined size={19} aria-hidden="true" />
              </span>
            </div>
            <div className="epf-chart overall-portfolio-chart">
              <BarChart
                data={monthlyData}
                width={Math.max(monthlyData.length * 100, 720)}
                height={320}
                margin={{ top: 8, right: 20, left: 8, bottom: 52 }}
              >
                <CartesianGrid stroke="#edf0f3" vertical={false} />
                <XAxis
                  dataKey="month"
                  interval={0}
                  angle={-35}
                  textAnchor="end"
                  height={72}
                  tickMargin={12}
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
                    name === "mutualFunds"
                      ? "Mutual fund purchase cost"
                      : "EPF net contributions",
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
                <Legend
                  formatter={(name) =>
                    name === "mutualFunds"
                      ? "Mutual fund purchase cost"
                      : "EPF net contributions"
                  }
                />
                <Bar
                  dataKey="mutualFunds"
                  name="mutualFunds"
                  stackId="recorded"
                  fill="#593285"
                />
                <Bar
                  dataKey="epf"
                  name="epf"
                  stackId="recorded"
                  fill="#10a7a0"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </div>
          </article>
        </section>
      )}
    </>
  );
}

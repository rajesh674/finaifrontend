import { useEffect, useMemo } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  BriefcaseBusiness,
  CalendarDays,
  Landmark,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { loadEPFContributions } from "../store/epfPassbookSlice";
import { loadMutualFunds } from "../store/mutualFundsSlice";
import {
  getEpfNetContributions,
  getMutualFundPurchaseCost,
} from "../utils/portfolioTotals";

const colors = ["#593285", "#10a7a0", "#4386d5", "#e5a528", "#df7186", "#7452a3"];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const price = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(Number(value) || 0);

const units = (value) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 4,
  }).format(Number(value) || 0);

function aggregateFunds(holdings) {
  const grouped = new Map();
  holdings.forEach((holding) => {
    const fundName = holding.fund_name?.trim() || "Unnamed mutual fund";
    const category = holding.category?.trim() || "Other";
    const key = `${fundName.toLowerCase()}|${category.toLowerCase()}`;
    if (!grouped.has(key)) {
      grouped.set(key, {
        key,
        fundName,
        category,
        units: 0,
        cost: 0,
        entries: 0,
        latestPurchase: "",
      });
    }
    const fund = grouped.get(key);
    const amount = Number(holding.invested_amount) ||
      Number(holding.units || 0) * Number(holding.purchase_nav || 0);
    fund.units += Number(holding.units || 0);
    fund.cost += amount;
    fund.entries += 1;
    if (holding.purchase_date > fund.latestPurchase) {
      fund.latestPurchase = holding.purchase_date;
    }
  });

  return [...grouped.values()]
    .map((fund) => ({
      ...fund,
      averagePurchaseNav: fund.units ? fund.cost / fund.units : 0,
    }))
    .sort((left, right) => right.cost - left.cost);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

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

export default function HoldingStatementPage() {
  const dispatch = useDispatch();
  const mutualFunds = useSelector((state) => state.mutualFunds);
  const epfPassbook = useSelector((state) => state.epfPassbook);

  useEffect(() => {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }, [dispatch]);

  const funds = useMemo(
    () => aggregateFunds(mutualFunds.holdings),
    [mutualFunds.holdings],
  );
  const loading = mutualFunds.loading || epfPassbook.loading;
  const hasError = Boolean(mutualFunds.error || epfPassbook.error);
  const mutualFundCost = getMutualFundPurchaseCost(mutualFunds.holdings);
  const epfContributions = getEpfNetContributions(epfPassbook.contributions);
  const allocations = [
    ...funds.map((fund, index) => ({
      name: fund.fundName,
      value: fund.cost,
      color: colors[index % colors.length],
      detail: fund.category,
    })),
    ...(epfContributions > 0
      ? [{
          name: "EPF · net recorded contributions",
          value: epfContributions,
          color: "#10a7a0",
          detail: "Passbook contributions",
        }]
      : []),
  ].filter((item) => item.value > 0);

  function retryLoads() {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · ACCOUNT HOLDINGS</span>
        <h2>Holding Statement</h2>
        <p>
          A consolidated view of mutual fund purchase records and EPF passbook
          contributions saved to your FinAI account.
        </p>
      </section>

      <div className="mutual-fund-note holding-statement-note" role="note">
        <CalendarDays size={17} aria-hidden="true" />
        <span>
          Statement generated {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}. Mutual funds are shown at recorded purchase cost and EPF is the
          net total of recorded contributions—not the current EPF balance.
          Current NAVs, market prices, and other asset classes are not available
          in this statement, so these figures are not a current valuation or
          official custodian statement.
        </span>
      </div>

      {(mutualFunds.error || epfPassbook.error) && (
        <div className="error-banner holding-statement-error" role="alert">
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

      <section className="wealth-summary-grid" aria-label="Statement summary">
        <SummaryCard
          icon={Wallet}
          label="Tracked recorded amount"
          value={loading ? "Loading..." : hasError ? "Incomplete" : money(mutualFundCost + epfContributions)}
          detail="Purchase cost plus net EPF contributions"
          tone="purple"
        />
        <SummaryCard
          icon={BriefcaseBusiness}
          label="Mutual fund purchase cost"
          value={loading ? "Loading..." : mutualFunds.error ? "Unavailable" : money(mutualFundCost)}
          detail={`${funds.length} schemes · ${mutualFunds.holdings.length} purchase entries`}
          tone="blue"
        />
        <SummaryCard
          icon={Landmark}
          label="EPF net contributions"
          value={loading ? "Loading..." : epfPassbook.error ? "Unavailable" : money(epfContributions)}
          detail={`${epfPassbook.contributions.length} passbook rows`}
          tone="teal"
        />
        <SummaryCard
          icon={CalendarDays}
          label="Statement date"
          value={new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
          detail="Data currently saved in FinAI"
          tone="orange"
        />
      </section>

      {loading ? (
        <div className="panel loading-state">Loading your saved holdings...</div>
      ) : hasError ? (
        <div className="panel empty-state overall-portfolio-empty">
          <span>Holding statement is incomplete</span>
          <p>Retry the data sources above to load a complete statement.</p>
        </div>
      ) : !funds.length && !epfPassbook.contributions.length ? (
        <div className="panel empty-state overall-portfolio-empty">
          <span>No holding records yet</span>
          <p>
            Upload or add your mutual fund records and EPF passbook to build
            this statement.
          </p>
          <Link className="records-link" to="/input-data/upload-investments">
            Add investment records
          </Link>
        </div>
      ) : (
        <>
          {allocations.length > 0 && (
            <section className="panel holding-allocation-panel">
              <div className="section-heading">
                <div>
                  <span className="section-label">RECORDED AMOUNT MIX</span>
                  <h3>By holding source</h3>
                  <p>
                    A purchase-cost/contribution view, not a market valuation.
                  </p>
                </div>
                <span className="heading-icon">
                  <BriefcaseBusiness size={19} aria-hidden="true" />
                </span>
              </div>
              <div className="holding-allocation-layout">
                <div className="wealth-pie">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={allocations}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={66}
                        outerRadius={100}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {allocations.map((item) => (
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
                    <span>Recorded amount</span>
                    <strong>{money(mutualFundCost + epfContributions)}</strong>
                  </div>
                </div>
                <div className="wealth-allocation-legend">
                  {allocations.map((item) => (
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
            </section>
          )}

          <section className="panel holding-statement-table-panel">
            <div className="section-heading">
              <div>
                <span className="section-label">SAVED POSITIONS</span>
                <h3>Mutual fund holdings</h3>
                <p>Scheme-level units and weighted average purchase cost.</p>
              </div>
              <span className="records-count">{funds.length} schemes</span>
            </div>
            {funds.length ? (
              <div className="wealth-table-wrap">
                <table className="wealth-table holding-statement-table">
                  <thead>
                    <tr>
                      <th>Scheme</th>
                      <th>Category</th>
                      <th className="text-right">Units held</th>
                      <th className="text-right">Avg. purchase NAV</th>
                      <th>Last purchase</th>
                      <th className="text-right">Purchase cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funds.map((fund) => (
                      <tr key={fund.key}>
                        <td>
                          <strong>{fund.fundName}</strong>
                          <small className="holding-entry-detail">
                            {fund.entries} saved {fund.entries === 1 ? "entry" : "entries"}
                          </small>
                        </td>
                        <td>{fund.category}</td>
                        <td className="text-right">{units(fund.units)}</td>
                        <td className="text-right">{price(fund.averagePurchaseNav)}</td>
                        <td>{formatDate(fund.latestPurchase)}</td>
                        <td className="text-right"><strong>{money(fund.cost)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan="5">Total mutual fund purchase cost</th>
                      <th className="text-right">{money(mutualFundCost)}</th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="empty-state holding-inline-empty">
                <span>No mutual fund purchases saved</span>
                <p>
                  {epfPassbook.contributions.length
                    ? "EPF records are included in this statement; no mutual fund entries are available."
                    : "Add a mutual fund holding to list it here."}
                </p>
              </div>
            )}
          </section>

          <p className="holding-statement-footnote">
            EPF contributions are summarized above and intentionally not listed
            as a current account balance. For contributions by date and type,
            see the <Link to="/reports/epf-passbook">EPF Contribution History</Link>.
          </p>
        </>
      )}
    </>
  );
}

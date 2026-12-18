import { useEffect } from "react";
import {
  AlertCircle,
  CircleHelp,
  Landmark,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadEPFContributions } from "../store/epfPassbookSlice";
import { loadMutualFunds } from "../store/mutualFundsSlice";
import {
  getEpfNetContributions,
  getMutualFundPurchaseCost,
} from "../utils/portfolioTotals";
import {
  sampleBondProducts,
  sampleStockProducts,
} from "../data/investmentExamples";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const sampleBalanceRows = [
  { name: "Cash and bank deposits", type: "Asset", amount: 125000 },
  { name: "Mutual funds · illustrative market value", type: "Asset", amount: 425000 },
  { name: "EPF · illustrative current balance", type: "Asset", amount: 185000 },
  { name: "Stocks · illustrative market value", type: "Asset", amount: 210000 },
  { name: "Bonds · illustrative market value", type: "Asset", amount: 150000 },
  { name: "Home loan", type: "Liability", amount: 450000 },
  { name: "Credit card balance", type: "Liability", amount: 22000 },
];

function BalanceMetric({ icon: Icon, label, value, detail, tone }) {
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

export default function BalanceSheetPage() {
  const dispatch = useDispatch();
  const mutualFunds = useSelector((state) => state.mutualFunds);
  const epfPassbook = useSelector((state) => state.epfPassbook);

  useEffect(() => {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }, [dispatch]);

  const loading = mutualFunds.loading || epfPassbook.loading;
  const hasError = Boolean(mutualFunds.error || epfPassbook.error);
  const mutualFundCost = getMutualFundPurchaseCost(mutualFunds.holdings);
  const epfContributions = getEpfNetContributions(epfPassbook.contributions);
  const sampleAssets = sampleBalanceRows
    .filter((row) => row.type === "Asset")
    .reduce((total, row) => total + row.amount, 0);
  const sampleLiabilities = sampleBalanceRows
    .filter((row) => row.type === "Liability")
    .reduce((total, row) => total + row.amount, 0);

  function retryLoads() {
    dispatch(loadMutualFunds());
    dispatch(loadEPFContributions());
  }

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">REPORTS · FINANCIAL POSITION</span>
        <h2>Balance Sheet</h2>
        <p>
          A cautious view of the asset and liability information currently
          recorded in your FinAI account.
        </p>
      </section>

      <div className="mutual-fund-note balance-sheet-note" role="note">
        <AlertCircle size={17} aria-hidden="true" />
        <span>
          FinAI does not have current mutual fund valuations, an official EPF
          balance, or saved account holdings for stocks and bonds. Cash, other
          assets, and liabilities are not tracked here. The figures below are
          reference amounts only; total assets and net worth cannot be
          calculated from them. Cash-flow transactions are not cash-on-hand
          balances, and the Stocks and Bonds pages contain examples only.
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

      <section className="wealth-summary-grid" aria-label="Balance sheet totals">
        <BalanceMetric
          icon={Wallet}
          label="Total assets"
          value={loading ? "Loading..." : "Unavailable"}
          detail="Current asset values are not recorded"
          tone="blue"
        />
        <BalanceMetric
          icon={Landmark}
          label="Total liabilities"
          value={loading ? "Loading..." : "Not tracked"}
          detail="No liability records are available"
          tone="orange"
        />
        <BalanceMetric
          icon={CircleHelp}
          label="Net worth"
          value={loading ? "Loading..." : "Cannot calculate"}
          detail="Requires current assets and liabilities"
          tone="purple"
        />
        <BalanceMetric
          icon={AlertCircle}
          label="Statement status"
          value={loading ? "Loading..." : hasError ? "Incomplete" : "Partial data"}
          detail="Account records only · not an official statement"
          tone="teal"
        />
      </section>

      <section className="panel balance-sheet-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">REFERENCE AMOUNTS</span>
            <h3>Recorded asset-related data</h3>
            <p>
              These figures describe saved records and are not balance-sheet
              carrying values.
            </p>
          </div>
          <span className="heading-icon">
            <Wallet size={19} aria-hidden="true" />
          </span>
        </div>
        {loading ? (
          <div className="loading-state">Loading your saved account data...</div>
        ) : (
          <div className="wealth-table-wrap">
            <table className="wealth-table balance-sheet-table">
              <thead>
                <tr>
                  <th>Record type</th>
                  <th className="text-right">Recorded amount</th>
                  <th>How to interpret this</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Mutual fund purchases</strong></td>
                  <td className="text-right">
                    {mutualFunds.error ? "Unavailable" : money(mutualFundCost)}
                  </td>
                  <td>Recorded purchase cost; current NAV is not available.</td>
                  <td><Link to="/reports/holding-statement">View holdings</Link></td>
                </tr>
                <tr>
                  <td><strong>EPF passbook contributions</strong></td>
                  <td className="text-right">
                    {epfPassbook.error ? "Unavailable" : money(epfContributions)}
                  </td>
                  <td>
                    Net of saved contribution rows; not the current EPF
                    balance.
                  </td>
                  <td><Link to="/reports/epf-passbook">View EPF history</Link></td>
                </tr>
                <tr>
                  <td><strong>Stocks</strong></td>
                  <td className="text-right">Not tracked</td>
                  <td>
                    No account-linked stock positions or current market values
                    are saved.
                  </td>
                  <td><Link to="/analyze/stocks">View examples</Link></td>
                </tr>
                <tr>
                  <td><strong>Bonds</strong></td>
                  <td className="text-right">Not tracked</td>
                  <td>
                    No account-linked bond positions or current market values
                    are saved.
                  </td>
                  <td><Link to="/analyze/bonds">View examples</Link></td>
                </tr>
                <tr>
                  <td><strong>Cash and bank balances</strong></td>
                  <td className="text-right">Not tracked</td>
                  <td>
                    No cash balance is recorded; transaction history is not a
                    bank balance.
                  </td>
                  <td>—</td>
                </tr>
                <tr>
                  <td><strong>Other wealth and assets</strong></td>
                  <td className="text-right">Not tracked</td>
                  <td>
                    Property, deposits, insurance, and other asset values are
                    not recorded here.
                  </td>
                  <td>—</td>
                </tr>
                <tr>
                  <td><strong>Liabilities</strong></td>
                  <td className="text-right">Not tracked</td>
                  <td>No loan, credit, or other liability balances are recorded.</td>
                  <td>—</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {!loading && (
        <div className="balance-sheet-next-steps">
          <CircleHelp size={17} aria-hidden="true" />
          <p>
            Add available investment records through{" "}
            <Link to="/input-data/upload-investments">investment uploads</Link>{" "}
            and <Link to="/input-data/upload-epf-passbook">EPF uploads</Link>.
            FinAI will show them as recorded data; this page will only calculate
            a complete net worth when current asset values and liabilities are
            supported.
          </p>
        </div>
      )}

      <section className="panel balance-sheet-panel balance-sheet-sample">
        <div className="section-heading">
          <div>
            <span className="section-label">DEMO · NOT YOUR ACCOUNT DATA</span>
            <h3>Example balance sheet</h3>
            <p>
              Sample figures demonstrate how assets, liabilities, and net worth
              fit together. They are not saved to your account.
            </p>
          </div>
          <span className="balance-sheet-sample-badge">Illustrative only</span>
        </div>
        <section
          className="wealth-summary-grid balance-sheet-sample-summary"
          aria-label="Illustrative sample totals"
        >
          <BalanceMetric
            icon={Wallet}
            label="Sample assets"
            value={money(sampleAssets)}
            detail="Example cash and investments"
            tone="blue"
          />
          <BalanceMetric
            icon={Landmark}
            label="Sample liabilities"
            value={money(sampleLiabilities)}
            detail="Example loan and credit balance"
            tone="orange"
          />
          <BalanceMetric
            icon={CircleHelp}
            label="Sample net worth"
            value={money(sampleAssets - sampleLiabilities)}
            detail="Sample assets minus sample liabilities"
            tone="purple"
          />
        </section>
        <div className="wealth-table-wrap">
          <table className="wealth-table balance-sheet-table">
            <thead>
              <tr>
                <th>Example item</th>
                <th>Type</th>
                <th className="text-right">Sample amount</th>
              </tr>
            </thead>
            <tbody>
              {sampleBalanceRows.map((row) => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td>{row.type}</td>
                  <td className="text-right">{money(row.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan="2">Sample net worth</th>
                <th className="text-right">{money(sampleAssets - sampleLiabilities)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="panel balance-sheet-panel balance-sheet-products">
        <div className="section-heading">
          <div>
            <span className="section-label">PRODUCT EXAMPLES · NOT HOLDINGS</span>
            <h3>Stocks and bonds product lists</h3>
            <p>
              Same illustrative examples used by the Stocks and Bonds pages.
              They are not verified products, live market quotes, or assets
              owned by you.
            </p>
          </div>
          <span className="balance-sheet-sample-badge">Demo data</span>
        </div>

        <section className="balance-sheet-product-section">
          <div className="balance-sheet-product-heading">
            <h4>Stock examples</h4>
            <Link to="/analyze/stocks">Open Stocks page</Link>
          </div>
          <div className="wealth-table-wrap">
            <table className="wealth-table balance-sheet-product-table">
              <thead>
                <tr>
                  <th>Example company</th>
                  <th>Sector</th>
                  <th className="text-right">Sample quantity</th>
                  <th className="text-right">Sample price</th>
                  <th className="text-right">Sample value</th>
                </tr>
              </thead>
              <tbody>
                {sampleStockProducts.map((stock) => (
                  <tr key={stock.symbol}>
                    <td>
                      <strong>{stock.name}</strong>
                      <small className="balance-sheet-product-symbol">
                        {stock.symbol} · example symbol
                      </small>
                    </td>
                    <td>{stock.sector}</td>
                    <td className="text-right">
                      {stock.quantity.toLocaleString("en-IN")}
                    </td>
                    <td className="text-right">{money(stock.marketPrice)}</td>
                    <td className="text-right">
                      {money(stock.quantity * stock.marketPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="balance-sheet-product-section">
          <div className="balance-sheet-product-heading">
            <h4>Bond examples</h4>
            <Link to="/analyze/bonds">Open Bonds page</Link>
          </div>
          <div className="wealth-table-wrap">
            <table className="wealth-table balance-sheet-product-table">
              <thead>
                <tr>
                  <th>Example bond</th>
                  <th>Type</th>
                  <th className="text-right">Sample principal</th>
                  <th className="text-right">Sample coupon</th>
                  <th>Maturity</th>
                </tr>
              </thead>
              <tbody>
                {sampleBondProducts.map((bond) => (
                  <tr key={bond.name}>
                    <td><strong>{bond.name}</strong></td>
                    <td>{bond.type}</td>
                    <td className="text-right">{money(bond.principal)}</td>
                    <td className="text-right">{bond.coupon.toFixed(2)}%</td>
                    <td>{bond.maturity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <p className="balance-sheet-product-note">
          Sample names, terms, quantities, and prices are for UI demonstration
          only. Check official issuer and exchange sources before considering
          any real investment.
        </p>
      </section>
    </>
  );
}

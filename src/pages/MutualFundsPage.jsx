import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  CircleDollarSign,
  Coins,
  Pencil,
  Plus,
  Receipt,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearMutualFundsError,
  createMutualFund,
  deleteMutualFund,
  loadMutualFunds,
  updateMutualFund,
} from "../store/mutualFundsSlice";

const emptyForm = () => {
  const today = new Date();
  const purchaseDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return {
    fund_name: "",
    category: "Equity",
    units: "",
    purchase_nav: "",
    purchase_date: purchaseDate,
  };
};

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const unitsFormat = (units) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 4,
  }).format(Number(units) || 0);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const chartCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const categoryColors = ["#593285", "#10a7a0", "#5288d8", "#f2a541", "#df7186"];

const sampleHoldings = [
  {
    fund_name: "Example Large Cap Fund · Demo",
    category: "Equity",
    purchase_date: "2026-01-15",
    units: 120,
    purchase_nav: 125,
  },
  {
    fund_name: "Example Flexi Cap Fund · Demo",
    category: "Equity",
    purchase_date: "2026-02-10",
    units: 85,
    purchase_nav: 200,
  },
  {
    fund_name: "Example Short Duration Fund · Demo",
    category: "Debt",
    purchase_date: "2026-03-05",
    units: 250,
    purchase_nav: 40,
  },
  {
    fund_name: "Example Balanced Advantage Fund · Demo",
    category: "Hybrid",
    purchase_date: "2026-04-12",
    units: 150,
    purchase_nav: 80,
  },
];

export default function MutualFundsPage() {
  const dispatch = useDispatch();
  const { holdings, loading, saving, deletingId, error } = useSelector(
    (state) => state.mutualFunds,
  );
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    dispatch(loadMutualFunds());
  }, [dispatch]);

  const investedTotal = holdings.reduce(
    (total, holding) => total + Number(holding.invested_amount || 0),
    0,
  );
  const schemesCount = new Set(
    holdings.map((holding) => holding.fund_name.trim().toLowerCase()),
  ).size;
  const categoryData = Object.values(
    holdings.reduce((categories, holding) => {
      const category = holding.category || "Other";
      if (!categories[category]) {
        categories[category] = { name: category, invested: 0 };
      }
      categories[category].invested += Number(holding.invested_amount || 0);
      return categories;
    }, {}),
  ).map((category, index) => ({
    ...category,
    color: categoryColors[index % categoryColors.length],
  }));
  const monthlyData = Object.values(
    holdings.reduce((months, holding) => {
      const match = holding.purchase_date?.match(/^(\d{4})-(\d{2})/);
      if (!match) return months;
      const monthIndex = Number(match[2]) - 1;
      const month = new Date(Number(match[1]), monthIndex).toLocaleDateString(
        "en-IN",
        { month: "short", year: "numeric" },
      );
      const key = `${match[1]}-${match[2]}`;
      if (!months[key]) {
        months[key] = { key, month, invested: 0, entries: 0 };
      }
      months[key].invested += Number(holding.invested_amount || 0);
      months[key].entries += 1;
      return months;
    }, {}),
  ).sort((left, right) => left.key.localeCompare(right.key));
  const sampleInvestedTotal = sampleHoldings.reduce(
    (total, holding) => total + holding.units * holding.purchase_nav,
    0,
  );
  const sampleSchemesCount = new Set(
    sampleHoldings.map((holding) => holding.fund_name),
  ).size;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEditing(holding) {
    dispatch(clearMutualFundsError());
    setEditingId(holding.id);
    setForm({
      fund_name: holding.fund_name,
      category: holding.category || "Other",
      units: String(holding.units),
      purchase_nav: String(holding.purchase_nav),
      purchase_date: holding.purchase_date,
    });
    document.getElementById("mutual-fund-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm());
    dispatch(clearMutualFundsError());
  }

  async function saveHolding(event) {
    event.preventDefault();
    const payload = {
      ...form,
      fund_name: form.fund_name.trim(),
      units: Number(form.units),
      purchase_nav: Number(form.purchase_nav),
    };

    try {
      if (editingId) {
        await dispatch(updateMutualFund({ id: editingId, ...payload })).unwrap();
      } else {
        await dispatch(createMutualFund(payload)).unwrap();
      }
      setEditingId(null);
      setForm(emptyForm());
    } catch {
      // The rejected action displays the API error in the page banner.
    }
  }

  async function removeHolding(holding) {
    if (!window.confirm(`Delete ${holding.fund_name} from your holdings?`)) {
      return;
    }
    try {
      await dispatch(deleteMutualFund(holding.id)).unwrap();
      if (editingId === holding.id) {
        setEditingId(null);
        setForm(emptyForm());
      }
    } catch {
      // The rejected action displays the API error in the page banner.
    }
  }

  return (
    <>
      <section className="page-intro mutual-funds-intro">
        <span className="section-label">PORTFOLIO INSIGHT</span>
        <h2>Mutual Funds</h2>
        <p>
          Keep a record of your mutual fund purchases and their invested cost.
        </p>
      </section>

      <div className="mutual-fund-note" role="note">
        <CircleDollarSign size={17} aria-hidden="true" />
        <span>
          Values show purchase cost only, not current market value or investment
          advice.
        </span>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={() => dispatch(clearMutualFundsError())}>
            Dismiss
          </button>
        </div>
      )}

      <section className="mutual-fund-summary" aria-label="Mutual fund totals">
        <article className="mutual-fund-summary-card">
          <span className="mutual-fund-summary-icon">
            <CircleDollarSign size={20} aria-hidden="true" />
          </span>
          <span>Total invested at purchase</span>
          <strong>{loading ? "Loading..." : currency(investedTotal)}</strong>
        </article>
        <article className="mutual-fund-summary-card">
          <span className="mutual-fund-summary-icon">
            <Coins size={20} aria-hidden="true" />
          </span>
          <span>Schemes tracked</span>
          <strong>{loading ? "Loading..." : schemesCount}</strong>
        </article>
        <article className="mutual-fund-summary-card">
          <span className="mutual-fund-summary-icon">
            <Receipt size={20} aria-hidden="true" />
          </span>
          <span>Purchase entries</span>
          <strong>{loading ? "Loading..." : holdings.length}</strong>
        </article>
      </section>

      <section className="mutual-fund-charts" aria-label="Mutual fund purchase charts">
        <article className="panel mutual-fund-chart-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">INVESTMENT MIX</span>
              <h3>Purchase cost by category</h3>
              <p>Allocation of recorded invested cost, not current value.</p>
            </div>
            <span className="heading-icon">
              <Coins size={19} aria-hidden="true" />
            </span>
          </div>
          {loading ? (
            <div className="loading-state">Loading purchase categories...</div>
          ) : categoryData.length ? (
            <div className="mutual-fund-chart-body">
              <div className="mutual-fund-pie">
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="invested"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [
                        currency(value),
                        "Purchase cost",
                      ]}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #e8edf2",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mutual-fund-pie-total">
                  <span>Invested</span>
                  <strong>{chartCurrency(investedTotal)}</strong>
                </div>
              </div>
              <div className="mutual-fund-chart-legend">
                {categoryData.map((item) => (
                  <div key={item.name}>
                    <span>
                      <i style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <strong>{currency(item.invested)}</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mutual-funds-empty mutual-fund-chart-empty">
              <Coins size={25} aria-hidden="true" />
              <strong>No purchase categories yet</strong>
              <p>Add or import purchases to see their category breakdown.</p>
            </div>
          )}
        </article>

        <article className="panel mutual-fund-chart-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">PURCHASE HISTORY</span>
              <h3>Invested cost by month</h3>
              <p>Monthly purchase amounts, grouped by the recorded date.</p>
            </div>
            <span className="heading-icon">
              <Activity size={19} aria-hidden="true" />
            </span>
          </div>
          {loading ? (
            <div className="loading-state">Loading purchase history...</div>
          ) : monthlyData.length ? (
            <div className="mutual-fund-purchase-chart">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart
                  data={monthlyData}
                  margin={{ top: 8, right: 12, left: 8, bottom: 8 }}
                >
                  <CartesianGrid stroke="#edf0f3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#82909d", fontSize: 10 }}
                  />
                  <YAxis
                    tickFormatter={chartCurrency}
                    tickLine={false}
                    axisLine={false}
                    width={82}
                    tick={{ fill: "#82909d", fontSize: 10 }}
                  />
                  <Tooltip
                    formatter={(value) => [currency(value), "Purchase cost"]}
                    labelFormatter={(label, payload) =>
                      payload?.[0]
                        ? `${label} · ${payload[0].payload.entries} entries`
                        : label
                    }
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="invested"
                    name="Purchase cost"
                    fill="#593285"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mutual-funds-empty mutual-fund-chart-empty">
              <Activity size={25} aria-hidden="true" />
              <strong>No dated purchases yet</strong>
              <p>Recorded purchase dates will appear in this monthly chart.</p>
            </div>
          )}
        </article>
      </section>

      <section className="mutual-funds-layout">
        <article className="panel mutual-fund-form-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">
                {editingId ? "UPDATE HOLDING" : "MANUAL ENTRY"}
              </span>
              <h3>{editingId ? "Edit mutual fund" : "Add a mutual fund"}</h3>
              <p>Enter details from your purchase confirmation.</p>
            </div>
            <span className="heading-icon">
              {editingId ? <Pencil size={19} /> : <Plus size={19} />}
            </span>
          </div>

          <form
            id="mutual-fund-form"
            className="mutual-fund-form"
            onSubmit={saveHolding}
          >
            <label>
              Fund / scheme name
              <input
                name="fund_name"
                value={form.fund_name}
                onChange={updateField}
                maxLength={200}
                placeholder="e.g. Example Equity Fund"
                required
              />
            </label>
            <div className="form-row">
              <label>
                Category
                <select
                  name="category"
                  value={form.category}
                  onChange={updateField}
                >
                  <option>Equity</option>
                  <option>Debt</option>
                  <option>Hybrid</option>
                  <option>Index</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Purchase date
                <input
                  type="date"
                  name="purchase_date"
                  value={form.purchase_date}
                  onChange={updateField}
                  required
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Units
                <input
                  type="number"
                  name="units"
                  min="0.0001"
                  step="any"
                  value={form.units}
                  onChange={updateField}
                  placeholder="e.g. 25.5"
                  required
                />
              </label>
              <label>
                Purchase NAV (₹)
                <input
                  type="number"
                  name="purchase_nav"
                  min="0.01"
                  step="any"
                  value={form.purchase_nav}
                  onChange={updateField}
                  placeholder="e.g. 48.25"
                  required
                />
              </label>
            </div>
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? (
                <RefreshCw size={17} className="spin" />
              ) : editingId ? (
                <Pencil size={16} />
              ) : (
                <Plus size={17} />
              )}
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Add holding"}
            </button>
            {editingId && (
              <button
                className="secondary-button"
                type="button"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancel edit
              </button>
            )}
          </form>
        </article>

        <article className="panel mutual-fund-holdings-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">YOUR PORTFOLIO RECORD</span>
              <h3>Fund holdings</h3>
              <p>{holdings.length} recorded purchases.</p>
            </div>
          </div>
          {loading ? (
            <div className="loading-state">Loading mutual fund holdings...</div>
          ) : holdings.length ? (
            <div className="table-wrapper">
              <table className="mutual-fund-table">
                <thead>
                  <tr>
                    <th>Fund</th>
                    <th>Purchase date</th>
                    <th className="text-right">Units</th>
                    <th className="text-right">Purchase NAV</th>
                    <th className="text-right">Invested cost</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((holding) => (
                    <tr key={holding.id}>
                      <td>
                        <div className="mutual-fund-name">
                          <strong>{holding.fund_name}</strong>
                          <span>{holding.category}</span>
                        </div>
                      </td>
                      <td>{formatDate(holding.purchase_date)}</td>
                      <td className="text-right">{unitsFormat(holding.units)}</td>
                      <td className="text-right">
                        {currency(holding.purchase_nav)}
                      </td>
                      <td className="text-right mutual-fund-cost">
                        {currency(holding.invested_amount)}
                      </td>
                      <td>
                        <div className="mutual-fund-actions">
                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => startEditing(holding)}
                            aria-label={`Edit ${holding.fund_name}`}
                            title="Edit holding"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => removeHolding(holding)}
                            disabled={deletingId === holding.id}
                            aria-label={`Delete ${holding.fund_name}`}
                            title="Delete holding"
                          >
                            {deletingId === holding.id ? (
                              <RefreshCw size={15} className="spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mutual-funds-empty">
              <Coins size={28} aria-hidden="true" />
              <strong>No mutual fund entries yet</strong>
              <p>Add a purchase to start tracking invested cost.</p>
            </div>
          )}
        </article>
      </section>

      <section className="panel mutual-fund-sample-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">DEMO · NOT YOUR PORTFOLIO</span>
            <h3>Example mutual fund data</h3>
            <p>
              Sample purchase entries show how funds and invested cost appear.
              They are not saved to your account or included in the totals and
              charts above.
            </p>
          </div>
          <span className="mutual-fund-sample-badge">Illustrative only</span>
        </div>
        <section
          className="mutual-fund-summary mutual-fund-sample-summary"
          aria-label="Illustrative sample mutual fund totals"
        >
          <article className="mutual-fund-summary-card">
            <span className="mutual-fund-summary-icon">
              <CircleDollarSign size={20} aria-hidden="true" />
            </span>
            <span>Sample purchase cost</span>
            <strong>{currency(sampleInvestedTotal)}</strong>
          </article>
          <article className="mutual-fund-summary-card">
            <span className="mutual-fund-summary-icon">
              <Coins size={20} aria-hidden="true" />
            </span>
            <span>Example schemes</span>
            <strong>{sampleSchemesCount}</strong>
          </article>
          <article className="mutual-fund-summary-card">
            <span className="mutual-fund-summary-icon">
              <Receipt size={20} aria-hidden="true" />
            </span>
            <span>Example entries</span>
            <strong>{sampleHoldings.length}</strong>
          </article>
        </section>
        <div className="table-wrapper">
          <table className="mutual-fund-table mutual-fund-sample-table">
            <thead>
              <tr>
                <th>Example fund</th>
                <th>Category</th>
                <th>Purchase date</th>
                <th className="text-right">Units</th>
                <th className="text-right">Purchase NAV</th>
                <th className="text-right">Example cost</th>
              </tr>
            </thead>
            <tbody>
              {sampleHoldings.map((holding) => (
                <tr key={holding.fund_name}>
                  <td>
                    <div className="mutual-fund-name">
                      <strong>{holding.fund_name}</strong>
                      <span>Illustrative sample</span>
                    </div>
                  </td>
                  <td>{holding.category}</td>
                  <td>{formatDate(holding.purchase_date)}</td>
                  <td className="text-right">{unitsFormat(holding.units)}</td>
                  <td className="text-right">{currency(holding.purchase_nav)}</td>
                  <td className="text-right mutual-fund-cost">
                    {currency(holding.units * holding.purchase_nav)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan="5">Sample purchase cost</th>
                <th className="text-right">{currency(sampleInvestedTotal)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mutual-fund-sample-disclaimer">
          Example-only figures. Purchase NAV and cost do not represent current
          value, expected returns, or investment recommendations.
        </p>
      </section>
    </>
  );
}

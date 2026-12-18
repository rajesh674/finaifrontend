import { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ArrowUpRight,
  Droplets,
  HeartPulse,
  Leaf,
  Lightbulb,
  Sprout,
  Sun,
  Wind,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addImpactTheme } from "../store/impactCartSlice";

const themes = [
  {
    id: "clean-energy",
    name: "Clean energy",
    category: "Climate",
    icon: Sun,
    color: "#e5a528",
    allocation: 32,
    description:
      "Learn how solar, wind, and storage projects can support lower-carbon electricity.",
    example: "Illustrative impact indicator",
    metric: "Renewable energy generated",
    estimate: "1,200 kWh",
    unit: "per sample ₹1 lakh allocation / year",
    sdg: "SDG 7 · Affordable and clean energy",
  },
  {
    id: "sustainable-agriculture",
    name: "Sustainable agriculture",
    category: "Nature",
    icon: Sprout,
    color: "#10a77a",
    allocation: 24,
    description:
      "Explore soil health, water-efficient farming, and resilient food systems.",
    example: "Illustrative impact indicator",
    metric: "Water conserved",
    estimate: "8,000 L",
    unit: "per sample ₹1 lakh allocation / year",
    sdg: "SDG 2 · Zero hunger",
  },
  {
    id: "clean-water",
    name: "Clean water",
    category: "Community",
    icon: Droplets,
    color: "#4386d5",
    allocation: 20,
    description:
      "Understand community water access, treatment, and conservation initiatives.",
    example: "Illustrative impact indicator",
    metric: "Water access supported",
    estimate: "5 households",
    unit: "per sample ₹1 lakh allocation / year",
    sdg: "SDG 6 · Clean water and sanitation",
  },
  {
    id: "healthcare-access",
    name: "Healthcare access",
    category: "Community",
    icon: HeartPulse,
    color: "#df7186",
    allocation: 14,
    description:
      "Discover approaches that expand affordable primary care and preventive health.",
    example: "Illustrative impact indicator",
    metric: "Preventive screenings",
    estimate: "40 screenings",
    unit: "per sample ₹1 lakh allocation / year",
    sdg: "SDG 3 · Good health and well-being",
  },
  {
    id: "energy-efficiency",
    name: "Energy efficiency",
    category: "Climate",
    icon: Wind,
    color: "#7452a3",
    allocation: 10,
    description:
      "Explore efficient buildings, clean transport, and reduced energy waste.",
    example: "Illustrative impact indicator",
    metric: "Energy saved",
    estimate: "650 kWh",
    unit: "per sample ₹1 lakh allocation / year",
    sdg: "SDG 11 · Sustainable cities and communities",
  },
];

const categories = ["All themes", ...new Set(themes.map((theme) => theme.category))];

function ImpactMetric({ icon: Icon, label, value, tone }) {
  return (
    <article className={`wealth-summary-card wealth-${tone}`}>
      <span className="wealth-summary-icon">
        <Icon size={19} aria-hidden="true" />
      </span>
      <span className="wealth-summary-label">{label}</span>
      <strong>{value}</strong>
      <span className="wealth-summary-detail">Illustrative theme mix</span>
    </article>
  );
}

export default function ImpactInvestingPage() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.impactCart);
  const [selectedCategory, setSelectedCategory] = useState("All themes");
  const visibleThemes = useMemo(
    () =>
      selectedCategory === "All themes"
        ? themes
        : themes.filter((theme) => theme.category === selectedCategory),
    [selectedCategory],
  );
  const chartData = themes.map((theme) => ({
    name: theme.name,
    value: theme.allocation,
    color: theme.color,
  }));
  const categoryCount = new Set(themes.map((theme) => theme.category)).size;

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">INVEST · RESPONSIBLE FINANCE</span>
        <span className="wealth-demo-badge">Illustrative examples</span>
        <h2>Impact Investing</h2>
        <p>
          Explore ways capital may support environmental and social goals,
          alongside financial considerations and risk.
        </p>
      </section>

      <div className="mutual-fund-note impact-disclaimer" role="note">
        <Lightbulb size={17} aria-hidden="true" />
        <span>
          Educational concept only. Theme allocations and impact indicators are
          fictional examples, not measured outcomes, verified claims, live
          products, investment offers, or financial advice. Real impact and
          financial risk vary by product and provider.
        </span>
      </div>

      <section className="wealth-summary-grid" aria-label="Illustrative impact themes">
        <ImpactMetric
          icon={Leaf}
          label="Example themes"
          value={themes.length}
          tone="teal"
        />
        <ImpactMetric
          icon={Sprout}
          label="Impact categories"
          value={categoryCount}
          tone="purple"
        />
        <ImpactMetric
          icon={Sun}
          label="Climate themes"
          value={themes.filter((theme) => theme.category === "Climate").length}
          tone="orange"
        />
        <ImpactMetric
          icon={HeartPulse}
          label="Community themes"
          value={themes.filter((theme) => theme.category === "Community").length}
          tone="blue"
        />
      </section>

      <section className="wealth-report-grid">
        <article className="panel wealth-report-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">SAMPLE THEME MIX</span>
              <h3>Illustrative allocation</h3>
              <p>Example distribution across impact themes, not a portfolio recommendation.</p>
            </div>
            <span className="heading-icon">
              <Leaf size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="wealth-allocation-layout">
            <div className="wealth-pie">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={66}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Example allocation"]}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e8edf2",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="wealth-pie-total">
                <span>Example mix</span>
                <strong>100%</strong>
              </div>
            </div>
            <div className="wealth-allocation-legend">
              {themes.map((theme) => (
                <div className="wealth-legend-row" key={theme.id}>
                  <span>
                    <i style={{ backgroundColor: theme.color }} />
                    {theme.name}
                  </span>
                  <strong>{theme.allocation}%</strong>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="panel wealth-report-panel impact-principles-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">THINK BEFORE YOU INVEST</span>
              <h3>Impact investing checklist</h3>
              <p>Questions to ask when evaluating a real investment.</p>
            </div>
            <span className="heading-icon">
              <Lightbulb size={19} aria-hidden="true" />
            </span>
          </div>
          <ul className="impact-checklist">
            <li>
              <strong>Intentionality</strong>
              <span>What social or environmental goal is the capital intended to support?</span>
            </li>
            <li>
              <strong>Measurement</strong>
              <span>Are outcomes measured consistently and independently verified?</span>
            </li>
            <li>
              <strong>Additionality</strong>
              <span>Would the reported outcome likely happen without this investment?</span>
            </li>
            <li>
              <strong>Financial risk</strong>
              <span>Do liquidity, fees, diversification, and potential loss fit your needs?</span>
            </li>
          </ul>
        </article>
      </section>

      <article className="panel wealth-report-panel impact-themes-panel">
        <div className="section-heading impact-themes-heading">
          <div>
            <span className="section-label">EXPLORE THEMES</span>
            <h3>Example impact areas</h3>
            <p>
              These concepts are not specific products or verified projects.
              Review credible disclosures before making investment decisions.
            </p>
          </div>
            <Link className="records-count records-link" to="/invest/cart">
              View shortlist · {cartItems.length}
            </Link>
            <label className="impact-filter">
            Theme category
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="impact-theme-grid">
          {visibleThemes.map((theme) => {
            const Icon = theme.icon;
            return (
              <article className="impact-theme-card" key={theme.id}>
                <div className="impact-theme-top">
                  <span
                    className="impact-theme-icon"
                    style={{
                      color: theme.color,
                      backgroundColor: `${theme.color}18`,
                    }}
                  >
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <span className="impact-theme-category">{theme.category}</span>
                </div>
                <h4>{theme.name}</h4>
                <p>{theme.description}</p>
                <div className="impact-theme-example">
                  <span>{theme.example}</span>
                  <strong>{theme.metric}</strong>
                  <b>{theme.estimate}</b>
                  <small>{theme.unit}</small>
                </div>
                <div className="impact-theme-footer">
                  <span>{theme.sdg}</span>
                  <button
                    type="button"
                    className="impact-add-button"
                    onClick={() =>
                      dispatch(
                        addImpactTheme({
                          id: theme.id,
                          name: theme.name,
                          category: theme.category,
                          color: theme.color,
                          sdg: theme.sdg,
                        }),
                      )
                    }
                    disabled={cartItems.some((item) => item.id === theme.id)}
                  >
                    {cartItems.some((item) => item.id === theme.id)
                      ? "Added"
                      : "Add to shortlist"}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {visibleThemes.length === 0 && (
          <div className="empty-state">
            <span>No themes in this category</span>
            <p>Select another impact category to explore examples.</p>
          </div>
        )}
      </article>
    </>
  );
}

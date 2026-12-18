import { useEffect } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Treemap,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesCombined, FileText, IndianRupee, Rows3, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearEPFError,
  loadEPFContributions,
} from "../store/epfPassbookSlice";

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (value) => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const amountColumns = [
  ["EPF wages", "epf_wages"],
  ["EPS wages", "eps_wages"],
  ["Employee", "employee_contribution"],
  ["Employer", "employer_contribution"],
  ["Pension", "pension_contribution"],
];

const netAmount = (rows, field) =>
  rows.reduce((sum, row) => {
    const amount = Number(row[field] || 0);
    return sum + (row.transaction_type.trim().toUpperCase() === "DR" ? -amount : amount);
  }, 0);

const chartCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

function TreemapTile({ x, y, width, height, depth, name, fill }) {
  if (depth < 2) return null;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill || "#593285"}
        stroke="#fff"
        strokeWidth={2}
        rx={4}
      />
      {width > 58 && height > 30 && (
        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff"
          fontSize={12}
          fontWeight={600}
        >
          {name}
        </text>
      )}
    </g>
  );
}

export default function EPFPassbookPage() {
  const dispatch = useDispatch();
  const { contributions, loading, error } = useSelector(
    (state) => state.epfPassbook,
  );

  useEffect(() => {
    dispatch(loadEPFContributions());
  }, [dispatch]);

  const employeeTotal = netAmount(contributions, "employee_contribution");
  const employerTotal = netAmount(contributions, "employer_contribution");
  const pensionTotal = netAmount(contributions, "pension_contribution");
  const chartData = Object.values(
    contributions.reduce((monthly, row) => {
      const month = row.wage_month || row.transaction_date.slice(0, 7);
      if (!monthly[month]) {
        monthly[month] = {
          month,
          sortDate: row.transaction_date,
          employee: 0,
          employer: 0,
          pension: 0,
          epfWages: 0,
          epsWages: 0,
          totalContributions: 0,
        };
      }
      const direction =
        row.transaction_type.trim().toUpperCase() === "DR" ? -1 : 1;
      monthly[month].employee +=
        direction * Number(row.employee_contribution || 0);
      monthly[month].employer +=
        direction * Number(row.employer_contribution || 0);
      monthly[month].pension +=
        direction * Number(row.pension_contribution || 0);
      monthly[month].totalContributions +=
        direction *
        (Number(row.employee_contribution || 0) +
          Number(row.employer_contribution || 0) +
          Number(row.pension_contribution || 0));
      monthly[month].epfWages += direction * Number(row.epf_wages || 0);
      monthly[month].epsWages += direction * Number(row.eps_wages || 0);
      if (row.transaction_date < monthly[month].sortDate) {
        monthly[month].sortDate = row.transaction_date;
      }
      return monthly;
    }, {}),
  ).sort((left, right) => left.sortDate.localeCompare(right.sortDate));
  const treemapData = Object.values(
    contributions.reduce((years, row) => {
      const monthYear = row.wage_month.match(/(\d{4})$/);
      const year = monthYear?.[1] || row.transaction_date.slice(0, 4);
      if (!years[year]) {
        years[year] = {
          name: year,
          children: [
            { name: `${year} · Employee`, value: 0, fill: "#593285" },
            { name: `${year} · Employer`, value: 0, fill: "#10a7a0" },
            { name: `${year} · Pension`, value: 0, fill: "#f2a541" },
          ],
        };
      }
      const direction =
        row.transaction_type.trim().toUpperCase() === "DR" ? -1 : 1;
      years[year].children[0].value +=
        direction * Number(row.employee_contribution || 0);
      years[year].children[1].value +=
        direction * Number(row.employer_contribution || 0);
      years[year].children[2].value +=
        direction * Number(row.pension_contribution || 0);
      return years;
    }, {}),
  )
    .map((year) => ({
      ...year,
      children: year.children.filter((item) => item.value > 0),
    }))
    .filter((year) => year.children.length > 0);

  return (
    <>
      <section className="page-intro">
        <span className="section-label">REPORTS</span>
        <h2>EPF Contribution History</h2>
        <p>Contribution rows imported from your EPF passbook.</p>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={() => dispatch(clearEPFError())}>Dismiss</button>
        </div>
      )}

      <section className="mutual-fund-summary" aria-label="EPF totals">
        <article className="mutual-fund-summary-card">
          <span className="mutual-fund-summary-icon">
            <IndianRupee size={20} aria-hidden="true" />
          </span>
          <span>Employee net amount</span>
          <strong>{loading ? "Loading..." : currency(employeeTotal)}</strong>
        </article>
        <article className="mutual-fund-summary-card">
          <span className="mutual-fund-summary-icon">
            <IndianRupee size={20} aria-hidden="true" />
          </span>
          <span>Employer net amount</span>
          <strong>{loading ? "Loading..." : currency(employerTotal)}</strong>
        </article>
        <article className="mutual-fund-summary-card">
          <span className="mutual-fund-summary-icon">
            <Rows3 size={20} aria-hidden="true" />
          </span>
          <span>Pension net amount · {contributions.length} rows</span>
          <strong>{loading ? "Loading..." : currency(pensionTotal)}</strong>
        </article>
      </section>

      <article className="panel epf-chart-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">CONTRIBUTION TREND</span>
            <h3>Monthly EPF contributions · stacked</h3>
            <p>
              Employee, employer, and pension amounts stacked for each saved
              wage month across all years.
            </p>
          </div>
          <span className="heading-icon">
            <ChartNoAxesCombined size={19} aria-hidden="true" />
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Preparing contribution chart...</div>
        ) : chartData.length ? (
          <div className="epf-chart">
            <BarChart
              data={chartData}
              width={Math.max(chartData.length * 88, 720)}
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
                  tickFormatter={(value) => chartCurrency(value)}
                  tickLine={false}
                  axisLine={false}
                  width={82}
                  tick={{ fill: "#82909d", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    currency(value),
                    ({
                      employee: "Employee",
                      employer: "Employer",
                      pension: "Pension",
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
                      employee: "Employee",
                      employer: "Employer",
                      pension: "Pension",
                    })[value]
                  }
                />
                <Bar
                  dataKey="employee"
                  name="employee"
                  stackId="contributions"
                  fill="#593285"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="employer"
                  name="employer"
                  stackId="contributions"
                  fill="#10a7a0"
                />
                <Bar
                  dataKey="pension"
                  name="pension"
                  stackId="contributions"
                  fill="#f2a541"
                  radius={[4, 4, 0, 0]}
                />
            </BarChart>
          </div>
        ) : (
          <div className="empty-state">
            <span>No contribution data to chart yet</span>
            <p>Upload an EPF passbook to see monthly trends.</p>
          </div>
        )}
      </article>

      <article className="panel epf-chart-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">MONTHLY MIX & TREND</span>
            <h3>Contribution bars and total trend</h3>
            <p>
              Stacked bars compare employee, employer, and pension amounts;
              the line shows the total contribution for each saved month.
            </p>
          </div>
          <span className="heading-icon">
            <ChartNoAxesCombined size={19} aria-hidden="true" />
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Preparing contribution chart...</div>
        ) : chartData.length ? (
          <div className="epf-chart">
            <ComposedChart
              data={chartData}
              width={Math.max(chartData.length * 88, 720)}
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
                tickFormatter={(value) => chartCurrency(value)}
                tickLine={false}
                axisLine={false}
                width={82}
                tick={{ fill: "#82909d", fontSize: 10 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  currency(value),
                  ({
                    employee: "Employee",
                    employer: "Employer",
                    pension: "Pension",
                    totalContributions: "Total contributions",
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
                    employee: "Employee",
                    employer: "Employer",
                    pension: "Pension",
                    totalContributions: "Total contributions",
                  })[value]
                }
              />
              <Bar
                dataKey="employee"
                name="employee"
                stackId="monthly"
                fill="#593285"
              />
              <Bar
                dataKey="employer"
                name="employer"
                stackId="monthly"
                fill="#10a7a0"
              />
              <Bar
                dataKey="pension"
                name="pension"
                stackId="monthly"
                fill="#f2a541"
              />
              <Line
                type="monotone"
                dataKey="totalContributions"
                name="totalContributions"
                stroke="#d45572"
                strokeWidth={3}
                dot={{ r: 4, fill: "#d45572" }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </div>
        ) : (
          <div className="empty-state">
            <span>No contribution data to chart yet</span>
            <p>Upload an EPF passbook to see monthly contribution trends.</p>
          </div>
        )}
      </article>

      <article className="panel epf-chart-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">CONTRIBUTION OVERVIEW</span>
            <h3>Contribution area and line graph</h3>
            <p>
              Shaded area shows total monthly contributions; lines compare
              employee and employer amounts across all years.
            </p>
          </div>
          <span className="heading-icon">
            <ChartNoAxesCombined size={19} aria-hidden="true" />
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Preparing contribution overview...</div>
        ) : chartData.length ? (
          <div className="epf-chart">
            <AreaChart
              data={chartData}
              width={Math.max(chartData.length * 88, 720)}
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
                tickFormatter={(value) => chartCurrency(value)}
                tickLine={false}
                axisLine={false}
                width={82}
                tick={{ fill: "#82909d", fontSize: 10 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  currency(value),
                  ({
                    totalContributions: "Total contributions",
                    employee: "Employee",
                    employer: "Employer",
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
                    totalContributions: "Total contributions",
                    employee: "Employee",
                    employer: "Employer",
                  })[value]
                }
              />
              <Area
                type="monotone"
                dataKey="totalContributions"
                name="totalContributions"
                stroke="#8f73b5"
                strokeWidth={2}
                fill="#8f73b5"
                fillOpacity={0.2}
              />
              <Line
                type="monotone"
                dataKey="employee"
                name="employee"
                stroke="#593285"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="employer"
                name="employer"
                stroke="#10a7a0"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </div>
        ) : (
          <div className="empty-state">
            <span>No contribution data to chart yet</span>
            <p>Upload an EPF passbook to see contribution trends.</p>
          </div>
        )}
      </article>

      <article className="panel epf-chart-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">WAGE TREND</span>
            <h3>Monthly EPF and EPS wages</h3>
            <p>
              Wage amounts by passbook wage month for every saved year.
            </p>
          </div>
          <span className="heading-icon">
            <ChartNoAxesCombined size={19} aria-hidden="true" />
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Preparing wage chart...</div>
        ) : chartData.length ? (
          <div className="epf-chart">
            <LineChart
              data={chartData}
              width={Math.max(chartData.length * 88, 720)}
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
                tickFormatter={(value) => chartCurrency(value)}
                tickLine={false}
                axisLine={false}
                width={82}
                tick={{ fill: "#82909d", fontSize: 10 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  currency(value),
                  name === "epfWages" ? "EPF wages" : "EPS wages",
                ]}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #e8edf2",
                  fontSize: 12,
                }}
              />
              <Legend
                formatter={(value) =>
                  value === "epfWages" ? "EPF wages" : "EPS wages"
                }
              />
              <Line
                type="monotone"
                dataKey="epfWages"
                name="epfWages"
                stroke="#593285"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="epsWages"
                name="epsWages"
                stroke="#10a7a0"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </div>
        ) : (
          <div className="empty-state">
            <span>No wage data to chart yet</span>
            <p>Upload an EPF passbook to see monthly wage trends.</p>
          </div>
        )}
      </article>

      <article className="panel epf-chart-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">CONTRIBUTION BREAKDOWN</span>
            <h3>EPF contribution treemap</h3>
            <p>
              Compare net employee, employer, and pension contributions by
              year. Larger blocks represent higher contribution amounts.
            </p>
          </div>
          <span className="heading-icon">
            <ChartNoAxesCombined size={19} aria-hidden="true" />
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Preparing contribution treemap...</div>
        ) : treemapData.length ? (
          <div className="epf-treemap">
            <ResponsiveContainer width="100%" height={340}>
              <Treemap
                data={treemapData}
                dataKey="value"
                nameKey="name"
                stroke="#fff"
                aspectRatio={4 / 3}
                content={<TreemapTile />}
              >
                <Tooltip
                  formatter={(value) => [currency(value), "Net contribution"]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e8edf2",
                    fontSize: 12,
                  }}
                />
              </Treemap>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">
            <span>No positive net contribution totals to show</span>
            <p>Import passbook entries to build the contribution treemap.</p>
          </div>
        )}
      </article>

      <article className="panel epf-history-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">PASSBOOK ENTRIES</span>
            <h3>Contribution history</h3>
            <p>Amounts are shown as imported from your passbook.</p>
          </div>
          <Link className="primary-button epf-upload-link" to="/input-data/upload-epf-passbook">
            <Upload size={16} aria-hidden="true" />
            Upload passbook
          </Link>
        </div>

        {loading ? (
          <div className="loading-state">Loading EPF contribution history...</div>
        ) : contributions.length ? (
          <div className="table-wrapper">
            <table className="epf-contribution-table">
              <thead>
                <tr>
                  <th>Transaction date</th>
                  <th>Wage month</th>
                  <th>Type</th>
                  <th>Particulars</th>
                  {amountColumns.map(([label]) => (
                    <th className="text-right" key={label}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contributions.map((row) => (
                  <tr key={row.id}>
                    <td>{formatDate(row.transaction_date)}</td>
                    <td>{row.wage_month || "—"}</td>
                    <td>
                      <span className={`type-pill ${row.transaction_type.toLowerCase()}`}>
                        {row.transaction_type}
                      </span>
                    </td>
                    <td className="epf-particulars">
                      {row.particulars || "—"}
                    </td>
                    {amountColumns.map(([label, field]) => (
                      <td className="text-right" key={label}>
                        {currency(row[field])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mutual-funds-empty">
            <FileText size={28} aria-hidden="true" />
            <strong>No EPF rows uploaded yet</strong>
            <p>Upload an EPF passbook to begin your contribution history.</p>
            <Link to="/input-data/upload-epf-passbook">
              Upload EPF passbook
            </Link>
          </div>
        )}
      </article>
    </>
  );
}

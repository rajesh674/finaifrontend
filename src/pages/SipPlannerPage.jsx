import { useState } from "react";
import {
  CalendarDays,
  CircleAlert,
  Calculator,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function localDateValue() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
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

function ordinal(day) {
      const suffix =
        day % 100 >= 11 && day % 100 <= 13
          ? "th"
          : day % 10 === 1
            ? "st"
            : day % 10 === 2
              ? "nd"
              : day % 10 === 3
                ? "rd"
                : "th";
      return `${day}${suffix}`;
}

const initialForm = () => ({
  label: "",
  amount: "",
  startDate: localDateValue(),
  debitDay: "5",
  installments: "12",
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

export default function SipPlannerPage() {
  const [form, setForm] = useState(initialForm);
  const [plans, setPlans] = useState([]);
  const monthlyTotal = plans.reduce((total, plan) => total + plan.amount, 0);
  const fixedTermTotal = plans.reduce(
    (total, plan) =>
      plan.installments === null
        ? total
        : total + plan.amount * plan.installments,
    0,
  );
  const ongoingPlans = plans.filter((plan) => plan.installments === null).length;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function addPlan(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.label.trim() || !Number.isFinite(amount) || amount <= 0) return;

    setPlans((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        label: form.label.trim(),
        amount,
        startDate: form.startDate,
        debitDay: Number(form.debitDay),
        installments:
          form.installments === "ongoing" ? null : Number(form.installments),
      },
    ]);
    setForm(initialForm());
  }

  function removePlan(id) {
    setPlans((current) => current.filter((plan) => plan.id !== id));
  }

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">INVEST · PLANNING</span>
        <h2>SIP Planner</h2>
        <p>
          Sketch out a monthly mutual fund investment schedule and estimate
          contributions without placing an order.
        </p>
      </section>

      <div className="mutual-fund-note sip-planner-disclaimer" role="note">
        <CircleAlert size={17} aria-hidden="true" />
        <span>
          Planning only—not a SIP mandate. This page does not connect to Setu,
          authorize a bank debit, open a UPI app, place an investment order, or
          store bank details. Plans are kept in page memory and clear when you
          leave or refresh.
        </span>
      </div>

      <section className="wealth-summary-grid sip-planner-summary" aria-label="SIP plan totals">
        <SummaryCard
          icon={Wallet}
          label="Monthly planned amount"
          value={money(monthlyTotal)}
          detail="Sum of plans in this page session"
          tone="purple"
        />
        <SummaryCard
          icon={Calculator}
          label="Fixed-term contributions"
          value={money(fixedTermTotal)}
          detail="Amount × installments; no return assumed"
          tone="blue"
        />
        <SummaryCard
          icon={CalendarDays}
          label="Plans"
          value={plans.length}
          detail={`${ongoingPlans} ongoing · session only`}
          tone="teal"
        />
      </section>

      <section className="sip-planner-layout">
        <article className="panel sip-planner-form-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">PLANNING INPUT</span>
              <h3>Add a SIP plan</h3>
              <p>Enter an amount and schedule for your own planning.</p>
            </div>
            <span className="heading-icon">
              <Plus size={19} aria-hidden="true" />
            </span>
          </div>
          <form className="mutual-fund-form" onSubmit={addPlan}>
            <label>
              Fund or plan label
              <input
                type="text"
                name="label"
                value={form.label}
                onChange={updateField}
                maxLength={120}
                placeholder="e.g. Long-term equity plan"
                required
              />
            </label>
            <label>
              Monthly amount (INR)
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={updateField}
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="e.g. 5000"
                required
              />
            </label>
            <div className="form-row">
              <label>
                Start date
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={updateField}
                  required
                />
              </label>
              <label>
                Preferred debit day
                <select
                  name="debitDay"
                  value={form.debitDay}
                  onChange={updateField}
                >
                  {Array.from({ length: 28 }, (_, index) => index + 1).map(
                    (day) => (
                      <option key={day} value={day}>
                        {ordinal(day)} of month
                      </option>
                    ),
                  )}
                </select>
              </label>
            </div>
            <label>
              Plan duration
              <select
                name="installments"
                value={form.installments}
                onChange={updateField}
              >
                <option value="3">3 months</option>
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months</option>
                <option value="60">60 months</option>
                <option value="ongoing">Ongoing · no end date</option>
              </select>
            </label>
            <button type="submit" className="primary-button">
              <Plus size={15} aria-hidden="true" />
              Add planning entry
            </button>
          </form>
        </article>

        <article className="panel sip-planner-list-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">CURRENT SESSION</span>
              <h3>Your SIP plans</h3>
              <p>
                {plans.length
                  ? `${plans.length} planning ${
                      plans.length === 1 ? "entry" : "entries"
                    } · not authorized`
                  : "Plan entries will appear here; none are saved to your account."}
              </p>
            </div>
          </div>
          {plans.length ? (
            <div className="sip-plan-list">
              {plans.map((plan) => (
                <article className="sip-plan-card" key={plan.id}>
                  <div className="sip-plan-card-main">
                    <span className="sip-plan-icon">
                      <CalendarDays size={18} aria-hidden="true" />
                    </span>
                    <div className="sip-plan-info">
                      <strong>{plan.label}</strong>
                      <span>
                        {money(plan.amount)} monthly · starts {formatDate(plan.startDate)}
                      </span>
                      <span>
                        Preferred day {plan.debitDay} ·{" "}
                        {plan.installments === null
                          ? "ongoing"
                          : `${plan.installments} installments`}
                      </span>
                    </div>
                    <strong className="sip-plan-total">
                      {plan.installments === null
                        ? "Ongoing"
                        : money(plan.amount * plan.installments)}
                    </strong>
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => removePlan(plan.id)}
                      aria-label={`Remove ${plan.label} planning entry`}
                      title="Remove plan"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <span className="sip-plan-status">Planning only · no mandate</span>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state sip-planner-empty">
              <Calculator size={27} aria-hidden="true" />
              <strong>No SIP plans in this session</strong>
              <p>
                Add an amount and schedule to estimate planned contributions.
                Investment returns are not projected.
              </p>
            </div>
          )}
        </article>
      </section>
    </>
  );
}

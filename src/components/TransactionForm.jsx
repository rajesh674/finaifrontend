import { useState } from "react";
import { Plus, RefreshCw } from "lucide-react";

export default function TransactionForm({ onSubmit, saving }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (!description.trim() || Number(amount) <= 0) {
      setValidationError("Enter a valid description and amount.");
      return;
    }

    setValidationError("");
    const saved = await onSubmit({
      date,
      description: description.trim(),
      amount: Number(amount),
      type,
    });

    if (saved) {
      setDescription("");
      setAmount("");
    }
  }

  return (
    <article className="panel add-panel" id="add-transaction">
      <div className="section-heading">
        <div>
          <span className="section-label">RECORD ACTIVITY</span>
          <h3>Add transaction</h3>
          <p>Keep your financial records up to date.</p>
        </div>
        <span className="heading-icon add-icon">
          <Plus size={20} />
        </span>
      </div>

      <form onSubmit={handleSubmit} className="transaction-form">
        <label>
          Description
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="e.g. Grocery shopping"
            maxLength={200}
            required
          />
        </label>

        <label>
          Amount (₹)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Enter amount"
            required
          />
        </label>

        <div className="form-row">
          <label>
            Transaction type
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
        </div>

        {validationError && (
          <div className="form-error" role="alert">
            {validationError}
          </div>
        )}
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? (
            <RefreshCw size={17} className="spin" />
          ) : (
            <Plus size={17} />
          )}
          {saving ? "Saving..." : "Save transaction"}
        </button>
      </form>
    </article>
  );
}

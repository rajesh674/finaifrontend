import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  CreditCard,
  Landmark,
  LockKeyhole,
  ShoppingCart,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  sampleBondProducts,
  sampleStockProducts,
} from "../data/investmentExamples";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const steps = ["Orders", "Place Order", "Payment Gateway"];

function StepIndicator({ currentStep }) {
  return (
    <ol className="place-order-steps" aria-label="Order steps">
      {steps.map((label, index) => {
        const stepNumber = index + 1;
        const complete = currentStep > stepNumber;
        return (
          <li
            className={[
              "place-order-step",
              currentStep === stepNumber ? "active" : "",
              complete ? "complete" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            key={label}
            aria-current={currentStep === stepNumber ? "step" : undefined}
          >
            <span className="place-order-step-number">
              {complete ? <Check size={14} aria-hidden="true" /> : stepNumber}
            </span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function PlaceOrderPage() {
  const [step, setStep] = useState(1);
  const [productType, setProductType] = useState("stocks");
  const [productKey, setProductKey] = useState(sampleStockProducts[0].symbol);
  const [quantity, setQuantity] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [paymentComplete, setPaymentComplete] = useState(false);
  const products =
    productType === "stocks" ? sampleStockProducts : sampleBondProducts;
  const selectedProduct =
    products.find((product) =>
      productType === "stocks"
        ? product.symbol === productKey
        : product.name === productKey,
    ) || products[0];
  const quantityValue = Number(quantity);
  const quantityIsValid =
    Number.isSafeInteger(quantityValue) && quantityValue > 0;
  const estimatedAmount =
    productType === "stocks"
      ? quantityValue * selectedProduct.marketPrice
      : quantityValue;
  const annualCoupon =
    productType === "bonds"
      ? (estimatedAmount * selectedProduct.coupon) / 100
      : null;

  function changeProductType(event) {
    const nextType = event.target.value;
    setProductType(nextType);
    setProductKey(
      nextType === "stocks"
        ? sampleStockProducts[0].symbol
        : sampleBondProducts[0].name,
    );
    setQuantity(nextType === "stocks" ? "1" : "10000");
  }

  function continueToOrder(event) {
    event.preventDefault();
    if (!quantityIsValid || !Number.isFinite(estimatedAmount)) return;
    setStep(2);
  }

  function restartFlow() {
    setStep(1);
    setPaymentComplete(false);
  }

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">INVEST · ORDER FLOW DEMO</span>
        <h2>Place Order</h2>
        <p>
          Follow the sample flow from product selection to a simulated payment
          screen. No real order or payment is made.
        </p>
      </section>

      <div className="mutual-fund-note place-order-disclaimer" role="note">
        <AlertCircle size={17} aria-hidden="true" />
        <span>
          Demo only. Products and prices are fictional examples. FinAI is not
          connected to a broker or payment gateway here. Do not enter bank,
          UPI, card, or other payment credentials; this flow never requests or
          processes them.
        </span>
      </div>

      <StepIndicator currentStep={step} />

      {step === 1 && (
        <section className="place-order-layout">
          <article className="panel place-order-form-panel">
            <div className="section-heading">
              <div>
                <span className="section-label">STEP 1 · ORDERS</span>
                <h3>Choose a sample product</h3>
                <p>Select an example stock or bond to preview.</p>
              </div>
              <span className="heading-icon">
                <ShoppingCart size={19} aria-hidden="true" />
              </span>
            </div>

            <form className="place-order-form" onSubmit={continueToOrder}>
              <label className={paymentMethod === "upi" ? "selected" : ""}>
                Product type
                <select value={productType} onChange={changeProductType}>
                  <option value="stocks">Stocks</option>
                  <option value="bonds">Bonds</option>
                </select>
              </label>

              <label className={paymentMethod === "card" ? "selected" : ""}>
                Example product
                <select
                  value={
                    productType === "stocks"
                      ? selectedProduct.symbol
                      : selectedProduct.name
                  }
                  onChange={(event) => setProductKey(event.target.value)}
                >
                  {products.map((product) => {
                    const key =
                      productType === "stocks" ? product.symbol : product.name;
                    return (
                      <option key={key} value={key}>
                        {productType === "stocks"
                          ? `${product.name} (${product.symbol})`
                          : product.name}
                      </option>
                    );
                  })}
                </select>
              </label>

              {productType === "stocks" ? (
                <>
                  <label className={paymentMethod === "netbanking" ? "selected" : ""}>
                    Quantity (shares)
                    <input
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={quantity}
                      onChange={(event) => setQuantity(event.target.value)}
                      required
                    />
                  </label>
                  <div className="place-order-reference">
                    <span>Sample reference price</span>
                    <strong>
                      {money(selectedProduct.marketPrice)} per share
                    </strong>
                  </div>
                </>
              ) : (
                <>
                  <label>
                    Sample principal amount (INR)
                    <input
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={quantity}
                      onChange={(event) => setQuantity(event.target.value)}
                      required
                    />
                  </label>
                  <div className="place-order-reference">
                    <span>Sample coupon rate</span>
                    <strong>{selectedProduct.coupon.toFixed(2)}%</strong>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="primary-button"
                disabled={!quantityIsValid}
              >
                Continue to place order
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>

            <div className="place-order-related-links">
              <Link to="/analyze/stocks">
                Browse stock examples <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link to="/analyze/bonds">
                Browse bond examples <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="panel place-order-result-panel">
            <div className="section-heading">
              <div>
                <span className="section-label">SAMPLE ORDER ESTIMATE</span>
                <h3>Estimated amount</h3>
                <p>Calculated from fictional sample product data.</p>
              </div>
              <span className="heading-icon">
                {productType === "stocks" ? (
                  <Wallet size={19} aria-hidden="true" />
                ) : (
                  <Landmark size={19} aria-hidden="true" />
                )}
              </span>
            </div>
            <div className="place-order-live-estimate">
              <span>{selectedProduct.name}</span>
              <strong>
                {Number.isFinite(estimatedAmount) ? money(estimatedAmount) : "—"}
              </strong>
              {annualCoupon !== null && Number.isFinite(annualCoupon) && (
                <small>
                  Approx. annual sample coupon: {money(annualCoupon)}
                </small>
              )}
            </div>
            <p className="place-order-quiet-note">
              Estimate excludes real-world price movement, fees, taxes,
              settlement, and product availability.
            </p>
          </article>
        </section>
      )}

      {step === 2 && (
        <section className="panel place-order-review-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">STEP 2 · PLACE ORDER</span>
              <h3>Review your sample order</h3>
              <p>Confirm the example details before viewing the demo gateway.</p>
            </div>
            <span className="heading-icon">
              <ShoppingCart size={19} aria-hidden="true" />
            </span>
          </div>
          <div className="place-order-preview">
            <span className="place-order-status">Preview only · Not submitted</span>
            <h4>{selectedProduct.name}</h4>
            <dl>
              <div>
                <dt>Product type</dt>
                <dd>{productType === "stocks" ? "Stock" : "Bond"}</dd>
              </div>
              <div>
                <dt>{productType === "stocks" ? "Shares" : "Sample principal"}</dt>
                <dd>
                  {productType === "stocks"
                    ? quantityValue.toLocaleString("en-IN")
                    : money(quantityValue)}
                </dd>
              </div>
              {productType === "stocks" && (
                <div>
                  <dt>Sample price per share</dt>
                  <dd>{money(selectedProduct.marketPrice)}</dd>
                </div>
              )}
              <div>
                <dt>Estimated amount</dt>
                <dd>{money(estimatedAmount)}</dd>
              </div>
              {annualCoupon !== null && (
                <div>
                  <dt>Estimated annual coupon</dt>
                  <dd>{money(annualCoupon)}</dd>
                </div>
              )}
              <div>
                <dt>Order status</dt>
                <dd>Not placed</dd>
              </div>
            </dl>
          </div>
          <p className="place-order-quiet-note">
            Continuing opens a simulated payment screen only. It will not
            submit a trade or reserve the sample product.
          </p>
          <div className="place-order-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setStep(1)}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to orders
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={() => setStep(3)}
            >
              Continue to payment gateway
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="panel place-order-payment-panel">
          {paymentComplete ? (
            <div className="place-order-payment-complete" role="status">
              <span className="place-order-complete-icon">
                <CircleCheck size={28} aria-hidden="true" />
              </span>
              <span className="section-label">DEMO FLOW COMPLETE</span>
              <h3>No payment was processed</h3>
              <p>
                This was a payment-gateway demonstration only. No money was
                charged, no payment credentials were collected, and no stock
                or bond order was submitted.
              </p>
              <button
                type="button"
                className="primary-button"
                onClick={restartFlow}
              >
                Start another preview
              </button>
            </div>
          ) : (
            <>
              <div className="section-heading">
                <div>
                  <span className="section-label">STEP 3 · PAYMENT GATEWAY</span>
                  <h3>Simulated checkout</h3>
                  <p>
                    Example payment-method selection. No gateway is connected.
                  </p>
                </div>
                <span className="heading-icon">
                  <LockKeyhole size={19} aria-hidden="true" />
                </span>
              </div>
              <div className="place-order-checkout-summary">
                <span>{selectedProduct.name}</span>
                <strong>{money(estimatedAmount)}</strong>
                <small>Demo total · no charge</small>
              </div>
              <fieldset className="place-order-payment-methods">
                <legend>Choose a simulated payment method</legend>
                <label>
                  <input
                    type="radio"
                    name="payment-method"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={() => setPaymentMethod("upi")}
                  />
                  <Wallet size={18} aria-hidden="true" />
                  UPI · demo
                </label>
                <label>
                  <input
                    type="radio"
                    name="payment-method"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={() => setPaymentMethod("card")}
                  />
                  <CreditCard size={18} aria-hidden="true" />
                  Card · demo
                </label>
                <label>
                  <input
                    type="radio"
                    name="payment-method"
                    value="netbanking"
                    checked={paymentMethod === "netbanking"}
                    onChange={() => setPaymentMethod("netbanking")}
                  />
                  <Landmark size={18} aria-hidden="true" />
                  Net banking · demo
                </label>
              </fieldset>
              <div className="mutual-fund-note place-order-disclaimer" role="note">
                <AlertCircle size={17} aria-hidden="true" />
                <span>
                  Never enter real payment details here. The button below only
                  demonstrates the flow and does not connect to Razorpay, Setu,
                  a bank, or any payment service.
                </span>
              </div>
              <div className="place-order-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Back to order review
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setPaymentComplete(true)}
                >
                  Simulate demo payment
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}

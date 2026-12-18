import {
  ArrowLeft,
  ArrowRight,
  Leaf,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearImpactCart,
  removeImpactTheme,
} from "../store/impactCartSlice";

export default function ImpactCartPage() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.impactCart);

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">INVEST · YOUR SHORTLIST</span>
        <h2>Your Cart</h2>
        <p>Review impact themes you have saved to consider later.</p>
      </section>

      <div className="mutual-fund-note impact-disclaimer" role="note">
        <Leaf size={17} aria-hidden="true" />
        <span>
          These saved impact themes are educational examples, not stocks,
          bonds, funds, or investable products. This shortlist cannot be
          checked out and does not place orders, reserve investments, or
          represent a recommendation.
        </span>
      </div>

      <div className="impact-cart-order-link">
        <span>
          Looking to review a sample stock or bond order? That preview is
          separate and still does not submit a trade.
        </span>
        <Link className="records-link" to="/invest/place-order">
          Open Place Order preview
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <section className="panel impact-cart-panel">
        <div className="section-heading">
          <div>
            <span className="section-label">SAVED IDEAS</span>
            <h3>{items.length} {items.length === 1 ? "theme" : "themes"}</h3>
            <p>This shortlist stays in app memory until sign-out or reload.</p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              className="impact-clear-button"
              onClick={() => dispatch(clearImpactCart())}
            >
              <Trash2 size={15} aria-hidden="true" />
              Clear shortlist
            </button>
          )}
        </div>

        {items.length ? (
          <div className="impact-cart-list">
            {items.map((item) => (
              <article className="impact-cart-item" key={item.id}>
                <span
                  className="impact-theme-icon"
                  style={{
                    color: item.color,
                    backgroundColor: `${item.color}18`,
                  }}
                >
                  <Leaf size={20} aria-hidden="true" />
                </span>
                <div className="impact-cart-item-info">
                  <strong>{item.name}</strong>
                  <span>{item.category} · {item.sdg}</span>
                </div>
                <span className="impact-cart-saved">Saved theme</span>
                <button
                  type="button"
                  className="impact-remove-button"
                  aria-label={`Remove ${item.name} from shortlist`}
                  onClick={() => dispatch(removeImpactTheme(item.id))}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state impact-cart-empty">
            <span><ShoppingCart size={23} aria-hidden="true" /></span>
            <h3>Your shortlist is empty</h3>
            <p>Explore example impact themes and save any you want to review.</p>
            <Link className="primary-button impact-browse-button" to="/invest/impact-investing">
              <ArrowLeft size={15} aria-hidden="true" />
              Explore impact themes
            </Link>
          </div>
        )}
      </section>

      {items.length > 0 && (
        <div className="impact-cart-footer">
          <Link className="records-link" to="/invest/impact-investing">
            <ArrowLeft size={14} aria-hidden="true" />
            Continue exploring themes
          </Link>
        </div>
      )}
    </>
  );
}

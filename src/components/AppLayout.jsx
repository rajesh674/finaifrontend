import { useEffect, useState } from "react";
import {
  ChevronDown,
  Plus,
  PiggyBank,
  Receipt,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, logOut } from "../store/authSlice";
import { getNavigationPages, sidebarNavigation } from "../navigation";

const pageDetails = {
  "/": { name: "Dashboard", title: "Financial overview" },
  "/transactions": { name: "Transactions", title: "Your transactions" },
  "/assistant": { name: "AI Assistant", title: "Your finance assistant" },
  "/analyze/mutual-funds": {
    name: "Mutual Funds",
    title: "Portfolio insight",
  },
};

function containsRoute(item, pathname) {
  return item.to === pathname || item.children?.some((child) =>
    containsRoute(child, pathname),
  );
}

function SidebarItem({ item, depth = 0, pathname }) {
  const isCurrentSection = containsRoute(item, pathname);
  const [expanded, setExpanded] = useState(
    item.label === "Analyze" || isCurrentSection,
  );
  const Icon = item.icon;

  useEffect(() => {
    if (isCurrentSection) setExpanded(true);
  }, [isCurrentSection]);

  if (item.children) {
    return (
      <div className={`sidebar-group depth-${depth}`}>
        <button
          type="button"
          className="sidebar-group-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((isExpanded) => !isExpanded)}
        >
          {Icon && <Icon size={20} aria-hidden="true" />}
          <span>{item.label}</span>
          <ChevronDown
            className={`sidebar-chevron${expanded ? " expanded" : ""}`}
            size={15}
            aria-hidden="true"
          />
        </button>
        {expanded && (
          <div className="sidebar-group-items">
            {item.children.map((child) => (
              <SidebarItem
                key={child.to || child.label}
                item={child}
                depth={depth + 1}
                pathname={pathname}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `nav-link depth-${depth}${isActive ? " active" : ""}`
      }
    >
      {Icon ? (
        <Icon size={depth ? 17 : 20} aria-hidden="true" />
      ) : (
        <span className="sidebar-nav-dot" aria-hidden="true" />
      )}
      <span>{item.label}</span>
    </NavLink>
  );
}

export default function AppLayout({
  children,
  error,
  onDismissError,
  onRefresh,
}) {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const {
    user,
    submitting: authSubmitting,
    error: authError,
  } = useSelector((state) => state.auth);
  const navigationPage = getNavigationPages().find(
    (item) => item.to === pathname,
  );
  const page =
    pageDetails[pathname] ||
    (navigationPage
      ? { name: navigationPage.label, title: navigationPage.label }
      : pageDetails["/"]);

  async function handleLogout() {
    try {
      await dispatch(logOut()).unwrap();
    } catch {
      // Keep the user signed in when the server could not clear the session.
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link className="sidebar-brand" to="/">
          <div className="brand-logo">F</div>
          <div>
            <h2>FinAI</h2>
            <span>Finance intelligence</span>
          </div>
        </Link>

        <nav className="sidebar-navigation" aria-label="Primary navigation">
          <div className="sidebar-label">WORKSPACE</div>
          {sidebarNavigation.map((item) => (
            <SidebarItem
              key={item.to || item.label}
              item={item}
              pathname={pathname}
            />
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <div className="security-icon">
              <PiggyBank size={19} />
            </div>
            <strong>Your finances, simplified</strong>
            <p>Understand your money with clear insights.</p>
          </div>
          <span className="sidebar-footer">FinAI · Personal workspace</span>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / {page.name}</span>
            <h1>{page.title}</h1>
          </div>

          <div className="topbar-right">
            <span className="connection-status">
              <i />
              Backend workspace
            </span>
            <button
              className="refresh-button"
              onClick={onRefresh}
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={17} />
            </button>
            <Link className="quick-add-button" to="/transactions">
              <Plus size={16} />
              <span>Add transaction</span>
            </Link>
            <div className="profile-email" title={user?.email}>
              {user?.email}
            </div>
            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              disabled={authSubmitting}
            >
              {authSubmitting ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </header>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {[
            { to: "/", label: "Dashboard", icon: sidebarNavigation[0].icon, end: true },
            { to: "/history", label: "History", icon: sidebarNavigation[1].icon },
            { to: "/transactions", label: "Transactions", icon: Receipt },
            { to: "/assistant", label: "AI Assistant", icon: Sparkles },
          ].map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
          <details
            className="mobile-more-navigation"
            open={pathname.startsWith("/reports/")}
          >
            <summary>More</summary>
            <div className="mobile-more-menu">
              {sidebarNavigation.slice(1, -1).filter((item) => item.to !== "/history").map((item) => (
                <SidebarItem
                  key={item.label}
                  item={item}
                  pathname={pathname}
                />
              ))}
            </div>
          </details>
        </nav>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button onClick={onDismissError}>Dismiss</button>
          </div>
        )}
        {authError && (
          <div className="error-banner" role="alert">
            <span>{authError}</span>
            <button onClick={() => dispatch(clearAuthError())}>Dismiss</button>
          </div>
        )}

        {children || <Outlet />}
        <footer className="app-footer">
          <span>© {new Date().getFullYear()} FinAI</span>
          <span>
            Personal finance intelligence · Keep your financial data private.
          </span>
        </footer>
      </div>
    </main>
  );
}

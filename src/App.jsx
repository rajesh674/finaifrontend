import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import AssistantPage from "./pages/AssistantPage";
import AuthPage from "./pages/AuthPage";
import BalanceSheetPage from "./pages/BalanceSheetPage";
import AlpysOpinionPage from "./pages/AlpysOpinionPage";
import BondsPage from "./pages/BondsPage";
import ChatHistoryPage from "./pages/ChatHistoryPage";
import BondCashflowsPage from "./pages/BondCashflowsPage";
import CapitalGainsStatementPage from "./pages/CapitalGainsStatementPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import DashboardPage from "./pages/DashboardPage";
import EPFPassbookPage from "./pages/EPFPassbookPage";
import FinancialHistoryPage from "./pages/FinancialHistoryPage";
import HoldingStatementPage from "./pages/HoldingStatementPage";
import ImpactCartPage from "./pages/ImpactCartPage";
import ImpactInvestingPage from "./pages/ImpactInvestingPage";
import PlaceOrderPage from "./pages/PlaceOrderPage";
import MutualFundsPage from "./pages/MutualFundsPage";
import NSDLECASPage from "./pages/NSDLECASPage";
import OverallPortfolioPage from "./pages/OverallPortfolioPage";
import ProfitLossStatementPage from "./pages/ProfitLossStatementPage";
import StocksPage from "./pages/StocksPage";
import SensitivityAnalysisPage from "./pages/SensitivityAnalysisPage";
import SipPlannerPage from "./pages/SipPlannerPage";
import TransactionsPage from "./pages/TransactionsPage";
import TransactionStatementPage from "./pages/TransactionStatementPage";
import TaxWealthStatementPage from "./pages/TaxWealthStatementPage";
import UploadEPFPassbookPage from "./pages/UploadEPFPassbookPage";
import UploadInvestmentsPage from "./pages/UploadInvestmentsPage";
import ViewUploadsPage from "./pages/ViewUploadsPage";
import WealthReportPage from "./pages/WealthReportPage";
import { useFinanceChat } from "./hooks/useFinanceChat";
import { useFinanceData } from "./hooks/useFinanceData";
import { getNavigationPages } from "./navigation";
import { checkAuth } from "./store/authSlice";
import "./App.css";

export default function App() {
  const dispatch = useDispatch();
  const { user, checked } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (!checked) {
    return <div className="auth-loading">Loading your workspace...</div>;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return <AuthenticatedApp />;
}

function AuthenticatedApp() {
  const finance = useFinanceData();
  const assistant = useFinanceChat(finance.setError);

  return (
    <AppLayout
      error={finance.error}
      onDismissError={() => finance.setError("")}
      onRefresh={finance.loadData}
    >
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              {...finance}
            />
          }
        />
        <Route
          path="/transactions"
          element={<TransactionsPage {...finance} />}
        />
        <Route
          path="/history"
          element={<FinancialHistoryPage {...finance} />}
        />
        <Route
          path="/assistant"
          element={<AssistantPage {...assistant} />}
        />
        <Route path="/chat-history" element={<ChatHistoryPage />} />
        <Route
          path="/analyze/alpys-opinion"
          element={<AlpysOpinionPage {...finance} />}
        />
        <Route
          path="/explore/sensitivity-analysis"
          element={<SensitivityAnalysisPage {...finance} />}
        />
        <Route
          path="/analyze/mutual-funds"
          element={<MutualFundsPage />}
        />
        <Route path="/analyze/overall" element={<OverallPortfolioPage />} />
        <Route path="/invest/impact-investing" element={<ImpactInvestingPage />} />
        <Route path="/invest/cart" element={<ImpactCartPage />} />
        <Route path="/invest/sip-planner" element={<SipPlannerPage />} />
        <Route path="/invest/place-order" element={<PlaceOrderPage />} />
        <Route path="/analyze/bonds" element={<BondsPage />} />
        <Route path="/analyze/stocks" element={<StocksPage />} />
        <Route
          path="/analyze/bond-cashflows"
          element={<BondCashflowsPage />}
        />
        <Route
          path="/reports/capital-gains-statement"
          element={<CapitalGainsStatementPage />}
        />
        <Route
          path="/reports/profit-loss-statement"
          element={<ProfitLossStatementPage />}
        />
        <Route
          path="/input-data/upload-investments"
          element={<UploadInvestmentsPage />}
        />
        <Route
          path="/input-data/upload-epf-passbook"
          element={<UploadEPFPassbookPage />}
        />
        <Route
          path="/input-data/view-uploads"
          element={<ViewUploadsPage {...finance} />}
        />
        <Route
          path="/reports/epf-passbook"
          element={<EPFPassbookPage />}
        />
        <Route
          path="/reports/holding-statement"
          element={<HoldingStatementPage />}
        />
        <Route
          path="/reports/transaction-statement"
          element={<TransactionStatementPage {...finance} />}
        />
        <Route
          path="/reports/balance-sheet"
          element={<BalanceSheetPage />}
        />
        <Route
          path="/reports/wealth-report"
          element={<WealthReportPage />}
        />
        <Route
          path="/reports/tax-wealth-statement"
          element={<TaxWealthStatementPage />}
        />
        <Route path="/reports/nsdl-ecas" element={<NSDLECASPage />} />
        {getNavigationPages()
          .filter(
            ({ to }) =>
              to !== "/analyze/mutual-funds" &&
              to !== "/history" &&
              to !== "/chat-history" &&
              to !== "/explore/sensitivity-analysis" &&
              to !== "/analyze/alpys-opinion" &&
              to !== "/analyze/overall" &&
              to !== "/invest/impact-investing" &&
              to !== "/invest/cart" &&
              to !== "/invest/sip-planner" &&
              to !== "/invest/place-order" &&
              to !== "/analyze/bonds" &&
              to !== "/analyze/stocks" &&
              to !== "/analyze/bond-cashflows" &&
              to !== "/reports/capital-gains-statement" &&
              to !== "/reports/profit-loss-statement" &&
              to !== "/input-data/upload-investments" &&
              to !== "/input-data/upload-epf-passbook" &&
              to !== "/input-data/view-uploads" &&
              to !== "/reports/epf-passbook" &&
              to !== "/reports/holding-statement" &&
              to !== "/reports/transaction-statement" &&
              to !== "/reports/balance-sheet" &&
              to !== "/reports/wealth-report" &&
              to !== "/reports/tax-wealth-statement" &&
              to !== "/reports/nsdl-ecas",
          )
          .map(({ to, label, section }) => (
            <Route
              key={to}
              path={to}
              element={<ComingSoonPage title={label} section={section} />}
            />
          ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

import {
  Activity,
  BarChart3,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  Calculator,
  ChartNoAxesCombined,
  FileChartColumn,
  FileSpreadsheet,
  FolderOpen,
  Heart,
  History,
  Lightbulb,
  ListPlus,
  MessageSquareText,
  Receipt,
  ScrollText,
  ShoppingCart,
  Sparkles,
  Upload,
  Wallet,
} from "lucide-react";

export const sidebarNavigation = [
  {
    to: "/",
    label: "Dashboard",
    icon: Activity,
    end: true,
  },
  {
    to: "/history",
    label: "History",
    icon: History,
  },
  {
    to: "/chat-history",
    label: "Chat History",
    icon: MessageSquareText,
  },
  {
    label: "Analyze",
    icon: BarChart3,
    children: [
      {
        label: "Portfolio Insight",
        icon: ChartNoAxesCombined,
        children: [
          { label: "Overall", to: "/analyze/overall" },
          { label: "Mutual Funds", to: "/analyze/mutual-funds" },
          { label: "Stocks", to: "/analyze/stocks" },
          { label: "Bonds", to: "/analyze/bonds" },
          { label: "Bond Cashflows", to: "/analyze/bond-cashflows" },
        ],
      },
      { label: "Alpy's Opinion", to: "/analyze/alpys-opinion", icon: Lightbulb },
    ],
  },
  {
    label: "Invest",
    icon: Wallet,
    children: [
      { label: "Impact Investing", to: "/invest/impact-investing", icon: Heart },
      { label: "Your Cart", to: "/invest/cart", icon: ShoppingCart },
      { label: "SIP Planner", to: "/invest/sip-planner", icon: CalendarDays },
      { label: "Place Order", to: "/invest/place-order", icon: ShoppingCart },
    ],
  },
  {
    label: "Explore",
    icon: Sparkles,
    children: [
      {
        label: "Sensitivity Analysis",
        to: "/explore/sensitivity-analysis",
        icon: ChartNoAxesCombined,
      },
      {
        label: "Asset Allocation Calculator",
        to: "/explore/asset-allocation-calculator",
        icon: Calculator,
      },
      { label: "Alpy's Journey", to: "/explore/alpys-journey", icon: Bot },
      { label: "Wealth Quest", to: "/explore/wealth-quest", icon: BriefcaseBusiness },
    ],
  },
  {
    label: "Reports",
    icon: FileChartColumn,
    children: [
      { label: "Holding Statement", to: "/reports/holding-statement", icon: ScrollText },
      {
        label: "Transaction Statement",
        to: "/reports/transaction-statement",
        icon: Receipt,
      },
      {
        label: "Capital Gains Statement",
        to: "/reports/capital-gains-statement",
        icon: FileSpreadsheet,
      },
      {
        label: "Profit Loss Statement",
        to: "/reports/profit-loss-statement",
        icon: FileChartColumn,
      },
      { label: "Balance Sheet", to: "/reports/balance-sheet", icon: Wallet },
      {
        label: "Wealth Report",
        to: "/reports/wealth-report",
        icon: ChartNoAxesCombined,
      },
      { label: "Tax Wealth Statement", to: "/reports/tax-wealth-statement", icon: ScrollText },
      { label: "NSDL ECAS", to: "/reports/nsdl-ecas", icon: FileSpreadsheet },
      {
        label: "EPF Contribution History",
        to: "/reports/epf-passbook",
        icon: FileSpreadsheet,
      },
    ],
  },
  {
    label: "Input Data",
    icon: ListPlus,
    children: [
      { label: "Upload Investments", to: "/input-data/upload-investments", icon: Upload },
      {
        label: "Upload EPF Passbook",
        to: "/input-data/upload-epf-passbook",
        icon: FileSpreadsheet,
      },
      { label: "View Uploads", to: "/input-data/view-uploads", icon: FolderOpen },
      { label: "Manual Entries", to: "/transactions", icon: Receipt },
    ],
  },
  {
    label: "Ask Alpy",
    to: "/assistant",
    icon: Bot,
  },
];

export function getNavigationPages(items = sidebarNavigation, section = "") {
  return items.flatMap((item) => {
    const currentSection = item.children ? item.label : section;
    if (item.children) {
      return getNavigationPages(item.children, currentSection);
    }

    return item.to && item.to !== "/" && item.to !== "/transactions" && item.to !== "/assistant"
      ? [{ ...item, section: currentSection }]
      : [];
  });
}

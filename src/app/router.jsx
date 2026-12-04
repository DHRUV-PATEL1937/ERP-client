import { lazy, Suspense } from "react";
import { createBrowserRouter, Link } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Shell from "../components/layout/Shell";
import LoginPage from "../features/auth/LoginPage";
import { Empty, PageHeader } from "../components/ui";
const CustomerPortalPage = lazy(() => import("../features/customer/CustomerPortalPage"));
const PublicSitePage = lazy(() => import("../features/public/PublicSitePage"));
const SubmissionsPage = lazy(() => import("../features/public/SubmissionsPage"));
const LandingPage=lazy(()=>import("../features/public/LandingPage"));
const SignupPage=lazy(()=>import("../features/public/SignupPage"));
const DashboardPage = lazy(() => import("../features/dashboard/DashboardPage"));
const ResourcePage=lazy(()=>import("../features/resources/ResourcePage"));
import { configs } from "../features/resources/config";
const DocumentPage=lazy(()=>import("../features/orders/DocumentPage"));
const DocumentPrintPage=lazy(()=>import("../features/orders/DocumentPrintPage"));
const CataloguePage=lazy(()=>import("../features/products/CataloguePage"));
const UnitsPage=lazy(()=>import("../features/products/CataloguePage").then(m=>({default:m.UnitsPage})));
const SupplierDesksPage=lazy(()=>import("../features/resources/SupplierDesksPage"));
const DriverPage=lazy(()=>import("../features/orders/DriverPage"));
const AdHocDelivery=lazy(()=>import("../features/orders/DriverPage").then(m=>({default:m.AdHocDelivery})));
const OrderGrid=lazy(()=>import("../features/orders/OrderWorklists").then(m=>({default:m.OrderGrid})));
const PackingSlips=lazy(()=>import("../features/orders/OrderWorklists").then(m=>({default:m.PackingSlips})));
const PurchaseSummary=lazy(()=>import("../features/orders/OrderWorklists").then(m=>({default:m.PurchaseSummary})));
const WeeklyBilling=lazy(()=>import("../features/finance/BillingWorklists").then(m=>({default:m.WeeklyBilling})));
const InvoiceAgeing=lazy(()=>import("../features/finance/BillingWorklists").then(m=>({default:m.InvoiceAgeing})));
const AgreedPricesPage=lazy(()=>import("../features/finance/CustomerPricesPage"));
const ClientWeekPage=lazy(()=>import("../features/finance/ClientWeekPage"));
const WeeklyPricingPage=lazy(()=>import("../features/finance/WeeklyPricingPage"));
import DemandPage from "../features/orders/DemandPage";

import SettingsPage from "../features/administration/SettingsPage";
const UsersPage=lazy(()=>import("../features/administration/UsersPage"));
const CustomerTierPricingPage=lazy(()=>import("../features/administration/CustomerTierPricingPage"));
import HandbookPage from "../features/administration/HandbookPage";
import { operationConfigs } from "../features/operations/config";
import ApplicationsPage from "../features/administration/ApplicationsPage";
const DocumentEditorPage=lazy(()=>import("../features/orders/DocumentEditorPage"));
const RelatedRecordPage=lazy(()=>import("../features/resources/RelatedRecordPage"));
const OperationsPage = lazy(
  () => import("../features/operations/OperationsPage"),
);
const OperationDetailPage = lazy(
  () => import("../features/operations/OperationDetailPage"),
);
const CreditsPage = lazy(() => import("../features/finance/CreditsPage"));
const FinancialReportPage = lazy(
  () => import("../features/reports/FinancialReportPage"),
);
const lazyScreen = (Component, { key, ...props } = {}) => (
  <Suspense fallback={<div className="state">Loading application...</div>}>
    <Component key={key} {...props} />
  </Suspense>
);
export const router = createBrowserRouter([
  { path: "/", element: lazyScreen(LandingPage) },
  { path: "/signup", element: lazyScreen(SignupPage) },
  { path: "/login", element: <LoginPage /> },
  { path: "/order", element: lazyScreen(CustomerPortalPage) },
  { path: "/customer", element: lazyScreen(CustomerPortalPage) },
  { path: "/ordering", element: lazyScreen(PublicSitePage) },
  { path: "/market/*", element: lazyScreen(PublicSitePage) },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Shell />,
        children: [
          { path: "dashboard", element: lazyScreen(DashboardPage) },
          { path: "apps", element: <ApplicationsPage /> },
          { path: "catalogue/:id", element: lazyScreen(CataloguePage) },
          { path: "units", element: lazyScreen(UnitsPage) },
          { path: "supplier-desks", element: lazyScreen(SupplierDesksPage) },
          { path: "orders/summary", element: lazyScreen(OrderGrid) },
          { path: "orders/backorders", element: lazyScreen(DriverPage,{view:'backorders'}) },
          { path: "orders/packing-slips", element: lazyScreen(PackingSlips) },
          { path: "documents/:id/packing-slip", element: lazyScreen(PackingSlips) },
          { path: "documents/:id/delivery-slip", element: lazyScreen(PackingSlips,{delivery:true}) },
          { path: "purchase-orders/summary", element: lazyScreen(PurchaseSummary) },
          { path: "invoices/weekly", element: lazyScreen(WeeklyBilling) },
          { path: "invoices/ageing", element: lazyScreen(InvoiceAgeing) },
          { path: "pricing", element: lazyScreen(WeeklyPricingPage) },
          { path: "pricing-rules", element: lazyScreen(OperationsPage,{key:"pricing",resource:"pricing"}) },
          { path: "clients/:id/prices", element: lazyScreen(AgreedPricesPage) },
          { path: "clients/:id/week", element: lazyScreen(ClientWeekPage) },
          { path: "driver/pick-stock", element: lazyScreen(DriverPage,{view:'pick'}) },
          { path: "driver/deliver-orders", element: lazyScreen(DriverPage) },
          { path: "driver/deliver-orders/new", element: lazyScreen(AdHocDelivery) },
          { path: "driver/deliver-orders/:id", element: lazyScreen(DriverPage) },
          { path: "driver/recent-deliveries", element: lazyScreen(DriverPage,{view:'recent'}) },
          { path: "inventory/in-stock", element: lazyScreen(ResourcePage,{resource:'inventory',inStock:true}) },
          { path: "documents/:id/print", element: lazyScreen(DocumentPrintPage) },
          { path: "submissions", element: lazyScreen(SubmissionsPage) },
          { path: "new/:resource", element: lazyScreen(DocumentEditorPage) },
          { path: "edit/:id", element: lazyScreen(DocumentEditorPage) },
          { path: "records/:resource/:id", element: lazyScreen(RelatedRecordPage) },
          {
            path: "work/:resource/:id",
            element: lazyScreen(OperationDetailPage),
          },
          { path: "credits", element: lazyScreen(CreditsPage) },
          ...Object.keys(operationConfigs).filter(resource=>resource!=="pricing").map((resource) => ({
            path: resource,
            element: lazyScreen(OperationsPage, { key: resource, resource }),
          })),
          ...[
            ["what-we-owe", "owe"],
            ["profit-and-loss", "pnl"],
            ["weekly-margin", "margin"],
            ["daily-report", "daily"],
            ["weekly-report", "weekly"],
            ["bas-worksheet", "bas"],
          ].map(([path, view]) => ({
            path,
            element: lazyScreen(FinancialReportPage, { key: view, view }),
          })),
          ...Object.keys(configs).map((resource) => ({
            path: resource,
            element: lazyScreen(ResourcePage,{key:resource,resource}),
          })),
          { path: "documents/:id", element: lazyScreen(DocumentPage) },
          { path: "demand", element: <DemandPage /> },
          { path: "reports", element: lazyScreen(FinancialReportPage) },
          {
            path: "produce",
            element: (
              <>
                <PageHeader eyebrow="PRODUCE" title="Our harvest" />
                <section className="panel">
                  <Empty title="Coming soon" text="Harvest information will appear here when it is available." />
                </section>
              </>
            ),
          },
          { path: "settings", element: <SettingsPage /> },
          { path: "customer-pricing", element: lazyScreen(CustomerTierPricingPage) },
          { path: "users", element: lazyScreen(UsersPage) },
          { path: "handbook", element: <HandbookPage /> },
          {
            path: "*",
            element: (
              <div className="state">
                <h1>Page not found</h1>
                <Link to="/dashboard">Return to overview</Link>
              </div>
            ),
          },
        ],
      },
    ],
  },
]);

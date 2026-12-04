import {
  LayoutDashboard,
  ShoppingBasket,
  CalendarRange,
  Truck,
  Boxes,
  Package,
  Users,
  Store,
  FileText,
  Receipt,
  ChartNoAxesCombined,
  Settings,
  Leaf,
  Layers,
  Coins,
} from "lucide-react";

export const navigation = [
  ["Today", [
    ["Dashboard", "/dashboard", LayoutDashboard],
    ["Buying window", "/buying-windows", CalendarRange],
  ]],
  ["Buy", [
    ["Purchase orders", "/purchase-orders", Truck],
    ["Supplier bills", "/vendor-invoices", Receipt],
  ]],
  ["Driver", [
    ["Pick stock", "/driver/pick-stock", Truck],
    ["Deliver orders", "/driver/deliver-orders", Truck],
    ["Recent deliveries", "/driver/recent-deliveries", Truck],
  ]],
  ["Sell", [
    ["Orders", "/orders", ShoppingBasket],
    ["Order grid", "/orders/summary", Layers],
    ["Backorders", "/orders/backorders", ShoppingBasket],
    ["Clients", "/customers", Users],
    ["Quotes", "/quotes", FileText],
    ["Weekly pricing", "/pricing", Coins],
    ["Effective price rules", "/pricing-rules", Coins],
    ["Invoices", "/invoices", Receipt],
    ["Bill week", "/invoices/weekly", Receipt],
    ["Invoice ageing", "/invoices/ageing", Receipt],
  ]],
  ["Catalogue", [
    ["Products", "/products", Package],
    ["Categories", "/categories", Layers],
    ["Suppliers", "/suppliers", Store],
    ["Supplier desks", "/supplier-desks", Store],
    ["Inventory", "/inventory", Boxes],
    ["Freshness", "/freshness", Leaf],
  ]],
  ["Produce", [
    ["Our harvest", "/produce", Leaf],
  ]],
  ["Insight", [
    ["Analytics", "/reports", ChartNoAxesCombined],
    ["Daily report", "/daily-report", CalendarRange],
    ["Weekly report", "/weekly-report", CalendarRange],
  ]],
  ["Admin", [
    ["Retailer & wholesale pricing", "/customer-pricing", Coins],
    ["Settings", "/settings", Settings],
    ["Units", "/units", Layers],
    ["Users", "/users", Users, true],
  ]],
];

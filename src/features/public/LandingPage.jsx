import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Store, Truck } from "lucide-react";
import "./landing.css";

export default function LandingPage(){
  return <main className="market-landing">
    <header><Link className="market-logo" to="/"><span><Leaf size={24}/></span> harvest</Link><Link className="market-login" to="/login">Sign in <ArrowRight size={16}/></Link></header>
    <section className="market-hero"><p className="eyebrow">21 ANANTA FARMERS MARKET</p><h1>Fresh from market.<br/><em>Ready for your business.</em></h1><p>One connected market for our team, retail customers and wholesale kitchens.</p><Link className="market-primary" to="/login">Sign in to continue <ArrowRight size={18}/></Link></section>
    <section className="market-entry"><article><span><Store/></span><p className="eyebrow">RETAIL CUSTOMERS</p><h2>Shop for today</h2><p>Order individual items, bunches or packs with retailer pricing set by our team.</p><Link to="/customer">Retailer sign in <ArrowRight size={16}/></Link></article><article><span><Truck/></span><p className="eyebrow">WHOLESALE CUSTOMERS</p><h2>Order in bulk</h2><p>See your wholesale pricing and the minimum quantities set for each product.</p><Link to="/customer">Wholesaler sign in <ArrowRight size={16}/></Link></article><article><span><Leaf/></span><p className="eyebrow">HARVEST TEAM</p><h2>Run the market</h2><p>Manage customers, pricing, catalogue, orders, purchasing, inventory and accounts.</p><Link to="/login">Administrator sign in <ArrowRight size={16}/></Link></article></section>
    <footer>Harvest · From the farm to your business</footer>
  </main>
}

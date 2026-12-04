import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Store, Truck } from "lucide-react";
import "./landing.css";

export default function LandingPage(){
  return <main className="market-landing">
    <header><Link className="market-logo" to="/"><span><Leaf size={24}/></span> harvest</Link><nav><Link className="market-join" to="/signup">Create an account</Link><Link className="market-login" to="/customer">Customer sign in <ArrowRight size={16}/></Link><Link className="market-login market-team-login" to="/login">Team sign in</Link></nav></header>
    <section className="market-hero"><p className="eyebrow">21 ANANTA FARMERS MARKET</p><h1>Fresh from market.<br/><em>Ready for your business.</em></h1><p>One connected market for our team, retail customers and wholesale kitchens.</p><Link className="market-primary" to="/login">Sign in to continue <ArrowRight size={18}/></Link></section>
    <section className="market-entry"><article><span><Store/></span><p className="eyebrow">RETAIL CUSTOMERS</p><h2>Shop for today</h2><p>Order individual items, bunches or packs with retailer pricing set by our team.</p><div><Link to="/signup?type=retailer">Apply as a retailer <ArrowRight size={16}/></Link><Link className="market-signin-link" to="/customer">Already have a code? Sign in</Link></div></article><article><span><Truck/></span><p className="eyebrow">WHOLESALE CUSTOMERS</p><h2>Order in bulk</h2><p>See your wholesale pricing and the minimum quantities set for each product.</p><div><Link to="/signup?type=wholesaler">Apply as a wholesaler <ArrowRight size={16}/></Link><Link className="market-signin-link" to="/customer">Already have a code? Sign in</Link></div></article><article><span><Leaf/></span><p className="eyebrow">HARVEST TEAM</p><h2>Run the market</h2><p>Manage customers, pricing, catalogue, orders, purchasing, inventory and accounts.</p><div><Link to="/login">Team sign in <ArrowRight size={16}/></Link></div></article></section>
    <footer>Harvest · From the farm to your business</footer>
  </main>
}

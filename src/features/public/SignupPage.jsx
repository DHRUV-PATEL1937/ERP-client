import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Leaf, Store, Truck } from "lucide-react";
import { apiBase } from "../../lib/api";
import "./signup.css";

const accountTypes = [
  { id: "retailer", label: "Retailer", detail: "Shop individual items, bunches and packs.", Icon: Store },
  { id: "wholesaler", label: "Wholesaler", detail: "Buy in bulk with your wholesale price tier.", Icon: Truck },
];

export default function SignupPage() {
  const [params] = useSearchParams();
  const initialType = params.get("type") === "retailer" ? "retailer" : "wholesaler";
  const [customerType, setCustomerType] = useState(initialType);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch(apiBase + "/public/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "trade", customerType, ...values }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error?.message || "We couldn't send your application. Please try again.");
      setSubmitted(true);
      form.reset();
    } catch (exception) {
      setError(exception.message || "We couldn't reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="signup-page">
      <header className="signup-header">
        <Link className="signup-brand" to="/"><span><Leaf size={21}/></span> harvest</Link>
        <Link className="signup-back" to="/customer"><ArrowLeft size={16}/> Already have a code? Sign in</Link>
      </header>
      <div className="signup-layout">
        <section className="signup-story">
          <p className="eyebrow">FRESH FROM OUR FARM</p>
          <h1>Good produce.<br/><em>Your kind of account.</em></h1>
          <p>Apply for a Harvest account and tell us how you shop. Our team will set up the right catalogue, pricing and ordering access for you.</p>
          <div className="signup-points">
            <div><span><Check size={17}/></span><p><strong>Pricing that fits your business</strong><small>Retail and wholesale prices are managed by our team.</small></p></div>
            <div><span><Check size={17}/></span><p><strong>A simple, connected order flow</strong><small>Once approved, use your private code to order and track deliveries.</small></p></div>
          </div>
          <small className="signup-footnote">Your account is created after our team reviews your application. We’ll send your ordering code directly.</small>
        </section>

        <section className="signup-card" aria-labelledby="signup-title">
          {submitted ? (
            <div className="signup-success" role="status">
              <span><Check size={24}/></span>
              <p className="eyebrow">APPLICATION RECEIVED</p>
              <h2>Thanks for getting in touch.</h2>
              <p>Our team will review your request and contact you about setting up your ordering account. You don’t need to create a password yet.</p>
              <Link className="signup-submit" to="/">Back to Harvest <ArrowRight size={17}/></Link>
            </div>
          ) : (
            <>
              <p className="eyebrow">GET STARTED</p>
              <h2 id="signup-title">Create your account</h2>
              <p className="signup-intro">Choose the way you buy. We’ll set up your access after review.</p>
              <div className="signup-type-picker" role="group" aria-label="Choose an account type">
                {accountTypes.map(({ id, label, detail, Icon }) => (
                  <button key={id} type="button" aria-pressed={customerType === id} className={customerType === id ? "is-selected" : ""} onClick={() => setCustomerType(id)}>
                    <span className="signup-type-icon"><Icon size={20}/></span><span className="signup-type-copy"><strong>{label}</strong><small>{detail}</small></span><i aria-hidden="true"/>
                  </button>
                ))}
              </div>
              <form className="signup-form" onSubmit={submit}>
                <label>Business or store name<input name="businessName" autoComplete="organization" required maxLength={200} placeholder="e.g. Sunday Kitchen"/></label>
                {customerType === "wholesaler" && <label>ABN <span className="signup-required-note">Required for wholesale</span><input name="abn" inputMode="numeric" autoComplete="off" required pattern="[0-9]{11}" minLength={11} maxLength={11} placeholder="11 digits"/></label>}
                {customerType === "retailer" && <label>ABN <span className="signup-required-note">Optional</span><input name="abn" inputMode="numeric" autoComplete="off" pattern="[0-9]{11}" minLength={11} maxLength={11} placeholder="11 digits, if applicable"/></label>}
                <div className="signup-form-row">
                  <label>Your name<input name="contactName" autoComplete="name" required maxLength={200} placeholder="Contact person"/></label>
                  <label>Phone<input name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder="Best contact number"/></label>
                </div>
                <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@business.com"/></label>
                <label>Delivery address<input name="address" autoComplete="street-address" maxLength={1000} placeholder="Street, suburb and postcode"/></label>
                <label>Anything else we should know? <span className="signup-required-note">Optional</span><textarea name="message" rows={3} maxLength={2000} placeholder="Products, delivery frequency or questions"/></label>
                {error && <p className="signup-error" role="alert">{error}</p>}
                <button className="signup-submit" disabled={busy}>{busy ? "Sending application…" : "Send account application"}<ArrowRight size={17}/></button>
                <small className="signup-privacy">Submitting this form asks the Harvest team to contact you about an account. It does not place an order or activate portal access.</small>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

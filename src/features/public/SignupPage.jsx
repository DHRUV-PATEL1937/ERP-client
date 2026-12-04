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
  const initialType = params.get("type") === "wholesaler" ? "wholesaler" : "retailer";
  const [customerType, setCustomerType] = useState(initialType);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (values.password !== values.confirmPassword) { setError("The passwords do not match."); setBusy(false); return; }
    delete values.confirmPassword;
    try {
      const response = await fetch(apiBase + "/public/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "trade", customerType, ...values }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error?.message || "We couldn't send your application. Please try again.");
      setSubmitted(true);
      setConfirmation(result.data.message);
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
        <Link className="signup-back" to="/customer"><ArrowLeft size={16}/> Already have an account? Sign in</Link>
      </header>
      <div className="signup-layout">
        <section className="signup-story">
          <p className="eyebrow">FRESH FROM OUR FARM</p>
          <h1>Good produce.<br/><em>Your kind of account.</em></h1>
          <p>Create a retailer account now, or apply for wholesale access. Our team manages the catalogue, pricing and ordering rules.</p>
          <div className="signup-points">
            <div><span><Check size={17}/></span><p><strong>Pricing that fits your business</strong><small>Retail and wholesale prices are managed by our team.</small></p></div>
            <div><span><Check size={17}/></span><p><strong>One simple sign-in</strong><small>Use your email address and password to order and track deliveries.</small></p></div>
          </div>
          <small className="signup-footnote">Retailer access starts right away. Wholesale access is enabled by our team after review.</small>
        </section>

        <section className="signup-card" aria-labelledby="signup-title">
          {submitted ? (
            <div className="signup-success" role="status">
              <span><Check size={24}/></span>
              <p className="eyebrow">{customerType === "retailer" ? "ACCOUNT CREATED" : "APPLICATION RECEIVED"}</p>
              <h2>{customerType === "retailer" ? "Your account is ready." : "Your wholesale request is with our team."}</h2>
              <p>{confirmation}</p>
              <Link className="signup-submit" to="/customer">{customerType === "retailer" ? "Sign in to order" : "Go to sign in"} <ArrowRight size={17}/></Link>
            </div>
          ) : (
            <>
              <p className="eyebrow">GET STARTED</p>
              <h2 id="signup-title">Create your account</h2>
              <p className="signup-intro">Choose the way you buy and create your sign-in.</p>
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
                <label>Email address <span className="signup-required-note">Your sign-in ID</span><input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@business.com"/></label>
                <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={200} placeholder="At least 10 characters"/></label>
                <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} maxLength={200} placeholder="Enter the same password again"/></label>
                <label>Delivery address<input name="address" autoComplete="street-address" maxLength={1000} placeholder="Street, suburb and postcode"/></label>
                <label>Anything else we should know? <span className="signup-required-note">Optional</span><textarea name="message" rows={3} maxLength={2000} placeholder="Products, delivery frequency or questions"/></label>
                {error && <p className="signup-error" role="alert">{error}</p>}
                <button className="signup-submit" disabled={busy}>{busy ? "Creating account…" : customerType === "retailer" ? "Create retailer account" : "Apply for wholesale access"}<ArrowRight size={17}/></button>
                <small className="signup-privacy">Retailer accounts activate immediately. Wholesale applications need admin approval before sign-in is enabled. This does not place an order.</small>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

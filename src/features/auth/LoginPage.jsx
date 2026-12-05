import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Sprout, ArrowRight, ShieldCheck, Store, Truck } from "lucide-react";
import { useAuth } from "../../app/providers";
import { Button, Field } from "../../components/ui";
import { apiBase } from "../../lib/api";
const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});
export default function LoginPage() {
  const { session, login } = useAuth();
  const navigate=useNavigate();
  const [searchParams] = useSearchParams();
  const requestedMode = searchParams.get("mode");
  const [mode, setMode] = useState(["retailer", "wholesaler"].includes(requestedMode) ? requestedMode : "business");
  const [error, setError] = useState("");
  useEffect(() => {
    if (["retailer", "wholesaler"].includes(requestedMode)) setMode(requestedMode);
  }, [requestedMode]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });
  if (session && mode === "business") return <Navigate to="/dashboard" replace />;
  async function submit(values) {
    setError("");
    if (mode === "business") {
      try { await login(values); navigate("/dashboard", { replace: true }); }
      catch (e) { setError(e.message); }
      return;
    }
    try {
      const response = await fetch(`${apiBase}/customer/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error?.message || "We couldn't sign you in. Please try again.");
      const { token, customer } = result.data;
      if (customer.customerType !== mode) {
        await fetch(`${apiBase}/customer/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
        throw new Error(`This email is set up as a ${customer.customerType}. Choose ${customer.customerType} sign-in.`);
      }
      localStorage.setItem("harvest-customer-session", token);
      navigate("/customer", { replace: true });
    } catch (e) { setError(e.message || "We couldn't reach the server. Please try again."); }
  }
  return (
    <div className="login">
      <div className="login-story">
        <div className="brand">
          <Sprout /> harvest<span>OPERATING SYSTEM</span>
        </div>
        <div>
          <div className="eyebrow">FROM THE GROUND UP</div>
          <h1>
            Good food.
            <br />
            Better business.
          </h1>
          <p>
            One thoughtfully connected workspace for the people who bring fresh
            food to the table.
          </p>
          <div className="login-line" />
        </div>
        <small>Grown with care. Managed with clarity.</small>
      </div>
      <div className="login-form">
        <form onSubmit={handleSubmit(submit)}>
          <Sprout size={34} color="#236b4a" />
          <div className="login-mode-switch" role="group" aria-label="Choose account type">
            <button type="button" aria-pressed={mode === "business"} className={mode === "business" ? "active" : ""} onClick={() => { setMode("business"); setError(""); }}><Sprout size={16}/> Team</button>
            <button type="button" aria-pressed={mode === "retailer"} className={mode === "retailer" ? "active" : ""} onClick={() => { setMode("retailer"); setError(""); }}><Store size={16}/> Retailer</button>
            <button type="button" aria-pressed={mode === "wholesaler"} className={mode === "wholesaler" ? "active" : ""} onClick={() => { setMode("wholesaler"); setError(""); }}><Truck size={16}/> Wholesaler</button>
          </div>
          <h2>{mode === "business" ? "Welcome back." : `${mode === "retailer" ? "Retailer" : "Wholesaler"} sign in.`}</h2>
          <p>{mode === "business" ? "Sign in to your farm-to-market workspace." : "Use the email ID and password for your Harvest customer account."}</p>
          <Field label={mode === "business" ? "Email address" : "Email / sign-in ID"} error={errors.email?.message}>
            <input
              autoComplete="username"
              type="email"
              {...register("email")}
            />
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <input
              autoComplete="current-password"
              type="password"
              {...register("password")}
            />
          </Field>
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          <Button disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : mode === "business" ? "Sign in to workspace" : "Sign in to order"}
            <ArrowRight size={16} />
          </Button>
          <p className="login-note">
            <ShieldCheck size={15} /> Secure, organization-specific access
          </p>
          <small>
            Need access or a password reset? Contact your organization
            administrator.
          </small>
          {mode === "business" ? <div className="login-customer-signup"><Link to="/signup?type=retailer">Create retailer account</Link><span>·</span><Link to="/signup?type=wholesaler">Apply for wholesale</Link></div> : <Link className="login-customer-signup" to={`/signup?type=${mode}`}>{mode === "retailer" ? "New to Harvest? Create a retailer account" : "Need wholesale access? Apply here"}</Link>}
        </form>
      </div>
    </div>
  );
}

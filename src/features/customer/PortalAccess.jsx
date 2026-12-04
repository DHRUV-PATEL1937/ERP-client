import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui";
import { api } from "../../lib/api";

export default function PortalAccess({ id }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const endpoint = `/customers/${id}/portal`;

  useEffect(() => {
    let active = true;
    api(endpoint).then(response => { if (active) setData(response.data); }, failure => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [endpoint]);

  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      const { data: saved } = await api(endpoint, { method: "PATCH", body: { enabled: data.enabled, showPrices: data.showPrices, ...(password ? { password } : {}) } });
      setData(saved); setPassword(""); setConfirmPassword("");
      setNotice("Portal settings saved. Existing customer sessions have been revoked.");
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  const passwordsMatch = !password || password === confirmPassword;
  return (
    <section className="panel portal-access" aria-labelledby="portal-access-title">
      <header className="panel-head portal-access-header">
        <div><h2 id="portal-access-title">Portal ordering</h2><p>Manage this client’s sign-in access and price visibility.</p></div>
        <Link className="button secondary" to="/order">Open ordering portal</Link>
      </header>
      <div className="portal-access-body">
        {!data && !error && <p role="status">Loading portal settings…</p>}
        {data && <>
          <fieldset className="portal-access-options" disabled={busy} aria-label="Ordering preferences">
            <label className="portal-access-option"><input type="checkbox" checked={data.enabled} onChange={event => setData({ ...data, enabled: event.target.checked })}/><span><strong>Allow customer sign-in</strong><small>Customers sign in with their email and password.</small></span></label>
            <label className="portal-access-option"><input type="checkbox" checked={data.showPrices !== false} onChange={event => setData({ ...data, showPrices: event.target.checked })}/><span><strong>Show agreed prices</strong><small>Hidden prices still apply to orders. Invoices show the final amounts.</small></span></label>
          </fieldset>
          <div className="portal-password-fields">
            <p><strong>{data.hasPassword ? "Set a new customer password" : "Set customer password"}</strong><small>This replaces the password for this account. Share it directly with the customer.</small></p>
            <label>New password<input type="password" autoComplete="new-password" minLength={10} maxLength={200} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 10 characters"/></label>
            <label>Confirm password<input type="password" autoComplete="new-password" minLength={10} maxLength={200} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Enter it again"/></label>
          </div>
        </>}
        {error && <p className="panel-feedback error-text" role="alert">{error}</p>}
        {notice && <p className="panel-feedback" role="status">{notice}</p>}
      </div>
      {data && <footer className="panel-action-row portal-access-footer"><Button disabled={busy || !passwordsMatch || (!!password && password.length < 10)} onClick={save}>{busy ? "Saving…" : "Save portal settings"}</Button><Link className="portal-pricing-link" to={`/pricing?customer=${id}`}>Manage agreed prices →</Link></footer>}
    </section>
  );
}

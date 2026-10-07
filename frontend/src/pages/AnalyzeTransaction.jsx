import { Loader2, ScanSearch } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ErrorBox } from "../components/States";
import RiskScoreCard from "../components/RiskScoreCard";
import { getErrorMessage } from "../services/api";
import { analyzeTransaction } from "../services/fraudService";

const INITIAL = {
  amount: "", receiver: "", transaction_type: "P2P", hour: new Date().getHours(), location: "", device_id: "",
  new_beneficiary: false, location_change: false, device_change: false,
  previous_transaction_count: 20, transaction_frequency: 0, failed_attempts: 0, account_age: 365, avg_amount: 1500,
};

const NUMBERS = ["amount", "hour", "previous_transaction_count", "transaction_frequency", "failed_attempts", "account_age", "avg_amount"];

export default function AnalyzeTransaction() {
  const [form, setForm] = useState(INITIAL);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const payload = { ...form, location: form.location || null, device_id: form.device_id || null };
    NUMBERS.forEach((k) => (payload[k] = Number(payload[k])));
    try {
      setResult(await analyzeTransaction(payload));
    } catch (err) {
      setResult(null);
      setError(getErrorMessage(err, "Unable to analyze transaction."));
    } finally {
      setBusy(false);
    }
  };

  const num = (k, label, props = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} type="number" required className="input" value={form[k]} onChange={set(k)} {...props} />
    </div>
  );
  const check = (k, label) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-brand" checked={form[k]} onChange={set(k)} /> {label}
    </label>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Analyze a transaction</h1>
      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={submit} className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {num("amount", "Amount (INR)", { min: 1, step: "0.01" })}
            <div>
              <label className="label" htmlFor="receiver">Receiver (UPI ID)</label>
              <input id="receiver" required maxLength={100} className="input" value={form.receiver} onChange={set("receiver")} />
            </div>
            <div>
              <label className="label" htmlFor="transaction_type">Type</label>
              <select id="transaction_type" className="input" value={form.transaction_type} onChange={set("transaction_type")}>
                {["P2P", "P2M", "BILL", "COLLECT"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            {num("hour", "Hour of day (0-23)", { min: 0, max: 23 })}
            <div>
              <label className="label" htmlFor="location">Location</label>
              <input id="location" className="input" value={form.location} onChange={set("location")} />
            </div>
            <div>
              <label className="label" htmlFor="device_id">Device ID</label>
              <input id="device_id" className="input" value={form.device_id} onChange={set("device_id")} />
            </div>
            {num("previous_transaction_count", "Previous transactions", { min: 0 })}
            {num("transaction_frequency", "Recent transactions (last hour)", { min: 0 })}
            {num("failed_attempts", "Failed attempts", { min: 0 })}
            {num("account_age", "Account age (days)", { min: 0 })}
            {num("avg_amount", "Usual amount (INR)", { min: 1 })}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {check("new_beneficiary", "New beneficiary")}
            {check("location_change", "Location changed")}
            {check("device_change", "Device changed")}
          </div>
          <button className="btn-primary" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />} Analyze Transaction
          </button>
        </form>

        <div>
          {error && <ErrorBox message={error} />}
          {result ? (
            <>
              <RiskScoreCard result={result} />
              <p className="mt-3 text-xs text-slate-500">
                Saved. <Link className="text-brand underline" to={`/transactions/${result.transaction_id}`}>Open transaction</Link>
              </p>
            </>
          ) : !error && (
            <div className="card flex h-full min-h-48 items-center justify-center p-6 text-center text-sm text-slate-500">
              Submit the form to see the score, decision and explanation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

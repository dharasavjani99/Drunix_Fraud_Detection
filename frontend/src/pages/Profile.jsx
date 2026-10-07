import { Async } from "../components/States";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import useAsync from "../hooks/useAsync";
import { getOverview } from "../services/analyticsService";
import { dateTime, inr, num } from "../utils/format";

export default function Profile() {
  const { user } = useAuth();
  const state = useAsync(getOverview);
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-bold">Profile</h1>
      <div className="card grid gap-4 p-6 sm:grid-cols-2">
        {[["Name", user.name], ["Email", user.email], ["Role", user.role], ["Member since", dateTime(user.created_at)]].map(([k, v]) => (
          <div key={k}>
            <p className="label">{k}</p>
            <p className="text-sm">{v}</p>
          </div>
        ))}
      </div>
      <Async state={state}>
        {(o) => (
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Your transactions" value={num(o.total_transactions)} />
            <StatCard label="Flagged" value={num(o.high_risk_transactions)} tone="text-orange-600" />
            <StatCard label="Fraud prevented" value={inr(o.fraud_prevented_amount)} tone="text-emerald-600" />
          </div>
        )}
      </Async>
    </div>
  );
}

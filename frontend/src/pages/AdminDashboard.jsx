import { Async } from "../components/States";
import { FraudTrendChart, RiskDistributionChart } from "../components/charts/Charts";
import StatCard from "../components/StatCard";
import useAsync from "../hooks/useAsync";
import * as analytics from "../services/analyticsService";
import { inr, num } from "../utils/format";

const load = () =>
  Promise.all([analytics.getAdminOverview(), analytics.getRiskDistribution(), analytics.getFraudTrends()]);

export default function AdminDashboard() {
  const state = useAsync(load);
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Admin overview</h1>
      <Async state={state}>
        {([a, dist, trends]) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard label="Total users" value={num(a.total_users)} />
              <StatCard label="Total transactions" value={num(a.total_transactions)} />
              <StatCard label="Fraud detected" value={num(a.high_risk_transactions)} tone="text-orange-600" />
              <StatCard label="Fraud prevented" value={inr(a.fraud_prevented_amount)} hint={`${num(a.fraud_prevented_count)} blocked`} tone="text-emerald-600" />
              <StatCard label="Open critical alerts" value={num(a.critical_alerts)} tone="text-red-600" />
              <StatCard label="Risk share" value={`${a.risk_percentage}%`} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <RiskDistributionChart data={dist} />
              <FraudTrendChart data={trends} />
            </div>
            <div className="card">
              <h2 className="p-5 pb-2 text-sm font-semibold text-slate-700">High-risk users</h2>
              {a.high_risk_users.length === 0 ? (
                <p className="p-5 text-sm text-slate-500">No users with flagged transactions.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="px-5 py-3">User</th><th className="px-5 py-3">Email</th><th className="px-5 py-3 text-right">Flagged</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {a.high_risk_users.map((u) => (
                      <tr key={u.user_id}>
                        <td className="px-5 py-3">{u.name}</td>
                        <td className="px-5 py-3 text-slate-500">{u.email}</td>
                        <td className="px-5 py-3 text-right font-mono tabular-nums">{u.flagged}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </Async>
    </div>
  );
}

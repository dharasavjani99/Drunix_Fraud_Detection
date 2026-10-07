import { AlertOctagon, Banknote, Gauge, ListChecks, ShieldAlert, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { FraudVsLegitChart, RiskDistributionChart, ScoreHistogram, VolumeChart } from "../components/charts/Charts";
import { Async } from "../components/States";
import StatCard from "../components/StatCard";
import TransactionTable from "../components/TransactionTable";
import useAsync from "../hooks/useAsync";
import * as analytics from "../services/analyticsService";
import { listTransactions } from "../services/transactionService";
import { inr, num } from "../utils/format";

const load = () =>
  Promise.all([
    analytics.getOverview(), analytics.getRiskDistribution(), analytics.getTransactionVolume(), listTransactions({ limit: 500 }),
  ]).then(([overview, dist, volume, txns]) => ({ overview, dist, volume, txns }));

export default function Dashboard() {
  const state = useAsync(load);
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Dashboard</h1>
      <Async state={state}>
        {({ overview: o, dist, volume, txns }) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard label="Total transactions" value={num(o.total_transactions)} icon={Wallet} />
              <StatCard label="Analyzed" value={num(o.transactions_analyzed)} icon={ListChecks} />
              <StatCard label="High-risk" value={num(o.high_risk_transactions)} icon={ShieldAlert} tone="text-orange-600" />
              <StatCard label="Open critical alerts" value={num(o.critical_alerts)} icon={AlertOctagon} tone="text-red-600" />
              <StatCard label="Fraud prevented" value={inr(o.fraud_prevented_amount)} hint={`${num(o.fraud_prevented_count)} blocked`} icon={Banknote} tone="text-emerald-600" />
              <StatCard label="Current risk" value={`${o.risk_percentage}%`} hint="High + critical share" icon={Gauge} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <VolumeChart data={volume} title="Daily transaction trend" />
              <RiskDistributionChart data={dist} />
              <FraudVsLegitChart flagged={o.high_risk_transactions} total={o.transactions_analyzed} />
              <ScoreHistogram transactions={txns} />
            </div>
            <div className="card">
              <div className="flex items-center justify-between p-5 pb-2">
                <h2 className="text-sm font-semibold text-slate-700">Recent activity</h2>
                <Link to="/transactions" className="text-xs font-semibold text-brand">View all</Link>
              </div>
              <TransactionTable rows={txns.slice(0, 8)} />
            </div>
          </>
        )}
      </Async>
    </div>
  );
}

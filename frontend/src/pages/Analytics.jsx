import { FraudTrendChart, RiskDistributionChart, ScoreHistogram, VolumeChart } from "../components/charts/Charts";
import { Async } from "../components/States";
import useAsync from "../hooks/useAsync";
import * as analytics from "../services/analyticsService";
import { listTransactions } from "../services/transactionService";

const load = () =>
  Promise.all([analytics.getTransactionVolume(), analytics.getRiskDistribution(), analytics.getFraudTrends(), listTransactions({ limit: 500 })]);

export default function Analytics() {
  const state = useAsync(load);
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Analytics</h1>
      <Async state={state}>
        {([volume, dist, trends, txns]) => (
          <div className="grid gap-4 lg:grid-cols-2">
            <VolumeChart data={volume} />
            <FraudTrendChart data={trends} />
            <RiskDistributionChart data={dist} />
            <ScoreHistogram transactions={txns} />
          </div>
        )}
      </Async>
    </div>
  );
}

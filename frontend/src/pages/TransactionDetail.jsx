import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import RiskScoreCard from "../components/RiskScoreCard";
import { Async } from "../components/States";
import useAsync from "../hooks/useAsync";
import { getAnalysis } from "../services/fraudService";
import { getTransaction } from "../services/transactionService";
import { dateTime, inr } from "../utils/format";

export default function TransactionDetail() {
  const { id } = useParams();
  const state = useAsync(() => Promise.all([getTransaction(id), getAnalysis(id)]), [id]);

  return (
    <div className="space-y-4">
      <Link to="/transactions" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <Async state={state}>
        {([t, analysis]) => (
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="card p-6">
              <h1 className="font-mono text-lg font-bold">{t.transaction_id}</h1>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                {[
                  ["Amount", inr(t.amount)], ["Type", t.transaction_type], ["Sender", t.sender || "-"], ["Receiver", t.receiver],
                  ["Time", dateTime(t.timestamp)], ["Status", t.status], ["Location", t.location || "-"], ["Device", t.device_id || "-"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="label">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <RiskScoreCard result={analysis} />
          </div>
        )}
      </Async>
    </div>
  );
}

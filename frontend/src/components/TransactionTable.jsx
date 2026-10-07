import { Link } from "react-router-dom";
import { dateTime, inr } from "../utils/format";
import { DecisionBadge, RiskBadge } from "./RiskBadge";
import { Empty } from "./States";

export default function TransactionTable({ rows }) {
  if (!rows.length) return <Empty title="No transactions" hint="Analyze a transaction to see it here." />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {["Transaction", "Amount", "Receiver", "Time", "Score", "Level", "Decision"].map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-mono text-xs">
                <Link to={`/transactions/${t.transaction_id}`} className="text-brand hover:underline">{t.transaction_id}</Link>
              </td>
              <td className="px-4 py-3 tabular-nums">{inr(t.amount)}</td>
              <td className="px-4 py-3">{t.receiver}</td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">{dateTime(t.timestamp)}</td>
              <td className="px-4 py-3 font-mono tabular-nums">{t.risk_score != null ? Math.round(t.risk_score) : "-"}</td>
              <td className="px-4 py-3"><RiskBadge level={t.risk_level} /></td>
              <td className="px-4 py-3"><DecisionBadge decision={t.decision} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

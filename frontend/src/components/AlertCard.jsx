import { CheckCircle2, Undo2 } from "lucide-react";
import { Link } from "react-router-dom";
import { dateTime } from "../utils/format";
import { RiskBadge } from "./RiskBadge";

export default function AlertCard({ alert, onToggle, busy }) {
  return (
    <div className={`card flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${alert.is_resolved ? "opacity-60" : ""}`}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <RiskBadge level={alert.severity} />
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{alert.alert_type.replace(/_/g, " ")}</span>
          <span className="text-xs text-slate-400">{dateTime(alert.created_at)}</span>
        </div>
        <p className="mt-1 text-sm text-slate-800">{alert.message}</p>
        <Link to={`/transactions/${alert.transaction_id}`} className="font-mono text-xs text-brand hover:underline">
          {alert.transaction_id}
        </Link>
      </div>
      <button className="btn-ghost shrink-0" disabled={busy} onClick={() => onToggle(alert)}>
        {alert.is_resolved ? <><Undo2 className="h-4 w-4" /> Reopen</> : <><CheckCircle2 className="h-4 w-4" /> Resolve</>}
      </button>
    </div>
  );
}

import { CheckCircle2, ShieldAlert, ShieldX } from "lucide-react";
import { RISK_STYLES } from "../utils/format";
import { DecisionBadge, RiskBadge } from "./RiskBadge";

const DECISION_UI = {
  ALLOW: { icon: CheckCircle2, text: "Transaction allowed", tone: "text-emerald-700" },
  REVIEW: { icon: ShieldAlert, text: "Held for review", tone: "text-amber-700" },
  BLOCK: { icon: ShieldX, text: "Transaction blocked", tone: "text-red-700" },
};

// Renders the exact object returned by POST /fraud/analyze or GET /fraud/{id}.
export default function RiskScoreCard({ result }) {
  const { risk_score, risk_level, decision, factors = [], reasons = [], transaction_id, model_version } = result;
  const style = RISK_STYLES[risk_level];
  const ui = DECISION_UI[decision];
  const Icon = ui.icon;
  const R = 52;
  const C = 2 * Math.PI * R;
  const total = factors.reduce((s, f) => s + f.points, 0);

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col items-center gap-5 p-6 sm:flex-row">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r={R} fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="60" cy="60" r={R} fill="none" stroke={style.solid} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(risk_score, 100) / 100)}
              style={{ transition: "stroke-dashoffset .6s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tabular-nums">{Math.round(risk_score)}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">of 100</span>
          </div>
        </div>
        <div className="text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <RiskBadge level={risk_level} />
            <DecisionBadge decision={decision} />
          </div>
          <p className={`mt-2 flex items-center justify-center gap-2 text-lg font-bold sm:justify-start ${ui.tone}`}>
            <Icon className="h-5 w-5" /> {ui.text}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">
            {transaction_id} · {model_version}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 p-6">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Why this score</h3>
        {factors.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">No risk factors contributed to this score.</p>
        ) : (
          <>
            <ul className="mt-3 space-y-2">
              {factors.map((f) => (
                <li key={f.factor} className="flex items-center gap-3 text-sm">
                  <span className="w-52 shrink-0 text-slate-700">{f.factor}</span>
                  <div className="h-2 flex-1 rounded-full bg-slate-200">
                    <div
                      className="h-2 rounded-full"
                      style={{ width: `${Math.min(Math.abs(f.points), 100)}%`, background: style.solid }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono tabular-nums">{f.points > 0 ? `+${f.points}` : f.points}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold">
              <span>Total</span>
              <span className="font-mono tabular-nums">{Math.round(risk_score)}</span>
            </div>
            {Math.abs(total - risk_score) > 1 && (
              <p className="mt-1 text-xs text-slate-500">Rule-based scores are capped at 100.</p>
            )}
          </>
        )}
        {reasons.length > 0 && (
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {reasons.map((r) => <li key={r}>{r}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

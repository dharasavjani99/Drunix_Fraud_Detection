import { DECISION_STYLES, RISK_STYLES } from "../utils/format";

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset";

export function RiskBadge({ level }) {
  if (!level) return <span className="text-xs text-slate-400">Not analyzed</span>;
  return <span className={`${base} ${RISK_STYLES[level]?.badge}`}>{level}</span>;
}

export function DecisionBadge({ decision }) {
  if (!decision) return null;
  return <span className={`${base} ${DECISION_STYLES[decision]}`}>{decision}</span>;
}

export default RiskBadge;

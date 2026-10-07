import { ShieldCheck } from "lucide-react";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-900 p-12 text-slate-300 lg:flex">
        <div className="flex items-center gap-2 text-white">
          <ShieldCheck className="h-7 w-7 text-brand" />
          <span className="text-lg font-bold">UPI Fraud Shield</span>
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-tight text-white">Know why a payment is risky, before it goes through.</h2>
          <p className="mt-4 max-w-md text-sm text-slate-400">
            Every transaction gets a 0-100 risk score, a decision, and a factor-by-factor explanation.
          </p>
        </div>
        <p className="text-xs text-slate-500">DRUNIX Hackathon prototype. Not for real banking transactions.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
          {children}
          <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}

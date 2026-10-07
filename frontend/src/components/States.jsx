import { AlertTriangle, Inbox, Loader2 } from "lucide-react";

export function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500" role="status">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">{message}</div>
      {onRetry && (
        <button onClick={onRetry} className="font-semibold underline">
          Retry
        </button>
      )}
    </div>
  );
}

export function Empty({ title, hint }) {
  return (
    <div className="flex flex-col items-center py-12 text-center">
      <Inbox className="mb-2 h-8 w-8 text-slate-300" />
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

// Wrap any async view: <Async state={useAsyncResult}>{(data) => ...}</Async>
export function Async({ state, children, isEmpty }) {
  if (state.loading) return <Spinner />;
  if (state.error) return <ErrorBox message={state.error} onRetry={state.reload} />;
  if (isEmpty?.(state.data)) return <Empty title="Nothing here yet" />;
  return children(state.data);
}

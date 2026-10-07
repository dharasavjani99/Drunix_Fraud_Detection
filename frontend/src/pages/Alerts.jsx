import { useState } from "react";
import AlertCard from "../components/AlertCard";
import { Async, ErrorBox } from "../components/States";
import useAsync from "../hooks/useAsync";
import { getErrorMessage } from "../services/api";
import { listAlerts, setAlertResolved } from "../services/alertService";

const FILTERS = [["open", false], ["resolved", true], ["all", undefined]];

export default function Alerts() {
  const [filter, setFilter] = useState("open");
  const resolved = FILTERS.find(([n]) => n === filter)[1];
  const state = useAsync(() => listAlerts(resolved === undefined ? {} : { resolved }), [filter]);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const toggle = async (a) => {
    setBusyId(a.id);
    setError(null);
    try {
      await setAlertResolved(a.id, !a.is_resolved);
      await state.reload();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update the alert."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Alerts</h1>
        <div className="flex gap-1 rounded-lg bg-slate-200 p-1">
          {FILTERS.map(([name]) => (
            <button key={name} onClick={() => setFilter(name)}
              className={`rounded-md px-3 py-1 text-xs font-semibold capitalize ${filter === name ? "bg-white shadow-sm" : "text-slate-600"}`}>
              {name}
            </button>
          ))}
        </div>
      </div>
      {error && <ErrorBox message={error} />}
      <Async state={state} isEmpty={(d) => d.length === 0}>
        {(alerts) => (
          <div className="space-y-3">
            {alerts.map((a) => <AlertCard key={a.id} alert={a} onToggle={toggle} busy={busyId === a.id} />)}
          </div>
        )}
      </Async>
    </div>
  );
}

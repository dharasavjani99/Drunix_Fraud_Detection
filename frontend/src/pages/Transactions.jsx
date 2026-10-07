import { useState } from "react";
import { Async } from "../components/States";
import TransactionTable from "../components/TransactionTable";
import useAsync from "../hooks/useAsync";
import { listTransactions } from "../services/transactionService";

const LEVELS = ["ALL", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

export default function Transactions() {
  const state = useAsync(() => listTransactions({ limit: 500 }));
  const [level, setLevel] = useState("ALL");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Transactions</h1>
        <select className="input w-40" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Filter by risk level">
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="card">
        <Async state={state}>
          {(rows) => <TransactionTable rows={level === "ALL" ? rows : rows.filter((t) => t.risk_level === level)} />}
        </Async>
      </div>
    </div>
  );
}

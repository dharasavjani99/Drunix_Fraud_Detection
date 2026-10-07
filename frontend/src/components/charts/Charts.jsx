import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { RISK_STYLES, shortDate } from "../../utils/format";

const Box = ({ title, children }) => (
  <div className="card p-5">
    <h3 className="mb-4 text-sm font-semibold text-slate-700">{title}</h3>
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
    </div>
  </div>
);

const axis = { fontSize: 11, fill: "#64748b" };

export function VolumeChart({ data, title = "Transaction volume" }) {
  const rows = data.map((d) => ({ ...d, label: shortDate(d.date) }));
  return (
    <Box title={title}>
      <AreaChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={axis} />
        <YAxis tick={axis} allowDecimals={false} />
        <Tooltip />
        <Area type="monotone" dataKey="count" name="Transactions" stroke="#0e9f8e" fill="#0e9f8e" fillOpacity={0.15} />
      </AreaChart>
    </Box>
  );
}

export function RiskDistributionChart({ data }) {
  return (
    <Box title="Risk-level distribution">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="level" tick={axis} />
        <YAxis tick={axis} allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" name="Transactions" radius={[4, 4, 0, 0]}>
          {data.map((d) => <Cell key={d.level} fill={RISK_STYLES[d.level].solid} />)}
        </Bar>
      </BarChart>
    </Box>
  );
}

export function FraudTrendChart({ data }) {
  const rows = data.map((d) => ({ ...d, label: shortDate(d.date) }));
  return (
    <Box title="Flagged (high/critical) vs total, by day">
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={axis} />
        <YAxis tick={axis} allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="total" name="Total" stroke="#64748b" dot={false} />
        <Line type="monotone" dataKey="flagged" name="Flagged" stroke="#dc2626" dot={false} />
      </LineChart>
    </Box>
  );
}

export function FraudVsLegitChart({ flagged, total }) {
  const data = [
    { name: "Flagged", value: flagged, fill: "#dc2626" },
    { name: "Legitimate", value: Math.max(total - flagged, 0), fill: "#10b981" },
  ];
  return (
    <Box title="Flagged vs legitimate">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
          {data.map((d) => <Cell key={d.name} fill={d.fill} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </Box>
  );
}

// Buckets computed client-side from the transaction list (there is no dedicated endpoint).
export function ScoreHistogram({ transactions }) {
  const buckets = Array.from({ length: 10 }, (_, i) => ({ range: `${i * 10}-${i * 10 + 9}`, count: 0 }));
  transactions.forEach((t) => {
    if (t.risk_score != null) buckets[Math.min(Math.floor(t.risk_score / 10), 9)].count += 1;
  });
  return (
    <Box title="Risk score distribution (latest 500)">
      <BarChart data={buckets}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="range" tick={axis} />
        <YAxis tick={axis} allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" name="Transactions" fill="#0e9f8e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </Box>
  );
}

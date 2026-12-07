import { useState } from "react";
import { RiskBadge } from "../components/UI";

export default function HistoryPage({ history, onClear, onReload }) {
  const [filter, setFilter] = useState("ALL");

  const filtered = history.filter((item) => {
    if (filter === "LOW") return item.output.Result === "Low Risk";
    if (filter === "HIGH") return item.output.Result === "High Risk";
    return true;
  });

  const exportCsv = () => {
    if (!history.length) return;
    const headers = [
      "Time",
      "Age",
      "Income",
      "LoanAmount",
      "Grade",
      "InterestRate",
      "DefaultProbPct",
      "Verdict",
    ];
    const rows = history.map((h) => [
      h.timestamp,
      h.input.person_age,
      h.input.person_income,
      h.input.loan_amnt,
      h.input.loan_grade,
      h.input.loan_int_rate,
      h.output.default_probability,
      h.output.Result,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "credit_risk_history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">
            Assessment History
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Filter past evaluations, export CSV reports, or reload an applicant.
          </p>
        </div>
        {history.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-white border border-zinc-200 text-zinc-700 hover:border-blue-500/60 hover:text-blue-700 transition cursor-pointer"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={onClear}
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-white border border-zinc-200 text-zinc-600 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer"
            >
              Clear History
            </button>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex gap-2">
          {[
            { id: "ALL", label: `All (${history.length})` },
            {
              id: "LOW",
              label: `Low Risk (${
                history.filter((h) => h.output.Result === "Low Risk").length
              })`,
            },
            {
              id: "HIGH",
              label: `High Risk (${
                history.filter((h) => h.output.Result === "High Risk").length
              })`,
            },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                filter === f.id
                  ? "bg-zinc-900 text-white"
                  : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <p className="text-sm text-zinc-500 py-12 text-center">
            No saved assessments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Time</th>
                  <th className="px-5 py-3.5 font-medium">Income</th>
                  <th className="px-5 py-3.5 font-medium">Loan</th>
                  <th className="px-5 py-3.5 font-medium">Grade</th>
                  <th className="px-5 py-3.5 font-medium">Probability</th>
                  <th className="px-5 py-3.5 font-medium">Verdict</th>
                  <th className="px-5 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-3.5 text-zinc-500 text-xs">
                      {item.timestamp}
                    </td>
                    <td className="px-5 py-3.5 font-medium">
                      ${item.input.person_income.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      ${item.input.loan_amnt.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">{item.input.loan_grade}</td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {item.output.default_probability}%
                    </td>
                    <td className="px-5 py-3.5">
                      <RiskBadge result={item.output.Result} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onReload(item)}
                        className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                      >
                        Load
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

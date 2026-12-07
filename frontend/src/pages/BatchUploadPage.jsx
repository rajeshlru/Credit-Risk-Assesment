import { useState } from "react";
import { API_URL } from "../data/constants";
import { StatCard, RiskBadge } from "../components/UI";

const CSV_HEADER =
  "person_age,person_income,person_home_ownership,person_emp_length,loan_intent,loan_grade,loan_amnt,loan_int_rate,loan_percent_income,cb_person_default_on_file,cb_person_cred_hist_length";

const SAMPLE_CSV = `${CSV_HEADER}
35,95000,OWN,8,HOMEIMPROVEMENT,A,9500,7.49,0.10,N,10
22,22000,RENT,0.5,DEBTCONSOLIDATION,F,12000,18.62,0.55,Y,2
41,110000,MORTGAGE,12,EDUCATION,B,15000,9.25,0.14,N,14
24,28000,RENT,1,PERSONAL,E,11000,16.80,0.39,Y,3
27,45000,RENT,3,MEDICAL,C,12500,13.49,0.28,N,4
23,24000,RENT,0,PERSONAL,G,10500,20.15,0.44,Y,2
31,72000,MORTGAGE,6,VENTURE,B,10000,10.50,0.14,N,7
29,38000,RENT,2,DEBTCONSOLIDATION,D,14000,14.90,0.37,N,5
46,135000,OWN,15,HOMEIMPROVEMENT,A,18000,6.90,0.13,N,18
26,31000,OTHER,1.5,MEDICAL,D,9000,15.20,0.29,Y,3
33,64000,MORTGAGE,5,EDUCATION,C,16000,12.75,0.25,N,8
21,19500,RENT,0.5,MEDICAL,F,8500,19.10,0.44,Y,2
38,88000,MORTGAGE,9,VENTURE,A,12000,7.88,0.14,N,11
25,29500,RENT,2,EDUCATION,E,13000,17.10,0.44,N,4
44,92000,OWN,11,PERSONAL,B,8000,8.90,0.09,N,15
25,34000,RENT,1,DEBTCONSOLIDATION,E,14500,17.45,0.43,Y,3
36,78000,MORTGAGE,7,HOMEIMPROVEMENT,B,14000,9.99,0.18,N,9
28,42000,RENT,3.5,DEBTCONSOLIDATION,C,13500,13.80,0.32,N,6
52,145000,OWN,20,VENTURE,A,22000,6.50,0.15,N,22
23,25000,RENT,1,PERSONAL,F,11500,18.90,0.46,Y,2
30,51000,RENT,4,PERSONAL,C,11000,12.90,0.22,N,6
39,84000,MORTGAGE,10,EDUCATION,A,10000,7.20,0.12,N,13
28,39000,OTHER,2.5,MEDICAL,D,12000,15.60,0.31,N,5
34,67000,OWN,6,HOMEIMPROVEMENT,B,9000,9.60,0.13,N,8
42,102000,MORTGAGE,14,VENTURE,B,17500,10.15,0.17,N,16`;

const REQUIRED_FIELDS = [
  ["person_age", "Integer (e.g. 28)"],
  ["person_income", "Annual $ (e.g. 55000)"],
  ["person_home_ownership", "RENT | OWN | MORTGAGE | OTHER"],
  ["person_emp_length", "Years (e.g. 3.5)"],
  [
    "loan_intent",
    "PERSONAL | EDUCATION | MEDICAL | VENTURE | HOMEIMPROVEMENT | DEBTCONSOLIDATION",
  ],
  ["loan_grade", "A | B | C | D | E | F | G"],
  ["loan_amnt", "Amount $ (e.g. 12000)"],
  ["loan_int_rate", "Rate % (e.g. 11.5)"],
  ["loan_percent_income", "Optional (auto-calculated)"],
  ["cb_person_default_on_file", "Y | N"],
  ["cb_person_cred_hist_length", "Integer years (e.g. 5)"],
];

const PREVIEW_COLUMNS = [
  "Age",
  "Income",
  "Home",
  "Emp",
  "Intent",
  "Grade",
  "Loan",
  "Rate",
  "DTI",
  "Default",
  "Hist",
];

const PAGE_SIZE = 10;

export default function BatchUploadPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewPage, setPreviewPage] = useState(1);
  const [headerTone, setHeaderTone] = useState("red");
  const [dragging, setDragging] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [copied, setCopied] = useState(false);

  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inspectFile = async (f) => {
    setFile(f);
    setData(null);
    setError("");
    setSelectedRow(null);
    setPreviewPage(1);
    if (!f) {
      setPreview(null);
      return;
    }
    const text = await f.text();
    const lines = text
      .trim()
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0);
    const headers = lines[0]?.split(",") || [];
    const rows = lines.slice(1).map((l) => l.split(","));
    setPreview({
      totalRows: rows.length,
      headers,
      rows,
    });
  };

  const scoreFile = async (targetFile) => {
    setLoading(true);
    setError("");
    setData(null);
    setSelectedRow(null);
    setSortBy(null);

    try {
      const formData = new FormData();
      formData.append("file", targetFile);
      const res = await fetch(`${API_URL}/predict-batch`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Batch scoring failed");
      setData(json);
    } catch (err) {
      setError(err.message || "Could not process CSV file.");
    } finally {
      setLoading(false);
    }
  };

  const runLiveSample = async () => {
    const sampleFile = new File([SAMPLE_CSV], "sample_credit_applicants.csv", {
      type: "text/csv",
    });
    await inspectFile(sampleFile);
    await scoreFile(sampleFile);
  };

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_credit_applicants.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyHeader = () => {
    navigator.clipboard.writeText(CSV_HEADER);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadScoredCsv = () => {
    if (!data?.rows?.length) return;
    const headers = Object.keys(data.rows[0]);
    const lines = data.rows.map((row) =>
      headers.map((h) => JSON.stringify(row[h] ?? "")).join(","),
    );
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scored_credit_results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSort = (col) => {
    if (sortBy === col) setSortAsc((a) => !a);
    else {
      setSortBy(col);
      setSortAsc(false);
    }
  };

  const filteredRows = (data?.rows || [])
    .filter((r) => {
      if (filter === "LOW" && r.Result !== "Low Risk") return false;
      if (filter === "HIGH" && r.Result !== "High Risk") return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          String(r.loan_intent).toLowerCase().includes(q) ||
          String(r.loan_grade).toLowerCase().includes(q) ||
          String(r.person_home_ownership).toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (!sortBy) return 0;
      const diff = Number(a[sortBy]) - Number(b[sortBy]);
      return sortAsc ? diff : -diff;
    });

  const lowPct =
    data?.summary?.total > 0
      ? Math.round((data.summary.low_risk / data.summary.total) * 100)
      : 0;

  const totalPreviewRows = preview?.rows?.length || 0;
  const totalPreviewPages = Math.max(
    1,
    Math.ceil(totalPreviewRows / PAGE_SIZE),
  );
  const safePage = Math.min(Math.max(1, previewPage), totalPreviewPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, totalPreviewRows);
  const pagedRows = (preview?.rows || []).slice(startIdx, endIdx);

  const featureHeadingClass =
    headerTone === "green"
      ? "text-emerald-700 bg-emerald-50/90 border-b border-emerald-200/80"
      : "text-rose-700 bg-rose-50/90 border-b border-rose-200/80";

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">
            Batch CSV Scoring
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Upload a borrower spreadsheet or run our 25-applicant sample in one
            click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSchema((s) => !s)}
            className="px-3 py-2 text-xs font-medium rounded-xl bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
          >
            {showSchema ? "Hide Format Guide" : "CSV Format Guide"}
          </button>
          <button
            type="button"
            onClick={downloadSample}
            className="px-3 py-2 text-xs font-medium rounded-xl bg-white border border-zinc-200 text-zinc-700 hover:border-emerald-600/50 hover:text-emerald-700 transition cursor-pointer"
          >
            Download Sample
          </button>
          <button
            type="button"
            onClick={runLiveSample}
            disabled={loading}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            Try 25 Sample Rows →
          </button>
        </div>
      </div>

      {showSchema && (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-zinc-800">
              Required CSV Columns (11 Fields)
            </p>
            <button
              type="button"
              onClick={copyHeader}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition cursor-pointer"
            >
              {copied ? "Copied Header ✓" : "Copy CSV Header"}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {REQUIRED_FIELDS.map(([col, rule]) => (
              <div
                key={col}
                className="px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200/70"
              >
                <code className="text-[11px] font-mono font-medium text-emerald-700">
                  {col}
                </code>
                <p className="text-[11px] text-zinc-500 truncate">{rule}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 space-y-4 shadow-xs">
        {!file ? (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) inspectFile(f);
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-all cursor-pointer ${
              dragging
                ? "border-emerald-600 bg-emerald-50/40 scale-[0.995]"
                : "border-zinc-200 hover:border-emerald-600/50 bg-zinc-50/40"
            }`}
          >
            <div className="h-12 w-12 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-600 mb-3 shadow-2xs">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0-12l-4 4m4-4l4 4"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-900">
              Drop your borrower CSV here, or{" "}
              <span className="text-emerald-700">browse files</span>
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              Instant vectorized scoring via FastAPI
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => inspectFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center text-xs font-bold">
                  CSV
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {file.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {preview?.totalRows ?? 0} applicants detected ·{" "}
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => inspectFile(null)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg text-zinc-600 hover:bg-zinc-200/70 transition cursor-pointer"
                >
                  Change File
                </button>
                <button
                  type="button"
                  onClick={() => scoreFile(file)}
                  disabled={loading}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Scoring...
                    </>
                  ) : (
                    "Score All Applicants"
                  )}
                </button>
              </div>
            </div>

            {!data && totalPreviewRows > 0 && (
              <div className="rounded-xl border border-zinc-200 overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-800">
                      Preview ({startIdx + 1}–{endIdx} of {totalPreviewRows}{" "}
                      rows)
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-200/70 text-zinc-700">
                      Page {safePage} / {totalPreviewPages}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-zinc-500 mr-1">
                      Header Color:
                    </span>
                    <button
                      type="button"
                      onClick={() => setHeaderTone("red")}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition cursor-pointer ${
                        headerTone === "red"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-rose-700 border-rose-200 hover:bg-rose-50"
                      }`}
                    >
                      Red
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeaderTone("green")}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition cursor-pointer ${
                        headerTone === "green"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                      }`}
                    >
                      Green
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr>
                        {PREVIEW_COLUMNS.map((col) => (
                          <th
                            key={col}
                            className={`px-3 py-2.5 font-bold tracking-wide whitespace-nowrap ${featureHeadingClass}`}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 text-zinc-700 font-mono text-[11px]">
                      {pagedRows.map((row, idx) => (
                        <tr
                          key={startIdx + idx}
                          className="hover:bg-zinc-50/80 transition-colors"
                        >
                          <td className="px-3 py-2.5">{row[0]}</td>
                          <td className="px-3 py-2.5">
                            ${Number(row[1]).toLocaleString()}
                          </td>
                          <td className="px-3 py-2.5 font-sans">{row[2]}</td>
                          <td className="px-3 py-2.5">{row[3]}y</td>
                          <td className="px-3 py-2.5 font-sans">{row[4]}</td>
                          <td className="px-3 py-2.5 font-sans font-bold text-zinc-900">
                            {row[5]}
                          </td>
                          <td className="px-3 py-2.5">
                            ${Number(row[6]).toLocaleString()}
                          </td>
                          <td className="px-3 py-2.5">{row[7]}%</td>
                          <td className="px-3 py-2.5">{row[8]}</td>
                          <td className="px-3 py-2.5 font-sans">{row[9]}</td>
                          <td className="px-3 py-2.5">{row[10]}y</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-500">
                    Showing{" "}
                    <span className="font-semibold text-zinc-800">
                      {startIdx + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-zinc-800">
                      {endIdx}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-zinc-800">
                      {totalPreviewRows}
                    </span>{" "}
                    records
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                      disabled={safePage <= 1}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewPage((p) =>
                          Math.min(totalPreviewPages, p + 1),
                        )
                      }
                      disabled={safePage >= totalPreviewPages}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-900 border border-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}
      </div>

      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Applicants"
              value={data.summary.total}
              sub="Scored rows"
            />
            <StatCard
              label="Low Risk"
              value={data.summary.low_risk}
              sub={`${lowPct}% approval rate`}
              accent="text-emerald-700"
            />
            <StatCard
              label="High Risk"
              value={data.summary.high_risk}
              sub={`Above ${data.summary.threshold}% cutoff`}
              accent="text-rose-600"
            />
            <StatCard
              label="Avg. Default Risk"
              value={`${data.summary.avg_probability}%`}
              sub="Batch mean"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-1 rounded-xl bg-zinc-200/60 border border-zinc-200/80">
                {[
                  { id: "ALL", label: `All (${data.summary.total})` },
                  { id: "LOW", label: `Low Risk (${data.summary.low_risk})` },
                  {
                    id: "HIGH",
                    label: `High Risk (${data.summary.high_risk})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                      filter === f.id
                        ? "bg-white text-zinc-900 shadow-2xs"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="Search grade or intent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-xl bg-white border border-zinc-200 px-3 py-1.5 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <button
              type="button"
              onClick={downloadScoredCsv}
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white transition cursor-pointer"
            >
              Export Scored CSV
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div
              className={`${
                selectedRow ? "lg:col-span-8" : "lg:col-span-12"
              } bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs`}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500 uppercase">
                    <tr>
                      <th className="px-4 py-3 font-medium">Intent</th>
                      <th
                        onClick={() => toggleSort("person_income")}
                        className="px-4 py-3 font-medium cursor-pointer hover:text-zinc-900"
                      >
                        Income{" "}
                        {sortBy === "person_income"
                          ? sortAsc
                            ? "↑"
                            : "↓"
                          : ""}
                      </th>
                      <th
                        onClick={() => toggleSort("loan_amnt")}
                        className="px-4 py-3 font-medium cursor-pointer hover:text-zinc-900"
                      >
                        Loan{" "}
                        {sortBy === "loan_amnt" ? (sortAsc ? "↑" : "↓") : ""}
                      </th>
                      <th className="px-4 py-3 font-medium">Grade</th>
                      <th
                        onClick={() => toggleSort("default_probability")}
                        className="px-4 py-3 font-medium cursor-pointer hover:text-zinc-900"
                      >
                        Risk Score{" "}
                        {sortBy === "default_probability"
                          ? sortAsc
                            ? "↑"
                            : "↓"
                          : ""}
                      </th>
                      <th className="px-4 py-3 font-medium">Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredRows.map((row, i) => {
                      const high = row.Result === "High Risk";
                      const active = selectedRow === row;
                      return (
                        <tr
                          key={i}
                          onClick={() => setSelectedRow(row)}
                          className={`cursor-pointer transition ${
                            active ? "bg-emerald-50/50" : "hover:bg-zinc-50/80"
                          }`}
                        >
                          <td className="px-4 py-3 text-xs font-medium text-zinc-700">
                            {row.loan_intent}
                          </td>
                          <td className="px-4 py-3 font-medium tabular-nums">
                            ${Number(row.person_income).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 tabular-nums">
                            ${Number(row.loan_amnt).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-medium">
                            {row.loan_grade}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-14 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    high ? "bg-rose-600" : "bg-emerald-600"
                                  }`}
                                  style={{
                                    width: `${Math.min(
                                      row.default_probability,
                                      100,
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span className="font-mono text-xs tabular-nums">
                                {row.default_probability}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <RiskBadge result={row.Result} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedRow && (
              <aside className="lg:col-span-4 bg-white border border-zinc-200/80 rounded-2xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Applicant Breakdown
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {selectedRow.loan_intent} · Grade {selectedRow.loan_grade}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRow(null)}
                    className="text-xs text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold tabular-nums text-zinc-900">
                    {selectedRow.default_probability}%
                  </span>
                  <RiskBadge result={selectedRow.Result} />
                </div>

                <div className="divide-y divide-zinc-100 text-xs">
                  {[
                    ["Age", `${selectedRow.person_age} yrs`],
                    [
                      "Annual Income",
                      `$${Number(selectedRow.person_income).toLocaleString()}`,
                    ],
                    ["Home Ownership", selectedRow.person_home_ownership],
                    ["Employment", `${selectedRow.person_emp_length} yrs`],
                    [
                      "Loan Amount",
                      `$${Number(selectedRow.loan_amnt).toLocaleString()}`,
                    ],
                    ["Interest Rate", `${selectedRow.loan_int_rate}%`],
                    ["Loan-to-Income", selectedRow.loan_percent_income],
                    ["Prior Default", selectedRow.cb_person_default_on_file],
                    [
                      "Credit History",
                      `${selectedRow.cb_person_cred_hist_length} yrs`,
                    ],
                  ].map(([k, v]) => (
                    <div key={k} className="py-2 flex justify-between">
                      <span className="text-zinc-500">{k}</span>
                      <span className="font-medium text-zinc-900">{v}</span>
                    </div>
                  ))}
                </div>
              </aside>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

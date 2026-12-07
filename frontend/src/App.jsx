import { useState, useEffect } from "react";
import { API_URL, PRESETS } from "./data/constants";
import Sidebar from "./components/Sidebar";
import OverviewPage from "./pages/OverviewPage";
import AssessmentPage from "./pages/AssessmentPage";
import BatchUploadPage from "./pages/BatchUploadPage";
import HistoryPage from "./pages/HistoryPage";
import HowItWorksPage from "./pages/HowItWorksPage";

export default function App() {
  const [page, setPage] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [form, setForm] = useState(PRESETS.low.data);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(null);

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("credit_risk_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("credit_risk_history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((r) => setApiOnline(r.ok))
      .catch(() => setApiOnline(false));
  }, []);

  const ratio =
    form.person_income > 0 ? form.loan_amnt / form.person_income : 0;
  const loanPercentIncome = ratio.toFixed(2);
  const ratioPct = Math.min(Math.round(ratio * 100), 100);

  const monthlyRate = form.loan_int_rate / 100 / 12;
  const estMonthly =
    form.loan_amnt > 0
      ? monthlyRate > 0
        ? (form.loan_amnt * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -36))
        : form.loan_amnt / 36
      : 0;

  const handleNumberChange = (name, raw) => {
    setForm((prev) => ({
      ...prev,
      [name]: raw === "" ? "" : Number(raw),
    }));
  };

  const handleSelectChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const applyPreset = (key, goToForm = false) => {
    setForm(PRESETS[key].data);
    setResult(null);
    setError("");
    if (goToForm) setPage("assess");
  };

  const handleReset = () => {
    setForm(PRESETS.low.data);
    setResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          loan_percent_income: Number(loanPercentIncome),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Prediction failed");
      setResult(data);
      setApiOnline(true);

      const entry = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        input: { ...form, loan_percent_income: Number(loanPercentIncome) },
        output: data,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    } catch (err) {
      setError(err.message || "Could not connect to FastAPI server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row">
      <Sidebar
        page={page}
        setPage={setPage}
        historyCount={history.length}
        apiOnline={apiOnline}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />

      <main className="flex-1 md:overflow-y-auto p-5 sm:p-8 lg:p-10">
        <div className="max-w-6xl w-full mx-auto">
          {page === "overview" && (
            <OverviewPage
              history={history}
              onStartNew={() => setPage("assess")}
              onViewHistory={() => setPage("history")}
              onLoadPreset={(k) => applyPreset(k, true)}
            />
          )}

          {page === "assess" && (
            <AssessmentPage
              form={form}
              result={result}
              error={error}
              loading={loading}
              loanPercentIncome={loanPercentIncome}
              ratioPct={ratioPct}
              estMonthly={estMonthly}
              onNumberChange={handleNumberChange}
              onSelectChange={handleSelectChange}
              onApplyPreset={(k) => applyPreset(k, false)}
              onReset={handleReset}
              onSubmit={handleSubmit}
            />
          )}

          {page === "batch" && <BatchUploadPage />}

          {page === "history" && (
            <HistoryPage
              history={history}
              onClear={() => setHistory([])}
              onReload={(entry) => {
                setForm(entry.input);
                setResult(entry.output);
                setPage("assess");
              }}
            />
          )}

          {page === "how" && (
            <HowItWorksPage onLoadPreset={(k) => applyPreset(k, true)} />
          )}
        </div>
      </main>
    </div>
  );
}

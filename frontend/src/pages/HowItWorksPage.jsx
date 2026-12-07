import { useState } from "react";
import { PRESETS } from "../data/constants";

const PIPELINE_STAGES = [
  {
    id: "normalize",
    index: "01",
    label: "Feature Engineering",
    duration: "~2 ms",
    headline: "Raw inputs synthesized into 11 model signals",
    body: "FastAPI validates incoming applicant fields against strict numeric and categorical bounds, then derives the Debt-to-Income ratio directly from principal and annual earnings.",
    inputTag: "Applicant Payload",
    inputSample: "income: $95,000 · loan: $9,500 · grade: A",
    outputTag: "Derived Feature",
    outputSample: "loan_percent_income = 0.10 (10.0%)",
  },
  {
    id: "calibrate",
    index: "02",
    label: "Calibrated XGBoost",
    duration: "~6 ms",
    headline: "Non-linear tree scoring with probability calibration",
    body: "Gradient-boosted decision trees evaluate multi-variable interactions—such as high APR paired with thin credit depth—and pass raw log-odds through sigmoid calibration.",
    inputTag: "Feature Vector (11D)",
    inputSample: "[35, 95000, OWN, 8.0, 9500, 7.49, ...]",
    outputTag: "Calibrated Output",
    outputSample: "P(Default) = 0.148 → 14.8%",
  },
  {
    id: "route",
    index: "03",
    label: "Decision Gating",
    duration: "<1 ms",
    headline: "Threshold comparison & underwriting routing",
    body: "The calibrated default probability is benchmarked against the tuned policy threshold. Applications below cutoff qualify for standard approval; elevated scores route to manual review.",
    inputTag: "Policy Benchmark",
    inputSample: "Score 14.8% vs. Decision Cutoff",
    outputTag: "Routing Verdict",
    outputSample: "Low Risk · Standard Approval",
  },
];

const MODEL_SIGNALS = [
  {
    name: "Loan-to-Income Ratio",
    field: "loan_percent_income",
    group: "Loan",
    weightPct: 92,
    tier: "Primary Driver",
    safe: "< 20%",
    moderate: "20% – 35%",
    elevated: "> 35%",
    safeShare: 38,
    modShare: 30,
    detail:
      "Share of gross annual earnings consumed by the requested principal. High ratios create acute monthly repayment strain regardless of total income.",
  },
  {
    name: "Prior Default on File",
    field: "cb_person_default_on_file",
    group: "Credit Bureau",
    weightPct: 88,
    tier: "Primary Driver",
    safe: "No (Clean)",
    moderate: "—",
    elevated: "Yes (Flagged)",
    safeShare: 55,
    modShare: 0,
    detail:
      "Bureau indicator of past credit delinquency. A historical default flag is one of the strongest statistical predictors of future default.",
  },
  {
    name: "Loan Grade",
    field: "loan_grade",
    group: "Loan",
    weightPct: 84,
    tier: "Primary Driver",
    safe: "Grades A – B",
    moderate: "Grades C – D",
    elevated: "Grades E – G",
    safeShare: 32,
    modShare: 33,
    detail:
      "Internal credit quality grade assigned from A (prime) to G (subprime), summarizing baseline underwriting tier before model scoring.",
  },
  {
    name: "Interest Rate",
    field: "loan_int_rate",
    group: "Loan",
    weightPct: 74,
    tier: "High Influence",
    safe: "5.0% – 10.0%",
    moderate: "10.1% – 16.0%",
    elevated: "> 16.0%",
    safeShare: 35,
    modShare: 32,
    detail:
      "Annual percentage rate attached to the loan. Higher APRs compound monthly debt service costs and reflect elevated baseline risk.",
  },
  {
    name: "Annual Income",
    field: "person_income",
    group: "Borrower",
    weightPct: 70,
    tier: "High Influence",
    safe: "$65,000+",
    moderate: "$30k – $64.9k",
    elevated: "< $30,000",
    safeShare: 45,
    modShare: 30,
    detail:
      "Verified gross yearly income used to measure disposable cash cushion against unexpected living expenses.",
  },
  {
    name: "Home Ownership",
    field: "person_home_ownership",
    group: "Borrower",
    weightPct: 58,
    tier: "Moderate",
    safe: "Own / Mortgage",
    moderate: "Rent",
    elevated: "Other",
    safeShare: 48,
    modShare: 32,
    detail:
      "Residential tenure status. Outright ownership and active mortgages historically correlate with lower default rates.",
  },
  {
    name: "Employment Length",
    field: "person_emp_length",
    group: "Borrower",
    weightPct: 54,
    tier: "Moderate",
    safe: "4+ years",
    moderate: "1 – 3 years",
    elevated: "< 1 year",
    safeShare: 44,
    modShare: 31,
    detail:
      "Continuous tenure at the applicant's current employer, indicating income continuity over the loan horizon.",
  },
  {
    name: "Loan Intent",
    field: "loan_intent",
    group: "Loan",
    weightPct: 50,
    tier: "Moderate",
    safe: "Venture / Edu",
    moderate: "Personal / Home",
    elevated: "Debt / Medical",
    safeShare: 40,
    modShare: 32,
    detail:
      "Stated purpose of funds. Historical repayment performance varies across productive investment vs. urgent liquidity needs.",
  },
  {
    name: "Loan Amount",
    field: "loan_amnt",
    group: "Loan",
    weightPct: 48,
    tier: "Moderate",
    safe: "$2k – $10k",
    moderate: "$10k – $20k",
    elevated: "> $20,000",
    safeShare: 42,
    modShare: 30,
    detail:
      "Requested principal in USD. Larger loan sizes amplify repayment burden when paired with higher interest tiers.",
  },
  {
    name: "Credit History Length",
    field: "cb_person_cred_hist_length",
    group: "Credit Bureau",
    weightPct: 40,
    tier: "Supporting",
    safe: "6+ years",
    moderate: "2 – 5 years",
    elevated: "< 2 years",
    safeShare: 48,
    modShare: 30,
    detail:
      "Years elapsed since the applicant's first credit line opened. Deeper files provide stronger behavioral signal.",
  },
  {
    name: "Applicant Age",
    field: "person_age",
    group: "Borrower",
    weightPct: 34,
    tier: "Supporting",
    safe: "28 – 55 yrs",
    moderate: "22 – 27 yrs",
    elevated: "18 – 21 yrs",
    safeShare: 52,
    modShare: 28,
    detail:
      "Borrower age in years, evaluated contextually alongside credit depth and employment stability.",
  },
];

export default function HowItWorksPage({ onLoadPreset }) {
  const [stageIdx, setStageIdx] = useState(0);
  const [simRatio, setSimRatio] = useState(16);
  const [simGrade, setSimGrade] = useState("B");
  const [simDefault, setSimDefault] = useState(false);
  const [groupFilter, setGroupFilter] = useState("All");
  const [selectedSignal, setSelectedSignal] = useState(MODEL_SIGNALS[0]);

  const ratioPts = Math.round(simRatio * 0.65);
  const gradePts = { A: 4, B: 9, C: 16, D: 25, E: 34, F: 42, G: 49 }[simGrade];
  const defaultPts = simDefault ? 26 : 0;

  const score = Math.min(96, Math.max(4, ratioPts + gradePts + defaultPts));
  const isHighRisk = score >= 50;

  const visibleSignals =
    groupFilter === "All"
      ? MODEL_SIGNALS
      : MODEL_SIGNALS.filter((s) => s.group === groupFilter);

  const currentStage = PIPELINE_STAGES[stageIdx];

  return (
    <div className="space-y-10 pb-12">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-zinc-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
            <span>Calibrated XGBoost Engine</span>
            <span className="text-zinc-400">/</span>
            <span>11 Input Signals</span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-semibold text-cyan-950 tracking-tight">
            Underwriting Methodology
          </h1>
          <p className="text-sm text-zinc-700 leading-relaxed">
            Understand how applicant records are transformed, scored for default
            probability, and benchmarked against policy cutoffs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {Object.entries(PRESETS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => onLoadPreset(key)}
              className="px-3.5 py-2 rounded-lg bg-white border border-zinc-200 hover:border-zinc-900 text-xs font-medium text-zinc-800 hover:text-zinc-950 transition cursor-pointer"
            >
              Load {item.label}
            </button>
          ))}
        </div>
      </header>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-950">
            Scoring Architecture
          </h2>
          <span className="text-xs font-mono font-medium text-zinc-700">
            End-to-end latency &lt; 10ms
          </span>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-300 border-b border-zinc-200">
            {PIPELINE_STAGES.map((st, idx) => {
              const active = idx === stageIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`relative p-5 text-left transition cursor-pointer ${
                    active ? "bg-zinc-100/80" : "bg-white hover:bg-zinc-50"
                  }`}
                >
                  {active && (
                    <span className="absolute inset-x-0 top-0 h-0.5 bg-blue-950" />
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-mono font-semibold ${
                        active ? "text-blue-950" : "text-zinc-700"
                      }`}
                    >
                      {st.index}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-zinc-700">
                      {st.duration}
                    </span>
                  </div>
                  <p
                    className={`text-sm font-semibold mt-2 ${
                      active ? "text-zinc-950" : "text-zinc-800"
                    }`}
                  >
                    {st.label}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-2">
              <h3 className="text-base font-semibold text-zinc-950">
                {currentStage.headline}
              </h3>
              <p className="text-sm text-zinc-700 leading-relaxed">
                {currentStage.body}
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-700">
                  {currentStage.inputTag}
                </span>
                <p className="text-xs font-mono font-medium text-zinc-900 leading-relaxed">
                  {currentStage.inputSample}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-zinc-200 shadow-2xs space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-700">
                    {currentStage.outputTag}
                  </span>
                </div>
                <p className="text-xs font-mono font-semibold text-zinc-950 leading-relaxed">
                  {currentStage.outputSample}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Sensitivity Sandbox
          </h2>
          <span className="text-xs font-medium text-slate-700">
            Simulate how core risk drivers shift default probability
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-800">
                  Loan-to-Income Ratio
                </label>
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200/70">
                  {simRatio}%
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="65"
                value={simRatio}
                onChange={(e) => setSimRatio(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-medium text-slate-700 font-mono">
                <span>5%</span>
                <span>20%</span>
                <span>35%</span>
                <span>50%</span>
                <span>65%</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Credit Facility Grade
                </span>
                <span className="text-[11px] font-medium text-slate-700">
                  A (Prime) → G (Subprime)
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {["A", "B", "C", "D", "E", "F", "G"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSimGrade(g)}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      simGrade === g
                        ? "bg-teal-50/80 border-teal-600 text-teal-900 shadow-2xs"
                        : "bg-slate-50/60 border-slate-200 text-slate-800 hover:bg-white hover:border-slate-300"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Historical Default on Bureau File
                </p>
                <p className="text-[11px] text-slate-700 mt-0.5">
                  Prior delinquency record reported by credit bureau
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setSimDefault(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    !simDefault
                      ? "bg-white text-slate-950 shadow-2xs"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  Clean (No)
                </button>
                <button
                  type="button"
                  onClick={() => setSimDefault(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    simDefault
                      ? "bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  Flagged (Yes)
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Estimated Default Probability
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    isHighRisk
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-teal-50 text-teal-800 border-teal-200"
                  }`}
                >
                  {isHighRisk ? "Manual Review" : "Standard Approval"}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span
                  className={`text-4xl font-semibold tracking-tight font-mono ${
                    isHighRisk ? "text-rose-600" : "text-slate-900"
                  }`}
                >
                  {score}%
                </span>
                <span className="text-xs font-medium text-slate-700">
                  vs. 50% policy cutoff
                </span>
              </div>

              <div className="relative pt-2 pb-1">
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isHighRisk ? "bg-rose-500" : "bg-teal-600"
                    }`}
                    style={{ width: `${score}%` }}
                  />
                </div>
                <div
                  className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                  title="Decision Cutoff (50%)"
                >
                  <div className="w-0.5 h-6 bg-slate-400" />
                  <span className="text-[10px] font-mono font-semibold text-slate-700 mt-0.5">
                    50%
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-700">
                    Debt burden ({simRatio}% LTI)
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    +{ratioPts}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-700">
                    Facility tier (Grade {simGrade})
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    +{gradePts}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-700">Bureau default flag</span>
                  <span
                    className={`font-mono font-semibold ${
                      simDefault ? "text-rose-600" : "text-slate-700"
                    }`}
                  >
                    {simDefault ? `+${defaultPts}%` : "0%"}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLoadPreset(isHighRisk ? "high" : "low")}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-900 text-xs font-semibold transition cursor-pointer"
            >
              Test {isHighRisk ? "High Risk" : "Low Risk"} Profile in Live
              Scorer →
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Model Signals & Threshold Matrix
            </h2>
            <p className="text-xs text-zinc-700 mt-0.5">
              Select any feature to inspect its relative weight and underwriting
              zones.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-zinc-100 border border-zinc-200/80 self-start sm:self-auto">
            {["All", "Borrower", "Loan", "Credit Bureau"].map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => {
                  setGroupFilter(grp);
                  const list =
                    grp === "All"
                      ? MODEL_SIGNALS
                      : MODEL_SIGNALS.filter((s) => s.group === grp);
                  if (list.length > 0) setSelectedSignal(list[0]);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  groupFilter === grp
                    ? "bg-white text-zinc-950 shadow-2xs"
                    : "text-zinc-700 hover:text-zinc-950"
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-2xl divide-y divide-zinc-100 overflow-hidden">
            {visibleSignals.map((sig) => {
              const isSelected = selectedSignal.field === sig.field;
              return (
                <button
                  key={sig.field}
                  type="button"
                  onClick={() => setSelectedSignal(sig)}
                  className={`w-full px-5 py-3.5 text-left flex items-center justify-between gap-4 transition cursor-pointer ${
                    isSelected
                      ? "bg-cyan-950 text-white"
                      : "bg-white hover:bg-zinc-50 text-zinc-900"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{sig.name}</p>
                    <p
                      className={`text-[11px] font-mono truncate mt-0.5 ${
                        isSelected ? "text-red-300" : "text-blue-800"
                      }`}
                    >
                      {sig.field}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-16 h-1.5 rounded-full bg-zinc-200/40 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isSelected ? "bg-white" : "bg-zinc-800"
                        }`}
                        style={{ width: `${sig.weightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] w-16 text-right ${
                        isSelected ? "text-zinc-200" : "text-zinc-700"
                      }`}
                    >
                      {sig.group}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-8 bg-white border border-zinc-200 rounded-2xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-zinc-900">
                    {selectedSignal.name}
                  </h3>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-red-200 text-zinc-800">
                    {selectedSignal.tier}
                  </span>
                </div>
                <code className="text-xs font-mono font-semibold text-emerald-700 mt-1 block">
                  {selectedSignal.field}
                </code>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-zinc-600 block">
                  Relative Signal
                </span>
                <span className="text-sm font-mono font-semibold text-zinc-900">
                  {selectedSignal.weightPct}/100
                </span>
              </div>
            </div>

            <p className="text-sm text-zinc-700 leading-relaxed">
              {selectedSignal.detail}
            </p>

            <div className="space-y-3">
              <div className="flex justify-between text-[11px] font-medium text-zinc-700">
                <span>Underwriting Threshold Zones</span>
                <span>Risk Sensitivity</span>
              </div>

              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-zinc-100 gap-0.5">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${selectedSignal.safeShare}%` }}
                />
                {selectedSignal.modShare > 0 && (
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${selectedSignal.modShare}%` }}
                  />
                )}
                <div className="h-full bg-rose-600 flex-1" />
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-[11px] font-medium text-zinc-700 block">
                    Low Risk
                  </span>
                  <span className="text-xs font-semibold text-emerald-800 mt-0.5 block">
                    {selectedSignal.safe}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-[11px] font-medium text-zinc-700 block">
                    Moderate
                  </span>
                  <span className="text-xs font-semibold text-zinc-900 mt-0.5 block">
                    {selectedSignal.moderate}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-[11px] font-medium text-zinc-700 block">
                    Elevated Risk
                  </span>
                  <span className="text-xs font-semibold text-rose-700 mt-0.5 block">
                    {selectedSignal.elevated}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

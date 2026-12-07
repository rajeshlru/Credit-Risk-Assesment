import { useState, useEffect } from "react";
import {
  PRESETS,
  HOME_OPTIONS,
  INTENT_OPTIONS,
  GRADE_OPTIONS,
  DEFAULT_OPTIONS,
} from "../data/constants";
import {
  CustomSelect,
  Section,
  Field,
  RiskBadge,
  inputClass,
} from "../components/UI";

const UI_THEME = {
  sectionTitle: "text-red-800 font-bold tracking-wider",
  featureLabel: "text-cyan-700 font-semibold text-[12.5px]",
};

export default function AssessmentPage({
  form,
  result,
  error,
  loading,
  loanPercentIncome,
  ratioPct,
  estMonthly,
  onNumberChange,
  onSelectChange,
  onApplyPreset,
  onReset,
  onSubmit,
}) {
  const isHighRisk = result?.Result === "High Risk";
  const targetProb = result
    ? Math.min(Math.max(result.default_probability, 0), 100)
    : 0;
  const threshold = result?.threshold ?? 50;

  const [displayProb, setDisplayProb] = useState(0);

  useEffect(() => {
    if (!result) return;

    let frameId;
    const duration = 650;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayProb(Number((targetProb * eased).toFixed(2)));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [result, targetProb]);

  const shownProb = result ? displayProb : 0;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (shownProb / 100) * circumference;

  const monthlyIncome = form.person_income > 0 ? form.person_income / 12 : 0;
  const paymentBurdenPct =
    monthlyIncome > 0 ? Math.round((estMonthly / monthlyIncome) * 100) : 0;
  const totalPayable = Math.round(estMonthly * 36);
  const totalInterest = Math.max(0, totalPayable - Number(form.loan_amnt || 0));

  const signals = [
    {
      label: "Debt-to-Income Ratio",
      value: `${ratioPct}% (${loanPercentIncome})`,
      tag: ratioPct > 35 ? "Elevated" : ratioPct > 20 ? "Moderate" : "Healthy",
      status: ratioPct > 35 ? "high" : ratioPct > 20 ? "mid" : "good",
    },
    {
      label: "Credit Facility Tier",
      value: `Grade ${form.loan_grade}`,
      tag: ["E", "F", "G"].includes(form.loan_grade)
        ? "Subprime"
        : ["C", "D"].includes(form.loan_grade)
          ? "Near-Prime"
          : "Prime",
      status: ["E", "F", "G"].includes(form.loan_grade)
        ? "high"
        : ["C", "D"].includes(form.loan_grade)
          ? "mid"
          : "good",
    },
    {
      label: "Bureau Default History",
      value:
        form.cb_person_default_on_file === "Y"
          ? "Flagged (Yes)"
          : "Clean Record",
      tag: form.cb_person_default_on_file === "Y" ? "Adverse" : "Verified",
      status: form.cb_person_default_on_file === "Y" ? "high" : "good",
    },
    {
      label: "Monthly Installment (36m)",
      value: `$${Math.round(estMonthly).toLocaleString()}/mo`,
      tag: `${paymentBurdenPct}% of pay`,
      status: paymentBurdenPct > 25 ? "mid" : "neutral",
    },
  ];

  const statusStyles = {
    good: {
      dot: "bg-emerald-500",
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    mid: {
      dot: "bg-amber-500",
      pill: "bg-amber-50 text-amber-800 border-amber-200",
    },
    high: {
      dot: "bg-rose-600",
      pill: "bg-rose-50 text-rose-700 border-rose-200",
    },
    neutral: {
      dot: "bg-cyan-600",
      pill: "bg-cyan-50 text-cyan-800 border-cyan-200",
    },
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-3.5 lg:h-[calc(100vh-5rem)] lg:overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 shadow-2xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-cyan-950 text-white flex items-center justify-center font-semibold text-sm"></div>
          <div>
            <h1 className="text-base sm:text-lg font-semibold text-zinc-900 tracking-tight">
              Credit Risk Assessment
            </h1>
          </div>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-100 border border-zinc-200/80">
          <span className="px-2 py-0.5 text-[11px] font-semibold text-zinc-600 select-none">
            Presets:
          </span>
          {Object.entries(PRESETS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => onApplyPreset(key)}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white hover:bg-cyan-950 border border-zinc-200/80 hover:border-cyan-950 text-zinc-800 hover:text-white transition cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0">
        <form
          onSubmit={onSubmit}
          className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-2xs min-h-0"
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-zinc-500 shrink-0">
            <div>
              <h2 className="text-sm font-bold text-gray-950">
                Applicant & Facility Inputs
              </h2>
              <p className="text-xs text-fuchsia-800 mt-0.5">
                Borrower profile, loan terms, and bureau history
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 transition cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="space-y-3">
            <Section
              title={
                <span className={UI_THEME.sectionTitle}>Applicant Profile</span>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Field
                  label={<span className={UI_THEME.featureLabel}>Age</span>}
                >
                  <div className="relative">
                    <input
                      type="number"
                      min="18"
                      max="100"
                      required
                      value={form.person_age}
                      onChange={(e) =>
                        onNumberChange("person_age", e.target.value)
                      }
                      className={`${inputClass} py-1.5 pr-11 text-xs font-medium text-slate-900`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-600 pointer-events-none">
                      yrs
                    </span>
                  </div>
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>Annual Income</span>
                  }
                >
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-600 pointer-events-none">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      required
                      value={form.person_income}
                      onChange={(e) =>
                        onNumberChange("person_income", e.target.value)
                      }
                      className={`${inputClass} py-1.5 pl-7 text-xs font-medium text-slate-900`}
                    />
                  </div>
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>
                      Home Ownership
                    </span>
                  }
                >
                  <CustomSelect
                    value={form.person_home_ownership}
                    options={HOME_OPTIONS}
                    onChange={(v) => onSelectChange("person_home_ownership", v)}
                  />
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>
                      Employment Length
                    </span>
                  }
                >
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      required
                      value={form.person_emp_length}
                      onChange={(e) =>
                        onNumberChange("person_emp_length", e.target.value)
                      }
                      className={`${inputClass} py-1.5 pr-11 text-xs font-medium text-slate-900`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-600 pointer-events-none">
                      yrs
                    </span>
                  </div>
                </Field>
              </div>
            </Section>

            <Section
              title={
                <span className={UI_THEME.sectionTitle}>Loan Details</span>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>Loan Amount</span>
                  }
                >
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-600 pointer-events-none">
                      $
                    </span>
                    <input
                      type="number"
                      min="100"
                      required
                      value={form.loan_amnt}
                      onChange={(e) =>
                        onNumberChange("loan_amnt", e.target.value)
                      }
                      className={`${inputClass} py-1.5 pl-7 text-xs font-medium text-slate-900`}
                    />
                  </div>
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>Interest Rate</span>
                  }
                >
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.loan_int_rate}
                      onChange={(e) =>
                        onNumberChange("loan_int_rate", e.target.value)
                      }
                      className={`${inputClass} py-1.5 pr-7 text-xs font-medium text-slate-900`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-600 pointer-events-none">
                      %
                    </span>
                  </div>
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>Loan Intent</span>
                  }
                >
                  <CustomSelect
                    value={form.loan_intent}
                    options={INTENT_OPTIONS}
                    onChange={(v) => onSelectChange("loan_intent", v)}
                  />
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>Loan Grade</span>
                  }
                >
                  <CustomSelect
                    value={form.loan_grade}
                    options={GRADE_OPTIONS}
                    onChange={(v) => onSelectChange("loan_grade", v)}
                  />
                </Field>
              </div>
            </Section>

            <Section
              title={
                <span className={UI_THEME.sectionTitle}>Credit History</span>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>
                      Previous Default on File
                    </span>
                  }
                >
                  <CustomSelect
                    value={form.cb_person_default_on_file}
                    options={DEFAULT_OPTIONS}
                    onChange={(v) =>
                      onSelectChange("cb_person_default_on_file", v)
                    }
                  />
                </Field>

                <Field
                  label={
                    <span className={UI_THEME.featureLabel}>
                      Credit History Length
                    </span>
                  }
                >
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.cb_person_cred_hist_length}
                      onChange={(e) =>
                        onNumberChange(
                          "cb_person_cred_hist_length",
                          e.target.value,
                        )
                      }
                      className={`${inputClass} py-1.5 pr-11 text-xs font-medium text-slate-900`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-600 pointer-events-none">
                      yrs
                    </span>
                  </div>
                </Field>
              </div>
            </Section>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium shrink-0">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-950 via-teal-900 to-cyan-950 hover:opacity-95 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Evaluating Applicant...
              </>
            ) : (
              "Calculate Credit Risk"
            )}
          </button>
        </form>

        <aside
          className={`lg:col-span-5 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 border shadow-2xs min-h-0 transition-colors duration-300 ${
            !result
              ? "bg-white border-zinc-200"
              : isHighRisk
                ? "bg-white border-rose-300"
                : "bg-white border-emerald-300"
          }`}
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100 shrink-0">
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                Underwriting Verdict
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Policy cutoff at {threshold}% default probability
              </p>
            </div>

            {loading ? (
              <span className="text-xs font-medium text-zinc-500">
                Scoring...
              </span>
            ) : result ? (
              <RiskBadge result={result.Result} />
            ) : (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-600">
                Ready
              </span>
            )}
          </div>

          <div
            className={`rounded-xl border p-3.5 space-y-3 ${
              !result || loading
                ? "bg-zinc-50 border-zinc-200/80"
                : isHighRisk
                  ? "bg-rose-50/60 border-rose-200"
                  : "bg-emerald-50/60 border-emerald-200"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="relative shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="#e4e4e7"
                    strokeWidth="9"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={
                      !result || loading
                        ? "#a1a1aa"
                        : isHighRisk
                          ? "#e11d48"
                          : "#059669"
                    }
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      loading ? circumference * 0.72 : strokeDashoffset
                    }
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                <div className="absolute text-center">
                  <span
                    className={`text-lg font-bold tracking-tight font-mono tabular-nums ${
                      !result || loading
                        ? "text-zinc-400"
                        : isHighRisk
                          ? "text-rose-600"
                          : "text-emerald-700"
                    }`}
                  >
                    {loading ? "..." : result ? `${shownProb}%` : "--"}
                  </span>
                  <span className="block text-[10px] font-medium text-zinc-500">
                    Risk
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h3
                  className={`text-lg font-bold tracking-tight ${
                    loading
                      ? "text-zinc-600"
                      : !result
                        ? "text-zinc-800"
                        : isHighRisk
                          ? "text-rose-700"
                          : "text-emerald-800"
                  }`}
                >
                  {loading
                    ? "Evaluating application..."
                    : !result
                      ? "Awaiting submission"
                      : isHighRisk
                        ? "Manual Review"
                        : "Standard Approval"}
                </h3>

                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  {loading
                    ? "Scoring applicant features against calibrated XGBoost."
                    : !result
                      ? "Fill in applicant details and submit to see the risk score."
                      : isHighRisk
                        ? `${(shownProb - threshold).toFixed(1)}% above the ${threshold}% cutoff.`
                        : `${Math.max(0, threshold - shownProb).toFixed(1)}% below the ${threshold}% cutoff.`}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-200/70 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-500">Threshold position</span>
                <span className="font-mono font-semibold text-zinc-800">
                  {result ? `${shownProb}%` : "0%"} / {threshold}%
                </span>
              </div>

              <div className="relative h-2 rounded-full bg-zinc-200">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    !result || loading
                      ? "bg-zinc-400"
                      : isHighRisk
                        ? "bg-rose-600"
                        : "bg-emerald-600"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, loading ? 30 : shownProb))}%`,
                  }}
                />
                <div
                  className="absolute -top-1 -bottom-1 w-0.5 bg-zinc-900"
                  style={{ left: `${Math.min(100, Math.max(0, threshold))}%` }}
                  title={`Cutoff: ${threshold}%`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="rounded-xl bg-zinc-50 border border-zinc-200/80 p-2">
              <span className="block text-[10px] text-zinc-500">
                Loan Amount
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono text-zinc-900">
                ${Number(form.loan_amnt || 0).toLocaleString()}
              </span>
            </div>
            <div className="rounded-xl bg-zinc-50 border border-zinc-200/80 p-2">
              <span className="block text-[10px] text-zinc-500">
                Est. Interest
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono text-zinc-900">
                ${totalInterest.toLocaleString()}
              </span>
            </div>
            <div className="rounded-xl bg-zinc-50 border border-zinc-200/80 p-2">
              <span className="block text-[10px] text-zinc-500">36m Total</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-zinc-900">
                ${totalPayable.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-800">
                Key Applicant Signals
              </span>
              <span className="text-[11px] text-zinc-400">Derived live</span>
            </div>

            <div className="rounded-xl border border-zinc-200/90 divide-y divide-zinc-100 bg-white overflow-hidden">
              {signals.map((item) => {
                const st = statusStyles[item.status];
                return (
                  <div
                    key={item.label}
                    className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs hover:bg-zinc-50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${st.dot}`}
                      />
                      <span className="text-zinc-700 truncate">
                        {item.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                        {item.value}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${st.pill}`}
                      >
                        {item.tag}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

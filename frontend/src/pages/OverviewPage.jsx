import { PRESETS } from "../data/constants";
import { StatCard, RiskBadge } from "../components/UI";

export default function OverviewPage({
  history,
  onStartNew,
  onViewHistory,
  onLoadPreset,
}) {
  const total = history.length;

  const highRiskCount = history.filter(
    (item) => item.output.Result === "High Risk",
  ).length;

  const lowRiskCount = total - highRiskCount;
  const lowPct = total > 0 ? Math.round((lowRiskCount / total) * 100) : 0;
  const highPct = total > 0 ? 100 - lowPct : 0;

  const avgProb =
    total > 0
      ? (
          history.reduce(
            (sum, item) => sum + Number(item.output.default_probability || 0),
            0,
          ) / total
        ).toFixed(1)
      : "0.0";

  const cases = Object.entries(PRESETS);

  return (
    <div className="max-w-7xl mx-auto space-y-7 pb-8">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">
            Credit Risk Management
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Overview
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Review applicant assessments and monitor your lending portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
        >
          <span className="text-lg leading-none">+</span>
          New Assessment
        </button>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Assessment Summary
          </h2>
          <span className="text-xs text-slate-500">Current session</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Assessments"
            value={total}
            sub="Applications evaluated"
            accent="text-indigo-700"
          />
          <StatCard
            label="Low Risk"
            value={lowRiskCount}
            sub={total > 0 ? `${lowPct}% of assessments` : "No data yet"}
            accent="text-emerald-700"
          />
          <StatCard
            label="High Risk"
            value={highRiskCount}
            sub="Requires manual review"
            accent="text-rose-700"
          />
          <StatCard
            label="Average Default Risk"
            value={`${avgProb}%`}
            sub="Average predicted probability"
            accent="text-amber-700"
          />
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Risk Distribution
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Breakdown of evaluated loan applications.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-md">
            {total} Applications
          </span>
        </div>

        {total > 0 ? (
          <>
            <div className="flex h-3 w-full rounded-full overflow-hidden bg-slate-100">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${lowPct}%` }}
              />
              <div
                className="h-full bg-rose-500 transition-all duration-500"
                style={{ width: `${highPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-5">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Low Risk
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {lowRiskCount} applicants ({lowPct}%)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    High Risk
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {highRiskCount} applicants ({highPct}%)
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-7">
            <p className="text-sm font-medium text-slate-700">
              No assessment data available
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Complete your first assessment to see the risk distribution.
            </p>
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Sample Applications
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Explore sample applicant profiles to try the assessment process.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cases.map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => onLoadPreset(key)}
              className="group text-left bg-white border border-slate-200 rounded-lg p-5 hover:border-slate-400 hover:bg-slate-50/70 transition-all duration-200"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.label}
                </h3>
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                  {item.tag}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex justify-between items-center text-sm gap-2">
                  <span className="text-slate-600">Annual Income</span>
                  <span className="font-semibold text-slate-900">
                    ${item.data.person_income.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm gap-2">
                  <span className="text-slate-600">Loan Amount</span>
                  <span className="font-semibold text-slate-900">
                    ${item.data.loan_amnt.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm gap-2">
                  <span className="text-slate-600">Loan Grade</span>
                  <span className="font-semibold text-slate-900">
                    {item.data.loan_grade}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Load sample application
                </span>
                <span className="text-slate-500 text-sm group-hover:text-indigo-600 group-hover:translate-x-1 transition-all">
                  →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Recent Assessments
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Latest applicant evaluations.
            </p>
          </div>

          {total > 0 && (
            <button
              type="button"
              onClick={onViewHistory}
              className="text-sm font-semibold text-indigo-700 hover:text-indigo-900 transition-colors"
            >
              View all →
            </button>
          )}
        </div>

        {total === 0 ? (
          <div className="text-center py-10 px-4">
            <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-lg">
              📋
            </div>
            <h3 className="text-sm font-semibold text-slate-800">
              No assessments yet
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Your completed applicant evaluations will appear here.
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="mt-4 text-sm font-semibold text-indigo-700 hover:underline"
            >
              Start your first assessment
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.slice(0, 5).map((item) => {
              const isHighRisk = item.output.Result === "High Risk";

              return (
                <div
                  key={item.id}
                  className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                        isHighRisk
                          ? "bg-rose-50 text-rose-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {item.input.loan_grade}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 capitalize">
                        ${item.input.loan_amnt.toLocaleString()}{" "}
                        {item.input.loan_intent.toLowerCase()} loan
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        Income: ${item.input.person_income.toLocaleString()}
                        {" · "}Grade {item.input.loan_grade}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {item.timestamp}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.output.default_probability}%
                      </p>
                      <p className="text-xs text-slate-500">Default risk</p>
                    </div>
                    <RiskBadge result={item.output.Result} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

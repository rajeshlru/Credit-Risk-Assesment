export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "" : "http://127.0.0.1:8000");

export const PRESETS = {
  low: {
    label: "Low Risk Sample",
    tag: "Low",
    data: {
      person_age: 35,
      person_income: 95000,
      person_home_ownership: "OWN",
      person_emp_length: 8,
      loan_intent: "HOMEIMPROVEMENT",
      loan_grade: "A",
      loan_amnt: 9500,
      loan_int_rate: 7.49,
      cb_person_default_on_file: "N",
      cb_person_cred_hist_length: 10,
    },
  },
  borderline: {
    label: "Borderline Sample",
    tag: "Moderate",
    data: {
      person_age: 27,
      person_income: 45000,
      person_home_ownership: "RENT",
      person_emp_length: 3,
      loan_intent: "MEDICAL",
      loan_grade: "C",
      loan_amnt: 12500,
      loan_int_rate: 13.49,
      cb_person_default_on_file: "N",
      cb_person_cred_hist_length: 4,
    },
  },
  high: {
    label: "High Risk Sample",
    tag: "High",
    data: {
      person_age: 22,
      person_income: 22000,
      person_home_ownership: "RENT",
      person_emp_length: 0.5,
      loan_intent: "DEBTCONSOLIDATION",
      loan_grade: "F",
      loan_amnt: 12000,
      loan_int_rate: 18.62,
      cb_person_default_on_file: "Y",
      cb_person_cred_hist_length: 2,
    },
  },
};

export const HOME_OPTIONS = [
  { value: "RENT", label: "Rent" },
  { value: "MORTGAGE", label: "Mortgage" },
  { value: "OWN", label: "Own Outright" },
  { value: "OTHER", label: "Other" },
];

export const INTENT_OPTIONS = [
  { value: "PERSONAL", label: "Personal" },
  { value: "EDUCATION", label: "Education" },
  { value: "MEDICAL", label: "Medical" },
  { value: "VENTURE", label: "Venture / Business" },
  { value: "HOMEIMPROVEMENT", label: "Home Improvement" },
  { value: "DEBTCONSOLIDATION", label: "Debt Consolidation" },
];

export const GRADE_OPTIONS = ["A", "B", "C", "D", "E", "F", "G"].map((g) => ({
  value: g,
  label: `Grade ${g}`,
}));

export const DEFAULT_OPTIONS = [
  { value: "N", label: "No — Clean Record" },
  { value: "Y", label: "Yes — Prior Default" },
];

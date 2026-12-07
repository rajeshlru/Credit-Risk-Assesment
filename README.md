# 💳 **Explainable Credit Risk Assessment – AI-Powered Loan Underwriting System**

An intelligent **Credit Risk Assessment and Loan Underwriting Platform** that combines **Machine Learning, Explainable AI, and Full-Stack Web Development** to predict loan default probabilities and assist financial institutions in making smarter lending decisions.

Powered by a **Calibrated XGBoost Classification Model**, the platform evaluates borrower profiles, analyzes financial indicators, identifies potential credit risks, and generates underwriting recommendations through an interactive dashboard.

---

## ✨ **Features at a Glance**

- 🤖 **AI-Powered Risk Prediction** – Predict loan default probabilities using a trained XGBoost classifier.
- 📊 **Interactive Dashboard** – Monitor total assessments, low-risk and high-risk applications, and average default probability.
- 📝 **Individual Credit Assessment** – Evaluate applicants using personal, financial, loan, and credit-history details.
- 📁 **Batch CSV Scoring** – Upload borrower datasets and evaluate multiple loan applications in one go.
- ⚖️ **Automated Underwriting Verdict** – Classify applications into Standard Approval or Manual Review based on the configured policy cutoff.
- 🔍 **Explainable AI with SHAP** – Understand which applicant features influence model predictions.
- 🎯 **Probability Calibration** – Improve the reliability of predicted default probabilities using sigmoid calibration.
- 📜 **Assessment History** – Review previous assessments, filter risk categories, reload applications, and export reports.
- 🧪 **Sensitivity Analysis** – Experiment with loan-to-income ratios, credit grades, and historical default indicators.
- 📈 **Model Performance Analysis** – Evaluate classification performance using accuracy, precision, recall, F1-score, ROC-AUC, and confusion matrices.

---

## 🖼 **Screenshots**

### 🏠 Overview Dashboard

Monitor the lending portfolio with assessment summaries, risk distribution, and sample borrower profiles.

![Overview Dashboard](Overview.png)

---

### 📝 New Credit Risk Assessment

Enter applicant information, loan details, and credit history to calculate the default probability and view the underwriting verdict.

![Credit Risk Assessment](Assesment.png)

---

### 📁 Batch CSV Scoring

Upload borrower CSV files, validate the required input columns, and perform batch credit risk scoring.

![Batch Scoring](Batch%20Scoring.png)

---

### 📜 Assessment History

Track previous credit risk evaluations, filter applications by risk category, and export assessment records.

![Assessment History](HIstory.png)

---

### ⚙️ Underwriting Methodology

Explore the model architecture, feature engineering, calibrated XGBoost engine, decision gating, and interactive sensitivity analysis.

![Underwriting Methodology](HowItWorks.png)

---

## 🚀 **Tech Stack**

- **Frontend:** React.js, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Machine Learning API:** Python, FastAPI
- **Machine Learning:** Scikit-learn, XGBoost
- **Data Processing:** Pandas, NumPy
- **Data Visualization:** Matplotlib, Seaborn
- **Explainable AI:** SHAP
- **Model Calibration:** Scikit-learn CalibratedClassifierCV
- **Model Persistence:** Joblib

---

## 🧠 **Machine Learning Workflow**

### 📊 1. Exploratory Data Analysis (EDA)

- Analyzed borrower demographics, financial information, and loan characteristics.
- Identified missing values and examined the target distribution.
- Performed statistical analysis and outlier detection.
- Used correlation analysis to understand relationships between numerical features.

### 🧹 2. Data Cleaning & Validation

- Removed duplicate records.
- Handled invalid age and employment-length values.
- Checked loan amounts and financial data for invalid entries.
- Identified missing values in numerical features.

### ⚙️ 3. Feature Engineering & Preprocessing

- Separated numerical and categorical features.
- Used median imputation for missing numerical values.
- Applied StandardScaler for Logistic Regression.
- Used One-Hot Encoding for categorical variables.
- Implemented Scikit-learn Pipelines and ColumnTransformer.

### ⚖️ 4. Handling Class Imbalance

- Analyzed the distribution of default and non-default applicants.
- Calculated class weights using the negative-to-positive class ratio.
- Applied `scale_pos_weight` in XGBoost to give additional importance to the minority class.

### 🤖 5. Model Development

Implemented and compared two classification algorithms:

- **Logistic Regression** – Baseline classification model.
- **XGBoost Classifier** – Advanced gradient-boosting model for improved credit risk prediction.

### 🔍 6. Hyperparameter Tuning

- Implemented RandomizedSearchCV.
- Evaluated 150 hyperparameter combinations.
- Used 5-Fold Stratified Cross-Validation.
- Optimized the model using Average Precision.

### 🎯 7. Probability Calibration

Applied Sigmoid Calibration using `CalibratedClassifierCV` to improve the reliability of predicted default probabilities.

### 🧩 8. Explainable AI – SHAP

- **Global Explanation:** Identifies the most influential features across applicants.
- **Local Explanation:** Explains why an individual applicant received a particular prediction.
- Used SHAP Summary Plots and Waterfall Plots for model interpretation.

### 📉 9. Error Analysis

Analyzed:

- False Positives – Safe applicants incorrectly predicted as defaulters.
- False Negatives – Defaulters incorrectly predicted as safe applicants.

This helps understand model limitations and potential underwriting risks.

---

## 📈 **Model Performance**

Evaluated Logistic Regression and tuned XGBoost using classification metrics.

### Cross-Validation Results

| Evaluation Metric | Logistic Regression | XGBoost |
|---|---:|---:|
| ROC-AUC | 87.05% | 93.94% |
| Accuracy | 81.16% | 90.87% |
| Precision | 54.48% | 79.13% |
| Recall | 77.81% | 78.57% |
| F1-Score | 64.08% | 78.80% |

### Final Test Set Results

| Evaluation Metric | Logistic Regression | Tuned XGBoost |
|---|---:|---:|
| Accuracy | 82% | **92%** |
| Precision | 56% | **81%** |
| Recall | 79% | **81%** |
| F1-Score | 65% | **81%** |

---

## 🏦 **Underwriting Decision System**

The platform uses predicted default probability and a configurable policy threshold to generate an underwriting recommendation.

- 🟢 **Standard Approval** – Predicted default probability is below the configured policy cutoff.
- 🟠 **Manual Review** – Predicted default probability reaches or exceeds the configured policy cutoff.

**Default Policy Reference:** 50% probability.

The underwriting result is intended to support financial decision-making, not replace human verification or institutional lending policies.

---

## 🏗 **Application Modules**

| Module | Description |
|---|---|
| Overview | Displays assessment summaries and portfolio risk distribution. |
| New Assessment | Evaluates individual borrower applications. |
| Batch Scoring | Processes multiple borrower records using CSV uploads. |
| History | Stores and displays previous assessment results. |
| How It Works | Explains the ML architecture and underwriting methodology. |

---

## 💡 **Key ML Concepts Implemented**

- Exploratory Data Analysis (EDA)
- Data Cleaning and Outlier Handling
- Missing Value Imputation
- Feature Engineering
- One-Hot Encoding
- Feature Scaling
- Class Imbalance Handling
- Machine Learning Pipelines
- Stratified Cross-Validation
- Hyperparameter Optimization
- Probability Calibration
- Classification Thresholds
- SHAP Explainability
- False Positive & False Negative Analysis

---

## 🔮 **Future Enhancements**

- 📊 Advanced credit portfolio analytics.
- ⚖️ Fairness and bias monitoring.
- 📈 Model drift detection and performance monitoring.
- 🔔 Automated underwriting notifications.
- 📑 Detailed applicant-level assessment reports.
- 🔐 Enhanced role-based access and audit tracking.

---

## 🙏 **Acknowledgments**

- 🐍 **Scikit-learn** – Machine learning pipelines and model evaluation.
- 🚀 **XGBoost** – Gradient boosting classification.
- 🧩 **SHAP** – Explainable AI and model interpretation.
- ⚡ **FastAPI** – Machine learning API integration.
- 📊 **Pandas & NumPy** – Data processing and analysis.

---

💡 **Interested in AI-driven financial decision systems?**

Explore the project, understand the model, and see how Machine Learning and Explainable AI can support smarter credit risk assessment.

**If you find this project interesting, don't forget to ⭐ the repository!**

---

<sub>⚠️ This project is developed for educational and demonstration purposes. Predictions should not be used as the sole basis for real-world loan approval or rejection.</sub>

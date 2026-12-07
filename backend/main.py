import io
import os
from contextlib import asynccontextmanager
import joblib
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

ml_model = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    ml_model["model"] = joblib.load("credit_risk_model.pkl")
    loaded_threshold = float(joblib.load("best_threshold.pkl"))
    ml_model["threshold"] = 0.50 if loaded_threshold > 0.90 else loaded_threshold
    yield
    ml_model.clear()


app = FastAPI(title="Credit Risk Analysis API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoanApplication(BaseModel):
    person_age: int
    person_income: float
    person_home_ownership: str
    person_emp_length: float
    loan_intent: str
    loan_grade: str
    loan_amnt: float
    loan_int_rate: float
    loan_percent_income: float
    cb_person_default_on_file: str
    cb_person_cred_hist_length: int


@app.get("/health")
def health_check():
    return {"status": "ok", "threshold": ml_model.get("threshold")}


@app.post("/predict")
def predict(data: LoanApplication):
    input_df = pd.DataFrame([data.model_dump()])

    probability = float(ml_model["model"].predict_proba(input_df)[:, 1][0])
    threshold = ml_model["threshold"]
    prediction = int(probability >= threshold)

    return {
        "default_probability": round(probability * 100, 2),
        "default_prediction": prediction,
        "threshold": round(threshold * 100, 2),
        "Result": "High Risk" if prediction == 1 else "Low Risk",
    }


REQUIRED_COLS = [
    "person_age",
    "person_income",
    "person_home_ownership",
    "person_emp_length",
    "loan_intent",
    "loan_grade",
    "loan_amnt",
    "loan_int_rate",
    "loan_percent_income",
    "cb_person_default_on_file",
    "cb_person_cred_hist_length",
]


@app.post("/predict-batch")
async def predict_batch(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a .csv file.")

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        if df.empty:
            raise HTTPException(status_code=400, detail="Uploaded CSV is empty.")

        if "loan_percent_income" not in df.columns and {
            "loan_amnt",
            "person_income",
        }.issubset(df.columns):
            df["loan_percent_income"] = (
                df["loan_amnt"] / df["person_income"].clip(lower=1)
            ).round(2)

        missing = [c for c in REQUIRED_COLS if c not in df.columns]
        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required columns: {', '.join(missing)}",
            )

        input_df = df[REQUIRED_COLS].copy()
        probs = ml_model["model"].predict_proba(input_df)[:, 1]
        threshold = ml_model["threshold"]

        results = []
        high_count = 0
        for idx, prob in enumerate(probs):
            p = float(prob)
            is_high = p >= threshold
            if is_high:
                high_count += 1
            row_dict = input_df.iloc[idx].to_dict()
            row_dict["default_probability"] = round(p * 100, 2)
            row_dict["Result"] = "High Risk" if is_high else "Low Risk"
            results.append(row_dict)

        total = len(results)
        avg_prob = round(sum(r["default_probability"] for r in results) / total, 2)

        return {
            "summary": {
                "total": total,
                "low_risk": total - high_count,
                "high_risk": high_count,
                "avg_probability": avg_prob,
                "threshold": round(threshold * 100, 2),
            },
            "rows": results,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


dist_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.isdir(dist_dir):
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="frontend")
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import os
import pandas as pd
import numpy as np
import warnings

# Suppress sklearn version warnings during load
warnings.filterwarnings("ignore", category=UserWarning)

app = FastAPI(
    title="Sales Prediction API",
    description="API for predicting product sales based on advertising budgets (TV, Radio, Newspaper).",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR  = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ml_model')
MODEL_PATH = os.path.join(MODEL_DIR, 'sales_model.pkl')

model = None

@app.on_event("startup")
def load_ml_model():
    global model
    if os.path.exists(MODEL_PATH):
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            model = joblib.load(MODEL_PATH)
        print(f"✅ Model loaded from {MODEL_PATH}")
    else:
        print("⚠️  Model not found. Run: python ml_model/train.py")


class SalesInput(BaseModel):
    tv: float       = Field(..., description="TV advertising budget ($1000s)",       example=150.0)
    radio: float    = Field(..., description="Radio advertising budget ($1000s)",    example=30.0)
    newspaper: float = Field(..., description="Newspaper advertising budget ($1000s)", example=20.0)


@app.post("/predict")
def predict_sales(features: SalesInput):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Run: python ml_model/train.py")

    # Build a DataFrame matching the training column names
    input_df = pd.DataFrame([{
        'TV':        features.tv,
        'Radio':     features.radio,
        'Newspaper': features.newspaper,
    }])

    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        prediction = model.predict(input_df)[0]

    # Feature importances from the RandomForest inside the pipeline
    importances = model.named_steps['regressor'].feature_importances_
    feature_importance = {
        'TV':        round(float(importances[0]), 4),
        'Radio':     round(float(importances[1]), 4),
        'Newspaper': round(float(importances[2]), 4),
    }

    return {
        "predicted_sales": round(float(prediction), 2),
        "unit":            "thousand units",
        "feature_importance": feature_importance,
    }


@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

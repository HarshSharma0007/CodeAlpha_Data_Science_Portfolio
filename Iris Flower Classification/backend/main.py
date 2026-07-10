from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import os
import pandas as pd
import warnings

# Suppress sklearn version warnings during load
warnings.filterwarnings("ignore", category=UserWarning)

app = FastAPI(
    title="Iris Flower Classification API",
    description="API for predicting Iris species based on sepal and petal measurements.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR   = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ml_model')
MODEL_PATH  = os.path.join(MODEL_DIR, 'iris_model.pkl')
MAPPING_PATH = os.path.join(MODEL_DIR, 'target_mapping.pkl')

# Feature names MUST match exactly what the model was trained with
FEATURE_NAMES = ['sepal length (cm)', 'sepal width (cm)', 'petal length (cm)', 'petal width (cm)']

model = None
target_mapping = None

@app.on_event("startup")
def load_ml_model():
    global model, target_mapping
    if os.path.exists(MODEL_PATH) and os.path.exists(MAPPING_PATH):
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            model = joblib.load(MODEL_PATH)
            target_mapping = joblib.load(MAPPING_PATH)
        print(f"✅ Model loaded from {MODEL_PATH}")
    else:
        print("⚠️  Model not found. Run: python ml_model/train.py")


class IrisInput(BaseModel):
    sepal_length: float = Field(..., example=5.1)
    sepal_width:  float = Field(..., example=3.5)
    petal_length: float = Field(..., example=1.4)
    petal_width:  float = Field(..., example=0.2)


@app.post("/predict")
def predict_iris(features: IrisInput):
    if model is None or target_mapping is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Run: python ml_model/train.py")

    # Pass a named DataFrame so sklearn doesn't warn about feature names
    input_df = pd.DataFrame([{
        'sepal length (cm)': features.sepal_length,
        'sepal width (cm)':  features.sepal_width,
        'petal length (cm)': features.petal_length,
        'petal width (cm)':  features.petal_width,
    }])

    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        prediction  = model.predict(input_df)[0]
        probability = model.predict_proba(input_df)[0]

    species     = target_mapping.get(int(prediction), "Unknown")
    all_probs   = {target_mapping[i]: float(p) for i, p in enumerate(probability)}

    return {
        "prediction":  species,
        "confidence":  float(probability.max()),
        "all_probs":   all_probs,
    }


@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

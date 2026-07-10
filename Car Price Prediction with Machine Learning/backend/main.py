from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import os
import pandas as pd

app = FastAPI(title="Car Price Prediction API",
              description="API for predicting car prices based on features like brand, year, horsepower, and mileage.",
              version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ml_model')
MODEL_PATH = os.path.join(MODEL_DIR, 'car_price_model.pkl')

model = None

@app.on_event("startup")
def load_ml_model():
    global model
    try:
        if os.path.exists(MODEL_PATH):
            model = joblib.load(MODEL_PATH)
        else:
            print("Warning: Model file not found. Please train the model first.")
    except Exception as e:
        print(f"Error loading model: {e}")

class CarInput(BaseModel):
    brand: str = Field(..., description="Car brand (e.g., Toyota, BMW)", example="Toyota")
    year: int = Field(..., description="Manufacturing year", example=2018)
    horsepower: int = Field(..., description="Engine horsepower", example=150)
    mileage: int = Field(..., description="Total mileage driven", example=45000)

@app.post("/predict")
def predict_price(features: CarInput):
    if model is None:
        raise HTTPException(status_code=503, detail="Model is not loaded or trained yet.")
    
    try:
        # Create a DataFrame for the pipeline
        input_data = pd.DataFrame([{
            "brand": features.brand,
            "year": features.year,
            "horsepower": features.horsepower,
            "mileage": features.mileage
        }])
        
        # Predict
        prediction = model.predict(input_data)[0]
        
        return {
            "predicted_price": round(float(prediction), 2),
            "currency": "USD"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

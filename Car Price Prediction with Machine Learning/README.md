<div align="center">
  <img src="https://img.icons8.com/3d-fluency/256/car.png" alt="Car Logo" width="120" />
  <h1>🏎️ Car Price Predictor</h1>
  <p><strong>Machine Learning Car Price Prediction Engine</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
    <img src="https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" />
    <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=FastAPI&logoColor=white" />
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
    <img src="https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white" />
  </p>
  <p>
    <em>Built by <strong>Harsh Sharma</strong> during the CodeAlpha Data Science Internship (2026).</em>
  </p>
</div>

---

## 📖 Overview

**Car Price Predictor** is a professional-grade ML platform designed to estimate the fair market value of automobiles based on brand, age, horsepower, and mileage. 

Rather than relying on arbitrary heuristics, the platform uses a data-driven **Random Forest Regressor** to model complex depreciation curves. The model is exposed via a high-speed **FastAPI** backend and wrapped in a stunning, interactive **React** dashboard that features live graphing and dynamic 3D asset injection.



## ✨ Key Features

- **📈 Advanced Regression Model**: Implements a robust `RandomForestRegressor` (R² ≈ 0.95) mapped through a `ColumnTransformer` (StandardScaler + OneHotEncoder) for perfect categorical and numerical handling.
- **⚡ High-Speed Inference**: A highly optimized FastAPI backend utilizing `joblib` for serialized pipeline loading, capable of sub-millisecond response times.
- **🎨 Interactive Dashboard**: A visually striking "Split Card" UI built with TailwindCSS and Framer Motion, featuring neon styling, grid background effects, and glassmorphism.
- **📉 Live Depreciation Forecasting**: Real-time integration with `Chart.js` to project a dynamic 5-year depreciation curve based on the model's instant valuation.
- **🚗 Dynamic 3D Branding**: Localized, offline-ready 3D brand logos (Toyota, Honda, BMW, Mercedes, Ford, Audi) that seamlessly swap upon user selection.

---

## 🛠️ Project Architecture

```text
Car Price Prediction with Machine Learning/
├── notebooks/
│   └── EDA_and_Training.ipynb   # Data cleaning, visualization & regression tuning
├── ml_model/
│   ├── train.py                 # Pipeline construction and model training script
│   └── car_price_pipeline.pkl   # Serialized full scikit-learn pipeline
├── backend/
│   ├── main.py                  # FastAPI server and inference endpoints
│   └── requirements.txt         # Backend Python dependencies
└── frontend/
    ├── src/                     # React / Vite application source code
    └── public/cars/             # Localized 3D car manufacturer logos
```

---

## 🚀 Getting Started

### 1. Model Training & Backend (FastAPI)
The backend loads the pre-trained `pkl` pipeline. If you need to re-generate it, run `python ml_model/train.py`.

```bash
cd "Car Price Prediction with Machine Learning/backend"

# Install requirements
pip install -r requirements.txt

# Launch the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```
*The API will be available at `http://localhost:8001`. Interactive docs are at `http://localhost:8001/docs`.*

### 2. Frontend Dashboard (React + Vite)
In a new terminal window, start the interactive dashboard:

```bash
cd "Car Price Prediction with Machine Learning/frontend"

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev -- --port 5174
```
*The UI will be available at `http://localhost:5174`.*

---

## 📊 Exploratory Data Analysis & Visualizations

During the data exploration phase, multiple insights were generated in the Jupyter Notebook to understand the key factors affecting car prices.

### 1. Car Price Distribution Plot
The distribution plot shows the frequency of various price ranges in the dataset, indicating a right-skewed distribution where most cars are clustered in the affordable price bracket.

<div align="center">
  <img src="notebooks/plots/1_distribution_plot.png" alt="Car Price Distribution Plot" width="600" />
</div>

### 2. Car Price Variation Across Brands
This box plot visualizes how the pricing varies across different manufacturers. It effectively highlights the price premium associated with luxury brands like BMW and Mercedes versus economy brands.

<div align="center">
  <img src="notebooks/plots/2_box_plot.png" alt="Car Price Variation Across Brands" width="800" />
</div>

### 3. Impact of Horsepower on Car Price
The scatter plot demonstrates a strong positive correlation between horsepower and car price. Higher horsepower typically translates to a significantly higher market valuation.

<div align="center">
  <img src="notebooks/plots/3_scatter_plot.png" alt="Impact of Horsepower on Car Price" width="600" />
</div>

---

## 📊 The Science Behind the App

The engine utilizes a complete `scikit-learn` Pipeline. Categorical data (like the manufacturer brand) is transformed via a `OneHotEncoder`, while continuous numerical data (Year, Horsepower, Mileage) is normalized using a `StandardScaler`. 

These features are fed into an ensemble of decision trees (`RandomForestRegressor`) to predict a continuous variable (Price). The frontend takes this base prediction and uses financial depreciation logic (a 12.5% annual decay rate) to render the future valuation projection on the embedded line chart.

---
<div align="center">
  <b>Developed for CodeAlpha <br> By Harsh Sharma, Data Science Intern</b>
</div>

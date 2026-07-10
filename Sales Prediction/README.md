<div align="center">
  <img src="https://img.icons8.com/3d-fluency/256/combo-chart.png" alt="Sales Logo" width="120" />
  <h1>📊 Sales Predictor</h1>
  <p><strong>Machine Learning Advertising Sales Prediction Engine</strong></p>
  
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

**Sales Predictor** is a professional-grade ML platform designed to forecast product sales based on advertising budgets across three channels: **TV**, **Radio**, and **Newspaper**.

Rather than relying on simple linear regression, the platform uses a data-driven **Random Forest Regressor** to model the complex, non-linear relationship between advertising spend and sales volume. The model is exposed via a high-speed **FastAPI** backend and wrapped in a stunning, interactive **React** dashboard that features live charting, a dynamic budget allocation visualizer, and real-time feature importance analysis.



## ✨ Key Features

- **📈 Advanced Regression Model**: Implements a robust `RandomForestRegressor` (R² ≈ 0.981) with a `StandardScaler` preprocessing pipeline for normalized feature input.
- **⚡ High-Speed Inference**: A highly optimized FastAPI backend utilizing `joblib` for serialized pipeline loading, capable of sub-millisecond response times.
- **🎨 Interactive Dashboard**: A visually striking "Split Card" UI built with TailwindCSS and Framer Motion, featuring neon styling, grid background effects, and glassmorphism.
- **📊 Live Feature Importance**: Real-time horizontal bar chart (Chart.js) displaying the trained model's feature importance breakdown across all 3 advertising channels.
- **💰 Budget Allocation Visualizer**: A dynamic, color-coded budget split bar that updates in real-time as users adjust individual channel sliders.

---

## 🛠️ Project Architecture

```text
Sales Prediction/
├── notebooks/
│   └── EDA_and_Training.ipynb   # Data cleaning, visualization & regression tuning
├── ml_model/
│   ├── train.py                 # Pipeline construction and model training script
│   └── sales_model.pkl          # Serialized full scikit-learn pipeline
├── backend/
│   ├── main.py                  # FastAPI server and inference endpoints
│   └── requirements.txt         # Backend Python dependencies
├── frontend/
│   ├── src/                     # React / Vite application source code
│   └── public/                  # Static assets
└── Advertising.csv              # Original UCI Advertising dataset (200 rows)
```

---

## 🚀 Getting Started

### 1. Model Training & Backend (FastAPI)
The backend loads the pre-trained `pkl` pipeline. If you need to re-generate it, run `python ml_model/train.py`.

```bash
cd "Sales Prediction/backend"

# Install requirements
pip install -r requirements.txt

# Launch the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8002
```
*The API will be available at `http://localhost:8002`. Interactive docs are at `http://localhost:8002/docs`.*

### 2. Frontend Dashboard (React + Vite)
In a new terminal window, start the interactive dashboard:

```bash
cd "Sales Prediction/frontend"

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev -- --port 5175
```
*The UI will be available at `http://localhost:5175`.*

---

## 📊 Exploratory Data Analysis & Visualizations

Before modeling, an extensive Exploratory Data Analysis (EDA) was conducted to understand the relationships between advertising spend and sales.

### 1. Sales Distribution Plot
The sales distribution plot visualizes the target variable, showing a slightly right-skewed normal distribution.

<div align="center">
  <img src="notebooks/plots/1_distribution_plot.png" alt="Sales Distribution Plot" width="600" />
</div>

### 2. Feature Correlation Heatmap
The correlation heatmap reveals a very strong positive correlation between TV advertising and Sales (0.782), indicating that TV is the most influential medium for driving revenue.

<div align="center">
  <img src="notebooks/plots/3_heatmap.png" alt="Feature Correlation Heatmap" width="600" />
</div>

### 3. Feature Relationships (Pairplot)
The pairplot shows the scatter distributions between all numerical variables, further confirming the linear trend between TV spend and Sales.

<div align="center">
  <img src="notebooks/plots/2_pair_plot.png" alt="Feature Relationships" width="800" />
</div>

---

## 📈 Model Performance & Evaluation

The **Random Forest Regressor** ensemble was evaluated against the testing set.

### 1. Feature Importance Analysis
The model's internal feature importance mechanism confirms that TV advertising dictates over 60% of sales variance, while Newspaper ads have almost no impact.

<div align="center">
  <img src="notebooks/plots/5_plot_5.png" alt="Feature Importance Analysis" width="600" />
</div>

### 2. Predicted vs Actual Sales
The scatter plot comparing predicted sales against actual sales demonstrates a strong alignment along the identity line, showcasing the model's high $R^2$ score and low error margins.

<div align="center">
  <img src="notebooks/plots/6_scatter_plot.png" alt="Predicted vs Actual Sales" width="600" />
</div>

---

## 📊 The Science Behind the App

The engine utilizes a complete `scikit-learn` Pipeline. All three numerical features (TV, Radio, Newspaper budgets in $1000s) are first normalized using a `StandardScaler` before being passed into a 100-tree `RandomForestRegressor` ensemble.

The model learns the non-linear advertising-to-sales mapping from the classic UCI Advertising dataset (200 observations). TV advertising dominates feature importance (~62%), followed by Radio (~36%), while Newspaper spending has minimal marginal impact (~1.3%). The frontend visualizes these importances in real-time alongside the budget allocation bar.

---
<div align="center">
  <b>Developed for CodeAlpha <br> By Harsh Sharma, Data Science Intern</b>
</div>

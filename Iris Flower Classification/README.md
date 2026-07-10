<div align="center">
  <img src="frontend/public/flowers/versicolor.png" alt="Iris Logo" width="120" />
  <h1>🌸 Iris Intelligence</h1>
  <p><strong>Advanced Machine Learning Classification Engine</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
    <img src="https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" />
    <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=FastAPI&logoColor=white" />
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  </p>
  <p>
    <em>Built by <strong>Harsh Sharma</strong> during the CodeAlpha Data Science Internship (2026).</em>
  </p>
</div>

---

## 📖 Overview

**Iris Intelligence** is a complete, full-stack Data Science application that predicts the specific species of an Iris flower (*Setosa, Versicolor, or Virginica*) based on sepal and petal measurements. 

Unlike standard notebook-only projects, this repository demonstrates end-to-end Machine Learning Engineering. It features a rigorously trained `RandomForestClassifier` served through a high-performance **FastAPI** backend, consumed by a breathtaking, glassmorphic **React & TailwindCSS** frontend.



## ✨ Key Features

- **🧠 Machine Learning Pipeline**: Comprehensive EDA and model training pipeline achieving **100% test accuracy** on the held-out UCI dataset.
- **⚡ Real-time Inference API**: A highly robust REST API built with FastAPI that returns model predictions and exact probabilistic confidence scores in under `<5ms`.
- **🎨 Premium UI/UX**: A state-of-the-art "Split Card" dashboard featuring dynamic neon sliders, interactive SVGs, and an animated aurora background.
- **🌺 Bespoke 3D Renders**: Custom AI-generated 3D renders of each specific Iris species that dynamically update based on the model's output.

---

## 🛠️ Project Architecture

```text
Iris Flower Classification/
├── notebooks/
│   └── EDA_and_Training.ipynb   # Exploratory Data Analysis & Model selection logic
├── ml_model/
│   ├── train.py                 # Automated training script for the pipeline
│   ├── iris_model.pkl           # Serialized Random Forest model
│   └── target_mapping.pkl       # Serialized class target mapping
├── backend/
│   ├── main.py                  # FastAPI server and inference endpoints
│   └── requirements.txt         # Backend Python dependencies
└── frontend/
    ├── src/                     # React / Vite application source code
    └── public/flowers/          # High-fidelity transparent 3D assets
```

---

## 🚀 Getting Started

### 1. Model Training & Backend (FastAPI)
The backend loads the pre-trained `pkl` files and serves them. If you need to retrain the model, run `python ml_model/train.py`.

```bash
cd "Iris Flower Classification/backend"

# Install requirements
pip install -r requirements.txt

# Launch the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
*The API will be available at `http://localhost:8000`. You can test the endpoints at `http://localhost:8000/docs`.*

### 2. Frontend Dashboard (React + Vite)
In a new terminal window, start the interactive dashboard:

```bash
cd "Iris Flower Classification/frontend"

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```
*The UI will be available at `http://localhost:5173`.*

---

## 📊 Exploratory Data Analysis & Visualizations

Understanding our dataset is critical to design highly accurate models. Here are the core insights and distributions uncovered during the Exploratory Data Analysis (EDA) phase in the Jupyter Notebook:

### 1. Species Distribution (Perfect Balance)
The Iris dataset is perfectly balanced with exactly 50 samples for each species (`setosa`, `versicolor`, and `virginica`). This guarantees our model won't exhibit any class bias during training.

<div align="center">
  <img src="notebooks/plots/1_distribution_plot.png" alt="Iris Species Distribution" width="600" />
</div>

### 2. Feature Correlation Heatmap
The heatmap demonstrates extremely strong positive correlations between **Petal Length** and **Petal Width** (0.96), and **Petal Length** and **Sepal Length** (0.87). Conversely, **Sepal Width** is negatively or weakly correlated with the other features.

<div align="center">
  <img src="notebooks/plots/3_correlation_heatmap.png" alt="Feature Correlation Heatmap" width="600" />
</div>

### 3. Pairwise Relationships (Pairplot)
The pairwise relationships plot clearly displays how these species cluster across different feature combinations. The `setosa` species is completely linearly separable from `versicolor` and `virginica` based solely on petal features, while `versicolor` and `virginica` have a slight overlap but remain highly distinct.

<div align="center">
  <img src="notebooks/plots/2_pair_plot.png" alt="Pairplot of Iris Features" width="800" />
</div>

---

## 📈 Model Performance & Evaluation

The trained **Random Forest Classifier** was evaluated using a confusion matrix on the held-out testing dataset. 

### Confusion Matrix
Our model achieved a **100% test classification accuracy**. The confusion matrix heatmap shows perfect predictions for all classes (Setosa, Versicolor, and Virginica) without any misclassifications:

<div align="center">
  <img src="notebooks/plots/4_confusion_matrix.png" alt="Confusion Matrix Heatmap" width="600" />
</div>

---

## 📊 The Science Behind the App

The core of this application runs on a **Random Forest Classifier** composed of 100 decision trees. During training, the dataset is split using `train_test_split(test_size=0.2)`. The model looks for non-linear relationships in the 4 input dimensions (Sepal Length, Sepal Width, Petal Length, Petal Width) to draw decision boundaries.

The FastAPI backend uses `predict_proba` alongside `predict` to not only return the class, but to generate the confidence distribution percentages visualized in the UI's interactive ring gauge.

---
<div align="center">
  <b>Developed for CodeAlpha <br> By Harsh Sharma, Data Science Intern</b>
</div>

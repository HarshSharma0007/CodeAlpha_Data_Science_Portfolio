import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import joblib
import os

def train_sales_model():
    print("Loading Advertising dataset...")
    data_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'Advertising.csv')
    df = pd.read_csv(data_path, index_col=0)

    print(f"Dataset shape: {df.shape}")
    print(f"Features: {list(df.columns)}")
    print(f"\nFirst 5 rows:\n{df.head()}")
    print(f"\nDataset statistics:\n{df.describe()}")

    X = df[['TV', 'Radio', 'Newspaper']]
    y = df['Sales']

    print("\nSplitting data into train and test sets (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Build a full sklearn pipeline
    model = Pipeline(steps=[
        ('scaler', StandardScaler()),
        ('regressor', RandomForestRegressor(n_estimators=100, random_state=42))
    ])

    print("Training Random Forest Regressor pipeline...")
    model.fit(X_train, y_train)

    print("Evaluating model on test set...")
    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    rmse = np.sqrt(mse)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    print(f"\n── Model Performance ──")
    print(f"  RMSE : {rmse:.4f}")
    print(f"  MAE  : {mae:.4f}")
    print(f"  R²   : {r2:.4f}")

    # Feature importances
    importances = model.named_steps['regressor'].feature_importances_
    for feat, imp in zip(['TV', 'Radio', 'Newspaper'], importances):
        print(f"  {feat:>10} importance: {imp:.4f}")

    # Save the pipeline
    model_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(model_dir, 'sales_model.pkl')
    joblib.dump(model, model_path)

    print(f"\nModel pipeline saved to {model_path}")

if __name__ == '__main__':
    train_sales_model()

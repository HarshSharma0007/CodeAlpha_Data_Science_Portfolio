import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_squared_error, r2_score
import joblib
import os

def generate_synthetic_car_data(n_samples=2000):
    np.random.seed(42)
    
    brands = ['Toyota', 'Honda', 'BMW', 'Mercedes', 'Ford', 'Audi']
    brand_multipliers = {'Toyota': 1.0, 'Honda': 1.0, 'Ford': 0.9, 'BMW': 1.5, 'Mercedes': 1.6, 'Audi': 1.5}
    
    data = []
    for _ in range(n_samples):
        brand = np.random.choice(brands)
        year = np.random.randint(2010, 2026)
        age = 2026 - year
        
        # Horsepower correlated with brand and some randomness
        hp_base = 120 if brand in ['Toyota', 'Honda', 'Ford'] else 200
        horsepower = int(np.random.normal(hp_base, 30))
        horsepower = max(80, min(500, horsepower))
        
        # Mileage correlated with age
        mileage = int(age * np.random.normal(15000, 3000))
        mileage = max(1000, mileage)
        
        # Base price
        base_price = 25000 * brand_multipliers[brand]
        
        # Calculate price based on features
        price = base_price
        price -= age * 1500 # Depreciation
        price -= mileage * 0.05 # Mileage wear
        price += (horsepower - 120) * 100 # Performance premium
        
        # Add random noise
        price *= np.random.normal(1.0, 0.1)
        price = max(2000, int(price)) # Minimum price 2000
        
        data.append({
            'brand': brand,
            'year': year,
            'horsepower': horsepower,
            'mileage': mileage,
            'price': price
        })
        
    return pd.DataFrame(data)

def train_car_model():
    print("Generating synthetic car data...")
    df = generate_synthetic_car_data()
    
    X = df.drop('price', axis=1)
    y = df['price']
    
    print("Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Preprocessing
    numeric_features = ['year', 'horsepower', 'mileage']
    numeric_transformer = StandardScaler()
    
    categorical_features = ['brand']
    categorical_transformer = OneHotEncoder(handle_unknown='ignore')
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, numeric_features),
            ('cat', categorical_transformer, categorical_features)
        ])
    
    # Create Pipeline
    model = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', RandomForestRegressor(n_estimators=100, random_state=42))
    ])
    
    print("Training Random Forest Regressor...")
    model.fit(X_train, y_train)
    
    print("Evaluating model...")
    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"Model RMSE: ${np.sqrt(mse):.2f}")
    print(f"Model R2 Score: {r2:.4f}")
    
    # Save the pipeline
    model_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(model_dir, 'car_price_model.pkl')
    joblib.dump(model, model_path)
    
    print(f"Model pipeline saved to {model_path}")

if __name__ == '__main__':
    train_car_model()

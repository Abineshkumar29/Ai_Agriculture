import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
import os

def generate_crop_data(n_samples=2000):
    np.random.seed(42)
    
    soil_types = ['black', 'alluvial', 'red', 'laterite']
    water_availability = ['low', 'medium', 'high']
    seasons = ['kharif', 'rabi', 'zaid']
    
    crops = ['Wheat', 'Rice', 'Sugarcane', 'Cotton', 'Tomato', 'Onion']
    
    data = []
    
    for _ in range(n_samples):
        s_type = np.random.choice(soil_types)
        pH = round(np.random.uniform(5.0, 8.5), 1)
        water = np.random.choice(water_availability)
        season = np.random.choice(seasons)
        acres = round(np.random.uniform(1, 50), 1)
        
        # Simple logic to determine the "best" crop to simulate realistic patterns
        if water == 'high' and season == 'kharif' and s_type in ['alluvial', 'black']:
            crop = 'Rice'
        elif water == 'medium' and season == 'rabi' and pH > 6.0:
            crop = 'Wheat'
        elif water == 'high' and s_type == 'black':
            crop = 'Sugarcane'
        elif water == 'low' and s_type == 'black':
            crop = 'Cotton'
        elif season == 'zaid' and water == 'medium':
            crop = 'Tomato'
        else:
            crop = np.random.choice(crops)
            
        data.append([s_type, pH, acres, water, season, crop])
        
    df = pd.DataFrame(data, columns=['soil_type', 'ph', 'acres', 'water', 'season', 'crop'])
    return df

def train_and_save():
    print("Generating synthetic crop dataset...")
    df = generate_crop_data()
    
    # Save the raw dataset for reference
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/crop_dataset.csv', index=False)
    
    # Encode categorical variables
    le_soil = LabelEncoder()
    le_water = LabelEncoder()
    le_season = LabelEncoder()
    le_crop = LabelEncoder()
    
    X = pd.DataFrame()
    X['soil_type'] = le_soil.fit_transform(df['soil_type'])
    X['ph'] = df['ph']
    # Acres is not truly deterministic for crop type choice usually, but keeping it
    X['acres'] = df['acres']
    X['water'] = le_water.fit_transform(df['water'])
    X['season'] = le_season.fit_transform(df['season'])
    
    y = le_crop.fit_transform(df['crop'])
    
    print("Training Random Forest...")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    accuracy = model.score(X, y)
    print(f"Model trained with training accuracy: {accuracy:.2f}")
    
    # Save model and encoders
    os.makedirs('models', exist_ok=True)
    joblib.dump(model, 'models/crop_rf_model.pkl')
    
    joblib.dump({
        'soil_type': le_soil,
        'water': le_water,
        'season': le_season,
        'crop': le_crop
    }, 'models/encoders.pkl')
    
    print("Model and encoders saved securely.")

if __name__ == '__main__':
    train_and_save()

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
import os

def train_treatment_model():
    print("Loading treatment dataset...")
    df = pd.read_csv('data/treatment_dataset.csv')
    
    le_crop = LabelEncoder()
    le_problem = LabelEncoder()
    
    X = pd.DataFrame()
    X['Crop'] = le_crop.fit_transform(df['Crop'])
    X['Problem'] = le_problem.fit_transform(df['Problem'])
    y = df['ID']
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    os.makedirs('models', exist_ok=True)
    joblib.dump(model, 'models/treatment_rf_model.pkl')
    
    joblib.dump({
        'crop': le_crop,
        'problem': le_problem
    }, 'models/treatment_encoders.pkl')
    
    print("Treatment model trained and saved securely.")

if __name__ == '__main__':
    train_treatment_model()

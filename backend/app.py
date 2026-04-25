from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import joblib
from fastapi.middleware.cors import CORSMiddleware
import os
import base64
from io import BytesIO
from PIL import Image
import json
import numpy as np

app = FastAPI(title="AgriVision AI Platform API")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class CropInput(BaseModel):
    soil_type: str
    ph: float
    acres: float
    water: str
    season: str

class DiseaseInput(BaseModel):
    image_base64: str

# Global model variables
rf_model = None
encoders = None
disease_model = None
disease_classes = None
treatment_model = None
treatment_encoders = None
treatment_df = None

@app.on_event("startup")
def load_models():
    global rf_model, encoders, disease_model, disease_classes, treatment_model, treatment_encoders, treatment_df
    model_path = "models/crop_rf_model.pkl"
    enc_path = "models/encoders.pkl"
    
    if os.path.exists(model_path) and os.path.exists(enc_path):
        rf_model = joblib.load(model_path)
        encoders = joblib.load(enc_path)
        print("Successfully loaded Crop Recommendation Model!")
    else:
        print("Crop models not found. Please run train_model.py first.")
        
    d_model_path = "models/disease_model.keras"
    d_class_path = "models/disease_classes.json"
    if os.path.exists(d_model_path) and os.path.exists(d_class_path):
        import tensorflow as tf
        disease_model = tf.keras.models.load_model(d_model_path)
        with open(d_class_path, 'r') as f:
            disease_classes = json.load(f)
        print("Successfully loaded Disease Detection Model!")
    else:
        print("Disease models not found. Please run train_disease_model.py first.")
        
    t_model_path = "models/treatment_rf_model.pkl"
    t_enc_path = "models/treatment_encoders.pkl"
    t_data_path = "data/treatment_dataset.csv"
    if os.path.exists(t_model_path) and os.path.exists(t_enc_path) and os.path.exists(t_data_path):
        treatment_model = joblib.load(t_model_path)
        treatment_encoders = joblib.load(t_enc_path)
        treatment_df = pd.read_csv(t_data_path)
        print("Successfully loaded Treatment Recommendation Model!")
    else:
        print("Treatment model not found. Please run train_treatment_model.py first.")

@app.get("/")
def read_root():
    return {"message": "Welcome to AgriVision AI API"}

@app.post("/api/predict-crop")
def predict_crop(data: CropInput):
    if not rf_model or not encoders:
        raise HTTPException(status_code=503, detail="Models are not loaded.")
        
    try:
        # Encode inputs
        water_enc = encoders['water'].transform([data.water.lower()])[0]
        season_enc = encoders['season'].transform([data.season.lower()])[0]
        soil_enc = encoders['soil_type'].transform([data.soil_type.lower()])[0]
        
        # Create dataframe for prediction
        input_data = pd.DataFrame([{
            'soil_type': soil_enc,
            'ph': data.ph,
            'acres': data.acres,
            'water': water_enc,
            'season': season_enc
        }])
        
        # Predict
        prediction_enc = rf_model.predict(input_data)[0]
        predicted_crop = encoders['crop'].inverse_transform([prediction_enc])[0]
        
        # Send dynamic related data based on prediction
        yield_estimate = data.acres * 15 # dummy multiplier
        
        return {
            "crop": predicted_crop.capitalize(),
            "intercrop": "Legumes" if predicted_crop in ['Wheat', 'Rice'] else "Onion",
            "profit": f"₹{int(yield_estimate * 12000)} / acre",
            "season": data.season.capitalize(),
            "waterReq": "High" if predicted_crop in ['Rice', 'Sugarcane'] else "Medium",
            "harvestTime": "4-5 Months" if predicted_crop not in ['Sugarcane'] else "12-14 Months",
            "chartData": [
                {"month": "Jul", "price": 2400},
                {"month": "Aug", "price": 2800},
                {"month": "Sep", "price": 3100},
                {"month": "Oct", "price": 2900},
                {"month": "Nov", "price": 3400},
                {"month": "Dec", "price": 3800},
            ]
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/detect-disease")
def detect_disease(data: DiseaseInput):
    if not disease_model or not disease_classes:
        # Fallback if no model is loaded
        return {
            "disease": "Model Not Loaded",
            "confidence": 0,
            "cause": "Run train_disease_model.py to train the model.",
            "prevention": "N/A",
            "recovery_organic": "N/A",
            "recovery_chemical": "N/A",
            "severity": "unknown"
        }
    
    try:
        import tensorflow as tf
        # Decode base64 string
        # remove prefix if present like 'data:image/jpeg;base64,'
        img_str = data.image_base64
        if ',' in img_str:
            img_str = img_str.split(',')[1]
            
        img_bytes = base64.b64decode(img_str)
        img = Image.open(BytesIO(img_bytes)).convert('RGB')
        img = img.resize((224, 224))
        
        img_array = tf.keras.utils.img_to_array(img)
        img_array = tf.expand_dims(img_array, 0) # Create a batch
        
        predictions = disease_model.predict(img_array)
        score = predictions[0] # output is already softmax
        confidence = 100 * np.max(score)
        predicted_class = disease_classes[np.argmax(score)]
        
        # We can map predicted_class to realistic mock advice based on the name format
        # Kaggle plant disease class names are usually like: "Tomato___Early_blight", "Apple___healthy"
        parts = predicted_class.split("___")
        crop_name = parts[0] if len(parts) > 0 else "Unknown"
        disease_name = parts[1].replace("_", " ") if len(parts) > 1 else "Unknown"
        
        if "healthy" in disease_name.lower():
            severity = "low"
            cause = "None, plant is healthy"
            prevention = "Continue current care routines."
            recovery_organic = "None needed"
            recovery_chemical = "None needed"
        else:
            severity = "high"
            cause = f"Pathogen affecting {crop_name}"
            prevention = "Ensure crop rotation out of season, remove affected debris."
            recovery_organic = "Application of neem oil or copper fungicide."
            recovery_chemical = "Use specific systemic fungicides labeled for this disease."
            
            # Use treatment model if available
            if treatment_model and treatment_encoders and treatment_df is not None:
                try:
                    # Find closest match for crop and problem
                    available_crops = treatment_encoders['crop'].classes_
                    c_name = crop_name if crop_name in available_crops else available_crops[0]
                    
                    available_problems = treatment_encoders['problem'].classes_
                    # Match problem to disease_name if possible, otherwise use a default
                    p_name = available_problems[0]
                    for p in available_problems:
                        if p.lower() in disease_name.lower() or disease_name.lower() in p.lower():
                            p_name = p
                            break
                    
                    c_enc = treatment_encoders['crop'].transform([c_name])[0]
                    p_enc = treatment_encoders['problem'].transform([p_name])[0]
                    
                    pred_id = treatment_model.predict(pd.DataFrame({'Crop': [c_enc], 'Problem': [p_enc]}))[0]
                    row = treatment_df[treatment_df['ID'] == pred_id].iloc[0]
                    
                    recovery_organic = f"{row['Organic_Alternative']} ({row['Preparation_Method']})"
                    recovery_chemical = f"{row['Chemical_Input']} ({row['Recommended_Usage']})"
                except Exception as ex:
                    print("Error predicting treatment:", ex)
        
        return {
            "disease": f"{crop_name} {disease_name}",
            "confidence": round(float(confidence), 2),
            "cause": cause,
            "prevention": prevention,
            "recovery_organic": recovery_organic,
            "recovery_chemical": recovery_chemical,
            "severity": severity
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/recommend-treatment")
def recommend_treatment(data: dict):
    if not treatment_model or not treatment_encoders or treatment_df is None:
        raise HTTPException(status_code=503, detail="Treatment model is not loaded.")
    
    try:
        crop = data.get("crop", "Unknown")
        problem = data.get("problem", "Unknown")
        
        available_crops = treatment_encoders['crop'].classes_
        c_name = crop if crop in available_crops else available_crops[0]
        
        available_problems = treatment_encoders['problem'].classes_
        p_name = problem if problem in available_problems else available_problems[0]
        
        c_enc = treatment_encoders['crop'].transform([c_name])[0]
        p_enc = treatment_encoders['problem'].transform([p_name])[0]
        
        pred_id = treatment_model.predict(pd.DataFrame({'Crop': [c_enc], 'Problem': [p_enc]}))[0]
        row = treatment_df[treatment_df['ID'] == pred_id].iloc[0]
        
        return {
            "crop": row['Crop'],
            "problem": row['Problem'],
            "chemical": row['Chemical_Input'],
            "usage": row['Recommended_Usage'],
            "organic": row['Organic_Alternative'],
            "preparation": row['Preparation_Method'],
            "expected_result": row['Expected_Result']
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)

"""
EcoGrid AI Service: Inference Engine for Feature 1 (Waste Fill Prediction)
"""

import os
import joblib
import numpy as np
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "fill_predictor.joblib")

class FillPredictor:
    def __init__(self):
        self.model_data = None
        self.model = None
        self.feature_cols = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(MODEL_PATH):
            self.model_data = joblib.load(MODEL_PATH)
            self.model = self.model_data["model"]
            self.feature_cols = self.model_data["feature_cols"]
        else:
            self.model = None

    def predict(self, current_fill, hour=12, day_of_week=2, rolling_mean_3h=None, rolling_mean_6h=None, fill_velocity_3h=None):
        if self.model is None:
            self.load_model()
            
        current_fill = float(current_fill)
        r3 = float(rolling_mean_3h) if rolling_mean_3h is not None else current_fill
        r6 = float(rolling_mean_6h) if rolling_mean_6h is not None else current_fill
        vel = float(fill_velocity_3h) if fill_velocity_3h is not None else 1.2
        is_weekend = 1 if day_of_week >= 5 else 0
        
        feature_dict = {
            "fill_level": [current_fill],
            "hour": [hour],
            "day_of_week": [day_of_week],
            "is_weekend": [is_weekend],
            "rolling_mean_3h": [r3],
            "rolling_mean_6h": [r6],
            "fill_velocity_3h": [vel]
        }
        
        X = pd.DataFrame(feature_dict)[self.feature_cols]
        predicted_fill_6h = float(self.model.predict(X)[0])
        predicted_fill_6h = max(current_fill, min(100.0, predicted_fill_6h))
        
        # Estimate accumulation velocity (% per hour)
        hourly_rate = max(0.2, (predicted_fill_6h - current_fill) / 6.0)
        
        # Time to critical thresholds (80%, 90%, 100%)
        hours_to_80 = max(0.0, (80.0 - current_fill) / hourly_rate) if current_fill < 80.0 else 0.0
        hours_to_90 = max(0.0, (90.0 - current_fill) / hourly_rate) if current_fill < 90.0 else 0.0
        hours_to_100 = max(0.0, (100.0 - current_fill) / hourly_rate) if current_fill < 100.0 else 0.0
        
        # Hourly forecast for next 12 hours
        trajectory = []
        for step in range(1, 13):
            proj_fill = min(100.0, round(current_fill + (hourly_rate * step), 1))
            trajectory.append({
                "hours_ahead": step,
                "projected_fill_percentage": proj_fill
            })
            
        risk_level = "CRITICAL" if current_fill >= 80.0 or hours_to_80 <= 3.0 else ("MODERATE" if hours_to_80 <= 8.0 else "LOW")
        
        return {
            "current_fill_percentage": round(current_fill, 1),
            "predicted_fill_6h": round(predicted_fill_6h, 1),
            "estimated_hourly_accumulation_rate": round(hourly_rate, 2),
            "hours_to_80_percent": round(hours_to_80, 1),
            "hours_to_90_percent": round(hours_to_90, 1),
            "hours_to_100_percent": round(hours_to_100, 1),
            "overflow_risk": risk_level,
            "forecast_trajectory": trajectory
        }

fill_predictor_instance = FillPredictor()

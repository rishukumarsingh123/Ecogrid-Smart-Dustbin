"""
EcoGrid AI Service: Inference Engine for Feature 4 (Odor Anomaly Detection)
"""

import os
import joblib
import numpy as np
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "odor_anomaly.joblib")

class OdorAnomalyDetector:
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

    def detect(self, gas_adc, recent_readings=None):
        if self.model is None:
            self.load_model()
            
        gas_adc = float(gas_adc)
        
        if recent_readings and len(recent_readings) >= 3:
            vals = [float(r) for r in recent_readings[-12:]] + [gas_adc]
            rolling_mean = float(np.mean(vals))
            rolling_std = float(np.std(vals)) if len(vals) > 1 else 5.0
            rate_of_change = float(gas_adc - vals[0])
        else:
            rolling_mean = gas_adc
            rolling_std = 5.0
            rate_of_change = 0.0
            
        z_score = (gas_adc - rolling_mean) / (rolling_std + 1e-5)
        
        feature_dict = {
            "gas_adc": [gas_adc],
            "rolling_mean_3h": [rolling_mean],
            "rolling_std_3h": [rolling_std],
            "rate_of_change": [rate_of_change],
            "z_score": [z_score]
        }
        
        X = pd.DataFrame(feature_dict)[self.feature_cols]
        raw_pred = self.model.predict(X)[0] # -1 for anomaly, 1 for normal
        decision_score = float(self.model.decision_function(X)[0]) # negative = anomalous
        
        is_anomaly = raw_pred == -1 or gas_adc >= 250.0
        
        if gas_adc >= 320.0 or decision_score < -0.15:
            severity = "CRITICAL_ODOR_HAZARD"
            action_recommendation = "Immediate bin cleaning and lid sterilization required. Harmful VOC accumulation detected."
        elif is_anomaly:
            severity = "SUSPECTED_DECOMPOSITION"
            action_recommendation = "Decomposition gas detected. Prioritize collection within the next operational shift."
        else:
            severity = "NORMAL"
            action_recommendation = "Gas readings within baseline ambient fluctuation parameters."
            
        return {
            "gas_adc_reading": round(gas_adc, 1),
            "is_anomaly": bool(is_anomaly),
            "anomaly_severity": severity,
            "decision_score": round(decision_score, 4),
            "z_score": round(float(z_score), 2),
            "action_recommendation": action_recommendation
        }

odor_detector_instance = OdorAnomalyDetector()

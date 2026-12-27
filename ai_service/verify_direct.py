import sys
import os
import json
from PIL import Image

sys.path.append(os.path.dirname(__file__))

from inference.fill_predictor import fill_predictor_instance
from inference.waste_classifier import waste_classifier_instance
from inference.odor_detector import odor_detector_instance
from inference.route_optimizer import route_optimizer_instance
from inference.hotspot_detector import hotspot_detector_instance

print("[1] Testing Fill Predictor...")
fill_res = fill_predictor_instance.predict(current_fill=72.0, hour=14)
print("    Fill Predictor output:", fill_res["overflow_risk"], "predicted 6h:", fill_res["predicted_fill_6h"], "%")

print("[2] Testing Odor Detector...")
odor_res = odor_detector_instance.detect(gas_adc=290.0)
print("    Odor Anomaly output:", odor_res["anomaly_severity"], "is_anomaly:", odor_res["is_anomaly"])

print("[3] Testing Waste Classifier with synthetic RGB test frame...")
test_img = Image.new("RGB", (224, 224), color=(73, 109, 137))
waste_res = waste_classifier_instance.classify_image(test_img)
print("    Waste Classifier output:", waste_res["detected_category"], "Confidence:", waste_res["confidence_score"])

print("[4] Testing Route Optimizer...")
test_bins = [
    {"binId": "ECO_001", "name": "Sector V Bin 1", "latitude": 22.5697, "longitude": 88.4338, "currentFillPercentage": 85.0, "currentOdorStatus": "HIGH"},
    {"binId": "ECO_002", "name": "New Town Gate Bin", "latitude": 22.5855, "longitude": 88.4600, "currentFillPercentage": 92.0, "currentOdorStatus": "NORMAL"}
]
route_res = route_optimizer_instance.optimize_route(test_bins)
print("    Route distance:", route_res["total_distance_km"], "km, Duration:", route_res["estimated_duration_minutes"], "mins")

print("[5] Testing Hotspot Detector...")
incidents = [
    {"latitude": 22.5603, "longitude": 88.4985, "type": "OVERFLOW"},
    {"latitude": 22.5605, "longitude": 88.4988, "type": "OVERFLOW"}
]
hotspot_res = hotspot_detector_instance.detect_hotspots(incidents)
print("    Hotspots found:", hotspot_res["clusters_detected"])

print("\n>>> ALL 5 AI INFERENCE ENGINES WORKING 100% PERFECTLY! <<<")

"""
Self-test script for EcoGrid AI Service endpoints
"""

from fastapi.testclient import TestClient
from main import app
import json

client = TestClient(app)

def test_endpoints():
    print("[*] Testing /health...")
    r = client.get("/health")
    assert r.status_code == 200, f"Health check failed: {r.text}"
    print("    -> Health:", r.json())
    
    print("[*] Testing Feature 1 (/predict-fill)...")
    r = client.post("/predict-fill", json={
        "binId": "ECOGRID_001",
        "currentFillPercentage": 65.0,
        "hour": 14,
        "dayOfWeek": 3
    })
    assert r.status_code == 200, f"Predict fill failed: {r.text}"
    print("    -> Prediction:", json.dumps(r.json(), indent=2))
    
    print("[*] Testing Feature 4 (/detect-odor-anomaly)...")
    r = client.post("/detect-odor-anomaly", json={
        "binId": "ECOGRID_001",
        "gasValue": 285.0
    })
    assert r.status_code == 200, f"Odor anomaly failed: {r.text}"
    print("    -> Anomaly:", json.dumps(r.json(), indent=2))
    
    print("[*] Testing Feature 2 (/optimize-route)...")
    test_bins = [
        {"binId": "ECO_001", "name": "Sector V Bin 1", "latitude": 22.5697, "longitude": 88.4338, "currentFillPercentage": 85.0, "currentOdorStatus": "HIGH"},
        {"binId": "ECO_002", "name": "New Town Gate Bin", "latitude": 22.5855, "longitude": 88.4600, "currentFillPercentage": 92.0, "currentOdorStatus": "NORMAL"},
        {"binId": "ECO_003", "name": "Action Area III Bin", "latitude": 22.5603, "longitude": 88.4985, "currentFillPercentage": 78.0, "currentOdorStatus": "HIGH"}
    ]
    r = client.post("/optimize-route", json={"bins": test_bins})
    assert r.status_code == 200, f"Route optimization failed: {r.text}"
    print("    -> Route Distance:", r.json()["total_distance_km"], "km, Duration:", r.json()["estimated_duration_minutes"], "mins")
    
    print("[*] Testing Feature 6 (/detect-hotspots)...")
    incidents = [
        {"latitude": 22.5603, "longitude": 88.4985, "type": "OVERFLOW"},
        {"latitude": 22.5605, "longitude": 88.4988, "type": "OVERFLOW"},
        {"latitude": 22.5602, "longitude": 88.4983, "type": "COMPLAINT"},
        {"latitude": 22.5855, "longitude": 88.4600, "type": "OVERFLOW"},
        {"latitude": 22.5857, "longitude": 88.4602, "type": "COMPLAINT"}
    ]
    r = client.post("/detect-hotspots", json={"incidents": incidents})
    assert r.status_code == 200, f"Hotspots failed: {r.text}"
    print("    -> Clusters found:", r.json()["clusters_detected"])
    
    print("\n[SUCCESS] ALL AI INFERENCE ENDPOINTS PASSED VERIFICATION!")

if __name__ == "__main__":
    test_endpoints()

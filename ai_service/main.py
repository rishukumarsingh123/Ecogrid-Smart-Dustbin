"""
EcoGrid AI/ML Microservice
FastAPI inference server hosting the 8 EcoGrid AI capabilities.
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import io

from inference.fill_predictor import fill_predictor_instance
from inference.waste_classifier import waste_classifier_instance
from inference.odor_detector import odor_detector_instance
from inference.route_optimizer import route_optimizer_instance
from inference.hotspot_detector import hotspot_detector_instance

app = FastAPI(
    title="EcoGrid AI Inference Engine",
    description="Authentic trained AI/ML service for urban smart waste prediction, computer vision classification, odor anomaly detection, route optimization, and hotspot clustering.",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class FillPredictionRequest(BaseModel):
    binId: str
    currentFillPercentage: float
    hour: Optional[int] = 12
    dayOfWeek: Optional[int] = 2
    rollingMean3h: Optional[float] = None
    rollingMean6h: Optional[float] = None
    fillVelocity3h: Optional[float] = None

class OdorAnomalyRequest(BaseModel):
    binId: str
    gasValue: float
    recentReadings: Optional[List[float]] = None

class RouteOptimizationRequest(BaseModel):
    bins: List[Dict[str, Any]]
    vehicleCapacityKg: Optional[float] = 1500.0
    depot: Optional[Dict[str, Any]] = None

class HotspotDetectionRequest(BaseModel):
    incidents: List[Dict[str, Any]]

class PredictiveScheduleRequest(BaseModel):
    bins: List[Dict[str, Any]]
    operators: List[Dict[str, Any]]
    vehicles: List[Dict[str, Any]]

@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "service": "EcoGrid AI Microservice",
        "models_loaded": {
            "fill_predictor": fill_predictor_instance.model is not None,
            "waste_classifier": waste_classifier_instance.model is not None,
            "odor_detector": odor_detector_instance.model is not None,
            "route_optimizer": True,
            "hotspot_detector": True
        }
    }

# Feature 1: Waste Fill Prediction
@app.post("/predict-fill")
def predict_fill(req: FillPredictionRequest):
    try:
        result = fill_predictor_instance.predict(
            current_fill=req.currentFillPercentage,
            hour=req.hour,
            day_of_week=req.dayOfWeek,
            rolling_mean_3h=req.rollingMean3h,
            rolling_mean_6h=req.rollingMean6h,
            fill_velocity_3h=req.fillVelocity3h
        )
        result["binId"] = req.binId
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Feature 3: Waste Classification (Image Upload)
@app.post("/classify-waste")
async def classify_waste(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image_stream = io.BytesIO(contents)
        result = waste_classifier_instance.classify_image(image_stream)
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        result["filename"] = file.filename
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Feature 4: Odor Anomaly Detection
@app.post("/detect-odor-anomaly")
def detect_odor_anomaly(req: OdorAnomalyRequest):
    try:
        result = odor_detector_instance.detect(
            gas_adc=req.gasValue,
            recent_readings=req.recentReadings
        )
        result["binId"] = req.binId
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Feature 2: Route Optimization
@app.post("/optimize-route")
def optimize_route(req: RouteOptimizationRequest):
    try:
        result = route_optimizer_instance.optimize_route(
            bins_to_collect=req.bins,
            vehicle_capacity_kg=req.vehicleCapacityKg or 1500.0,
            depot=req.depot
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Feature 6: Hotspot Detection
@app.post("/detect-hotspots")
def detect_hotspots(req: HotspotDetectionRequest):
    try:
        result = hotspot_detector_instance.detect_hotspots(req.incidents)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Feature 7: Predictive Collection Scheduling
@app.post("/predictive-schedule")
def predictive_schedule(req: PredictiveScheduleRequest):
    try:
        urgent_bins = []
        for b in req.bins:
            fill = float(b.get("currentFillPercentage", 0))
            odor = str(b.get("currentOdorStatus", "NORMAL")).upper()
            
            # Predict time to full
            pred = fill_predictor_instance.predict(current_fill=fill)
            h80 = pred["hours_to_80_percent"]
            
            if fill >= 75.0 or odor == "HIGH" or h80 <= 4.0:
                urgent_bins.append({
                    **b,
                    "hours_to_full": h80,
                    "scheduled_reason": "Fill threshold breached (>=80%)" if fill >= 80.0 else (
                        "Odor hazard detected" if odor == "HIGH" else f"Predicted to overflow within {h80} hours"
                    )
                })
                
        # Generate optimized route for urgent bins
        route_result = route_optimizer_instance.optimize_route(urgent_bins)
        
        # Select best available operator and vehicle
        assigned_op = req.operators[0] if req.operators else {
            "name": "Zone-1 Municipal Operator",
            "_id": "default-op"
        }
        assigned_veh = req.vehicles[0] if req.vehicles else {
            "registrationNumber": "WB-04-ECO-101",
            "model": "Electric Tipper"
        }
        
        return {
            "schedule_id": "PRED-SCH-" + str(abs(hash(str(urgent_bins))))[:6],
            "total_bins_to_collect": len(urgent_bins),
            "urgent_bins": urgent_bins,
            "route_plan": route_result,
            "assigned_operator": assigned_op,
            "assigned_vehicle": assigned_veh,
            "generation_rationale": f"Intelligent scheduling triggered: {len(urgent_bins)} bins requiring condition-based pickup."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)

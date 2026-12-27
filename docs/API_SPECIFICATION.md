# EcoGrid: Complete REST API Specification

This document details all REST API endpoints available in the EcoGrid Smart Waste Management Platform.

---

## 1. Authentication & User Management (`/api/auth`)

### 1.1 Register User
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "name": "Subrata Das",
  "email": "operator@ecogrid.city",
  "phone": "+91-98010-00002",
  "password": "Operator@123",
  "role": "operator",
  "address": "Action Area - III Sanitation Depot",
  "locality": "New Town, Kolkata"
}
```
- **Response `201 Created`**:
```json
{
  "message": "Operator registered successfully. Approval by Administrator is pending.",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "6739f7...",
    "name": "Subrata Das",
    "email": "operator@ecogrid.city",
    "role": "operator",
    "operatorApprovalStatus": "pending"
  }
}
```

### 1.2 User Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "admin@ecogrid.city",
  "password": "Admin@123"
}
```
- **Response `200 OK`**:
```json
{
  "message": "Login successful!",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "6739f6...",
    "name": "Municipal Administrator",
    "email": "admin@ecogrid.city",
    "role": "admin"
  }
}
```

### 1.3 Operator Approval
- **Endpoint**: `PUT /api/auth/operators/:id/approve`
- **Access**: Administrator (`Bearer JWT`)
- **Request Body**:
```json
{
  "status": "approved",
  "assignedZone": "Action Area - III"
}
```

---

## 2. Multi-Bin Registry & Management (`/api/bins`)

### 2.1 List All Registered Bins
- **Endpoint**: `GET /api/bins`
- **Query Parameters**:
  - `status`: Filter by operational status (`ACTIVE`, `OVERFLOW`, `MAINTENANCE_REQUIRED`, `INACTIVE`)
  - `category`: Filter by waste category (`Organic / Biodegradable Waste`, `Plastic Waste`, etc.)
  - `area`: Filter by municipal sector
  - `myBins`: Set `true` to return bins assigned to authenticated operator
- **Response `200 OK`**:
```json
[
  {
    "binId": "ECOGRID_001",
    "name": "New Town Action Area III Smart Bin",
    "binType": "Smart IoT Compact",
    "wasteCategory": "Organic / Biodegradable Waste",
    "capacityLiters": 120,
    "address": "Nutan Pukur Road, Pario Enclave, New Town, Kolkata",
    "latitude": 22.560308,
    "longitude": 88.498582,
    "currentFillPercentage": 73.0,
    "currentGasValue": 272,
    "currentOdorStatus": "HIGH",
    "operationalStatus": "ACTIVE"
  }
]
```

### 2.2 Register New Dustbin
- **Endpoint**: `POST /api/bins`
- **Access**: Administrator (`Bearer JWT`)
- **Request Body**:
```json
{
  "binId": "ECOGRID_004",
  "name": "Eco Park Plaza Bin",
  "binType": "Standard Municipal",
  "wasteCategory": "Plastic Waste",
  "capacityLiters": 240,
  "internalHeightCm": 100.0,
  "address": "Eco Park Gate 1, Major Arterial Road, New Town",
  "latitude": 22.5855,
  "longitude": 88.4600
}
```

---

## 3. IoT Sensor Telemetry & Ingestion (`/api/sensors`)

### 3.1 Get Latest Telemetry Reading
- **Endpoint**: `GET /api/sensors/latest`
- **Query Parameters**: `binId` (Optional)
- **Response `200 OK`**:
```json
{
  "_id": "6739fa...",
  "binId": "ECOGRID_001",
  "personDistance": 58.0,
  "lidStatus": "CLOSED",
  "garbageDistance": 4.5,
  "fillPercentage": 73.0,
  "garbageStatus": "ALMOST FULL",
  "gasValue": 272,
  "odorStatus": "HIGH",
  "gpsValid": true,
  "latitude": 22.560308,
  "longitude": 88.498582,
  "satellites": 7,
  "receivedAt": "2026-11-17T18:00:00.000Z"
}
```

### 3.2 Wi-Fi Telemetry Ingestion (ESP32)
- **Endpoint**: `POST /api/sensors/ingest`
- **Request Body**: Validated JSON payload matching ESP32 telemetry schema.

---

## 4. Pickup Request Management & End-to-End Tracking (`/api/pickups`)

### 4.1 Lodge Pickup Request
- **Endpoint**: `POST /api/pickups`
- **Access**: Public / Authenticated Citizen
- **Content-Type**: `multipart/form-data` or `application/json`
- **Parameters**: `name`, `phone`, `address`, `wasteCategory`, `note`, `photo` (Optional image)
- **Response `201 Created`**:
```json
{
  "message": "Pickup request submitted successfully!",
  "pickup": {
    "requestId": "REQ-M72G8B-4819",
    "name": "Ananya Roy",
    "phone": "+91-98010-00003",
    "address": "Pario Enclave, Nutan Pukur Road, New Town",
    "wasteCategory": "Organic / Biodegradable Waste",
    "status": "Submitted",
    "statusTimeline": [
      {
        "status": "Submitted",
        "timestamp": "2026-11-17T18:05:00.000Z",
        "remarks": "Pickup request lodged via EcoGrid portal."
      }
    ]
  }
}
```

### 4.2 Update Pickup Status
- **Endpoint**: `PUT /api/pickups/:id/status`
- **Access**: Operator or Administrator (`Bearer JWT`)
- **Request Body**:
```json
{
  "status": "Operator En Route",
  "remarks": "Vehicle dispatched to collection address."
}
```

### 4.3 Confirm Collection with Evidence Photo
- **Endpoint**: `POST /api/pickups/:id/complete`
- **Access**: Operator (`Bearer JWT`)
- **Content-Type**: `multipart/form-data`
- **Body**: `evidencePhoto` (file), `operatorRemarks` (text)

---

## 5. Complaint Management & Incident Tracking (`/api/complaints`)

### 5.1 Lodge Incident Complaint
- **Endpoint**: `POST /api/complaints`
- **Access**: Citizen (`Bearer JWT`)
- **Content-Type**: `multipart/form-data`
- **Body**: `category`, `description`, `address`, `relatedBinId`, `photo`

### 5.2 Resolve Complaint with Resolution Photo
- **Endpoint**: `POST /api/complaints/:id/resolve`
- **Access**: Operator / Administrator (`Bearer JWT`)
- **Body**: `resolutionPhoto` (file), `resolutionNotes` (text)

### 5.3 Reopen Complaint
- **Endpoint**: `PUT /api/complaints/:id/reopen`
- **Access**: Citizen (`Bearer JWT`)
- **Body**: `{ "reason": "Waste still spilled along curb." }`

---

## 6. AI Microservice Inference (`/api/ai`)

### 6.1 Feature 1: Waste Fill Prediction
- **Endpoint**: `POST /api/ai/predict-fill`
- **Request Body**:
```json
{
  "binId": "ECOGRID_001",
  "currentFillPercentage": 72.0,
  "hour": 14,
  "dayOfWeek": 3
}
```
- **Response `200 OK`**:
```json
{
  "current_fill_percentage": 72.0,
  "predicted_fill_6h": 78.7,
  "estimated_hourly_accumulation_rate": 1.12,
  "hours_to_80_percent": 7.1,
  "hours_to_90_percent": 16.1,
  "hours_to_100_percent": 25.0,
  "overflow_risk": "MODERATE",
  "forecast_trajectory": [ ... ]
}
```

### 6.2 Feature 3: Computer Vision Waste Classification
- **Endpoint**: `POST /api/ai/classify-waste`
- **Content-Type**: `multipart/form-data` (`image` file)
- **Response `200 OK`**:
```json
{
  "detected_category": "Plastic Waste",
  "confidence_score": 0.892,
  "is_uncertain": false,
  "recommended_bin_type": "Blue Bin (Dry Recyclables)",
  "disposal_method": "Rinse, flatten, and deposit in dry recyclables bin.",
  "recycling_recommendation": "High recyclability for PET and HDPE pellets.",
  "safety_instructions": "Remove caps and clean liquids before discarding."
}
```

### 6.3 Feature 4: Odor Anomaly Detection
- **Endpoint**: `POST /api/ai/detect-odor-anomaly`
- **Request Body**: `{ "binId": "ECOGRID_001", "gasValue": 290.0 }`
- **Response `200 OK`**:
```json
{
  "gas_adc_reading": 290.0,
  "is_anomaly": true,
  "anomaly_severity": "SUSPECTED_DECOMPOSITION",
  "action_recommendation": "Decomposition gas detected. Prioritize collection within the next operational shift."
}
```

### 6.4 Feature 2: Route Optimization
- **Endpoint**: `POST /api/ai/optimize-route`
- **Request Body**: `{ "bins": [...] }` (or empty to auto-query active overflowing bins)

### 6.5 Feature 6: Hotspot Clustering
- **Endpoint**: `GET /api/ai/hotspots`
- **Response**: DBSCAN clusters of repeated overflows & citizen dumping incidents.

### 6.6 Feature 7: Predictive Collection Scheduling
- **Endpoint**: `GET /api/ai/predictive-schedule`
- **Access**: Administrator / Operator (`Bearer JWT`)

---

## 7. Role-Specific Gemini AI Chatbot (`/chat`)

- **Endpoint**: `POST /chat`
- **Access**: Public / Citizen / Operator / Admin (`optionalAuth`)
- **Headers**: `Content-Type: application/json`, `Authorization: Bearer <token>` (Optional)
- **Request Body**:
```json
{
  "messages": [
    { "role": "user", "content": "Which bins in New Town need urgent collection?" }
  ]
}
```
- **Response `200 OK`**:
```json
{
  "reply": "Based on current EcoGrid sensor readings in New Town: Dustbin ECOGRID_001 has reached 73% fill with HIGH odor readings (272 ADC), requiring prompt cleaning. All other sector bins are currently within normal capacity."
}
```

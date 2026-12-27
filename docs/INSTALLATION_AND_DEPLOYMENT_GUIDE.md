# EcoGrid: Installation & Production Deployment Guide

---

## 1. System Prerequisites

1. **Node.js**: v18.0.0 or higher (LTS recommended)
2. **Python**: v3.10, v3.11, 3.12, or 3.13
3. **MongoDB**: MongoDB Community Edition (v6.0+) or MongoDB Atlas cluster
4. **Operating System**: Windows 10/11, Ubuntu 20.04/22.04 LTS, or macOS

---

## 2. Fast Step-by-Step Installation

### Step 1: Extract Project Archive
```bash
unzip ecogrid-ai-platform.zip -d ecogrid
cd ecogrid
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in the `backend/` directory:
```bash
cd backend
cp .env.example .env
```
Open `.env` and fill in:
- `PORT=5000`
- `MONGODB_URI`: Your MongoDB connection string (e.g. `mongodb+srv://<user>:<password>@cluster.mongodb.net/ecogrid?retryWrites=true&w=majority` or `mongodb://localhost:27017/ecogrid`)
- `GEMINI_API_KEY`: Your Google Gemini API key
- `GEMINI_MODEL=gemini-3.5-flash-lite`
- `SERIAL_PORT=COM3` (or `/dev/ttyUSB0` on Linux, optional if using HTTP Wi-Fi telemetry)

> [!IMPORTANT]
> **MongoDB Atlas Network Access**: If using MongoDB Atlas, go to your Atlas Console $\to$ **Network Access** $\to$ **Add IP Address** $\to$ select **Allow Access from Anywhere (`0.0.0.0/0`)** or add your server's current public IP.

### Step 3: Install Node.js Backend Dependencies
```bash
cd backend
npm install
```

### Step 4: Install Python AI/ML Dependencies
```bash
cd ../ai_service
pip install -r requirements.txt
```

---

## 3. Running the Platform

### Terminal 1: Start Backend Platform & Web Server
```bash
cd backend
npm start
```
The server will boot on `http://localhost:5000`. It automatically:
- Connects to MongoDB
- Drops any legacy 24h TTL index on historical telemetry
- Creates compound database indexes
- Bootstraps default Administrator, Operator, and Citizen accounts
- Initializes the multi-role REST APIs and static web application

### Terminal 2: (Optional) Run Python AI Microservice
```bash
cd ai_service
python main.py
```
*Note: The Node.js backend features an internal asynchronous Python bridge and can execute inference directly even if FastAPI is not running as a separate service.*

---

## 4. Default Demonstration Accounts

For turnkey evaluation, the platform is pre-configured with three role-based accounts:

| User Role | Email | Password | Access Capabilities |
|---|---|---|---|
| **Administrator** | `admin@ecogrid.city` | `Admin@123` | Full municipal control, fleet management, AI route optimization, waste prediction, hotspot map, operator approval. |
| **Field Operator** | `operator@ecogrid.city` | `Operator@123` | Assigned dustbins fleet, collection assignments, arrival confirmation, proof photo upload, complaint resolution. |
| **Citizen** | `citizen@ecogrid.city` | `Citizen@123` | Nearby dustbin locator, AI waste classifier, door-to-door pickup lodging, visual tracking timeline, complaint lodging & reopening. |

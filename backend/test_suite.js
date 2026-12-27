/**
 * EcoGrid Complete End-to-End Test Suite
 * Tests all API endpoints, database operations, auth RBAC, and AI services.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}`;

function makeRequest(method, endpoint, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, BASE_URL);
    const options = {
      method: method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        "Content-Type": "application/json",
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", (err) => reject(err));

    if (body) {
      req.write(typeof body === "string" ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log("==================================================");
  console.log("  ECOGRID AUTOMATED END-TO-END VERIFICATION SUITE ");
  console.log("==================================================\n");

  let adminToken = "";
  let citizenToken = "";

  // 1. Health check
  console.log("[1] Testing Health Endpoint (/api/health)...");
  const healthRes = await makeRequest("GET", "/api/health");
  console.log("    Status:", healthRes.status, "| Response:", healthRes.body.status, "-", healthRes.body.message);
  if (healthRes.status !== 200) throw new Error("Health check failed");

  // 2. Authentication: Login as Admin
  console.log("\n[2] Testing Administrator Login (/api/auth/login)...");
  const adminLogin = await makeRequest("POST", "/api/auth/login", {
    email: "admin@ecogrid.city",
    password: "Admin@123"
  });
  console.log("    Status:", adminLogin.status, "| Role:", adminLogin.body.user?.role);
  if (adminLogin.status !== 200) throw new Error("Admin login failed");
  adminToken = adminLogin.body.token;

  // 3. Authentication: Login as Citizen
  console.log("\n[3] Testing Citizen Login (/api/auth/login)...");
  const citizenLogin = await makeRequest("POST", "/api/auth/login", {
    email: "citizen@ecogrid.city",
    password: "Citizen@123"
  });
  console.log("    Status:", citizenLogin.status, "| Role:", citizenLogin.body.user?.role);
  if (citizenLogin.status !== 200) throw new Error("Citizen login failed");
  citizenToken = citizenLogin.body.token;

  // 4. Multi-Bin Management
  console.log("\n[4] Testing Multi-Bin List (/api/bins)...");
  const binsRes = await makeRequest("GET", "/api/bins");
  console.log("    Status:", binsRes.status, "| Total Bins Registered:", binsRes.body.length);
  if (binsRes.status !== 200 || binsRes.body.length === 0) throw new Error("Bins list failed");

  // 5. Hardware Sensor Ingestion (ESP32 HTTP Wi-Fi Simulation)
  console.log("\n[5] Testing ESP32 Telemetry Ingestion (/api/sensors/ingest)...");
  const ingestRes = await makeRequest("POST", "/api/sensors/ingest", {
    binId: "ECOGRID_001",
    fillPercentage: 74.5,
    gasValue: 268,
    personDistance: 42.0,
    lidStatus: "CLOSED",
    gpsValid: true,
    latitude: 22.560308,
    longitude: 88.498582
  });
  console.log("    Status:", ingestRes.status, "| Odor Status:", ingestRes.body.odorStatus);
  if (ingestRes.status !== 201) throw new Error("Sensor ingestion failed");

  // 6. Latest Sensor Reading
  console.log("\n[6] Testing Latest Sensor Telemetry (/api/sensors/latest)...");
  const latestRes = await makeRequest("GET", "/api/sensors/latest?binId=ECOGRID_001");
  console.log("    Status:", latestRes.status, "| Fill:", latestRes.body.fillPercentage, "% | Odor:", latestRes.body.odorStatus);
  if (latestRes.status !== 200) throw new Error("Latest sensor fetch failed");

  // 7. Pickup Request Creation & End-to-End Tracking
  console.log("\n[7] Testing Pickup Request Submission (/api/pickups)...");
  const pickupRes = await makeRequest(
    "POST",
    "/api/pickups",
    {
      name: "Automated Test Citizen",
      phone: "+91-98765-43210",
      address: "Sector V Gate 4, Bidhannagar",
      wasteCategory: "Plastic Waste",
      note: "Test batch bottles"
    },
    { Authorization: `Bearer ${citizenToken}` }
  );
  console.log("    Status:", pickupRes.status, "| Request ID:", pickupRes.body.pickup?.requestId);
  if (pickupRes.status !== 201) throw new Error("Pickup submission failed");
  const pickupId = pickupRes.body.pickup._id;

  // 8. Pickup Status Update
  console.log("\n[8] Testing Pickup Status Transition (/api/pickups/:id/status)...");
  const updateStatusRes = await makeRequest(
    "PUT",
    `/api/pickups/${pickupId}/status`,
    {
      status: "Operator En Route",
      remarks: "Driver en route in Vehicle WB-06-ECO-2026"
    },
    { Authorization: `Bearer ${adminToken}` }
  );
  console.log("    Status:", updateStatusRes.status, "| New Status:", updateStatusRes.body.pickup?.status);
  if (updateStatusRes.status !== 200) throw new Error("Pickup status transition failed");

  // 9. Complaint Submission & Tracking
  console.log("\n[9] Testing Complaint Registration (/api/complaints)...");
  const compRes = await makeRequest(
    "POST",
    "/api/complaints",
    {
      category: "Overflowing Dustbin",
      description: "Bin #ECOGRID_001 lid obstructed by cardboard overflow.",
      address: "Pario Enclave, Nutan Pukur Road",
      relatedBinId: "ECOGRID_001"
    },
    { Authorization: `Bearer ${citizenToken}` }
  );
  console.log("    Status:", compRes.status, "| Complaint ID:", compRes.body.complaint?.complaintId);
  if (compRes.status !== 201) throw new Error("Complaint registration failed");

  // 10. AI Services: Waste Fill Prediction
  console.log("\n[10] Testing Feature 1: AI Fill Prediction (/api/ai/predict-fill)...");
  const predRes = await makeRequest("POST", "/api/ai/predict-fill", {
    binId: "ECOGRID_001",
    currentFillPercentage: 74.5,
    hour: 15
  });
  console.log("    Status:", predRes.status, "| Overflow Risk:", predRes.body.overflow_risk, "| Hours to 80%:", predRes.body.hours_to_80_percent);
  if (predRes.status !== 200) throw new Error("AI prediction failed");

  // 11. AI Services: Odor Anomaly Detection
  console.log("\n[11] Testing Feature 4: Odor Anomaly Detection (/api/ai/detect-odor-anomaly)...");
  const odorRes = await makeRequest("POST", "/api/ai/detect-odor-anomaly", {
    binId: "ECOGRID_001",
    gasValue: 295.0
  });
  console.log("    Status:", odorRes.status, "| Severity:", odorRes.body.anomaly_severity, "| Anomaly:", odorRes.body.is_anomaly);
  if (odorRes.status !== 200) throw new Error("Odor anomaly detection failed");

  // 12. AI Services: Route Optimization
  console.log("\n[12] Testing Feature 2: Route Optimization (/api/ai/optimize-route)...");
  const routeRes = await makeRequest("POST", "/api/ai/optimize-route", {});
  console.log("    Status:", routeRes.status, "| Total Distance:", routeRes.body.total_distance_km, "km | Duration:", routeRes.body.estimated_duration_minutes, "mins");
  if (routeRes.status !== 200) throw new Error("Route optimization failed");

  // 13. AI Services: Hotspot Clustering
  console.log("\n[13] Testing Feature 6: Hotspot Clustering (/api/ai/hotspots)...");
  const hotRes = await makeRequest("GET", "/api/ai/hotspots");
  console.log("    Status:", hotRes.status, "| Clusters Found:", hotRes.body.clusters_detected ?? 0);
  if (hotRes.status !== 200) throw new Error("Hotspot detection failed");

  // 14. AI Services: Model Evaluation Metrics
  console.log("\n[14] Testing Model Verification Metrics (/api/ai/metrics)...");
  const metricsRes = await makeRequest("GET", "/api/ai/metrics");
  console.log("    Status:", metricsRes.status, "| Fill MAE:", metricsRes.body.fill_predictor?.metrics?.MAE, "% | Waste Acc:", metricsRes.body.waste_classifier?.metrics?.top1_accuracy);
  if (metricsRes.status !== 200) throw new Error("Metrics fetch failed");

  console.log("\n==================================================");
  console.log("  >>> ALL 14 VERIFICATION TESTS PASSED 100%! <<<  ");
  console.log("==================================================\n");
}

module.exports = { runTests };

if (require.main === module) {
  runTests().catch((err) => {
    console.error("Test execution failed:", err.message);
    process.exit(1);
  });
}

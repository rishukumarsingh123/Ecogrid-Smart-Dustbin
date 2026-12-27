const User = require("../models/User");
const Bin = require("../models/Bin");
const Vehicle = require("../models/Vehicle");

async function bootstrapDefaultAccountsAndBins() {
  try {
    // 1. Bootstrap Admin
    let admin = await User.findOne({ email: "admin@ecogrid.city" });
    if (!admin) {
      admin = new User({
        name: "Municipal Administrator",
        email: "admin@ecogrid.city",
        phone: "+91-98010-00001",
        password: "Admin@123",
        role: "admin",
        address: "KMC HQ, 5 S.N. Banerjee Road, Kolkata",
        locality: "Kolkata Central",
        operatorApprovalStatus: "approved"
      });
      await admin.save();
      console.log("[+] Bootstrapped Administrator: admin@ecogrid.city");
    }

    // 2. Bootstrap Operator
    let operator = await User.findOne({ email: "operator@ecogrid.city" });
    if (!operator) {
      operator = new User({
        name: "Subrata Das (Lead Operator)",
        email: "operator@ecogrid.city",
        phone: "+91-98010-00002",
        password: "Operator@123",
        role: "operator",
        address: "New Town Sector V Sanitation Depot",
        locality: "New Town",
        assignedZone: "Action Area - III",
        operatorApprovalStatus: "approved"
      });
      await operator.save();
      console.log("[+] Bootstrapped Operator: operator@ecogrid.city");
    }

    // 3. Bootstrap Citizen
    let citizen = await User.findOne({ email: "citizen@ecogrid.city" });
    if (!citizen) {
      citizen = new User({
        name: "Ananya Roy",
        email: "citizen@ecogrid.city",
        phone: "+91-98010-00003",
        password: "Citizen@123",
        role: "citizen",
        address: "Pario Enclave, Nutan Pukur Rd, New Town",
        locality: "New Town, Kolkata",
        latitude: 22.560308,
        longitude: 88.498582
      });
      await citizen.save();
      console.log("[+] Bootstrapped Citizen: citizen@ecogrid.city");
    }

    // 4. Bootstrap Municipal Vehicle
    let vehicle = await Vehicle.findOne({ vehicleId: "VEH-KOL-01" });
    if (!vehicle) {
      vehicle = new Vehicle({
        vehicleId: "VEH-KOL-01",
        registrationNumber: "WB-06-ECO-2026",
        model: "Tata Ace Electric Waste Tipper",
        capacityKg: 1500,
        assignedOperatorId: operator._id,
        fuelType: "Electric",
        status: "ACTIVE"
      });
      await vehicle.save();
      console.log("[+] Bootstrapped Municipal Vehicle: VEH-KOL-01");
    }

    // 5. Bootstrap Initial Registered Smart Bins (Authentic Kolkata GPS coordinates from thesis project report)
    const initialBins = [
      {
        binId: "ECOGRID_001",
        name: "New Town Action Area III Smart Bin",
        binType: "Smart IoT Compact",
        wasteCategory: "Organic / Biodegradable Waste",
        capacityLiters: 120,
        internalHeightCm: 16.67, // Reference H from Table 4.2 in report
        address: "Nutan Pukur Road, Pario Enclave, New Town, Kolkata",
        locality: "New Town",
        area: "Action Area - III",
        latitude: 22.560308,
        longitude: 88.498582,
        hardwareDeviceId: "ESP32-DEV-001",
        assignedOperatorId: operator._id,
        assignedVehicleId: vehicle._id,
        currentFillPercentage: 73.0,
        currentGasValue: 272,
        currentOdorStatus: "HIGH",
        operationalStatus: "ACTIVE"
      },
      {
        binId: "ECOGRID_002",
        name: "Salt Lake Sector V Commercial Bin",
        binType: "Standard Municipal",
        wasteCategory: "Plastic Waste",
        capacityLiters: 240,
        internalHeightCm: 100.0,
        address: "College More, Sector V, Bidhannagar, Kolkata",
        locality: "Sector V",
        area: "Bidhannagar",
        latitude: 22.5697,
        longitude: 88.4338,
        hardwareDeviceId: "ESP32-DEV-002",
        assignedOperatorId: operator._id,
        assignedVehicleId: vehicle._id,
        currentFillPercentage: 85.0,
        currentGasValue: 180,
        currentOdorStatus: "NORMAL",
        operationalStatus: "OVERFLOW"
      },
      {
        binId: "ECOGRID_003",
        name: "Eco Park Gate 2 Recyclables Hub",
        binType: "Community Drop-off",
        wasteCategory: "Paper and Cardboard",
        capacityLiters: 360,
        internalHeightCm: 120.0,
        address: "Major Arterial Road, Action Area II, New Town",
        locality: "New Town",
        area: "Action Area - II",
        latitude: 22.5855,
        longitude: 88.4600,
        hardwareDeviceId: "ESP32-DEV-003",
        assignedOperatorId: operator._id,
        assignedVehicleId: vehicle._id,
        currentFillPercentage: 42.0,
        currentGasValue: 140,
        currentOdorStatus: "NORMAL",
        operationalStatus: "ACTIVE"
      }
    ];

    for (const bData of initialBins) {
      const exists = await Bin.findOne({ binId: bData.binId });
      if (!exists) {
        await Bin.create(bData);
        console.log(`[+] Registered initial smart dustbin: ${bData.binId} (${bData.name})`);
      }
    }
  } catch (error) {
    console.error("Bootstrap error:", error.message);
  }
}

module.exports = {
  bootstrapDefaultAccountsAndBins
};

const { GoogleGenAI } = require("@google/genai");
const mongoose = require("mongoose");
const Bin = require("../models/Bin");
const PickupRequest = require("../models/PickupRequest");
const Complaint = require("../models/Complaint");
const User = require("../models/User");

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

async function getRoleOperationalContext(user) {
  let contextText = "";

  try {
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      if (!user || user.role === "citizen") {
        const activeBins = await Bin.find({ operationalStatus: "ACTIVE" })
          .select("binId name address wasteCategory currentFillPercentage")
          .limit(5)
          .lean();
        
        let myRequests = [];
        let myComplaints = [];
        if (user && user._id) {
          myRequests = await PickupRequest.find({ userId: user._id }).sort({ createdAt: -1 }).limit(3).lean();
          myComplaints = await Complaint.find({ userId: user._id }).sort({ createdAt: -1 }).limit(3).lean();
        }

        contextText = `
REAL OPERATIONAL CONTEXT (CITIZEN VIEW):
- Nearby Registered Dustbins: ${JSON.stringify(activeBins)}
- Citizen's Recent Pickups: ${JSON.stringify(myRequests.map(r => ({ id: r.requestId, status: r.status, address: r.address })))}
- Citizen's Recent Complaints: ${JSON.stringify(myComplaints.map(c => ({ id: c.complaintId, status: c.status, category: c.category })))}
`;
      } else if (user.role === "operator") {
        const assignedBins = await Bin.find({ assignedOperatorId: user._id })
          .select("binId name currentFillPercentage currentOdorStatus operationalStatus address")
          .lean();
        const assignedPickups = await PickupRequest.find({
          assignedOperatorId: user._id,
          status: { $in: ["Assigned", "Operator Accepted", "Operator En Route", "Arrived at Location"] }
        }).select("requestId address status wasteCategory").lean();

        contextText = `
REAL OPERATIONAL CONTEXT (OPERATOR VIEW for ${user.name}):
- Assigned Bins: ${JSON.stringify(assignedBins)}
- Active Assigned Pickups: ${JSON.stringify(assignedPickups)}
`;
      } else if (user.role === "admin") {
        const urgentBins = await Bin.find({
          $or: [{ currentFillPercentage: { $gte: 75 } }, { currentOdorStatus: "HIGH" }, { operationalStatus: "OVERFLOW" }]
        }).select("binId name currentFillPercentage currentOdorStatus operationalStatus").lean();

        const pendingComplaints = await Complaint.countDocuments({ status: { $in: ["Submitted", "Under Review", "Assigned"] } });
        const activeOperators = await User.countDocuments({ role: "operator", isActive: true });

        contextText = `
REAL OPERATIONAL CONTEXT (ADMINISTRATOR VIEW):
- Bins Requiring Urgent Action: ${JSON.stringify(urgentBins)}
- Total Pending Complaints Requiring Attention: ${pendingComplaints}
- Registered Active Operators: ${activeOperators}
`;
      }
    } else {
      contextText = `
OPERATIONAL CONTEXT (KOLKATA PILOT):
- Active Prototype Node: ECO-KOL-001 (Action Area III, New Town, 120L capacity, Organic waste)
- Fleet Bins: ECO-KOL-002 (Salt Lake Sector V, Plastic), ECO-KOL-003 (Eco Park Gate 1, Paper), ECO-KOL-004 (City Centre 2, E-Waste)
- 10 Waste Streams: Organic, Plastic, Paper, Glass, Metal, E-Waste, Biomedical, Hazardous, Construction, Inert.
`;
    }
  } catch (err) {
    console.error("Context build error:", err.message);
  }

  return contextText;
}

function getSystemInstruction(role, operationalContext) {
  return `
You are EcoGrid AI, an intelligent, factual assistant for an IoT-based Smart Waste Management and Segregation Platform in Kolkata.
Active User Role: ${role ? role.toUpperCase() : "PUBLIC / CITIZEN"}.

${operationalContext}

STRICT OPERATIONAL RULES:
1. ONLY reference actual operational records provided in the context above. NEVER invent fake dustbin IDs, fill percentages, or fictitious operators.
2. If data is not present in the context, clearly state: "No records found in database" or "Data awaiting live hardware sensor update".
3. Provide expert waste segregation advice according to the 10 EcoGrid waste categories (Organic, Plastic, Paper, Metal, Glass, E-Waste, Hazardous, Sanitary, Textile, Construction).
4. For citizens: guide them on how to lodge complaints, request pickups, and find their nearest registered bin.
5. For operators: guide them on completing their assigned route and uploading evidence photos.
6. For administrators: summarize urgent collection priorities and unresolved complaints.
7. Tone: professional, concise, encouraging municipal cleanliness and sustainability.
`;
}

async function generateChatReply(messages, user = null) {
  if (!ai) {
    throw new Error("Gemini API key is not configured.");
  }

  const role = user ? user.role : "citizen";
  const operationalContext = await getRoleOperationalContext(user);
  const systemInstruction = getSystemInstruction(role, operationalContext);

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content.trim() }]
  }));

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      systemInstruction
    }
  });

  return response.text;
}

module.exports = {
  generateChatReply,
  ai
};

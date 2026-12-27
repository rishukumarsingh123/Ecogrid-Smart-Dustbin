module.exports = {
  ROLES: {
    ADMIN: "admin",
    OPERATOR: "operator",
    CITIZEN: "citizen"
  },
  
  THRESHOLDS: {
    FILL_WARNING: 70,       // 70%
    FILL_OVERFLOW: 80,      // 80% (Per project report & system requirement)
    FILL_CRITICAL: 90,      // 90%
    ODOR_HIGH_ADC: 250,     // 250 raw ADC for MQ-135 (Per Table 4.2 & Table 5.6)
    ULTRASONIC_TIMEOUT_MS: 30
  },

  WASTE_CATEGORIES: [
    "Organic / Biodegradable Waste",
    "Plastic Waste",
    "Paper and Cardboard",
    "Metal Waste",
    "Glass Waste",
    "E-Waste",
    "Hazardous Waste",
    "Sanitary and Biomedical",
    "Textile Waste",
    "Construction and Demolition",
    "Mixed / General Waste"
  ],

  PICKUP_STATUSES: [
    "Submitted",
    "Under Review",
    "Approved",
    "Assigned",
    "Operator Accepted",
    "Collection Scheduled",
    "Operator En Route",
    "Arrived at Location",
    "Collection In Progress",
    "Collected",
    "Completed",
    "Rejected",
    "Cancelled",
    "Rescheduled",
    "Unable to Collect"
  ],

  COMPLAINT_STATUSES: [
    "Submitted",
    "Under Review",
    "Verified",
    "Assigned",
    "Investigation in Progress",
    "Action Required",
    "Resolution in Progress",
    "Resolved",
    "Closed",
    "Rejected",
    "Duplicate",
    "Reopened"
  ]
};

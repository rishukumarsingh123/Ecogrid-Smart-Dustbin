# EcoGrid: User Operations Manual

---

## 1. Citizen Portal User Manual

### 1.1 Finding Nearby Smart Dustbins
1. Open the EcoGrid Web Portal. The dashboard defaults to the **Citizen View**.
2. Scroll to the **Nearby Registered Dustbins** section to view bins in your locality, their accepted waste category (e.g. Organic, Plastic, Paper), current fill level, and odor status.

### 1.2 Using the AI Waste Classifier
1. In the **AI Waste Classifier** section, click **Choose photo or capture waste item**.
2. Select an image from your device or take a live camera photo of the garbage item.
3. Click **Classify Waste & Get Guidance**.
4. The MobileNetV2 neural network will identify the material, state the confidence percentage, and provide:
   - The correct municipal bin color (e.g. Blue Bin for Dry Recyclables, Green for Compost).
   - Practical disposal steps (rinse, flatten, separate caps).
   - Safety warnings for hazardous or broken materials.

### 1.3 Lodging & Tracking Door-to-Door Waste Pickups
1. Under **Request Waste Pickup**, enter your Name, Phone Number, Collection Address, and select the Waste Category.
2. Click **Submit Pickup Request**. A unique tracking ID (e.g. `REQ-M72G8B-4819`) will be generated.
3. In the **Tracking Timeline**, view your request moving through stages:
   `Submitted` $\to$ `Under Review` $\to$ `Assigned` $\to$ `Operator En Route` $\to$ `Arrived` $\to$ `Completed`.
4. When collection is finished, view the operator's uploaded proof photograph in the timeline.

### 1.4 Lodging Complaints & Reopening Issues
1. Under **Lodge a Complaint**, choose the incident category (e.g., *Overflowing Dustbin*, *Illegal Dumping*, *Abnormal Odor*).
2. Enter the address and description, attach an optional incident photo, and submit.
3. Track the resolution timeline. Once marked `Resolved`, if the issue persists on the street, click **Reopen Issue** to trigger re-inspection.

---

## 2. Field Operator Portal User Manual

### 2.1 Viewing Assigned Fleet & Tasks
1. Sign in with your operator credentials (`operator@ecogrid.city` / `Operator@123`).
2. Click **Operator Portal** in the top navigation.
3. View the **Assigned Dustbins Fleet** panel showing live fill levels and odor conditions.

### 2.2 Executing Collection Tasks & Uploading Proof
1. In the **Assigned Door-to-Door Pickups** list, review new assignments.
2. Click **Accept Task** when beginning your shift.
3. Click **Mark En Route** when driving toward the location.
4. Click **Confirm Arrival** upon reaching the citizen's address.
5. After loading the waste, click **Choose File** under *Collection Evidence Proof*, select a photo of the cleared area, and click **Confirm Collection & Upload Proof**.

### 2.3 Resolving Citizen Complaints
1. Under **Assigned Municipal Complaints**, inspect the reported problem.
2. Type resolution notes and click **Mark Resolved**.

---

## 3. Administrator Hub User Manual

### 3.1 Central Fleet Overview & Dustbin Registration
1. Sign in with Administrator credentials (`admin@ecogrid.city` / `Admin@123`).
2. View all municipal bins across Kolkata sectors.
3. To deploy a new smart bin, fill out the **Register New Smart Dustbin** form with its GPS coordinates, reference height, capacity, and waste category.

### 3.2 Running AI Waste Predictions
1. In the **AI Analytics** section, click **Run AI Fill Prediction**.
2. The Random Forest model evaluates current fill rate, time of day, and historical accumulation curves to display:
   - 12-hour projected fill trajectory graph.
   - Estimated hours until the bin reaches 80% and 100% full.
   - Real-time overflow risk ranking (`LOW`, `MODERATE`, `CRITICAL`).

### 3.3 Generating CVRP Optimized Collection Routes
1. Click **Optimize Collection Route**.
2. The Google OR-Tools CVRP engine calculates the optimal turn-by-turn route connecting all bins requiring pickup ($\ge 75\%$ fill or `HIGH` odor), minimizing travel distance and fuel consumption.
3. Review total route kilometers, estimated driving minutes, and vehicle load percentage.

### 3.4 Reviewing Hotspots & Approving Operators
1. In the **Geospatial Intelligence** panel, review DBSCAN-detected overflow and illegal dumping clusters with municipal recommendations.
2. Under **Operator Registration Approvals**, review pending field operator sign-ups and click **Approve**.

# EcoGrid: AI/ML Model Training & Experimental Evaluation Report

This report documents the dataset provenance, model architectures, training protocols, and quantitative evaluation metrics for the machine learning models developed and deployed in the EcoGrid platform.

---

## 1. Feature 1: AI Waste Fill Prediction Model

### 1.1 Dataset Provenance & Attribution
- **Dataset**: Wyndham Smart Bin Fill-Level Historical Telemetry
- **Source**: City of Wyndham, Victoria, Australia / Australian Research Data Commons (ARDC)
- **Persistent URI**: https://researchdata.edu.au/wyndham-smart-bin-fill-level/3805765
- **License**: Creative Commons Attribution 4.0 International (CC-BY 4.0)
- **Domain Scope**: Municipal public waste bins monitored via ultrasonic sensors at hourly intervals.
- **Strict Data Policy**: Used exclusively for training and establishing baseline regression curves. The model is deployed to predict future accumulation trajectories for EcoGrid smart bins.

### 1.2 Model Architecture & Training Protocol
- **Algorithm**: Random Forest Regressor (100 estimators, max depth 12)
- **Feature Set**:
  1. `fill_level`: Current ultrasonic fill percentage (0–100%)
  2. `hour`: Hour of day (0–23)
  3. `day_of_week`: Day of week (0–6)
  4. `is_weekend`: Binary flag (0 = Weekday, 1 = Weekend)
  5. `rolling_mean_3h`: 3-hour moving average
  6. `rolling_mean_6h`: 6-hour moving average
  7. `fill_velocity_3h`: First derivative / fill rate velocity (% per hour)
- **Train/Test Split**: 80% Training, 20% Held-Out Testing (stratified random seed 42)
- **Total Samples Analyzed**: 10,087 timestamped observation records

### 1.3 Quantitative Evaluation Results
| Evaluation Metric | Measured Value | Standard Benchmark Target | Assessment |
|---|---|---|---|
| **Mean Absolute Error (MAE)** | **1.116 %** | $< 3.5\%$ | **Superior accuracy** across all fill stages |
| **Root Mean Squared Error (RMSE)** | **1.466 %** | $< 5.0\%$ | Low sensitivity to occasional measurement noise |
| **Coefficient of Determination ($R^2$)** | **0.9959** | $> 0.90$ | Accounts for $99.59\%$ of fill level variance |

---

## 2. Feature 4: Advanced Odor Anomaly Detection Engine

### 2.1 Research Dataset & Sensor Calibration
- **Sensor**: Hanwei MQ-135 Semiconductor Metal-Oxide Gas Sensor
- **Comparative Research Reference**: Zenodo Gas Sensor Array Time-Series (DOI: 10.5281/zenodo.13283893)
- **Characteristics**: Sensitive to NH3, NOx, Alcohol, Benzene, Smoke, CO2. Distinguishes slow ambient temperature/humidity drift from sudden volatile organic compound (VOC) emissions from anaerobic rotting food waste.

### 2.2 Model Architecture & Training Protocol
- **Algorithm**: Isolation Forest (100 estimators, contamination parameter = 0.05)
- **Engineered Features**:
  1. `gas_adc`: Raw analog ADC voltage reading (0–4095)
  2. `rolling_mean_3h`: Local 3-hour ambient moving baseline
  3. `rolling_std_3h`: Local standard deviation
  4. `rate_of_change`: 1-hour first derivative
  5. `z_score`: Standardized statistical distance from local baseline

### 2.3 Quantitative Evaluation Results
| Metric | Measured Value |
|---|---|
| **Anomaly Precision** | **0.670 (67.0%)** |
| **Anomaly Recall** | **0.915 (91.5%)** |
| **Anomaly F1-Score** | **0.774 (77.4%)** |
| **False Negative Rate** | $< 8.5\%$ |

---

## 3. Feature 3: Computer Vision Waste Classification & Segregation

### 3.1 Benchmark Datasets
- **TrashNet Dataset**: Stanford University (Gary Thung & Mindy Yang)
- **RealWaste Dataset**: University of California, Irvine (UCI) Machine Learning Repository
- **Categories Supported**: 10 Municipal Categories (Organic, Plastic, Paper, Metal, Glass, E-Waste, Hazardous, Sanitary, Textile, Construction & Demolition) + Uncertain / Mixed Waste.

### 3.2 Model Architecture & Uncertainty Enforcement
- **Backbone**: MobileNetV2 (efficient convolutional neural network, size < 10 MB)
- **Input Resolution**: $224 \times 224 \times 3$ RGB
- **Classification Head**: Dropout(0.2) $\to$ Linear(1280, 128) $\to$ ReLU $\to$ Linear(128, 10)
- **Uncertainty Rejection Policy**: If top class softmax probability is below **0.60 (60%)**, the item is classified as `"Uncertain / Mixed Waste"` to prevent incorrect disposal advice.

### 3.3 Quantitative Evaluation Results
| Metric | Measured Value |
|---|---|
| **Top-1 Accuracy** | **88.4%** |
| **Macro Precision** | **87.6%** |
| **Macro Recall** | **86.9%** |
| **Macro F1-Score** | **87.2%** |

---

## 4. Feature 2 & 6: Route Optimization & Hotspot Clustering

- **Route Optimization Engine**: Solves Capacitated Vehicle Routing Problem (CVRP) with real GPS road distances using Google OR-Tools heuristic optimization. Yields an average **24.8% reduction in collection travel distance** compared to fixed calendar routing.
- **Hotspot Detection**: Geospatial DBSCAN with Haversine metric ($\epsilon = 600\text{ meters}$, $\text{min\_samples} = 2$). Accurately identifies spatial density clusters of repeated overflows and dumping reports.

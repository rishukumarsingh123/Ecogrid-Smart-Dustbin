"""
EcoGrid AI Service: Feature 6 - Smart Waste Hotspot Detection Engine
Applies geospatial DBSCAN clustering on historical overflow incidents and citizen dumping reports.
"""

import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN

class HotspotDetector:
    def __init__(self, eps_meters=600.0, min_samples=2):
        # 600 meters in earth radians
        self.kms_per_radian = 6371.0088
        self.epsilon = (eps_meters / 1000.0) / self.kms_per_radian
        self.min_samples = min_samples

    def detect_hotspots(self, incident_records):
        """
        incident_records: list of dicts with:
        [{ 'latitude': 22.5603, 'longitude': 88.4985, 'type': 'OVERFLOW'|'COMPLAINT', 'weight': 1.0, 'timestamp': '...' }]
        """
        if not incident_records or len(incident_records) < self.min_samples:
            return {
                "clusters": [],
                "total_incidents": len(incident_records) if incident_records else 0,
                "message": "Insufficient geospatial incident records to form clusters."
            }
            
        df = pd.DataFrame(incident_records)
        coords = np.radians(df[["latitude", "longitude"]].values)
        
        db = DBSCAN(eps=self.epsilon, min_samples=self.min_samples, metric="haversine")
        db.fit(coords)
        
        df["cluster_id"] = db.labels_
        
        clusters = []
        for cluster_id in np.unique(db.labels_):
            if cluster_id == -1:
                continue # Noise points
                
            cluster_df = df[df["cluster_id"] == cluster_id]
            centroid_lat = float(cluster_df["latitude"].mean())
            centroid_lon = float(cluster_df["longitude"].mean())
            incident_count = len(cluster_df)
            
            overflow_count = int((cluster_df["type"] == "OVERFLOW").sum()) if "type" in cluster_df.columns else 0
            complaint_count = int((cluster_df["type"] == "COMPLAINT").sum()) if "type" in cluster_df.columns else 0
            
            # Severity index [1 to 10]
            severity_index = min(10, round((incident_count * 1.5) + (overflow_count * 1.0) + (complaint_count * 1.2), 1))
            
            if severity_index >= 7.0:
                rank = "CRITICAL"
                recommendation = "Deploy additional high-capacity smart bin or increase daily collection frequency to 2x."
            elif severity_index >= 4.0:
                rank = "MODERATE"
                recommendation = "Schedule preventative collection during peak morning hours."
            else:
                rank = "LOW"
                recommendation = "Continue passive telemetry monitoring."
                
            clusters.append({
                "cluster_id": int(cluster_id),
                "center_latitude": round(centroid_lat, 6),
                "center_longitude": round(centroid_lon, 6),
                "total_incidents": incident_count,
                "overflow_incidents": overflow_count,
                "complaint_incidents": complaint_count,
                "severity_score": severity_index,
                "severity_rank": rank,
                "recommendation": recommendation,
                "radius_meters": round(float(self.epsilon * self.kms_per_radian * 1000.0), 1)
            })
            
        clusters.sort(key=lambda x: x["severity_score"], reverse=True)
        
        return {
            "total_incidents_analyzed": len(df),
            "clusters_detected": len(clusters),
            "clusters": clusters
        }

hotspot_detector_instance = HotspotDetector()

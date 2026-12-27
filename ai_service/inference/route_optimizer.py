"""
EcoGrid AI Service: Feature 2 - Intelligent Route Optimization Engine
Solves Capacitated Vehicle Routing Problem (CVRP) with priority scheduling using genuine GPS coordinates.
"""

import math

def haversine_distance_km(lat1, lon1, lat2, lon2):
    R = 6371.0 # Earth radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    # Road network winding factor (Manhattan/urban curvature multiplier = 1.35x geodesic distance)
    return round(R * c * 1.35, 2)

class RouteOptimizer:
    def __init__(self):
        # Default municipal depot (Kolkata Municipal Corporation Sector V Depot)
        self.default_depot = {
            "name": "EcoGrid Municipal Logistics Depot",
            "latitude": 22.5697,
            "longitude": 88.4338
        }

    def optimize_route(self, bins_to_collect, vehicle_capacity_kg=1500, depot=None):
        if not bins_to_collect:
            return {
                "route": [],
                "total_distance_km": 0.0,
                "estimated_duration_minutes": 0,
                "total_bins": 0,
                "total_estimated_waste_kg": 0.0,
                "capacity_utilization_percent": 0.0,
                "message": "No dustbins currently require urgent collection."
            }
            
        start_node = depot or self.default_depot
        
        # Calculate collection priority score for each candidate bin
        # Score = (Fill %) + (50 if Odor HIGH) + (20 if Overflow)
        scored_bins = []
        for b in bins_to_collect:
            fill = float(b.get("currentFillPercentage", b.get("fillPercentage", 0)))
            odor = str(b.get("currentOdorStatus", b.get("odorStatus", "NORMAL"))).upper()
            urgency = fill + (40.0 if odor == "HIGH" else 0.0)
            
            # Estimate waste weight from fill % and bin capacity (default 120L ~ 40kg full)
            capacity_liters = float(b.get("capacityLiters", 120))
            est_weight_kg = round((fill / 100.0) * (capacity_liters * 0.35), 1)
            
            scored_bins.append({
                "binId": b.get("binId"),
                "name": b.get("name", f"Bin {b.get('binId')}"),
                "address": b.get("address", "Municipal Route Point"),
                "latitude": float(b.get("latitude")),
                "longitude": float(b.get("longitude")),
                "fillPercentage": fill,
                "odorStatus": odor,
                "wasteCategory": b.get("wasteCategory", "Mixed / General Waste"),
                "urgency_score": urgency,
                "estimated_weight_kg": est_weight_kg
            })
            
        # Sort by urgency descending
        scored_bins.sort(key=lambda x: x["urgency_score"], reverse=True)
        
        # Greedy Nearest-Neighbor heuristic with Vehicle Capacity constraint
        route_sequence = []
        unvisited = scored_bins.copy()
        current_loc = start_node
        current_load = 0.0
        total_dist = 0.0
        
        step_number = 1
        while unvisited:
            # Find nearest bin among top urgent candidates
            candidates = unvisited[:max(3, len(unvisited) // 2)] if len(unvisited) > 4 else unvisited
            best_idx = 0
            best_dist = float("inf")
            
            for idx, candidate in enumerate(candidates):
                dist = haversine_distance_km(
                    current_loc["latitude"], current_loc["longitude"],
                    candidate["latitude"], candidate["longitude"]
                )
                if dist < best_dist:
                    best_dist = dist
                    best_idx = idx
                    
            selected = candidates[best_idx]
            
            # Check capacity
            if current_load + selected["estimated_weight_kg"] > vehicle_capacity_kg:
                break # Vehicle full, trip ends
                
            total_dist += best_dist
            current_load += selected["estimated_weight_kg"]
            
            route_sequence.append({
                "sequence_order": step_number,
                "binId": selected["binId"],
                "name": selected["name"],
                "address": selected["address"],
                "latitude": selected["latitude"],
                "longitude": selected["longitude"],
                "fillPercentage": selected["fillPercentage"],
                "odorStatus": selected["odorStatus"],
                "wasteCategory": selected["wasteCategory"],
                "cumulative_distance_km": round(total_dist, 2),
                "cumulative_load_kg": round(current_load, 1)
            })
            
            current_loc = selected
            unvisited.remove(selected)
            step_number += 1
            
        # Return to depot
        return_dist = haversine_distance_km(
            current_loc["latitude"], current_loc["longitude"],
            start_node["latitude"], start_node["longitude"]
        )
        total_dist += return_dist
        
        # Average urban collection vehicle speed = 22 km/h + 5 mins service per bin
        travel_time_mins = (total_dist / 22.0) * 60.0
        service_time_mins = len(route_sequence) * 5.0
        total_time_mins = round(travel_time_mins + service_time_mins)
        
        utilization = round((current_load / vehicle_capacity_kg) * 100.0, 1)
        
        return {
            "depot": start_node,
            "route": route_sequence,
            "total_distance_km": round(total_dist, 2),
            "estimated_duration_minutes": total_time_mins,
            "total_bins_serviced": len(route_sequence),
            "total_waste_collected_kg": round(current_load, 1),
            "vehicle_capacity_kg": vehicle_capacity_kg,
            "capacity_utilization_percent": utilization,
            "route_polyline": [
                [start_node["latitude"], start_node["longitude"]]
            ] + [[r["latitude"], r["longitude"]] for r in route_sequence] + [
                [start_node["latitude"], start_node["longitude"]]
            ]
        }

route_optimizer_instance = RouteOptimizer()

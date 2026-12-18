import math
import csv
import os

from datetime import datetime


class SafetySystem:

    def __init__(self):

        self.events = 0
        self.previous_risk = "UNKNOWN"

        self.reaction_time = 0.5
        self.deceleration = 5.0
        self.safety_buffer = 1.5

        self.confirmations = {}
        self.last_observation = None

        self.log_file = "safety_events_v60.csv"

        if not os.path.exists(self.log_file):

            with open(
                self.log_file, "w", newline=""
            ) as file:

                csv.writer(file).writerow([
                    "Timestamp",
                    "Speed_MPH",
                    "Object",
                    "Object_ID",
                    "Distance_M",
                    "Stopping_Distance_M",
                    "Risk",
                    "Brake_Strength",
                    "Reason"
                ])

    # CALCULATE STOPPING DISTANCE

    def stopping_distance(self, speed_mph):

        speed = speed_mph * 0.44704

        reaction_distance = (
            speed * self.reaction_time
        )

        braking_distance = (
            speed ** 2
            / (2 * self.deceleration)
        )

        return (
            reaction_distance
            + braking_distance
            + self.safety_buffer
        )

    # EVALUATE DRIVING SAFETY

    def evaluate(
        self,
        detections,
        speed_mph,
        camera_width,
        online,
        stale,
        observation_id=None,
        depth_available=True,
        lane_result=None,
        pedestrian_predictions=None
    ):

        stopping = self.stopping_distance(
            speed_mph
        )

        result = {
            "risk": "LOW",
            "status": "NO DETECTED PATH HAZARD",
            "stopping_distance": stopping,
            "nearest_distance": None,
            "brake_requested": False,
            "brake_strength": 0.0,
            "events": self.events,
            "reason": "No detected hazard",
            "observation_id": observation_id
        }

        # SENSOR VALIDATION

        if (
            not online
            or stale
            or not depth_available
        ):

            result["risk"] = "UNKNOWN"

            result["status"] = (
                "WAITING FOR SENSOR DATA"
            )

            result["reason"] = (
                "Sensor data unavailable"
            )

            self.confirmations.clear()

            self.previous_risk = "UNKNOWN"

            return result

        # CHECK FOR NEW AI OBSERVATION

        new_observation = (
            observation_id is not None
            and observation_id
            != self.last_observation
        )

        if new_observation:

            self.last_observation = observation_id

        hazards = {
            "person",
            "car",
            "truck",
            "bus",
            "motorcycle",
            "bicycle"
        }

        nearest = None

        missing_depth = False

        seen_ids = set()

        # ANALYZE DETECTED OBJECTS

        for detection in detections:

            name = detection["name"]

            if name not in hazards:

                continue

            x1, y1, x2, y2 = detection["box"]

            center_x = (x1 + x2) / 2

            distance = detection.get("distance")

            track_id = detection["id"]

            # FORWARD DRIVING CORRIDOR

            if name == "person":

                in_path = (
                    x2 >= camera_width * 0.30
                    and x1 <= camera_width * 0.70
                )

            else:

                in_path = (
                    camera_width * 0.35
                    <= center_x
                    <= camera_width * 0.65
                )

            if not in_path:

                continue

            if (
                distance is None
                or not math.isfinite(distance)
                or distance <= 0
            ):

                missing_depth = True

                continue

            seen_ids.add(track_id)

            # CONFIRM OBJECT ACROSS MULTIPLE FRAMES

            if new_observation:

                self.confirmations[track_id] = (
                    self.confirmations.get(
                        track_id, 0
                    ) + 1
                )

            if (
                nearest is None
                or distance < nearest["distance"]
            ):

                nearest = detection

        # REMOVE OLD OBJECT CONFIRMATIONS

        if new_observation:

            self.confirmations = {
                track_id: count
                for track_id, count
                in self.confirmations.items()
                if track_id in seen_ids
            }

        # HAZARD ASSESSMENT

        if nearest is not None:

            distance = nearest["distance"]

            name = nearest["name"]

            track_id = nearest["id"]

            ttc = nearest.get("ttc")

            closing_speed = nearest.get(
                "closing_speed"
            )

            confirmed = (
                self.confirmations.get(
                    track_id, 0
                ) >= 2
            )

            result["nearest_distance"] = distance

            # EMERGENCY BRAKING

            imminent = (
                distance <= 2.5
                or (
                    ttc is not None
                    and ttc <= 1.0
                    and distance <= stopping + 3
                )
            )

            if imminent:

                result["risk"] = "CRITICAL"

                result["brake_requested"] = True

                result["brake_strength"] = 1.0

                result["reason"] = (
                    f"Emergency: {name} "
                    f"at {distance:.1f}m"
                )

            # STRONG BRAKING

            elif distance <= stopping:

                result["risk"] = "ELEVATED"

                if confirmed:

                    result["risk"] = "CRITICAL"

                    result["brake_requested"] = True

                    result["brake_strength"] = 0.75

                result["reason"] = (
                    f"{name} within stopping distance"
                )

            # PROGRESSIVE BRAKING

            elif distance <= stopping + 3.0:

                result["risk"] = "ELEVATED"

                approaching = (
                    closing_speed is not None
                    and closing_speed > 0.8
                )

                if (
                    confirmed
                    and approaching
                    and speed_mph > 3.0
                ):

                    result["brake_requested"] = True

                    result["brake_strength"] = 0.30

                result["reason"] = (
                    f"Monitoring {name} "
                    f"at {distance:.1f}m"
                )

            if result["risk"] != "LOW":

                result["status"] = result["reason"]

        # HANDLE MISSING DEPTH INFORMATION

        if (
            missing_depth
            and result["risk"] != "CRITICAL"
        ):

            result["risk"] = "UNKNOWN"

            result["status"] = (
                "OBSTACLE DEPTH UNAVAILABLE"
            )

            result["reason"] = (
                "Unable to confirm obstacle distance"
            )

        # LOG SAFETY EVENTS

        if (
            result["risk"] == "CRITICAL"
            and self.previous_risk != "CRITICAL"
            and nearest is not None
        ):

            self.events += 1

            self.log_event(
                speed_mph,
                nearest,
                result
            )

        self.previous_risk = result["risk"]

        result["events"] = self.events

        return result

    # SAFETY EVENT LOGGING

    def log_event(
        self,
        speed_mph,
        detection,
        result
    ):

        with open(
            self.log_file,
            "a",
            newline=""
        ) as file:

            csv.writer(file).writerow([
                datetime.now().isoformat(),
                round(speed_mph, 2),
                detection["name"],
                detection["id"],
                detection["distance"],
                round(
                    result["stopping_distance"],
                    2
                ),
                result["risk"],
                result["brake_strength"],
                result["reason"]
            ])
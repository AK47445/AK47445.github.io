import cv2
import numpy as np


class PedestrianPredictor:

    def __init__(self):

        self.prediction_time = 1.0
        self.minimum_movement = 8.0

        self.colors = {
            "CROSSING RISK": (0, 0, 255),
            "IN DRIVING PATH": (0, 140, 255),
            "MOVING AWAY": (0, 255, 0),
            "STATIONARY": (255, 200, 0),
            "MONITORING": (0, 255, 255)
        }

    def predict(self, detections, frame_width, lane_result=None):

        results = []

        for detection in detections:

            if detection["name"] != "person":

                continue

            x1, y1, x2, y2 = detection["box"]

            center_x = (x1 + x2) / 2
            center_y = (y1 + y2) / 2

            distance = detection.get("distance")

            history = detection.get("history", [])

            # Default driving corridor

            left_boundary = frame_width * 0.35
            right_boundary = frame_width * 0.65

            # Use detected lanes when available

            if (
                lane_result is not None
                and lane_result.get("detected")
                and lane_result.get("fresh")
            ):

                left = lane_result["left_lane"]
                right = lane_result["right_lane"]

                left_boundary = self.lane_position(
                    left, y2
                )

                right_boundary = self.lane_position(
                    right, y2
                )

                if left_boundary >= right_boundary:

                    left_boundary = frame_width * 0.35
                    right_boundary = frame_width * 0.65

            status = "MONITORING"

            predicted_x = center_x
            predicted_y = center_y

            in_path = (
                x2 >= left_boundary
                and x1 <= right_boundary
            )

            if in_path:

                status = "IN DRIVING PATH"

            # Estimate image movement

            if len(history) >= 4:

                old_x, old_y = history[0]
                new_x, new_y = history[-1]

                dx = new_x - old_x
                dy = new_y - old_y

                movement = np.hypot(dx, dy)

                predicted_x = center_x + dx
                predicted_y = center_y + dy

                predicted_left = x1 + dx
                predicted_right = x2 + dx

                predicted_in_path = (
                    predicted_right >= left_boundary
                    and predicted_left <= right_boundary
                )

                if in_path:

                    status = "IN DRIVING PATH"

                elif movement < self.minimum_movement:

                    status = "STATIONARY"

                elif predicted_in_path:

                    status = "CROSSING RISK"

                elif (
                    center_x < left_boundary
                    and dx < 0
                ) or (
                    center_x > right_boundary
                    and dx > 0
                ):

                    status = "MOVING AWAY"

                else:

                    status = "MONITORING"

            # Assign estimated risk

            risk = "LOW"

            if status in (
                "CROSSING RISK",
                "IN DRIVING PATH"
            ):

                risk = "ELEVATED"

                if distance is not None and distance < 8:

                    risk = "HIGH"

            results.append({
                "id": detection["id"],
                "box": detection["box"],
                "distance": distance,
                "status": status,
                "risk": risk,
                "center": (
                    int(center_x),
                    int(center_y)
                ),
                "predicted_position": (
                    int(predicted_x),
                    int(predicted_y)
                ),
                "color": self.colors[status]
            })

        return results

    def lane_position(self, lane, y):

        x1, y1, x2, y2 = lane

        if y2 == y1:

            return float(x1)

        y = max(
            min(y, max(y1, y2)),
            min(y1, y2)
        )

        return float(
            x1 + (y - y1) * (x2 - x1) / (y2 - y1)
        )

    def draw(self, frame, predictions):

        height, width = frame.shape[:2]

        for prediction in predictions:

            x1, y1, x2, y2 = prediction["box"]

            color = prediction["color"]

            status = prediction["status"]

            risk = prediction["risk"]

            center = prediction["center"]

            predicted = prediction["predicted_position"]

            predicted = (
                max(0, min(predicted[0], width - 1)),
                max(0, min(predicted[1], height - 1))
            )

            # Draw pedestrian bounding box

            cv2.rectangle(
                frame,
                (x1, y1),
                (x2, y2),
                color,
                2
            )

            # Draw predicted movement arrow

            if center != predicted:

                cv2.arrowedLine(
                    frame,
                    center,
                    predicted,
                    color,
                    2,
                    tipLength=0.25
                )

                cv2.circle(
                    frame,
                    predicted,
                    5,
                    color,
                    -1
                )

            # Display pedestrian behavior

            label = f"{status} | {risk}"

            cv2.putText(
                frame,
                label,
                (x1, min(y2 + 30, height - 5)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.40,
                color,
                1,
                cv2.LINE_AA
            )

        return frame
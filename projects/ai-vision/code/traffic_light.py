import cv2
import numpy as np


class TrafficLightDetector:

    def __init__(self):

        self.colors = {
            "RED": (0, 0, 255),
            "YELLOW": (0, 255, 255),
            "GREEN": (0, 255, 0),
            "UNKNOWN": (180, 180, 180)
        }

    def detect(self, frame, detections):

        results = []

        height, width = frame.shape[:2]

        for detection in detections:

            if detection["name"] != "traffic light":

                continue

            x1, y1, x2, y2 = detection["box"]

            x1 = max(0, min(x1, width - 1))
            x2 = max(0, min(x2, width))

            y1 = max(0, min(y1, height - 1))
            y2 = max(0, min(y2, height))

            if x2 <= x1 or y2 <= y1:

                continue

            crop = frame[y1:y2, x1:x2]

            state = self.classify_color(crop)

            results.append({
                "id": detection["id"],
                "box": detection["box"],
                "distance": detection["distance"],
                "state": state,
                "color": self.colors[state]
            })

        return results

    def classify_color(self, crop):

        if crop.size == 0:

            return "UNKNOWN"

        if crop.shape[0] < 5 or crop.shape[1] < 3:

            return "UNKNOWN"

        hsv = cv2.cvtColor(
            crop,
            cv2.COLOR_BGR2HSV
        )

        # RED LIGHT

        red_mask1 = cv2.inRange(
            hsv,
            np.array([0, 120, 180]),
            np.array([10, 255, 255])
        )

        red_mask2 = cv2.inRange(
            hsv,
            np.array([170, 120, 180]),
            np.array([179, 255, 255])
        )

        red_mask = cv2.bitwise_or(
            red_mask1,
            red_mask2
        )

        # YELLOW LIGHT

        yellow_mask = cv2.inRange(
            hsv,
            np.array([15, 120, 210]),
            np.array([35, 255, 255])
        )

        # GREEN LIGHT

        green_mask = cv2.inRange(
            hsv,
            np.array([40, 100, 170]),
            np.array([95, 255, 255])
        )

        # COUNT COLOR PIXELS

        total_pixels = (
            crop.shape[0] * crop.shape[1]
        )

        scores = {
            "RED": cv2.countNonZero(red_mask),
            "YELLOW": cv2.countNonZero(yellow_mask),
            "GREEN": cv2.countNonZero(green_mask)
        }

        ranked = sorted(
            scores.items(),
            key=lambda item: item[1],
            reverse=True
        )

        state, score = ranked[0]

        second_score = ranked[1][1]

        minimum_pixels = max(
            3,
            total_pixels * 0.01
        )

        if score < minimum_pixels:

            return "UNKNOWN"

        if second_score > 0 and score < second_score * 1.5:

            return "UNKNOWN"

        return state

    def draw(self, frame, results):

        for light in results:

            x1, y1, x2, y2 = light["box"]

            state = light["state"]

            color = light["color"]

            distance = light["distance"]

            label = f"LIGHT: {state}"

            if distance is not None:

                label += f" | {distance:.1f}m"

            cv2.rectangle(
                frame,
                (x1, y1),
                (x2, y2),
                color,
                2
            )

            cv2.putText(
                frame,
                label,
                (x1, max(20, y1 - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.45,
                color,
                2,
                cv2.LINE_AA
            )

        return frame
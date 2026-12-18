import cv2
import numpy as np


class LaneDetector:

    def __init__(self):

        self.left_lane = None
        self.right_lane = None
        self.smoothing = 0.80
        self.missed_frames = 0
        self.max_missed_frames = 5

    def detect(self, frame):

        height, width = frame.shape[:2]

        # Identify white and yellow road markings

        hsv = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2HSV
        )

        white_mask = cv2.inRange(
            hsv,
            np.array([0, 0, 190]),
            np.array([180, 65, 255])
        )

        yellow_mask = cv2.inRange(
            hsv,
            np.array([15, 70, 100]),
            np.array([40, 255, 255])
        )

        combined = cv2.bitwise_or(
            white_mask,
            yellow_mask
        )

        blurred = cv2.GaussianBlur(
            combined,
            (5, 5),
            0
        )

        edges = cv2.Canny(
            blurred,
            50,
            150
        )

        # Focus on the road ahead

        mask = np.zeros_like(edges)

        polygon = np.array([[
            (int(width * 0.05), height - 1),
            (int(width * 0.43), int(height * 0.52)),
            (int(width * 0.57), int(height * 0.52)),
            (int(width * 0.95), height - 1)
        ]], dtype=np.int32)

        cv2.fillPoly(
            mask,
            polygon,
            255
        )

        road_edges = cv2.bitwise_and(
            edges,
            mask
        )

        # Find lane lines

        lines = cv2.HoughLinesP(
            road_edges,
            1,
            np.pi / 180,
            threshold=30,
            minLineLength=25,
            maxLineGap=50
        )

        left_lines = []
        right_lines = []

        if lines is not None:

            for line in lines:

                x1, y1, x2, y2 = line[0]

                if x2 == x1:

                    continue

                slope = (
                    (y2 - y1) / (x2 - x1)
                )

                if abs(slope) < 0.35:

                    continue

                intercept = y1 - slope * x1

                center_x = (x1 + x2) / 2

                if (
                    slope < 0
                    and center_x < width * 0.55
                ):

                    left_lines.append(
                        (slope, intercept)
                    )

                elif (
                    slope > 0
                    and center_x > width * 0.45
                ):

                    right_lines.append(
                        (slope, intercept)
                    )

        new_left = self.average_lane(
            left_lines,
            height,
            width
        )

        new_right = self.average_lane(
            right_lines,
            height,
            width
        )

        # Smooth lane movement

        if new_left is not None and new_right is not None:

            self.left_lane = self.smooth(
                self.left_lane,
                new_left
            )

            self.right_lane = self.smooth(
                self.right_lane,
                new_right
            )

            self.missed_frames = 0

        else:

            self.missed_frames += 1

        if self.missed_frames > self.max_missed_frames:

            self.left_lane = None
            self.right_lane = None

        detected = (
            self.left_lane is not None
            and self.right_lane is not None
            and self.left_lane[0] < self.right_lane[0]
            and self.left_lane[2] < self.right_lane[2]
        )

        lane_center = None
        offset = None

        if detected:

            lane_center = (
                self.left_lane[0]
                + self.right_lane[0]
            ) / 2

            offset = (
                width / 2 - lane_center
            )

        return {
            "detected": detected,
            "left_lane": self.left_lane,
            "right_lane": self.right_lane,
            "lane_center": lane_center,
            "offset_pixels": offset,
            "fresh": self.missed_frames == 0,
            "status": (
                "LANES DETECTED"
                if detected
                else "SEARCHING FOR LANES"
            )
        }

    def average_lane(
        self,
        lines,
        height,
        width
    ):

        if not lines:

            return None

        slope, intercept = np.median(
            lines,
            axis=0
        )

        if abs(slope) < 0.01:

            return None

        y1 = height - 1
        y2 = int(height * 0.58)

        x1 = int(
            (y1 - intercept) / slope
        )

        x2 = int(
            (y2 - intercept) / slope
        )

        x1 = max(0, min(x1, width - 1))
        x2 = max(0, min(x2, width - 1))

        return np.array(
            [x1, y1, x2, y2],
            dtype=np.int32
        )

    def smooth(self, previous, current):

        if previous is None:

            return current

        return (
            previous * self.smoothing
            + current * (1 - self.smoothing)
        ).astype(np.int32)

    def draw(self, frame, result):

        if not result["detected"]:

            cv2.putText(
                frame,
                "SEARCHING FOR LANES",
                (15, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 255),
                2
            )

            return frame

        left = result["left_lane"]
        right = result["right_lane"]

        overlay = frame.copy()

        polygon = np.array([[
            (left[0], left[1]),
            (left[2], left[3]),
            (right[2], right[3]),
            (right[0], right[1])
        ]], dtype=np.int32)

        # Highlight detected driving lane

        cv2.fillPoly(
            overlay,
            polygon,
            (0, 255, 0)
        )

        cv2.addWeighted(
            overlay,
            0.15,
            frame,
            0.85,
            0,
            frame
        )

        # Draw lane boundaries

        cv2.line(
            frame,
            (left[0], left[1]),
            (left[2], left[3]),
            (0, 255, 0),
            3
        )

        cv2.line(
            frame,
            (right[0], right[1]),
            (right[2], right[3]),
            (0, 255, 0),
            3
        )

        cv2.putText(
            frame,
            "LANES DETECTED",
            (15, 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 0),
            2
        )

        return frame
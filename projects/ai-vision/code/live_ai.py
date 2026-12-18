import carla
import cv2
import numpy as np
import requests
import time
import threading
import math

from safety_system import SafetySystem
from brake_controller import BrakeController
from lane_detection import LaneDetector
from traffic_light import TrafficLightDetector
from pedestrian_prediction import PedestrianPredictor


# ==========================================
# TESLA AI VISION 6.0
# CARLA SIMULATION ONLY
# ==========================================

safety = SafetySystem()
lane_detector = LaneDetector()
traffic_detector = TrafficLightDetector()
pedestrian_predictor = PedestrianPredictor()

AI_URL = "http://172.16.214.78:8080/detect"

CAMERA_WIDTH = 800
CAMERA_HEIGHT = 450
CAMERA_FPS = 10

DEPTH_WIDTH = 400
DEPTH_HEIGHT = 225
DEPTH_FPS = 5

AI_FPS = 5
JPEG_QUALITY = 80
CONFIDENCE_THRESHOLD = 0.40

DEPTH_TOLERANCE = 0.15
MAX_DETECTION_AGE = 0.60
MAX_WALL_AGE = 0.75

TRACK_TIMEOUT = 1.5
MAX_TRACK_DISTANCE = 100

CAMERA_DISTANCE = 8.0
CAMERA_HEIGHT_OFFSET = 4.0
CAMERA_SMOOTHNESS = 12.0

WHITE = (245, 245, 245)
GREEN = (80, 220, 100)
RED = (60, 60, 255)
BLUE = (255, 160, 40)
YELLOW = (0, 220, 255)
ORANGE = (0, 140, 255)
GRAY = (170, 170, 170)
DARK = (22, 22, 22)

FONT = cv2.FONT_HERSHEY_SIMPLEX

VEHICLE_TYPES = {
    "car", "truck", "bus",
    "motorcycle", "bicycle"
}

HAZARD_TYPES = VEHICLE_TYPES | {"person"}


# ==========================================
# CONNECT TO CARLA
# ==========================================

client = carla.Client("localhost", 2000)
client.set_timeout(30.0)

world = client.get_world()
blueprints = world.get_blueprint_library()

vehicle_bp = blueprints.find("vehicle.tesla.model3")

vehicle = None

for point in world.get_map().get_spawn_points():

    vehicle = world.try_spawn_actor(vehicle_bp, point)

    if vehicle is not None:
        break

if vehicle is None:
    raise RuntimeError("Unable to spawn Tesla.")


# ==========================================
# SHARED DATA
# ==========================================

rgb_camera = None
depth_camera = None
worker = None
brake_controller = None

stop_event = threading.Event()
data_lock = threading.Lock()

latest_rgb = None
latest_rgb_arrival = 0.0

depth_history = []

latest_detections = []
latest_traffic_lights = []
latest_depth_available = False

detection_timestamp = -1.0
detection_capture_time = 0.0

last_ai_update = 0.0
ai_latency = 0.0
mac_processing = 0.0
ai_online = False

speed_mph = 0.0

tracks = {}
next_track_id = 1


# ==========================================
# CAMERA CALLBACKS
# ==========================================

def receive_rgb(image):

    global latest_rgb
    global latest_rgb_arrival

    with data_lock:
        latest_rgb = image
        latest_rgb_arrival = time.monotonic()


def receive_depth(image):

    with data_lock:

        depth_history.append(image)

        if len(depth_history) > 8:
            depth_history.pop(0)


def convert_rgb(image):

    array = np.frombuffer(
        image.raw_data,
        dtype=np.uint8
    ).reshape(image.height, image.width, 4)

    return array[:, :, :3].copy()


# ==========================================
# DEPTH PROCESSING
# ==========================================

def decode_depth(image):

    array = np.frombuffer(
        image.raw_data,
        dtype=np.uint8
    ).reshape(
        image.height,
        image.width,
        4
    ).astype(np.float32)

    blue = array[:, :, 0]
    green = array[:, :, 1]
    red = array[:, :, 2]

    return (
        red + green * 256.0 + blue * 65536.0
    ) / 16777215.0 * 1000.0


def find_matching_depth(rgb_image):

    with data_lock:
        candidates = list(depth_history)

    if not candidates:
        return None

    closest = min(
        candidates,
        key=lambda image: abs(
            image.timestamp - rgb_image.timestamp
        )
    )

    if abs(
        closest.timestamp - rgb_image.timestamp
    ) > DEPTH_TOLERANCE:
        return None

    return closest


def estimate_distance(depth_map, box):

    if depth_map is None:
        return None

    x1, y1, x2, y2 = box

    height, width = depth_map.shape

    sx = width / CAMERA_WIDTH
    sy = height / CAMERA_HEIGHT

    bw = x2 - x1
    bh = y2 - y1

    left = int((x1 + bw * 0.30) * sx)
    right = int((x1 + bw * 0.70) * sx)

    top = int((y1 + bh * 0.30) * sy)
    bottom = int((y1 + bh * 0.70) * sy)

    left = max(0, min(left, width - 1))
    right = max(left + 1, min(right, width))

    top = max(0, min(top, height - 1))
    bottom = max(top + 1, min(bottom, height))

    region = depth_map[top:bottom, left:right]

    valid = region[
        np.isfinite(region)
        & (region > 0.1)
        & (region < 999.0)
    ]

    if valid.size == 0:
        return None

    return float(np.median(valid))


# ==========================================
# OBJECT TRACKING
# ==========================================

def get_center(box):

    x1, y1, x2, y2 = box

    return (
        (x1 + x2) / 2,
        (y1 + y2) / 2
    )


def calculate_iou(box_a, box_b):

    ax1, ay1, ax2, ay2 = box_a
    bx1, by1, bx2, by2 = box_b

    intersection = (
        max(0, min(ax2, bx2) - max(ax1, bx1))
        * max(0, min(ay2, by2) - max(ay1, by1))
    )

    area_a = (ax2 - ax1) * (ay2 - ay1)
    area_b = (bx2 - bx1) * (by2 - by1)

    union = area_a + area_b - intersection

    return intersection / union if union > 0 else 0.0


def update_tracks(detections, timestamp):

    global next_track_id

    expired = [
        track_id
        for track_id, track in tracks.items()
        if timestamp - track["last_seen"] > TRACK_TIMEOUT
    ]

    for track_id in expired:
        del tracks[track_id]

    candidates = []

    for index, detection in enumerate(detections):

        center = get_center(detection["box"])

        for track_id, track in tracks.items():

            if track["name"] != detection["name"]:
                continue

            distance = math.hypot(
                center[0] - track["center"][0],
                center[1] - track["center"][1]
            )

            overlap = calculate_iou(
                detection["box"],
                track["box"]
            )

            if distance > MAX_TRACK_DISTANCE:
                continue

            if overlap < 0.05 and distance > 50:
                continue

            score = (
                distance / MAX_TRACK_DISTANCE
                + 1.0 - overlap
            )

            candidates.append((score, index, track_id))

    candidates.sort()

    assigned = {}
    used_tracks = set()

    for score, index, track_id in candidates:

        if index in assigned or track_id in used_tracks:
            continue

        assigned[index] = track_id
        used_tracks.add(track_id)

    output = []

    for index, detection in enumerate(detections):

        center = get_center(detection["box"])

        distance = detection["distance"]
        depth_time = detection["depth_time"]

        track_id = assigned.get(index)

        if track_id is None:

            track_id = next_track_id
            next_track_id += 1

            tracks[track_id] = {
                "name": detection["name"],
                "box": detection["box"],
                "center": center,
                "distance": distance,
                "depth_time": depth_time,
                "last_seen": timestamp,
                "closing_speed": None,
                "history": [center],
                "hits": 1
            }

        else:

            track = tracks[track_id]

            previous_distance = track["distance"]
            previous_time = track["depth_time"]

            if (
                distance is not None
                and depth_time is not None
                and previous_distance is not None
                and previous_time is not None
            ):

                dt = depth_time - previous_time

                if 0.05 <= dt <= 1.0:

                    raw_speed = (
                        previous_distance - distance
                    ) / dt

                    if abs(raw_speed) <= 50:

                        old_speed = track["closing_speed"]

                        track["closing_speed"] = (
                            raw_speed
                            if old_speed is None
                            else old_speed * 0.75
                            + raw_speed * 0.25
                        )

                    else:
                        track["closing_speed"] = None

                elif dt > 1.0:
                    track["closing_speed"] = None

            if (
                distance is not None
                and depth_time is not None
                and (
                    previous_time is None
                    or depth_time > previous_time
                )
            ):

                track["distance"] = distance
                track["depth_time"] = depth_time

            track["box"] = detection["box"]
            track["center"] = center
            track["last_seen"] = timestamp
            track["hits"] += 1

            track["history"].append(center)
            track["history"] = track["history"][-8:]

        track = tracks[track_id]

        closing_speed = track["closing_speed"]

        movement = "MEASURING"

        if distance is None:

            movement = "NO DEPTH"
            closing_speed = None

        elif closing_speed is not None:

            if closing_speed > 0.8:
                movement = "APPROACHING"

            elif closing_speed < -0.8:
                movement = "MOVING AWAY"

            else:
                movement = "RANGE STABLE"

        ttc = None

        if (
            distance is not None
            and closing_speed is not None
            and closing_speed > 0.8
            and track["hits"] >= 3
        ):

            ttc = distance / closing_speed

        detection["id"] = track_id
        detection["movement"] = movement
        detection["closing_speed"] = closing_speed
        detection["ttc"] = ttc
        detection["history"] = list(track["history"])

        output.append(detection)

    return output


# ==========================================
# MAC AI SERVER
# ==========================================

def ai_worker():

    global latest_detections
    global latest_traffic_lights
    global latest_depth_available
    global detection_timestamp
    global detection_capture_time
    global last_ai_update
    global ai_latency
    global mac_processing
    global ai_online

    session = requests.Session()

    last_frame_id = -1
    next_request = 0.0

    try:

        while not stop_event.is_set():

            if time.monotonic() < next_request:

                stop_event.wait(0.01)
                continue

            with data_lock:

                rgb_image = latest_rgb
                capture_time = latest_rgb_arrival

            if rgb_image is None:

                stop_event.wait(0.01)
                continue

            if rgb_image.frame == last_frame_id:

                stop_event.wait(0.01)
                continue

            last_frame_id = rgb_image.frame

            next_request = (
                time.monotonic() + 1.0 / AI_FPS
            )

            frame = convert_rgb(rgb_image)

            success, encoded = cv2.imencode(
                ".jpg",
                frame,
                [
                    cv2.IMWRITE_JPEG_QUALITY,
                    JPEG_QUALITY
                ]
            )

            if not success:
                continue

            try:

                start = time.perf_counter()

                response = session.post(
                    AI_URL,
                    data=encoded.tobytes(),
                    headers={
                        "Content-Type": "image/jpeg"
                    },
                    timeout=(1.5, 2.0)
                )

                response.raise_for_status()

                result = response.json()

                latency = (
                    time.perf_counter() - start
                ) * 1000

                depth_image = find_matching_depth(rgb_image)

                depth_map = (
                    decode_depth(depth_image)
                    if depth_image is not None
                    else None
                )

                detections = []

                for detection in result["detections"]:

                    name = detection["object"]
                    confidence = float(detection["confidence"])

                    if confidence < CONFIDENCE_THRESHOLD:
                        continue

                    x1, y1, x2, y2 = map(
                        int, detection["box"]
                    )

                    x1 = max(0, min(x1, CAMERA_WIDTH - 1))
                    x2 = max(0, min(x2, CAMERA_WIDTH - 1))

                    y1 = max(0, min(y1, CAMERA_HEIGHT - 1))
                    y2 = max(0, min(y2, CAMERA_HEIGHT - 1))

                    if x2 <= x1 or y2 <= y1:
                        continue

                    box = (x1, y1, x2, y2)

                    detections.append({
                        "name": name,
                        "confidence": confidence,
                        "box": box,
                        "distance": estimate_distance(
                            depth_map, box
                        ),
                        "depth_time": (
                            depth_image.timestamp
                            if depth_image is not None
                            else None
                        )
                    })

                detections = update_tracks(
                    detections,
                    rgb_image.timestamp
                )

                traffic_lights = traffic_detector.detect(
                    frame,
                    detections
                )

                processing = float(result["processing_ms"])

                with data_lock:

                    latest_detections = detections
                    latest_traffic_lights = traffic_lights

                    latest_depth_available = (
                        depth_image is not None
                    )

                    detection_timestamp = rgb_image.timestamp
                    detection_capture_time = capture_time

                    last_ai_update = time.monotonic()

                    ai_latency = latency
                    mac_processing = processing

                    ai_online = True

            except (
                requests.RequestException,
                ValueError,
                KeyError,
                TypeError,
                cv2.error
            ) as error:

                print("AI error:", error)

                with data_lock:

                    ai_online = False
                    latest_depth_available = False
                    latest_detections = []
                    latest_traffic_lights = []

                stop_event.wait(0.2)

    finally:

        session.close()


# ==========================================
# PERFORMANCE METRICS
# ==========================================

class DrivingMetrics:

    def __init__(self):

        self.start_time = time.monotonic()

        self.distance_m = 0.0
        self.maximum_speed = 0.0

        self.speed_integral = 0.0
        self.elapsed_sim = 0.0

        self.ai_observations = 0
        self.total_latency = 0.0

        self.lane_frames = 0
        self.total_frames = 0

        self.last_observation = None

    def update_motion(self, speed, dt):

        if dt <= 0 or dt > 1.0:
            return

        self.distance_m += speed * 0.44704 * dt

        self.maximum_speed = max(
            self.maximum_speed, speed
        )

        self.speed_integral += speed * dt
        self.elapsed_sim += dt

    def update_ai(self, timestamp, latency):

        if timestamp < 0:
            return

        if timestamp == self.last_observation:
            return

        self.last_observation = timestamp

        self.ai_observations += 1
        self.total_latency += latency

    def update_lanes(self, detected):

        self.total_frames += 1

        if detected:
            self.lane_frames += 1

    def get_status(self):

        return {
            "runtime": (
                time.monotonic() - self.start_time
            ),
            "distance_m": self.distance_m,
            "max_speed": self.maximum_speed,
            "average_speed": (
                self.speed_integral / self.elapsed_sim
                if self.elapsed_sim > 0 else 0.0
            ),
            "average_latency": (
                self.total_latency / self.ai_observations
                if self.ai_observations > 0 else 0.0
            ),
            "lane_rate": (
                self.lane_frames / self.total_frames * 100
                if self.total_frames > 0 else 0.0
            ),
            "ai_observations": self.ai_observations
        }


metrics = DrivingMetrics()


# ==========================================
# DISPLAY HELPERS
# ==========================================

def draw_text(
    frame, text, x, y,
    color=WHITE, size=0.5, thickness=1
):

    cv2.putText(
        frame,
        str(text),
        (x, y),
        FONT,
        size,
        color,
        thickness,
        cv2.LINE_AA
    )


def get_risk_color(risk):

    return {
        "LOW": GREEN,
        "ELEVATED": ORANGE,
        "CRITICAL": RED,
        "UNKNOWN": YELLOW
    }.get(risk, GRAY)


def get_color(name):

    if name == "person":
        return RED

    if name in VEHICLE_TYPES:
        return BLUE

    if name in {"traffic light", "stop sign"}:
        return YELLOW

    return GREEN


# ==========================================
# DRAW OBJECT DETECTIONS
# ==========================================

def draw_detections(frame, detections):

    people = 0
    vehicles = 0
    closest = None
    lowest_ttc = None

    for detection in detections:

        name = detection["name"]
        distance = detection["distance"]
        confidence = detection["confidence"]

        track_id = detection["id"]
        movement = detection["movement"]
        closing_speed = detection["closing_speed"]
        ttc = detection["ttc"]

        x1, y1, x2, y2 = detection["box"]

        color = get_color(name)

        if name == "person":
            people += 1

        elif name in VEHICLE_TYPES:
            vehicles += 1

        if distance is not None and name in HAZARD_TYPES:

            if closest is None or distance < closest:
                closest = distance

            if ttc is not None:

                if lowest_ttc is None or ttc < lowest_ttc:
                    lowest_ttc = ttc

            if distance < 5:
                color = RED

            elif distance < 12:
                color = ORANGE

        if name == "traffic light":
            continue

        label = (
            f"{name.upper()} #{track_id:02d} "
            f"{confidence * 100:.0f}%"
        )

        if distance is not None:
            label += f" | {distance:.1f}m"

        cv2.rectangle(
            frame, (x1, y1), (x2, y2),
            color, 2
        )

        text_size, _ = cv2.getTextSize(
            label, FONT, 0.40, 1
        )

        label_x = max(
            0,
            min(x1, CAMERA_WIDTH - text_size[0] - 10)
        )

        label_y = max(18, y1)

        cv2.rectangle(
            frame,
            (label_x, label_y - 18),
            (label_x + text_size[0] + 8, label_y),
            color,
            -1
        )

        draw_text(
            frame, label,
            label_x + 4, label_y - 4,
            DARK, 0.40
        )

        history = detection["history"]

        for i in range(1, len(history)):

            p1 = tuple(map(int, history[i - 1]))
            p2 = tuple(map(int, history[i]))

            cv2.line(frame, p1, p2, color, 1)

        if name in HAZARD_TYPES:

            movement_label = movement

            if closing_speed is not None:

                movement_label += (
                    f" {abs(closing_speed):.1f}m/s"
                )

            draw_text(
                frame,
                movement_label,
                x1,
                min(y2 + 15, CAMERA_HEIGHT - 5),
                color,
                0.35
            )

    return people, vehicles, closest, lowest_ttc


# ==========================================
# AI VISION 6.0 DASHBOARD
# ==========================================

def draw_hud(
    frame,
    detections,
    online,
    stale,
    depth_available,
    latency,
    processing,
    current_speed,
    safety_result,
    brake_status,
    startup_ready,
    lane_result,
    traffic_lights,
    pedestrian_predictions,
    driving_metrics
):

    risk = safety_result["risk"]
    risk_color = get_risk_color(risk)

    aeb_state = brake_status["state"]

    countdown = brake_status.get("countdown", 0.0)
    reason = brake_status.get("reason", "Autonomous driving")

    brake_strength = brake_status.get(
        "brake_strength", 0.0
    )

    # LANE VISUALIZATION

    if lane_result.get("detected"):

        lane_detector.draw(frame, lane_result)

    else:

        left = int(CAMERA_WIDTH * 0.35)
        right = int(CAMERA_WIDTH * 0.65)

        cv2.line(
            frame, (left, 65),
            (left, CAMERA_HEIGHT - 5),
            risk_color, 1
        )

        cv2.line(
            frame, (right, 65),
            (right, CAMERA_HEIGHT - 5),
            risk_color, 1
        )

        draw_text(
            frame, "FALLBACK CORRIDOR",
            left + 5, 80,
            risk_color, 0.35
        )

    people, vehicles, closest, lowest_ttc = (
        draw_detections(frame, detections)
    )

    traffic_detector.draw(frame, traffic_lights)

    pedestrian_predictor.draw(
        frame, pedestrian_predictions
    )

    header_height = 85
    footer_height = 290

    frame = cv2.copyMakeBorder(
        frame,
        header_height,
        footer_height,
        0, 0,
        cv2.BORDER_CONSTANT,
        value=DARK
    )

    height, width = frame.shape[:2]

    # HEADER

    draw_text(
        frame, "TESLA | AI VISION 6.0",
        15, 26, WHITE, 0.70, 2
    )

    draw_text(
        frame, "AUTONOMOUS PERCEPTION & SAFETY",
        15, 47, GREEN, 0.43
    )

    draw_text(
        frame, f"AEB: {reason}",
        15, 68, ORANGE, 0.40
    )

    status_color = GREEN if online else RED

    cv2.circle(
        frame, (width - 140, 23),
        5, status_color, -1
    )

    draw_text(
        frame,
        "AI ONLINE" if online else "AI OFFLINE",
        width - 127, 28,
        status_color, 0.45, 2
    )

    if not startup_ready:

        aeb_text = "INITIALIZING"
        aeb_color = YELLOW

    elif aeb_state == "BRAKING":

        aeb_text = "AEB BRAKING"
        aeb_color = RED

    elif aeb_state == "HOLDING":

        aeb_text = "AEB SAFETY HOLD"
        aeb_color = YELLOW

    else:

        aeb_text = "AEB AUTOMATIC"
        aeb_color = GREEN

    draw_text(
        frame, aeb_text,
        width - 185, 50,
        aeb_color, 0.45, 2
    )

    sensor_ready = online and not stale and depth_available

    draw_text(
        frame,
        "SENSORS READY" if sensor_ready else "SENSOR DELAY",
        width - 185, 70,
        GREEN if sensor_ready else YELLOW,
        0.35
    )

    bottom = height - footer_height

    # SPEED

    draw_text(
        frame, f"{current_speed:.0f}",
        18, bottom + 55,
        WHITE, 1.4, 3
    )

    draw_text(
        frame, "MPH",
        22, bottom + 80,
        GRAY, 0.45
    )

    # OBJECT COUNTS

    draw_text(frame, "PEOPLE", 120, bottom + 22, RED, 0.40)
    draw_text(frame, people, 120, bottom + 52, WHITE, 0.9, 2)

    draw_text(frame, "VEHICLES", 210, bottom + 22, BLUE, 0.40)
    draw_text(frame, vehicles, 210, bottom + 52, WHITE, 0.9, 2)

    draw_text(frame, "TRACKED", 310, bottom + 22, GREEN, 0.40)

    draw_text(
        frame, len(detections),
        310, bottom + 52,
        WHITE, 0.9, 2
    )

    draw_text(
        frame, "NEAREST OBJECT",
        405, bottom + 22,
        GRAY, 0.40
    )

    distance_text = (
        f"{closest:.1f}m"
        if closest is not None else "--"
    )

    draw_text(
        frame, distance_text,
        405, bottom + 52,
        WHITE, 0.75, 2
    )

    # AI PERFORMANCE

    draw_text(
        frame, f"Latency: {latency:.0f} ms",
        590, bottom + 20, WHITE, 0.40
    )

    draw_text(
        frame, f"Mac AI: {processing:.0f} ms",
        590, bottom + 40, WHITE, 0.40
    )

    ttc_text = (
        f"{lowest_ttc:.1f}s"
        if lowest_ttc is not None else "--"
    )

    draw_text(
        frame, f"Range TTC: {ttc_text}",
        590, bottom + 60, YELLOW, 0.40
    )

    # SAFETY INFORMATION

    stopping = safety_result["stopping_distance"]

    draw_text(
        frame, f"STOPPING DIST: {stopping:.1f}m",
        120, bottom + 78, WHITE, 0.43
    )

    draw_text(
        frame,
        f"SAFETY EVENTS: {safety_result['events']}",
        405, bottom + 78, WHITE, 0.43
    )

    draw_text(
        frame,
        f"BRAKE EVENTS: {brake_status['events']}",
        120, bottom + 100, ORANGE, 0.43, 2
    )

    draw_text(
        frame,
        f"AUTO RESUMES: {brake_status.get('resume_events', 0)}",
        405, bottom + 100, GREEN, 0.43, 2
    )

    draw_text(
        frame, f"RISK: {risk}",
        590, bottom + 82, risk_color, 0.45, 2
    )

    draw_text(
        frame, f"BRAKE: {brake_strength * 100:.0f}%",
        120, bottom + 122, ORANGE, 0.43
    )

    draw_text(
        frame,
        f"FULL STOPS: {brake_status.get('full_stops', 0)}",
        405, bottom + 122, WHITE, 0.43
    )

    # LANE STATUS

    lane_found = lane_result.get("detected", False)
    lane_fresh = lane_result.get("fresh", False)

    if lane_found and lane_fresh:

        lane_status = "DETECTED"
        lane_color = GREEN

    elif lane_found:

        lane_status = "ESTIMATED"
        lane_color = YELLOW

    else:

        lane_status = "SEARCHING"
        lane_color = YELLOW

    draw_text(
        frame, f"LANES: {lane_status}",
        20, bottom + 150, lane_color, 0.43, 2
    )

    offset = lane_result.get("offset_pixels")

    offset_text = (
        f"{offset:+.0f}px"
        if offset is not None else "--"
    )

    draw_text(
        frame, f"LANE OFFSET: {offset_text}",
        245, bottom + 150, WHITE, 0.43
    )

    # TRAFFIC LIGHT STATUS

    light_states = {
        light["state"] for light in traffic_lights
    }

    if not light_states:

        light_state = "NONE"
        light_color = GRAY

    elif len(light_states) > 1:

        light_state = "MULTIPLE"
        light_color = YELLOW

    else:

        light_state = next(iter(light_states))

        light_color = {
            "RED": RED,
            "YELLOW": YELLOW,
            "GREEN": GREEN,
            "UNKNOWN": GRAY
        }.get(light_state, GRAY)

    draw_text(
        frame, f"LIGHTS: {light_state}",
        510, bottom + 150, light_color, 0.43, 2
    )

    # PEDESTRIAN PREDICTION

    crossing_count = sum(
        p["status"] == "CROSSING RISK"
        for p in pedestrian_predictions
    )

    in_path_count = sum(
        p["status"] == "IN DRIVING PATH"
        for p in pedestrian_predictions
    )

    draw_text(
        frame, f"CROSSING RISKS: {crossing_count}",
        20, bottom + 175,
        RED if crossing_count else GREEN,
        0.43
    )

    draw_text(
        frame, f"PEDESTRIANS IN PATH: {in_path_count}",
        245, bottom + 175,
        ORANGE if in_path_count else GREEN,
        0.43
    )

    draw_text(
        frame,
        f"EMERGENCY: {brake_status.get('emergency_events', 0)}",
        510, bottom + 175, ORANGE, 0.43
    )

    # SESSION METRICS

    cv2.line(
        frame,
        (15, bottom + 188),
        (width - 15, bottom + 188),
        GRAY, 1
    )

    runtime = int(driving_metrics["runtime"])

    minutes, seconds = divmod(runtime, 60)

    draw_text(
        frame, f"SESSION: {minutes:02d}:{seconds:02d}",
        20, bottom + 210, WHITE, 0.43
    )

    draw_text(
        frame,
        f"DISTANCE: {driving_metrics['distance_m'] / 1000:.2f} km",
        245, bottom + 210, WHITE, 0.43
    )

    draw_text(
        frame,
        f"MAX SPEED: {driving_metrics['max_speed']:.0f} MPH",
        510, bottom + 210, WHITE, 0.43
    )

    draw_text(
        frame,
        f"LANE DETECTION: {driving_metrics['lane_rate']:.0f}%",
        20, bottom + 233, GREEN, 0.40
    )

    draw_text(
        frame,
        f"AVG LATENCY: {driving_metrics['average_latency']:.0f} ms",
        245, bottom + 233, WHITE, 0.40
    )

    draw_text(
        frame, "AUTOMATIC MODE | Q: EXIT",
        510, bottom + 233, GREEN, 0.38
    )

    # STATUS BANNER

    banner_color = risk_color

    if not startup_ready:

        message = "INITIALIZING | WAITING FOR SENSOR DATA"
        banner_color = YELLOW

    elif aeb_state == "BRAKING":

        if brake_status.get("emergency_latched"):

            message = "EMERGENCY BRAKING ACTIVE"
            banner_color = RED

        elif countdown > 0:

            message = f"MOVING RECOVERY IN {countdown:.1f}s"
            banner_color = ORANGE

        else:

            message = "PROGRESSIVE BRAKING ACTIVE"
            banner_color = ORANGE

    elif aeb_state == "HOLDING":

        if countdown > 0:

            message = f"AUTO RESUME IN {countdown:.1f}s"
            banner_color = GREEN

        else:

            message = "SAFETY HOLD | CHECKING PATH"
            banner_color = YELLOW

    elif not sensor_ready:

        message = "SENSOR DATA DELAYED"
        banner_color = YELLOW

    elif risk == "LOW":

        message = "AUTOPILOT | NO DETECTED PATH HAZARD"
        banner_color = GREEN

    else:

        message = safety_result["status"]

    cv2.rectangle(
        frame,
        (0, height - 45),
        (width, height),
        banner_color,
        -1
    )

    draw_text(
        frame, message,
        15, height - 16,
        DARK, 0.50, 2
    )

    return frame


# ==========================================
# START SIMULATION
# ==========================================

try:

    vehicle.set_autopilot(False)

    vehicle.apply_control(
        carla.VehicleControl(
            throttle=0.0,
            brake=1.0
        )
    )

    sensor_transform = carla.Transform(
        carla.Location(x=1.5, z=2.0)
    )

    # RGB CAMERA

    rgb_bp = blueprints.find("sensor.camera.rgb")

    rgb_bp.set_attribute(
        "image_size_x", str(CAMERA_WIDTH)
    )

    rgb_bp.set_attribute(
        "image_size_y", str(CAMERA_HEIGHT)
    )

    rgb_bp.set_attribute("fov", "90")

    rgb_bp.set_attribute(
        "sensor_tick", str(1.0 / CAMERA_FPS)
    )

    if rgb_bp.has_attribute("motion_blur_intensity"):

        rgb_bp.set_attribute(
            "motion_blur_intensity", "0.0"
        )

    # DEPTH CAMERA

    depth_bp = blueprints.find("sensor.camera.depth")

    depth_bp.set_attribute(
        "image_size_x", str(DEPTH_WIDTH)
    )

    depth_bp.set_attribute(
        "image_size_y", str(DEPTH_HEIGHT)
    )

    depth_bp.set_attribute("fov", "90")

    depth_bp.set_attribute(
        "sensor_tick", str(1.0 / DEPTH_FPS)
    )

    rgb_camera = world.spawn_actor(
        rgb_bp,
        sensor_transform,
        attach_to=vehicle
    )

    depth_camera = world.spawn_actor(
        depth_bp,
        sensor_transform,
        attach_to=vehicle
    )

    rgb_camera.listen(receive_rgb)
    depth_camera.listen(receive_depth)

    # BRAKING CONTROLLER

    brake_controller = BrakeController(vehicle)

    startup_ready = False
    startup_clear_frames = 0
    startup_last_observation = None

    # THIRD PERSON CAMERA

    spectator = world.get_spectator()

    transform = vehicle.get_transform()
    forward = transform.get_forward_vector()

    camera_location = (
        transform.location
        - forward * CAMERA_DISTANCE
        + carla.Location(z=CAMERA_HEIGHT_OFFSET)
    )

    camera_yaw = transform.rotation.yaw

    # START AI

    worker = threading.Thread(
        target=ai_worker,
        daemon=True
    )

    worker.start()

    window_name = "Tesla AI Vision 6.0"

    cv2.namedWindow(
        window_name,
        cv2.WINDOW_NORMAL
    )

    cv2.resizeWindow(
        window_name,
        CAMERA_WIDTH,
        CAMERA_HEIGHT + 375
    )

    print("=" * 45)
    print("TESLA AI VISION 6.0")
    print("=" * 45)
    print("Object tracking: ENABLED")
    print("Depth sensing: ENABLED")
    print("Lane detection: ENABLED")
    print("Traffic light recognition: ENABLED")
    print("Pedestrian prediction: ENABLED")
    print("Intelligent braking: ENABLED")
    print("Automatic recovery: ENABLED")
    print("Performance dashboard: ENABLED")
    print("=" * 45)
    print("Fully automatic mode.")
    print("Q = Exit simulation")
    print("=" * 45)

    last_rgb_id = -1
    cached_frame = None

    last_sim_frame = -1
    last_sim_time = None

    last_safety_key = None
    last_prediction_key = None

    online = False
    stale = True
    depth_available = False

    lane_result = {
        "detected": False,
        "fresh": False,
        "left_lane": None,
        "right_lane": None,
        "offset_pixels": None
    }

    pedestrian_predictions = []

    safety_result = {
        "risk": "UNKNOWN",
        "status": "WAITING FOR SENSOR DATA",
        "stopping_distance": 1.5,
        "nearest_distance": None,
        "brake_requested": False,
        "brake_strength": 0.0,
        "events": 0,
        "reason": "Waiting for sensors",
        "observation_id": None
    }

    # ======================================
    # MAIN LOOP
    # ======================================

    while not stop_event.is_set():

        snapshot = world.get_snapshot()

        if snapshot.frame != last_sim_frame:

            last_sim_frame = snapshot.frame

            vehicle_snapshot = snapshot.find(vehicle.id)

            if vehicle_snapshot is None:

                print("Vehicle unavailable.")
                break

            transform = vehicle_snapshot.get_transform()
            forward = transform.get_forward_vector()

            velocity = vehicle_snapshot.get_velocity()

            speed_mph = math.sqrt(
                velocity.x ** 2
                + velocity.y ** 2
                + velocity.z ** 2
            ) * 2.23694

            sim_time = snapshot.timestamp.elapsed_seconds

            dt = (
                sim_time - last_sim_time
                if last_sim_time is not None
                else snapshot.timestamp.delta_seconds
            )

            last_sim_time = sim_time

            metrics.update_motion(speed_mph, dt)

            target_location = (
                transform.location
                - forward * CAMERA_DISTANCE
                + carla.Location(z=CAMERA_HEIGHT_OFFSET)
            )

            alpha = 1.0 - math.exp(
                -CAMERA_SMOOTHNESS * max(0.0, dt)
            )

            camera_location = carla.Location(

                x=camera_location.x
                + (target_location.x - camera_location.x)
                * alpha,

                y=camera_location.y
                + (target_location.y - camera_location.y)
                * alpha,

                z=camera_location.z
                + (target_location.z - camera_location.z)
                * alpha
            )

            yaw_difference = (
                transform.rotation.yaw
                - camera_yaw + 180
            ) % 360 - 180

            camera_yaw += yaw_difference * alpha

            spectator.set_transform(
                carla.Transform(
                    camera_location,
                    carla.Rotation(
                        pitch=-15,
                        yaw=camera_yaw,
                        roll=0
                    )
                )
            )

        # READ SENSOR DATA

        with data_lock:

            rgb_image = latest_rgb
            rgb_arrival = latest_rgb_arrival

            detections = list(latest_detections)

            traffic_lights = list(latest_traffic_lights)

            depth_available = latest_depth_available

            result_timestamp = detection_timestamp
            capture_time = detection_capture_time

            latency = ai_latency
            processing = mac_processing

            online = (
                ai_online
                and time.monotonic() - last_ai_update < 2.0
            )

        now = time.monotonic()

        # LANE DETECTION

        if rgb_image is not None:

            if rgb_image.frame != last_rgb_id:

                last_rgb_id = rgb_image.frame

                cached_frame = convert_rgb(rgb_image)

                lane_result = lane_detector.detect(
                    cached_frame
                )

                metrics.update_lanes(
                    lane_result.get("detected", False)
                    and lane_result.get("fresh", False)
                )

        # SENSOR VALIDATION

        stale = (
            rgb_image is None
            or result_timestamp < 0
            or now - rgb_arrival > 1.0
            or now - capture_time > MAX_WALL_AGE
        )

        if rgb_image is not None:

            stale = stale or (
                abs(rgb_image.timestamp - result_timestamp)
                > MAX_DETECTION_AGE
            )

        if result_timestamp >= 0:

            stale = stale or (
                snapshot.timestamp.elapsed_seconds
                - result_timestamp
                > MAX_DETECTION_AGE
            )

        if stale or not online:

            detections = []
            traffic_lights = []
            depth_available = False

        if rgb_image is None or now - rgb_arrival > 1.0:

            lane_result = {
                "detected": False,
                "fresh": False,
                "left_lane": None,
                "right_lane": None,
                "offset_pixels": None
            }

        # PEDESTRIAN PREDICTION

        prediction_key = (
            result_timestamp,
            last_rgb_id,
            online,
            stale
        )

        if prediction_key != last_prediction_key:

            last_prediction_key = prediction_key

            pedestrian_predictions = (
                pedestrian_predictor.predict(
                    detections,
                    CAMERA_WIDTH,
                    lane_result
                )
            )

        # PERFORMANCE METRICS

        if online and not stale:

            metrics.update_ai(
                result_timestamp,
                latency
            )

        # SAFETY ASSESSMENT

        safety_key = (
            result_timestamp,
            online,
            stale,
            depth_available,
            round(speed_mph, 1)
        )

        if safety_key != last_safety_key:

            last_safety_key = safety_key

            safety_result = safety.evaluate(
                detections,
                speed_mph,
                CAMERA_WIDTH,
                online,
                stale,
                observation_id=result_timestamp,
                depth_available=depth_available,
                lane_result=lane_result,
                pedestrian_predictions=pedestrian_predictions
            )

        # AUTOMATIC STARTUP

        if not startup_ready:

            vehicle.apply_control(
                carla.VehicleControl(
                    throttle=0.0,
                    brake=1.0
                )
            )

            valid_startup = (
                online
                and not stale
                and depth_available
                and safety_result["risk"] == "LOW"
                and not safety_result["brake_requested"]
            )

            if valid_startup:

                if result_timestamp != startup_last_observation:

                    startup_last_observation = result_timestamp

                    startup_clear_frames += 1

            else:

                startup_clear_frames = 0

            if startup_clear_frames >= 5:

                vehicle.set_autopilot(True)

                startup_ready = True

                print(
                    "[AI] Sensors ready. "
                    "Automatic driving started."
                )

            brake_status = brake_controller.get_status()

        else:

            brake_status = brake_controller.update(
                safety_result,
                speed_mph
            )

        # DISPLAY DASHBOARD

        if cached_frame is not None:

            frame = cached_frame.copy()

            frame = draw_hud(
                frame,
                detections,
                online,
                stale,
                depth_available,
                latency,
                processing,
                speed_mph,
                safety_result,
                brake_status,
                startup_ready,
                lane_result,
                traffic_lights,
                pedestrian_predictions,
                metrics.get_status()
            )

            cv2.imshow(window_name, frame)

        # EXIT ONLY

        key = cv2.waitKey(1) & 0xFF

        if key == ord("q"):
            break

        time.sleep(0.015)


except KeyboardInterrupt:

    print("Stopping simulation...")


finally:

    stop_event.set()

    if vehicle is not None:

        try:

            vehicle.set_autopilot(False)

            vehicle.apply_control(
                carla.VehicleControl(
                    throttle=0.0,
                    brake=1.0
                )
            )

        except RuntimeError:
            pass

    if rgb_camera is not None:

        try:

            rgb_camera.stop()
            rgb_camera.destroy()

        except RuntimeError:
            pass

    if depth_camera is not None:

        try:

            depth_camera.stop()
            depth_camera.destroy()

        except RuntimeError:
            pass

    if worker is not None:

        worker.join(timeout=5)

    if vehicle is not None:

        try:

            vehicle.destroy()

        except RuntimeError:
            pass

    cv2.destroyAllWindows()

    final_metrics = metrics.get_status()

    print("=" * 45)
    print("FINAL SESSION REPORT")
    print("=" * 45)

    print(
        f"Distance: {final_metrics['distance_m']:.1f} meters"
    )

    print(
        f"Maximum speed: {final_metrics['max_speed']:.1f} MPH"
    )

    print(
        f"Average speed: {final_metrics['average_speed']:.1f} MPH"
    )

    print(
        f"Average latency: {final_metrics['average_latency']:.1f} ms"
    )

    print(
        f"AI observations: {final_metrics['ai_observations']}"
    )

    print(
        f"Lane detection rate: {final_metrics['lane_rate']:.1f}%"
    )

    if brake_controller is not None:

        final_brakes = brake_controller.get_status()

        print(f"Brake events: {final_brakes['events']}")

        print(
            f"Automatic resumes: {final_brakes['resume_events']}"
        )

        print(
            f"Full stops: {final_brakes.get('full_stops', 0)}"
        )

    print("=" * 45)
    print("Simulation cleaned up.")
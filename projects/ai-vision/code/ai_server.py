



from flask import Flask, request, jsonify
from ultralytics import YOLO
import cv2
import numpy as np
import torch
import time

app = Flask(__name__)

# Select the Mac GPU if available
device = "mps" if torch.backends.mps.is_available() else "cpu"

# Load our AI model
model = YOLO("yolo11n.pt")

print("AI model loaded")
print("Processing device:", device)

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "AI server ready"})

@app.route("/detect", methods=["POST"])
def detect():

    start = time.perf_counter()

    # Receive image from Windows
    image_data = np.frombuffer(
        request.data, dtype=np.uint8
    )

    frame = cv2.imdecode(
        image_data, cv2.IMREAD_COLOR
    )

    if frame is None:
        return jsonify({"error": "Invalid image"}), 400

    # Run AI object detection
    results = model.predict(
        frame,
        device=device,
        conf=0.4,
        verbose=False
    )

    detections = []

    # Extract detected objects
    for box in results[0].boxes:

        class_id = int(box.cls.item())
        confidence = float(box.conf.item())

        detections.append({
            "object": model.names[class_id],
            "confidence": round(confidence, 2),
            "box": box.xyxy[0].tolist()
        })

    elapsed = (time.perf_counter() - start) * 1000

    print("Detected:", detections)
    print(f"Processing time: {elapsed:.2f} ms")

    return jsonify({
        "detections": detections,
        "processing_ms": round(elapsed, 2)
    })

if __name__ == "__main__":
    app.run(
        host="172.16.214.78",
        port=8080,
        debug=False,
        threaded=False
    )



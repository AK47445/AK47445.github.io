# AI Vision 6.0

Autonomous driving perception and emergency braking, built on the CARLA simulator.

**Project page:** [ayank.org/projects/ai-vision](https://ayank.org/projects/ai-vision/) (includes an interactive braking lab you can try in the browser)

AI Vision splits the work across two computers:

- **Windows (CARLA):** runs the driving simulator, the car's RGB and depth cameras, object tracking, collision-risk checks and braking.
- **Mac (inference):** runs a Flask API with a pretrained YOLO11 Nano model. It uses Apple's Metal GPU (MPS) when available and falls back to CPU.

Camera frames go from the Windows machine to the Mac. Detections come back, and the depth camera turns each one into a distance. The safety system then decides whether to brake. CARLA's autopilot handles normal steering and navigation. This project focuses on perception and braking.

## Files

| File | What it does |
| --- | --- |
| `live_ai.py` | Main program on the Windows machine. Connects to CARLA, spawns the car and cameras, sends frames for detection, matches depth to each detection, tracks objects, draws the on-screen display and runs the safety pipeline. |
| `ai_server.py` | Flask inference server on the Mac. Takes a JPEG frame and returns detected objects, confidence scores, bounding boxes and processing time. |
| `safety_system.py` | Collision-risk assessment: stopping distance from speed, a forward driving corridor, time to collision and repeated observations before asking to brake. |
| `brake_controller.py` | Applies braking, holds the stop and hands control back to CARLA's autopilot once the hazard clears. |
| `lane_detection.py` | Finds and draws lane lines with classic computer vision. Visual aid only; it doesn't steer. |
| `traffic_light.py` | Classifies detected traffic lights as red, yellow or green using HSV color masks. Unclear crops are marked unknown. |
| `pedestrian_prediction.py` | Estimates pedestrian movement over time for the display and experiments. |
| `logs/braking_events_v60.csv` | 82 recorded braking events: 29 brake commands, 25 full stops, 27 recoveries and 1 emergency escalation. |
| `logs/safety_events_v60.csv` | 4 critical safety decisions with distance, stopping distance and brake strength. |

## Stopping distance

From `safety_system.py`:

```
speed (m/s)        = speed_mph × 0.44704
reaction distance  = speed × 0.5 s
braking distance   = speed² / (2 × 5.0 m/s²)
stopping distance  = reaction + braking + 1.5 m buffer
```

## Running it

1. **Mac:** `pip install flask torch ultralytics "opencv-python<5" numpy`. Set `host=` at the bottom of `ai_server.py` to your Mac's local IP address, then run `python ai_server.py` (port 8080).
2. **Windows:** start the CARLA simulator, then `pip install carla==0.9.16 requests "opencv-python<5" numpy` (match the `carla` version to your simulator). Set `AI_URL` at the top of `live_ai.py` to `http://<your-mac-ip>:8080/detect` and run `python live_ai.py`. Press `q` to quit.

Both machines need to be on the same network. A step-by-step course is at [ayank.org/projects/ai-vision/learn](https://ayank.org/projects/ai-vision/learn/). The braking and safety logs are written as CSV files next to the scripts.

## Limits

Tested only in simulation. CARLA's autopilot does the steering, and the event counts above are logged events, not a measure of how often collisions were avoided.

Built by [Ayan Khan](https://ayank.org).

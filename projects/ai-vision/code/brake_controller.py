import carla
import time
import csv
import os

from datetime import datetime


class BrakeController:

    def __init__(self, vehicle):

        self.vehicle = vehicle

        self.enabled = True
        self.state = "AUTOPILOT"

        self.events = 0
        self.resume_events = 0
        self.full_stops = 0
        self.emergency_events = 0
        self.progressive_events = 0

        self.brake_started = None
        self.clear_since = None
        self.unknown_since = None

        self.minimum_hold = 1.5
        self.clear_duration = 3.0
        self.moving_clear_duration = 1.0
        self.sensor_timeout = 1.0

        self.clear_frames = 0
        self.last_observation = None

        self.countdown = 0.0
        self.reason = "Autonomous driving"

        self.steer = 0.0
        self.brake_strength = 0.0

        self.emergency_latched = False

        self.log_file = "braking_events_v60.csv"

        if not os.path.exists(self.log_file):

            with open(
                self.log_file, "w", newline=""
            ) as file:

                csv.writer(file).writerow([
                    "Timestamp",
                    "Event",
                    "Speed_MPH",
                    "Risk",
                    "Distance_M",
                    "Brake_Strength",
                    "Reason"
                ])

        print("[AEB] Intelligent braking enabled.")
        print("[AEB] Automatic recovery enabled.")
        print("[AEB] Progressive braking enabled.")

    def enable(self):

        self.enabled = True

    # APPLY BRAKING

    def apply_brake(self, strength=1.0):

        self.brake_strength = max(
            0.0,
            min(1.0, float(strength))
        )

        self.vehicle.apply_control(
            carla.VehicleControl(
                throttle=0.0,
                steer=self.steer,
                brake=self.brake_strength,
                hand_brake=False
            )
        )

    # RESET CLEAR PATH TIMER

    def reset_clear(self):

        self.clear_since = None
        self.clear_frames = 0
        self.countdown = 0.0

    def check_clear(
        self,
        now,
        new_frame,
        duration,
        minimum_frames
    ):

        if self.clear_since is None:

            self.clear_since = now

        if new_frame:

            self.clear_frames += 1

        elapsed = now - self.clear_since

        self.countdown = max(
            0.0,
            duration - elapsed
        )

        return (
            elapsed >= duration
            and self.clear_frames >= minimum_frames
            and new_frame
        )

    # MAIN BRAKING CONTROLLER

    def update(self, safety_result, speed_mph):

        now = time.monotonic()

        risk = safety_result["risk"]

        requested = safety_result[
            "brake_requested"
        ]

        strength = safety_result.get(
            "brake_strength", 0.0
        )

        observation = safety_result.get(
            "observation_id"
        )

        new_frame = (
            observation is not None
            and observation != self.last_observation
        )

        if new_frame:

            self.last_observation = observation

        if not self.enabled:

            return self.get_status()

        # SENSOR FAILURE DETECTION

        if risk == "UNKNOWN":

            if self.unknown_since is None:

                self.unknown_since = now

        else:

            self.unknown_since = None

        sensor_failure = (
            self.unknown_since is not None
            and now - self.unknown_since
            >= self.sensor_timeout
        )

        emergency = (
            sensor_failure
            or (
                requested
                and (
                    risk == "CRITICAL"
                    or strength >= 0.75
                )
            )
        )

        path_clear = (
            risk == "LOW"
            and not requested
            and not sensor_failure
        )

        # NORMAL AUTOPILOT

        if self.state == "AUTOPILOT":

            self.brake_strength = 0.0

            if requested or sensor_failure:

                self.steer = (
                    self.vehicle.get_control().steer
                )

                self.vehicle.set_autopilot(False)

                self.state = "BRAKING"

                self.brake_started = now

                self.reset_clear()

                self.events += 1

                self.emergency_latched = emergency

                self.reason = (
                    "Sensor timeout"
                    if sensor_failure
                    else safety_result.get(
                        "reason",
                        "Detected hazard"
                    )
                )

                if emergency:

                    self.emergency_events += 1

                    self.apply_brake(
                        0.75 if sensor_failure
                        else max(0.75, strength)
                    )

                else:

                    self.progressive_events += 1

                    self.apply_brake(
                        max(0.30, strength)
                    )

                self.log_event(
                    "BRAKE_COMMAND",
                    safety_result,
                    speed_mph
                )

                print(
                    "[AEB] Braking:",
                    self.reason
                )

        # INTELLIGENT BRAKING

        elif self.state == "BRAKING":

            # ESCALATE TO EMERGENCY BRAKING

            if emergency:

                if not self.emergency_latched:

                    self.emergency_events += 1

                    self.log_event(
                        "EMERGENCY_ESCALATION",
                        safety_result,
                        speed_mph
                    )

                self.emergency_latched = True

            # EMERGENCY BRAKING MUST COMPLETE STOP

            if self.emergency_latched:

                self.reset_clear()

                if requested:

                    self.apply_brake(
                        max(0.75, strength)
                    )

                else:

                    self.apply_brake(0.75)

                self.reason = safety_result.get(
                    "reason",
                    "Emergency stopping"
                )

            # PROGRESSIVE BRAKING

            elif requested:

                self.reset_clear()

                self.apply_brake(
                    max(0.30, strength)
                )

                self.reason = safety_result.get(
                    "reason",
                    "Progressive braking"
                )

            # HAZARD CLEARED WHILE MOVING

            elif path_clear:

                self.apply_brake(0.15)

                self.reason = "Checking moving recovery"

                ready = self.check_clear(
                    now,
                    new_frame,
                    self.moving_clear_duration,
                    5
                )

                if ready and speed_mph >= 0.5:

                    self.resume(
                        safety_result,
                        speed_mph,
                        moving=True
                    )

                    return self.get_status()

            # UNCERTAIN PATH

            else:

                self.reset_clear()

                self.apply_brake(0.30)

                self.reason = (
                    "Waiting for confirmed clear path"
                )

            # COMPLETE STOP

            if speed_mph < 0.5:

                self.state = "HOLDING"

                self.full_stops += 1

                self.apply_brake(1.0)

                self.reset_clear()

                self.log_event(
                    "VEHICLE_STOPPED",
                    safety_result,
                    speed_mph
                )

                print("[AEB] Vehicle stopped.")

        # AUTOMATIC SAFETY HOLD

        elif self.state == "HOLDING":

            self.apply_brake(1.0)

            if path_clear:

                self.reason = "Checking clear path"

                ready = self.check_clear(
                    now,
                    new_frame,
                    self.clear_duration,
                    5
                )

                held_long_enough = (
                    self.brake_started is not None
                    and now - self.brake_started
                    >= self.minimum_hold
                )

                if ready and held_long_enough:

                    self.resume(
                        safety_result,
                        speed_mph,
                        moving=False
                    )

            else:

                self.reset_clear()

                self.reason = safety_result.get(
                    "reason",
                    "Waiting for clear path"
                )

        return self.get_status()

    # AUTOMATIC RECOVERY

    def resume(
        self,
        safety_result,
        speed_mph,
        moving=False
    ):

        if safety_result["risk"] != "LOW":

            return False

        if safety_result["brake_requested"]:

            return False

        if self.clear_frames < 5:

            return False

        if self.clear_since is None:

            return False

        if moving:

            if self.state != "BRAKING":

                return False

            if self.emergency_latched:

                return False

            required_duration = (
                self.moving_clear_duration
            )

        else:

            if self.state != "HOLDING":

                return False

            required_duration = self.clear_duration

        if (
            time.monotonic() - self.clear_since
            < required_duration
        ):

            return False

        # RETURN CONTROL TO AUTOPILOT

        self.vehicle.set_autopilot(True)

        self.state = "AUTOPILOT"

        self.resume_events += 1

        self.brake_strength = 0.0

        if moving:

            self.reason = "Smooth moving recovery"

            event = "MOVING_RECOVERY"

        else:

            self.reason = "Automatic recovery"

            event = "AUTOPILOT_RESUMED"

        self.log_event(
            event,
            safety_result,
            speed_mph
        )

        self.reset_clear()

        self.brake_started = None

        self.unknown_since = None

        self.emergency_latched = False

        print("[AEB]", self.reason)

        return True

    # DASHBOARD INFORMATION

    def get_status(self):

        return {
            "enabled": self.enabled,
            "state": self.state,
            "events": self.events,
            "resume_events": self.resume_events,
            "full_stops": self.full_stops,
            "emergency_events": self.emergency_events,
            "progressive_events": self.progressive_events,
            "countdown": self.countdown,
            "reason": self.reason,
            "brake_strength": self.brake_strength,
            "emergency_latched": self.emergency_latched
        }

    # EVENT LOGGING

    def log_event(
        self,
        event,
        safety_result,
        speed_mph
    ):

        with open(
            self.log_file,
            "a",
            newline=""
        ) as file:

            csv.writer(file).writerow([
                datetime.now().isoformat(),
                event,
                round(speed_mph, 2),
                safety_result["risk"],
                safety_result.get("nearest_distance"),
                round(self.brake_strength, 2),
                self.reason
            ])
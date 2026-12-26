#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Local-only camera presence helper for Fisharium.

DSH's desktop webview intentionally only permits the microphone, so a normal
browser getUserMedia({video}) is denied. This helper is spawned by the local
Lanwei DSH bridge on demand and binds only 127.0.0.1. Nothing leaves this PC.

HTTP (loopback only): GET /health, POST /start, POST /stop,
GET /presence, GET /frame.jpg. The DSH bridge is the only expected client.
"""
import argparse
import json
import os
import shutil
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cv2
import numpy as np
from local_hand import Hand

ROOT = Path(__file__).resolve().parent
MODEL_FILE = ROOT / "models" / "face_detection_yunet_2023mar.onnx"
HELPER_VERSION = "0.1.0"
EMPTY_PRESENCE = {
    "visible": False,
    "nearness": "",
    "centered": False,
    "light": "",
    "motion": False,
    "mode": "none",
    "faces": 0,
    "updatedAt": 0,
}


class CameraWorker:
    def __init__(self, camera_index=0):
        self.camera_index = camera_index
        self.lock = threading.RLock()
        self.hand = Hand()
        self.running = False
        self.stop_event = None
        self.thread = None
        self.latest_jpeg = None
        self.latest_frame_at = 0.0
        self.last_error = ""
        self.presence = dict(EMPTY_PRESENCE)
        self.detector = None
        self.detector_size = None
        self.detector_error = ""
        self.model_path = str(MODEL_FILE)
        self.model_tmp = ""
        self.prev_small = None
        self.last_seen = 0.0
        self.held_nearness = ""
        self.held_centered = False
        self.held_mode = "face"

    def _prepare_model(self):
        """OpenCV 5's ONNX reader failed on the Chinese working-copy path in
        this environment. Keep the shipped model in tools/models and copy it to
        an ASCII-only temp path before handing it to FaceDetectorYN."""
        if not MODEL_FILE.exists():
            raise RuntimeError("YuNet model is missing from tools/models")
        target = Path(tempfile.gettempdir()) / "fisharium_yunet_2023mar.onnx"
        if (not target.exists()) or target.stat().st_size != MODEL_FILE.stat().st_size:
            shutil.copyfile(MODEL_FILE, target)
        self.model_tmp = str(target)

    def _ensure_detector(self, width, height):
        if not MODEL_FILE.exists():
            raise RuntimeError("YuNet model is missing from tools/models")
        if self.detector is not None and self.detector_size == (width, height):
            return self.detector
        self._prepare_model()
        detector = cv2.FaceDetectorYN.create(self.model_tmp, "", (width, height), 0.6, 0.3, 5000)
        detector.setInputSize((width, height))
        self.detector = detector
        self.detector_size = (width, height)
        self.detector_error = ""
        return detector

    def _skin_fallback(self, frame, gray):
        """Conservative fallback only when YuNet cannot run."""
        ycrcb = cv2.cvtColor(frame, cv2.COLOR_BGR2YCrCb)
        y, cr, cb = ycrcb[:, :, 0], ycrcb[:, :, 1], ycrcb[:, :, 2]
        h, w = gray.shape[:2]
        x0, x1 = int(w * 0.17), int(w * 0.83)
        y0, y1 = int(h * 0.08), int(h * 0.92)
        center = np.zeros((h, w), dtype=bool)
        center[y0:y1, x0:x1] = True
        skin = (y > 32) & (cr > 133) & (cr < 173) & (cb > 77) & (cb < 127) & center
        count = int(center.sum())
        ratio = float(skin.sum()) / max(1, count)
        visible = float(gray.mean()) > 18 and ratio > 0.065
        nearness = "near" if ratio > 0.24 else ("mid" if ratio > 0.12 else "far")
        centered = False
        if int(skin.sum()) > 0:
            ys, xs = np.where(skin)
            centered = abs(float(xs.mean()) / w - 0.5) < 0.24 and abs(float(ys.mean()) / h - 0.46) < 0.31
        return visible, nearness, centered

    def _analyze(self, frame):
        now = time.time()
        h, w = frame.shape[:2]
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        mean = float(gray.mean())
        light = "dark" if mean < 22 else ("dim" if mean < 72 else "bright")
        small = cv2.resize(gray, (80, 60), interpolation=cv2.INTER_AREA)
        motion = False
        if self.prev_small is not None:
            motion = float(np.mean(cv2.absdiff(small, self.prev_small))) > 3.0
        self.prev_small = small

        visible_now = False
        nearness = ""
        centered = False
        mode = "face"
        face_count = 0
        try:
            detector = self._ensure_detector(w, h)
            detector.setInputSize((w, h))
            n, faces = detector.detect(frame)
            face_count = int(n or 0)
            if faces is not None and len(faces):
                best = int(np.argmax(faces[:, -1]))
                row = faces[best]
                if float(row[-1]) >= 0.6:
                    visible_now = True
                    fw = float(row[2])
                    cx = float(row[0]) + fw / 2.0
                    cy = float(row[1]) + float(row[3]) / 2.0
                    ratio = fw / max(1.0, float(w))
                    nearness = "near" if ratio > 0.24 else ("mid" if ratio > 0.11 else "far")
                    centered = abs(cx / w - 0.5) < 0.24 and abs(cy / h - 0.46) < 0.31
        except Exception as exc:  # detector/import issue: conservative skin fallback
            self.detector_error = str(exc)[:300]
            mode = "local"
            visible_now, nearness, centered = self._skin_fallback(frame, gray)
            face_count = 0

        if visible_now:
            self.last_seen = now
            self.held_nearness = nearness
            self.held_centered = centered
            self.held_mode = mode
        visible = bool(visible_now or (self.last_seen and now - self.last_seen < 1.8))
        value = dict(EMPTY_PRESENCE)
        value.update({
            "visible": visible,
            "nearness": self.held_nearness if visible else "",
            "centered": bool(self.held_centered and visible),
            "light": light,
            "motion": bool(motion),
            "mode": self.held_mode if visible else mode,
            "faces": face_count,
            "updatedAt": int(now * 1000),
        })
        with self.lock:
            self.presence = value
        return value

    def _loop(self, cap):
        last_analysis = 0.0
        last_preview = 0
        failures = 0
        try:
            while self.stop_event is not None and not self.stop_event.is_set():
                cycle = time.monotonic()
                ok, frame = cap.read()
                if not ok or frame is None:
                    failures += 1
                    if failures >= 20:
                        with self.lock:
                            self.last_error = "camera stopped returning frames"
                        break
                    time.sleep(0.08)
                    continue
                failures = 0
                frame = cv2.flip(frame, 1)
                preview = cv2.resize(frame, (480, 360), interpolation=cv2.INTER_AREA)
                self.hand.step(preview)
                encoded = False
                if cycle-last_preview >= .18:
                    last_preview = cycle
                    encoded, buffer = cv2.imencode(".jpg", preview, [int(cv2.IMWRITE_JPEG_QUALITY), 72])
                if encoded:
                    with self.lock:
                        self.latest_jpeg = buffer.tobytes()
                        self.latest_frame_at = time.time()
                now = time.time()
                if now - last_analysis >= 0.45:
                    last_analysis = now
                    try:
                        self._analyze(frame)
                    except Exception as exc:
                        with self.lock:
                            self.last_error = str(exc)[:300]
                interval = .058 if self.hand.until > time.monotonic() else .097
                time.sleep(max(0, interval-(time.monotonic()-cycle)))
        finally:
            try:
                cap.release()
            except Exception:
                pass
            with self.lock:
                self.hand.clear()
                self.running = False
                self.thread = None
                self.stop_event = None
                self.latest_jpeg = None
                self.prev_small = None
                self.last_seen = 0.0
                self.presence = dict(EMPTY_PRESENCE)

    def start(self):
        with self.lock:
            if self.running:
                return True, ""
            self.last_error = ""
            self.prev_small = None
            self.last_seen = 0.0
        cap = None
        for backend in (cv2.CAP_DSHOW, cv2.CAP_ANY):
            candidate = cv2.VideoCapture(self.camera_index, backend)
            if candidate.isOpened():
                ok, _ = candidate.read()
                if ok:
                    cap = candidate
                    break
            candidate.release()
        if cap is None:
            return False, "camera could not be opened (busy or blocked)"
        try:
            cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            event = threading.Event()
            with self.lock:
                self.stop_event = event
                self.running = True
                self.thread = threading.Thread(target=self._loop, args=(cap,), daemon=True, name="fisharium-camera")
                self.thread.start()
            return True, ""
        except Exception as exc:
            try:
                cap.release()
            except Exception:
                pass
            with self.lock:
                self.running = False
                self.stop_event = None
                self.last_error = str(exc)[:300]
            return False, self.last_error

    def stop(self):
        with self.lock:
            self.hand.clear()
            event = self.stop_event
            thread = self.thread
            self.stop_event = None
            self.last_error = ""
            if event is not None:
                event.set()
            self.presence = dict(EMPTY_PRESENCE)
            self.latest_jpeg = None
        if thread is not None and thread is not threading.current_thread():
            thread.join(timeout=2.0)
        with self.lock:
            self.running = False
            self.thread = None
            self.stop_event = None
            self.prev_small = None
            self.last_seen = 0.0

    def snapshot(self):
        with self.lock:
            value = dict(self.presence)
            value.update({"ok": True, "running": self.running, "error": self.last_error})
            return value

    def health(self):
        with self.lock:
            return {
                "ok": True,
                "version": HELPER_VERSION,
                "running": self.running,
                "model": MODEL_FILE.exists(),
                "detectorError": self.detector_error,
                "lastError": self.last_error,
            }

    def frame(self):
        with self.lock:
            return self.latest_jpeg, self.latest_frame_at


WORKER = CameraWorker()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        return

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(body)
        except Exception:
            pass

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/health":
            self._json(200, WORKER.health())
        elif path == "/presence":
            self._json(200, WORKER.snapshot())
        elif path == "/frame.jpg":
            frame, _ = WORKER.frame()
            if not frame:
                self._json(503, {"ok": False, "error": "no camera frame yet"})
                return
            self.send_response(200)
            self.send_header("Content-Type", "image/jpeg")
            self.send_header("Content-Length", str(len(frame)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            try:
                self.wfile.write(frame)
            except Exception:
                pass
        else:
            self._json(404, {"ok": False, "error": "not found"})

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        n = int(self.headers.get("Content-Length") or 0)
        if n:
            try:
                self.rfile.read(min(n, 65536))
            except Exception:
                pass
        if path in ("/hand","/hand-off"):
            secret = os.environ.get("FISHARIUM_HAND_SESSION")
            if not secret or self.headers.get("x-local-gesture") != secret or not WORKER.running:
                self._json(403, {"error": True})
                return
            if path == "/hand-off":
                WORKER.hand.clear()
                self._json(200, {"ok": True})
            else:
                self._json(200, WORKER.hand.poll())
            return
        if path == "/start":
            ok, message = WORKER.start()
            self._json(200 if ok else 503, {"ok": ok, "running": WORKER.running, "error": message})
        elif path == "/stop":
            WORKER.stop()
            self._json(200, {"ok": True, "running": False})
        else:
            self._json(404, {"ok": False, "error": "not found"})


class Server(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8896)
    parser.add_argument("--camera", type=int, default=0)
    args = parser.parse_args()
    global WORKER
    WORKER = CameraWorker(args.camera)
    server = Server(("127.0.0.1", args.port), Handler)
    print("FISHARIUM_CAMERA_READY port=%d" % args.port, flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        WORKER.stop()
        try:
            server.server_close()
        except Exception:
            pass


if __name__ == "__main__":
    main()

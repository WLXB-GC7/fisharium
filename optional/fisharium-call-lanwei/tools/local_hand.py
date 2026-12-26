"""Local-only optional MediaPipe hand inference. Retain only a short-lived intent."""
import math
import os
import time
from pathlib import Path


def classify(points, pinched=False):
    def d(i, j):
        return math.hypot(points[i].x-points[j].x, (points[i].y-points[j].y)*.75)
    scale = d(0, 9)
    if scale < .075:
        return None
    fingers = [d(i, 0) > 1.23*d(i-2, 0) for i in (8,12,16,20)]
    gap = d(4, 8)/scale
    # Fist wins when all fingers are curled. Confirmation is "push toward camera"
    # now; keeping pinch ahead of this branch made a real fist register as pinch,
    # so back/exit stopped firing. Pinch only remains for non-fist shapes (e.g.
    # OK-like hands with other fingers extended).
    if not any(fingers) and d(8, 0) < scale*1.36:
        pose = 'fist'
    elif gap < (.52 if pinched else .36):
        pose = 'pinch'
    elif all(fingers):
        pose = 'palm'
    elif fingers == [True, False, False, False]:
        pose = 'point'
    else:
        return None
    tip = points[8 if pose in ('pinch','point') else 9]
    return dict(pose=pose, x=round(tip.x, 3), y=round(tip.y, 3))


class Hand:
    def __init__(self):
        self.until = self.at = 0
        self.sample = self.model = None
        self.seq = 0
        self.failed = False

    def poll(self):
        now = time.monotonic()
        self.until = now + .38
        return dict(seq=self.seq, hand=self.sample if now-self.at < .15 else None,
                    error=self.failed)

    def clear(self):
        self.until = self.at = 0
        self.sample = None

    def step(self, bgr):
        if time.monotonic() > self.until or self.failed:
            self.sample = None
            return
        try:
            if self.model is None:
                model_path = Path(os.getenv('FISHARIUM_HAND_MODEL') or
                                  Path(__file__).parent/'models'/'hand_landmarker.task')
                buf = model_path.read_bytes()
                import mediapipe as mp
                self.mp = mp
                vision = mp.tasks.vision
                opts = vision.HandLandmarkerOptions(
                    base_options=mp.tasks.BaseOptions(model_asset_buffer=buf),
                    num_hands=1, min_hand_detection_confidence=.68,
                    min_hand_presence_confidence=.68)
                self.model = vision.HandLandmarker.create_from_options(opts)
            mp = self.mp
            frame = mp.Image(image_format=mp.ImageFormat.SRGB, data=bgr[:,:,::-1].copy())
            result = self.model.detect(frame).hand_landmarks
            if time.monotonic() > self.until:
                self.sample = None
                return
            self.sample = classify(result[0], bool(self.sample and self.sample['pose']=='pinch')) if result else None
            self.at = time.monotonic()
            self.seq += 1
        except Exception:
            self.sample = None
            self.failed = True

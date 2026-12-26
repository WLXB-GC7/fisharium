"""Synthetic landmarks; no capture, image file or network."""
from types import SimpleNamespace
from local_hand import classify,Hand
import time
def points(raised, gap):
    v=[SimpleNamespace(x=.5,y=.6) for _ in range(21)]
    v[0].y=.8
    for tip in raised:
        v[tip].y=.39
    v[4].x=.5+gap
    v[4].y=v[8].y
    return v
assert classify(points([], .2))['pose']=='fist'
assert classify(points([], .05))['pose']=='fist'
assert classify(points([], .06))['pose']=='fist'
assert classify(points([8], .2))['pose']=='point'
assert classify(points([8,12,16,20], .2))['pose']=='palm'
assert classify(points([8], .02))['pose']=='pinch'
assert classify(points([8], .055),True)['pose']=='pinch'
assert classify(points([8], .055),False)['pose']=='point'
assert classify(points([8,12], .2)) is None
h=Hand()
h.sample={'pose':'palm'}
h.at=time.monotonic()-.3
assert h.poll()['hand'] is None
h.clear()
assert not h.sample and not h.until
print('11 classifier and expiry checks passed')

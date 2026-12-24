# YuNet face detector model

- File: `face_detection_yunet_2023mar.onnx` (232,589 bytes)
- Upstream: OpenCV Zoo, `models/face_detection_yunet`
  <https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet>
- Upstream README names the model source as ShiqiYu/libfacedetection.train and licenses all files in that directory under the MIT License.
- License: MIT License, Copyright (c) 2020 Shiqi Yu. The upstream LICENSE text is bundled beside this file as `YUNET_LICENSE.txt`.
- Used locally by `fisharium-call-lanwei/tools/camera_presence.py` through `cv2.FaceDetectorYN`. Camera frames remain on this computer; the model file is copied to an ASCII-only temp path at helper startup because this machine's OpenCV 5 ONNX reader could not open the Chinese working-copy path directly.

## dsh-pet HD animation assets used by Fisharium v0.4

Source: the MIT-licensed dsh-pet plugin, Copyright (c) 2026 PC2005-cloud (see dsh-pet-LICENSE.txt).
All eight clips are the project's 1600x900 HD renditions of the original 640x360 VP9-with-alpha clips:

  assets/media/pet-idle.webm    <- view/assets/dsh-pet/hd/idle.webm    (2 580 685 B)
  assets/media/pet-seek.webm    <- view/assets/dsh-pet/hd/seek.webm    (2 391 447 B)
  assets/media/pet-wave.webm    <- view/assets/dsh-pet/hd/wave.webm    (2 325 865 B)
  assets/media/pet-sleep.webm   <- view/assets/dsh-pet/hd/sleep.webm   (2 505 587 B)
  assets/media/pet-happy.webm   <- view/assets/dsh-pet/hd/happy.webm   (2 900 715 B)
  assets/media/pet-eat.webm     <- view/assets/dsh-pet/hd/eat.webm     (4 008 100 B)
  assets/media/pet-explore.webm <- view/assets/dsh-pet/hd/explore.webm (2 648 406 B)
  assets/media/pet-uneasy.webm  <- view/assets/dsh-pet/hd/uneasy.webm  (1 615 302 B)

They remain VP9 with an alpha channel, 24 fps, 1600x900 (upscaled from the 640x360 originals with
lanczos + a gentle unsharp in the main project). v0.4 shows them at 16:9 at the stage's natural
height (the browser downsamples; no CSS upsample-to-126% hack). v0.4 uses a single neutral contact
shadow and no glow/saturate filters.

Edge note: decoding the idle HD frame with libvpx-vp9, semi-transparent edge pixels showed no
meaningful green spill (average g - max(r,b) = -2.26 over 11 565 pixels). The visible fringe in the
first round came from showing the 640x360 clip at ~2x plus saturate(1.05) and a cyan drop-shadow;
v0.4 does not add either. The original masters are untouched.

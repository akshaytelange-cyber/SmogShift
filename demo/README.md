# Demo recording tooling

Records genuine interactions with the deployed app and edits them into an MP4 using only the locally installed Google Chrome and Node 26 (Chrome DevTools Protocol, screencast, MediaRecorder H.264). No packages, ffmpeg or paid services.

- `node demo/record.mjs <scenario> <take> [--profile=name] [--allow-ai]`: drives real Chrome input (mouse, typing, wheel) against the live site at 1280×720 layout, 1.5× pixel density (1920×1080 frames). Writes `demo/output/<take>/frames` and `timeline.json` (frames, cursor path, clicks, captions, every `/api/*` request). **Without `--allow-ai` a guard blocks every API call except session and health**, so rehearsals cannot spend quota. `--profile` keeps one persistent browser profile (and session cookie) across takes.
- `node demo/render.mjs <edit>`: plays the takes from `demo/edits/<edit>.json` at their real timestamps onto a canvas, draws the cursor from the logged input positions, click ripples, burned-in captions, title cards and a badge, and encodes `demo/output/<edit>.mp4`. Renders in real time.
- `node demo/inspect.mjs <video> <seconds,...>`: checks playback, duration and resolution in Chrome and saves stills.

Honesty rules: the app frames are unmodified screencast images; no response is edited or generated. Waiting time may only be trimmed with a visible caption saying so. Outputs and profiles are Git-ignored (`demo/output/`, `demo/.profiles/`).

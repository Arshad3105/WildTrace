# WildTrace – original Next.js frontend + Python AI backend

Original dashboard, image, CSS and navigation retained. Added local camera, live YOLO detection, manual/automatic captures, image upload, history, species library and CSV reports. Original conservation and remote network figures are demo data, not measured results. Remote camera integration and verified conservation status are not provided.

## Run locally (two terminals in VS Code)
Install Node.js 22+ and Python 3.11. Extract the ZIP, open the project folder.

Terminal 1:
```
cd backend
python -m venv .venv
```
Windows PowerShell: `.venv\Scripts\Activate.ps1` (or use `.venv\Scripts\python.exe` directly). macOS/Linux: `source .venv/bin/activate`.
```
python -m pip install -r requirements.txt
python wildlife.py
python app.py
```
Terminal 2 (project root):
```
npm ci
npm run dev
```
Open http://localhost:3000 and select Live detections. Allow camera permission. The first detection downloads YOLO weights (internet required). Show an animal photo, or use Upload & detect. Manual capture saves even when no animal is found; automatic capture saves only positive detections with 10-second cooldown. SQLite and images are stored in backend/.

The expanded default uses YOLO-World with 143 candidate animal labels. The old COCO model is available as an optional fallback. Confidence is not measured model accuracy. No custom weights included.

GitHub Pages hosts static frontend only; run backend locally or deploy it separately with HTTPS, authentication, storage and configured CORS before public use. NEXT_PUBLIC_API_URL configures frontend backend address. Local camera requires localhost or HTTPS. No remote camera hardware is connected.

Testing: Python syntax checked; browser, npm build and real model inference require local dependencies and hardware. Original dependency versions are retained.

## Expanded wildlife edition (replaces the default COCO detector)
The default is now `yolov8s-worldv2.pt`, with an open-vocabulary animal list in `backend/wildlife.py`. It includes tigers, lions, leopards, deer, rhinos, gaur, reptiles, birds, primates and many more. These are candidate categories, not a guarantee of correct detection. No custom training or measured accuracy is claimed. Model confidence is not accuracy. See https://docs.ultralytics.com/models/yolo-world/.

On Mac, run these commands from the extracted project root in Terminal 1:
```
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python wildlife.py
python app.py
```
The preparation step downloads the pretrained model and CLIP encoder (internet and Git required) and runs a blank-image smoke test. It can take substantial time and disk space. Keep the backend terminal running. In Terminal 2 at project root run `npm ci` and `npm run dev`, then open http://localhost:3000. Use Upload & detect first to test a tiger, lion or deer. CPU is the default for Mac compatibility; detection can be slower than the original Nano model. To try Apple Silicon acceleration, set `WILDTRACE_DEVICE=mps` before starting the backend; use CPU if unsupported. To reduce false positives, set `WILDTRACE_CONF=0.35`; to investigate missed detections, try 0.15 (more false positives). Optional original model: `WILDTRACE_MODEL=yolov8n.pt python app.py`. Custom animal-only detection weights can still be supplied using an absolute `WILDTRACE_MODEL` path.

The original UI, API response fields, capture logic and SQLite schema are retained. Copy an existing `backend/wildtrace.db` and `backend/static/captures/` to the new folder while both servers are stopped if you wish to retain old records. Do not copy the old backend code. The model files are downloaded separately rather than bundled in this ZIP. The species library continues to show actually saved predictions. Existing overview sample data is not a real wildlife inventory.

### Live date and time
The shared dashboard header displays the browser device’s local date and time, including seconds, refreshed once per second. The clock uses the device timezone and does not require the backend or internet. Saved detection timestamps remain unchanged (UTC in storage).

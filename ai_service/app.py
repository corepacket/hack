from fastapi import FastAPI, UploadFile, File
from ultralytics import YOLO
import cv2
import numpy as np
from PIL import Image
import io

app = FastAPI()

# Load YOLOv8 model (lightweight)
model = YOLO("yolov8n.pt")


# ---------- HELPERS ----------

def read_image(file: UploadFile):
    image_bytes = file.file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    return cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)


def detect_bin(image):
    results = model(image, verbose=False)

    for r in results:
        for box in r.boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            label = model.names[cls]

            # YOLO class names may vary
            if label.lower() in ["trash can", "garbage", "bin"]:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                cropped = image[y1:y2, x1:x2]
                return cropped, conf

    return None, 0.0


def estimate_fill_top(cropped):
    gray = cv2.cvtColor(cropped, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)

    _, thresh = cv2.threshold(
        blur, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
    )

    waste_pixels = cv2.countNonZero(thresh)
    total_pixels = cropped.shape[0] * cropped.shape[1]

    return waste_pixels / total_pixels if total_pixels else 0


def estimate_fill_side(cropped):
    gray = cv2.cvtColor(cropped, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 50, 150)

    ys, _ = np.where(edges > 0)
    if len(ys) == 0:
        return 0

    waste_height = max(ys) - min(ys)
    bin_height = cropped.shape[0]

    return waste_height / bin_height if bin_height else 0


def calculate_fill(top_ratio, side_ratio):
    fill = (0.6 * side_ratio + 0.4 * top_ratio) * 100
    return int(min(max(fill, 0), 100))


def calculate_confidence(conf1, conf2):
    avg_conf = (conf1 + conf2) / 2
    return round(min(avg_conf + 0.2, 1.0), 2)


# ---------- API ----------

@app.post("/analyze")
async def analyze_bin(
    topView: UploadFile = File(...),
    sideView: UploadFile = File(...)
):
    top_img = read_image(topView)
    side_img = read_image(sideView)

    top_crop, conf1 = detect_bin(top_img)
    side_crop, conf2 = detect_bin(side_img)

    if top_crop is None or side_crop is None:
        return {
            "bin_detected": False,
            "message": "Bin not detected in one or both images"
        }

    top_fill = estimate_fill_top(top_crop)
    side_fill = estimate_fill_side(side_crop)

    fill_percentage = calculate_fill(top_fill, side_fill)
    confidence = calculate_confidence(conf1, conf2)

    return {
        "bin_detected": True,
        "fill_percentage": fill_percentage,
        "confidence": confidence
    }

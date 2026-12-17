"""Student-facing chemistry learning library pages and module catalogue."""
import json
from flask import Blueprint, jsonify, send_from_directory
from backend.config import BASE_DIR

student_bp = Blueprint("student", __name__)

@student_bp.get("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")

@student_bp.get("/styles.css")
def styles():
    return send_from_directory(BASE_DIR, "styles.css")

@student_bp.get("/app.js")
def script():
    return send_from_directory(BASE_DIR, "app.js")

@student_bp.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "chemistry-learning-library"})

@student_bp.get("/api/modules")
def modules():
    with open(BASE_DIR / "static" / "modules.json", encoding="utf-8") as f:
        return jsonify({"modules": json.load(f)})

@student_bp.get("/api/topics")
def topics():
    with open(BASE_DIR / "static" / "topics.json", encoding="utf-8") as f:
        return jsonify(json.load(f))

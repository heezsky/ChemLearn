"""Administrator authentication for the chemistry learning library."""
import hmac
from flask import Blueprint, current_app, jsonify, request, session

admin_bp = Blueprint("admin", __name__)

@admin_bp.post("/api/admin/login")
def login():
    username = current_app.config.get("ADMIN_USERNAME", "")
    password = current_app.config.get("ADMIN_PASSWORD", "")
    if not username or not password:
        return jsonify({"error": "Administrator login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD."}), 503
    body = request.get_json(silent=True) or {}
    ok = hmac.compare_digest(str(body.get("username", "")).encode(), username.encode()) & hmac.compare_digest(str(body.get("password", "")).encode(), password.encode())
    if not ok:
        return jsonify({"error": "Incorrect administrator username or password."}), 401
    session.clear()
    session["admin_ok"] = True
    session.permanent = True
    return jsonify({"authenticated": True})

@admin_bp.post("/api/admin/logout")
def logout():
    session.clear()
    return jsonify({"authenticated": False})

@admin_bp.get("/api/admin/session")
def status():
    return jsonify({"authenticated": bool(session.get("admin_ok"))})

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import create_app


def test_home_and_library():
    app = create_app({"TESTING": True, "SECRET_KEY": "test-secret", "USE_LOCAL_STORE": True})
    client = app.test_client()
    assert client.get("/").status_code == 200
    response = client.get("/api/modules")
    assert response.status_code == 200
    assert len(response.get_json()["modules"]) >= 1


def test_admin_login_and_logout():
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "test-secret",
        "USE_LOCAL_STORE": True,
        "ADMIN_USERNAME": "admin",
        "ADMIN_PASSWORD": "chem123",
    })
    client = app.test_client()
    assert client.get("/api/admin/session").get_json()["authenticated"] is False
    response = client.post("/api/admin/login", json={"username": "admin", "password": "chem123"})
    assert response.status_code == 200
    assert client.get("/api/admin/session").get_json()["authenticated"] is True
    assert client.post("/api/admin/logout").status_code == 200
    assert client.get("/api/admin/session").get_json()["authenticated"] is False


def test_topics_api_and_resources():
    import json
    from backend.config import BASE_DIR
    app = create_app({"TESTING": True, "SECRET_KEY": "test-secret", "USE_LOCAL_STORE": True})
    client = app.test_client()
    data = client.get("/api/topics").get_json()
    assert len(data["topics"]) == 18
    ids = {t["id"] for t in data["topics"]}
    assert all(i in ids for lvl in data["levels"] for i in lvl["topics"])
    for t in data["topics"] + [data["introduction"]]:
        assert t["texts"] and t["simulations"]
        for x in t["texts"]:
            assert client.get("/static/modules/" + x["file"]).status_code == 200
    for p in data["pathways"]:
        assert all(s in ids for s in p["steps"])
        assert client.get("/static/modules/" + p["overview"]).status_code == 200
    assert client.get("/static/santolan-high-school-logo.webp").status_code == 200

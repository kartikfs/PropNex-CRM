"""Live backend integration tests — hit the running server on port 8001."""
from __future__ import annotations

import pytest
import requests

BASE_URL = "http://localhost:8001"


@pytest.fixture(scope="module")
def admin_token():
    resp = requests.post(
        f"{BASE_URL}/api/auth/login",
        json={"email": "admin@propnex.com", "password": "admin123"},
        timeout=10,
    )
    assert resp.status_code == 200, f"Login failed: {resp.text}"
    return resp.json()["access_token"]


@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


class TestHealth:
    def test_health_check(self):
        resp = requests.get(f"{BASE_URL}/api/health", timeout=10)
        assert resp.status_code == 200
        data = resp.json()
        assert data.get("status") == "healthy"
        assert "app" in data


class TestAuth:
    def test_login_admin(self):
        resp = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "admin@propnex.com", "password": "admin123"},
            timeout=10,
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["user"]["email"] == "admin@propnex.com"
        assert data["user"]["role"] == "admin"

    def test_login_manager(self):
        resp = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "manager@propnex.com", "password": "admin123"},
            timeout=10,
        )
        assert resp.status_code == 200
        assert "access_token" in resp.json()

    def test_login_agent(self):
        resp = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "agent1@propnex.com", "password": "admin123"},
            timeout=10,
        )
        assert resp.status_code == 200
        assert "access_token" in resp.json()

    def test_login_wrong_password(self):
        resp = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "admin@propnex.com", "password": "wrongpassword"},
            timeout=10,
        )
        assert resp.status_code in (401, 400, 422)

    def test_me_authenticated(self, auth_headers):
        resp = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers, timeout=10)
        assert resp.status_code == 200
        data = resp.json()
        assert data["email"] == "admin@propnex.com"

    def test_me_unauthenticated(self):
        resp = requests.get(f"{BASE_URL}/api/auth/me", timeout=10)
        assert resp.status_code in (401, 403)


class TestDashboard:
    def test_stats_returns_data(self, auth_headers):
        resp = requests.get(f"{BASE_URL}/api/dashboard/stats", headers=auth_headers, timeout=10)
        assert resp.status_code == 200
        data = resp.json()
        assert "total_leads" in data
        assert "pipeline_value" in data
        assert "available_properties" in data
        assert "overdue_tasks" in data

    def test_stats_requires_auth(self):
        resp = requests.get(f"{BASE_URL}/api/dashboard/stats", timeout=10)
        assert resp.status_code in (401, 403)


class TestLeads:
    def test_list_leads(self, auth_headers):
        resp = requests.get(f"{BASE_URL}/api/leads", headers=auth_headers, timeout=10)
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, (list, dict))
        # Accept list or paginated dict
        leads = data if isinstance(data, list) else data.get("items", data.get("leads", []))
        assert isinstance(leads, list)

    def test_list_leads_requires_auth(self):
        resp = requests.get(f"{BASE_URL}/api/leads", timeout=10)
        assert resp.status_code in (401, 403)

    def test_create_and_get_lead(self, auth_headers):
        import time
        ts = int(time.time())
        payload = {
            "name": f"TEST_Lead_{ts}",
            "email": f"test.lead.{ts}@example.com",
            "phone": "+1-555-0001",
            "status": "new",
            "source": "website",
        }
        create_resp = requests.post(f"{BASE_URL}/api/leads", json=payload, headers=auth_headers, timeout=10)
        assert create_resp.status_code in (200, 201)
        lead = create_resp.json()
        lead_id = lead.get("lead_id") or lead.get("id")
        assert lead_id is not None

        # Verify persistence
        get_resp = requests.get(f"{BASE_URL}/api/leads/{lead_id}", headers=auth_headers, timeout=10)
        assert get_resp.status_code == 200
        assert get_resp.json()["name"] == f"TEST_Lead_{ts}"

        # Cleanup
        requests.delete(f"{BASE_URL}/api/leads/{lead_id}", headers=auth_headers, timeout=10)


class TestProperties:
    def test_list_properties(self, auth_headers):
        resp = requests.get(f"{BASE_URL}/api/properties", headers=auth_headers, timeout=10)
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, (list, dict))

    def test_list_properties_requires_auth(self):
        resp = requests.get(f"{BASE_URL}/api/properties", timeout=10)
        assert resp.status_code in (401, 403)

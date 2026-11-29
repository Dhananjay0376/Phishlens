import pytest
from unittest.mock import patch, MagicMock
from httpx import AsyncClient, ASGITransport
from backend.app.main import app


@pytest.mark.asyncio
async def test_gmail_test_connection_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        with patch("backend.app.routers.gmail.test_gmail_credentials") as mock_test:
            mock_test.return_value = {"success": True, "message": "Connected"}
            res = await client.post("/api/v1/gmail/test-connection", json={
                "email": "test@gmail.com",
                "app_password": "abcd efgh ijkl mnop"
            })
            assert res.status_code == 200
            assert res.json()["success"] is True

        with patch("backend.app.routers.gmail.test_gmail_credentials") as mock_test:
            mock_test.return_value = {"success": False, "error": "Invalid credentials"}
            res = await client.post("/api/v1/gmail/test-connection", json={
                "email": "test@gmail.com",
                "app_password": "wrong"
            })
            assert res.status_code == 401

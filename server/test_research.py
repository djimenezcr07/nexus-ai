import json
import unittest
from unittest.mock import patch
from uuid import uuid4

import httpx
from fastapi import HTTPException
from fastapi.testclient import TestClient
from server.main import Query, app, assemble, distinct

quote = "The observations cover seventy-nine days and twelve inspections per day."
source = {"url": "https://example.org/one", "content": quote}


class Reports(unittest.TestCase):
    def test_sources(self):
        self.assertEqual(
            len(
                distinct(
                    [
                        source,
                        dict(source, url="https://other.org"),
                        dict(source, content=""),
                    ]
                )
            ),
            1,
        )
        query = Query(question="Inspections?", language="en")
        for index, excerpt in [
            (0, "A completely fabricated quote with no evidence"),
            (-1, quote),
        ]:
            with self.assertRaises(HTTPException):
                assemble(
                    query,
                    distinct([source]),
                    json.dumps(
                        {"findings": [dict(source=index, text="fake", excerpt=excerpt)]}
                    ),
                )

    def test_providers(self):
        other = "The auditors counted only eleven inspections on some days and flagged the discrepancy."

        def respond(req):
            if req.url.path.endswith("reserve_research"):
                return httpx.Response(200, json=True)
            if req.url.host == "api.tavily.com":
                return httpx.Response(
                    200,
                    json={
                        "results": [
                            source,
                            dict(url="https://second.org", content=other),
                        ]
                    },
                )
            output = {
                "findings": [
                    dict(text=q, source=i, excerpt=q)
                    for i, q in enumerate([quote, other])
                ],
                "note": "Sources disagree.",
            }
            return httpx.Response(
                200, json={"result": {"response": json.dumps(output)}}
            )

        with (
            TestClient(app) as client,
            patch.dict(
                "os.environ",
                dict(
                    CF_ACCOUNT_ID="test",
                    CF_API_TOKEN="token",
                    SUPABASE_SERVICE_ROLE_KEY="key",
                    SUPABASE_URL="https://example.org",
                    TAVILY_API_KEY="test",
                ),
            ),
        ):
            transport = httpx.MockTransport(respond)
            with patch(
                "server.main.httpx.AsyncClient",
                return_value=httpx.AsyncClient(transport=transport),
            ):
                result = client.post(
                    "/api/research",
                    headers={"X-Visitor": str(uuid4())},
                    json={"question": "How many?", "language": "en"},
                )
                self.assertEqual(result.json()["note"], "Sources disagree.")
                self.assertEqual(len(result.json()["findings"]), 2)

    def test_private(self):
        with TestClient(app) as client:
            self.assertEqual(client.get("/api/reports").status_code, 401)
            self.assertEqual(
                client.post(
                    "/api/research", json={"question": " ", "language": "en"}
                ).status_code,
                422,
            )

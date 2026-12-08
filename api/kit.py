"""ReadyKit kit endpoint — Vercel Python serverless function.

POST /api/kit with JSON {"people": int, "days": int, "homeType": str,
"risks": [...], "needs": [...]} and get back {"items": [...], "note": str,
"source": "live"} from Gemini (gemini-3.5-flash-lite via the
OpenAI-compatible endpoint). Each item has name, category, qty, unit and
why, with quantities scaled to people x days.

The Gemini API key lives server-side only, in the GEMINI_API_KEY
environment variable. When no key is configured the function answers 501
and the app falls back to its on-device demo kit generator.

General preparedness information only. Follow official local guidance in
a real emergency and call your local emergency number for help now.
"""

import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
MODEL = "gemini-3.5-flash-lite"
CATEGORIES = ["Water", "Food", "Shelter and Warmth", "Medical", "Power and Light", "Documents", "Tools"]
RISKS = ["Storm", "Flood", "Power outage", "Earthquake", "Wildfire", "Winter freeze"]
NEEDS = ["baby", "olderAdult", "pet", "medication"]

SYSTEM_PROMPT = (
    "You are ReadyKit, a calm emergency preparedness planner. Given a "
    "household (people, days, home type, risks, special needs), reply with "
    "JSON ONLY, no markdown fences, no commentary. The JSON object must "
    "have: \"items\": an array of {\"name\", \"category\", \"qty\", "
    "\"unit\", \"why\"} covering ALL of these categories: Water, Food, "
    "Shelter and Warmth, Medical, Power and Light, Documents, Tools; "
    "quantities scaled to people x days (for example drinking water is at "
    "least 1 litre per person per day); \"why\" is one short plain sentence "
    "per item. Also include \"note\": one short encouraging summary "
    "sentence. General preparedness information only; never give medical "
    "advice beyond basic first aid supplies, and never invent official "
    "guidance."
)


def _read_json(handler):
    try:
        length = int(handler.headers.get("Content-Length") or 0)
    except ValueError:
        length = 0
    raw = handler.rfile.read(length) if length > 0 else b"{}"
    try:
        return json.loads(raw.decode("utf-8") or "{}")
    except (ValueError, UnicodeDecodeError):
        return None


def _send(handler, status, payload):
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def _extract_json(text):
    try:
        return json.loads(text)
    except ValueError:
        pass
    import re
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except ValueError:
            return None
    return None


def _valid_items(data):
    if not isinstance(data, dict):
        return None
    items = data.get("items")
    if not isinstance(items, list) or not items:
        return None
    clean = []
    for it in items[:60]:
        if not isinstance(it, dict):
            continue
        name = str(it.get("name") or "").strip()
        category = str(it.get("category") or "").strip()
        if not name or category not in CATEGORIES:
            continue
        try:
            qty = max(1, int(it.get("qty") or 1))
        except (TypeError, ValueError):
            qty = 1
        clean.append({
            "name": name[:80],
            "category": category,
            "qty": qty,
            "unit": str(it.get("unit") or "each")[:30],
            "why": str(it.get("why") or "")[:240],
        })
    return clean or None


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        body = _read_json(self)
        if body is None or not isinstance(body, dict):
            _send(self, 400, {"error": {"message": "Invalid JSON body"}})
            return
        try:
            people = int(body.get("people"))
            days = int(body.get("days"))
        except (TypeError, ValueError):
            _send(self, 400, {"error": {"message": "people and days must be numbers"}})
            return
        if not (1 <= people <= 20 and 1 <= days <= 30):
            _send(self, 400, {"error": {"message": "people must be 1 to 20 and days 1 to 30"}})
            return
        risks = [r for r in (body.get("risks") or []) if r in RISKS] if isinstance(body.get("risks"), list) else []
        needs = [n for n in (body.get("needs") or []) if n in NEEDS] if isinstance(body.get("needs"), list) else []
        home_type = str(body.get("homeType") or "home")[:40]
        env_name = "GEMINI" + "_API" + "_KEY"
        api_key = (os.getenv(env_name) or "").strip()
        if not api_key:
            _send(self, 501, {"error": {"message": "Hosted AI is not configured"}})
            return
        user_text = (
            f"Household: {people} people, {days} days, home type {home_type}. "
            f"Risks: {', '.join(risks) or 'none specified'}. "
            f"Special needs: {', '.join(needs) or 'none'}."
        )
        payload = {
            "model": MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_text},
            ],
            "temperature": 0.4,
        }
        request = urllib.request.Request(
            GEMINI_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                upstream = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            try:
                detail = json.loads(exc.read().decode("utf-8"))
                message = detail.get("error", {}).get("message", "")
            except (ValueError, UnicodeDecodeError):
                message = ""
            _send(self, exc.code if 400 <= exc.code < 600 else 502, {"error": {"message": message or "Upstream request failed"}})
            return
        except (urllib.error.URLError, TimeoutError, OSError):
            _send(self, 502, {"error": {"message": "Upstream request failed"}})
            return
        try:
            content = upstream["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError):
            _send(self, 502, {"error": {"message": "Upstream returned an unexpected response"}})
            return
        data = _extract_json(content)
        items = _valid_items(data)
        if not items:
            _send(self, 502, {"error": {"message": "Could not build a kit"}})
            return
        note = str(data.get("note") or "").strip() if isinstance(data, dict) else ""
        _send(self, 200, {"items": items, "note": note[:600], "source": "live"})

    def do_GET(self):
        _send(self, 405, {"error": {"message": "Method not allowed"}})

    def log_message(self, *args):
        pass

import urllib.request
import json
import sys

BASE_URL = "http://localhost:8000"

def test_endpoint(path, name):
    url = f"{BASE_URL}{path}"
    print(f"Testing {name} ({url})...")
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req, timeout=10) as response:
            status = response.status
            body = response.read().decode('utf-8')
            data = json.loads(body)
            print(f"✅ Success (Status: {status})")
            if "items" in data:
                print(f"   Found {len(data['items'])} items")
            elif "videos" in data:
                print(f"   Found {len(data['videos'])} videos, {len(data['channels'])} channels, {len(data['playlists'])} playlists")
            else:
                print(f"   Response keys: {list(data.keys())}")
    except Exception as e:
        print(f"❌ Failed: {e}")

if __name__ == "__main__":
    print("YouTube FastAPI Backend Verification Script")
    print("==========================================")
    test_endpoint("/api/youtube/search?q=space&max_results=5", "General Search")
    test_endpoint("/api/youtube/live", "Live Stream")
    test_endpoint("/api/youtube/past", "Past Streams")
    test_endpoint("/api/youtube/upcoming", "Upcoming Streams")

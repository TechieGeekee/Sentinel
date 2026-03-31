import requests
from core.config import SAFE_BROWSING_API_KEY
import json

SAFE_BROWSING_URL = "https://safebrowsing.googleapis.com/v4/threatMatches:find"

def check_url_safety(url: str) -> dict:
    """Checks URL against Google Safe Browsing."""
    if not SAFE_BROWSING_API_KEY or SAFE_BROWSING_API_KEY == "your_google_safe_browsing_key_here":
        # Fallback to Mock if no key
        return None
        
    payload = {
        "client": {
            "clientId": "sentinel-x-demo",
            "clientVersion": "2.0"
        },
        "threatInfo": {
            "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [
                {"url": url}
            ]
        }
    }
    
    try:
        response = requests.post(f"{SAFE_BROWSING_URL}?key={SAFE_BROWSING_API_KEY}", json=payload)
        response.raise_for_status()
        data = response.json()
        
        # If matches exist, it's malicious
        if "matches" in data and len(data["matches"]) > 0:
             threat_type = data["matches"][0]["threatType"]
             return {"threat_type": threat_type}
        
        return {"threat_type": "SAFE"}
    except requests.exceptions.RequestException as e:
        print(f"Safe Browsing API Error: {e}")
        return None

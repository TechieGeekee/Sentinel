from fastapi import APIRouter, UploadFile, File, Form, Body, HTTPException
from pydantic import BaseModel
from typing import Optional
from core.scoring import calculate_trust_score
from integrations.safe_browsing import check_url_safety
import ai_engine.gemini_client as gemini_client
import time
import asyncio

router = APIRouter()

class UrlScanRequest(BaseModel):
    url: str

class TextScanRequest(BaseModel):
    text: str

class CodeScanRequest(BaseModel):
    code: str

# MOCK DATA FALLBACKS (If API keys are missing/rate limited)
MOCK_MALICIOUS_URL = "http://secure-login-paypal.com-auth.net/login"
MOCK_SAFE_URL = "https://github.com/microsoft"

# Simple Demo Cache Dict to protect API Credits
scan_cache = {}

@router.post("/scan/url")
async def scan_url(request: UrlScanRequest):
    if request.url in scan_cache:
        return scan_cache[request.url]
    
    # 1. API: Check Safe Browsing
    sb_result = check_url_safety(request.url)
    
    # If API Fails or isn't configured, fallback gracefully to mock behavior
    if not sb_result:
        await asyncio.sleep(1) # simulate latency
        is_malicious = request.url == MOCK_MALICIOUS_URL or "paypal" in request.url.lower()
        if is_malicious:
            score_data = calculate_trust_score(api_flags=2, heuristic_flags=1, ai_confidence=95)
            response = {
                "target": request.url,
                "type": "URL",
                "trust_score": score_data["score"],
                "risk_tier": score_data["tier"],
                "ai_explanation": "Gemini Analysis [MOCK]: The URL attempts to impersonate PayPal using a deceptive subdomain structure.",
                "api_results": {"safe_browsing": {"threat_type": "SOCIAL_ENGINEERING"}},
                "heuristics": ["typosquatting_detected", "high_entropy", "suspicious_TLD"]
            }
        else:
            score_data = calculate_trust_score(api_flags=0, heuristic_flags=0, ai_confidence=10)
            response = {
                "target": request.url,
                "type": "URL",
                "trust_score": score_data["score"],
                "risk_tier": score_data["tier"],
                "ai_explanation": "Gemini Analysis [MOCK]: The URL appears to be safe. It leads to a known, reputable domain.",
                "api_results": {"safe_browsing": {"threat_type": "SAFE"}},
                "heuristics": []
            }
        
        scan_cache[request.url] = response
        return response

    # 2. If Real API Works
    api_flags = 1 if sb_result.get("threat_type") != "SAFE" else 0
    heuristics = []
    
    # Very basic Python heuristics as placeholder
    if request.url.count('-') > 2: heuristics.append("high_entropy")
    if ".xyz" in request.url or ".top" in request.url: heuristics.append("suspicious_TLD")

    # For a URL, Gemini analysis without passing page HTML is limited, so we just use confidence proxy
    ai_confidence = 90 if api_flags > 0 else 10
    score_data = calculate_trust_score(api_flags=api_flags, heuristic_flags=len(heuristics), ai_confidence=ai_confidence)
    
    ai_exp = f"Live Google Safe Browsing confirms threat status as {sb_result.get('threat_type')}." if api_flags else "Live Google Safe Browsing marks this URL as SAFE."
    
    response = {
        "target": request.url,
        "type": "URL",
        "trust_score": score_data["score"],
        "risk_tier": score_data["tier"],
        "ai_explanation": ai_exp,
        "api_results": {"safe_browsing": sb_result},
        "heuristics": heuristics
    }
    scan_cache[request.url] = response
    return response

@router.post("/scan/file")
async def scan_file(file: UploadFile = File(...)):
    await asyncio.sleep(1)
    filename = file.filename.lower()
    
    if "invoice" in filename or filename.endswith(".apk") and "mod" in filename:
        score_data = calculate_trust_score(api_flags=1, heuristic_flags=2, ai_confidence=85)
        return {
            "target": file.filename,
            "type": "FILE",
            "trust_score": score_data["score"],
            "risk_tier": score_data["tier"],
            "ai_explanation": f"MOCK Analysis: The file '{file.filename}' exhibits suspicious characteristics commonly associated with malware payloads.",
            "api_results": {"virustotal": {"positives": 8, "total": 70}},
            "heuristics": ["dangerous_permissions", "macro_detected"]
        }
    else:
        score_data = calculate_trust_score(api_flags=0, heuristic_flags=0, ai_confidence=5)
        return {
            "target": file.filename,
            "type": "FILE",
            "trust_score": score_data["score"],
            "risk_tier": score_data["tier"],
            "ai_explanation": "MOCK Analysis: The static analysis of this file reveals no obfuscation or known malicious signatures.",
            "api_results": {"virustotal": {"positives": 0, "total": 70}},
            "heuristics": []
        }

@router.post("/scan/text")
async def scan_text(request: TextScanRequest):
    if request.text in scan_cache:
        return scan_cache[request.text]
        
    try:
        # LIVE GEMINI CALL
        gemini_result = gemini_client.analyze_text(request.text)
        
        heuristics_len = len(gemini_result.get("heuristics", []))
        ai_confidence = gemini_result.get("scam_probability", 50)
        
        score_data = calculate_trust_score(api_flags=0, heuristic_flags=heuristics_len, ai_confidence=ai_confidence)
        
        response = {
             "target": "Text (Social Engineering)",
             "type": "TEXT",
             "trust_score": score_data["score"],
             "risk_tier": score_data["tier"],
             "ai_explanation": f"Live Gemini Analysis: {gemini_result.get('explanation', '')}",
             "api_results": {"gemini_flash_tokens": "used"},
             "heuristics": gemini_result.get("heuristics", [])
        }
        scan_cache[request.text] = response
        return response

    except ValueError:
        # Graceful Mock Fallback if API key missing
        await asyncio.sleep(1)
        text = request.text.lower()
        if "urgent" in text and "account" in text:
            score_data = calculate_trust_score(api_flags=0, heuristic_flags=3, ai_confidence=98)
            return {
                "target": "Text Input",
                "type": "TEXT",
                "trust_score": score_data["score"],
                "risk_tier": score_data["tier"],
                "ai_explanation": "MOCK Gemini Analysis: This message heavily utilizes social engineering tactics. It creates a false sense of urgency.",
                "api_results": {"error": "API Key missing, serving mock data"},
                "heuristics": ["urgency_detected", "suspicious_request"]
            }
        else:
            score_data = calculate_trust_score(api_flags=0, heuristic_flags=0, ai_confidence=2)
            return {
                "target": "Text Input",
                "type": "TEXT",
                "trust_score": 100,
                "risk_tier": "Safe",
                "ai_explanation": "MOCK Gemini Analysis: The text contains normal conversational language.",
                "api_results": {},
                "heuristics": []
            }


@router.post("/scan/media")
async def scan_media(file: UploadFile = File(...)):
    bytes_data = await file.read()
    mime_type = file.content_type
    
    try:
        # LIVE MULTIMODAL GEMINI CALL - returns rich Markdown report
        gemini_result = gemini_client.detect_deepfake(bytes_data, mime_type)
        
        authenticity_score = gemini_result.get("authenticity_score", 50)
        tier = gemini_result.get("tier", "Suspicious")
        report = gemini_result.get("report", "")
        
        return {
            "target": file.filename,
            "type": "DEEPFAKE_MEDIA",
            "trust_score": authenticity_score,
            "risk_tier": tier,
            "ai_explanation": report,   # Full Markdown report
            "media_report": report,     # Also as dedicated field for frontend
            "api_results": {"model_used": "gemini-1.5-flash-multimodal"},
            "heuristics": []
        }
    except ValueError:
        # MOCK FALLBACK for Deepfakes
        await asyncio.sleep(2)
        mock_report = """## Authenticity Score
**Authenticity Score: 15%**

## Detection Indicators
- **Facial geometry**: Asymmetrical facial features inconsistent with natural human variation
- **Lighting**: Inconsistent light-source direction across facial planes
- **Background coherence**: Background elements show blurring artifacts typical of GAN generation
- **Texture**: Overly smooth skin texture lacking natural pores and micro-details
- **Edge artifacts**: Subtle halo artifacts visible around hair boundary

## Conclusion
**Highly Suspicious / AI-Generated**
Multiple visual inconsistencies strongly suggest this image was generated by a diffusion model or GAN. The combination of asymmetric lighting, background blending artifacts, and overly synthetic skin texture are hallmarks of AI-generated media.

## Credibility Assessment
This image should **not** be trusted in a news or social media context without independent verification from the original source."""
        
        return {
            "target": file.filename,
            "type": "DEEPFAKE_MEDIA",
            "trust_score": 15,
            "risk_tier": "AI Generated",
            "ai_explanation": mock_report,
            "media_report": mock_report,
            "api_results": {"error": "API Key missing, serving mock data"},
            "heuristics": []
        }


@router.post("/scan/code")
async def scan_code(request: CodeScanRequest):
    code_text = request.code
    heuristics = []
    
    # 1. Semgrep-Lite Native Heuristics (Regex/String matching)
    import re
    if "eval(" in code_text or "exec(" in code_text:
        heuristics.append("unsafe_function_eval")
    if re.search(r"AKIA[0-9A-Z]{16}", code_text):
        heuristics.append("hardcoded_aws_key")
    if re.search(r"password\s*=\s*['\"][^'\"]+['\"]", code_text, re.IGNORECASE):
        heuristics.append("hardcoded_password")
    if "SELECT " in code_text.upper() and ("%s" in code_text or "{" in code_text or "+" in code_text):
        heuristics.append("potential_sql_injection")
    
    try:
        # LIVE GEMINI STATIC ANALYSIS
        gemini_result = gemini_client.analyze_code(code_text, heuristics)
        
        vulns = gemini_result.get("vulnerabilities", [])
        ai_confidence = gemini_result.get("ai_confidence", 50)
        
        # Calculate score based on highest severity
        high_severity = any(v.get("severity") in ["High", "Critical"] for v in vulns)
        med_severity = any(v.get("severity") == "Medium" for v in vulns)
        
        trust_score = 100
        tier = "Safe"
        if high_severity:
            trust_score = max(0, 100 - ai_confidence)
            tier = "High Risk"
        elif med_severity:
            trust_score = 50
            tier = "Suspicious"
        elif len(vulns) > 0:
            trust_score = 80
            tier = "Suspicious"
            
        return {
            "target": "Code Snippet",
            "type": "CODE",
            "trust_score": trust_score,
            "risk_tier": tier,
            "ai_explanation": f"Live Gemini Code Analysis: Detected {len(vulns)} vulnerabilities." if vulns else "Code appears clean and resilient.",
            "api_results": {"engine": "Gemini SAST + Semgrep-Lite"},
            "heuristics": heuristics,
            "vulnerabilities": vulns
        }
        
    except ValueError:
        # MOCK FALLBACK for Code Analysis
        await asyncio.sleep(1.5)
        is_bad = "eval(" in code_text or "password=" in code_text
        
        if is_bad:
            return {
                "target": "Code Snippet",
                "type": "CODE",
                "trust_score": 10,
                "risk_tier": "High Risk",
                "ai_explanation": "MOCK Gemini SAST: Multiple critical vulnerabilities identified.",
                "api_results": {"engine": "Mock Mode"},
                "heuristics": ["hardcoded_secrets", "unsafe_execution"],
                "vulnerabilities": [
                    {
                        "type": "Remote Code Execution (RCE)",
                        "severity": "Critical",
                        "line_number": "N/A",
                        "description": "Use of unsafe eval() or exec() functions allows arbitrary command execution.",
                        "exploit_scenario": "An attacker submitting malicious string payloads can hijack the server.",
                        "impact": "Complete system compromise.",
                        "secure_fix_explanation": "Remove eval/exec and use safe parsers like json.loads or ast.literal_eval.",
                        "original_code_snippet": "eval(user_input)",
                        "fixed_code_snippet": "json.loads(user_input)"
                    }
                ]
            }
        else:
            return {
                "target": "Code Snippet",
                "type": "CODE",
                "trust_score": 98,
                "risk_tier": "Safe",
                "ai_explanation": "MOCK Gemini SAST: No obvious vulnerabilities identified in static analysis.",
                "api_results": {},
                "heuristics": [],
                "vulnerabilities": []
            }

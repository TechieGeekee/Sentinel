import google.generativeai as genai
from core.config import GEMINI_API_KEY
import json

if GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here":
    genai.configure(api_key=GEMINI_API_KEY)
    # Using 1.5 flash for speed and cost efficiency
    model = genai.GenerativeModel('gemini-1.5-flash')
else:
    model = None

def analyze_text(text: str) -> dict:
    """Uses Gemini 1.5 Flash to analyze text for social engineering."""
    if not model:
        raise ValueError("No Gemini API key supplied.")
        
    prompt = f"""
    You are a cybersecurity expert analyzing physical text messages, emails, or social media DMs.
    Analyze the following text for social engineering, phishing, or scam attempts.
    
    Text: "{text}"
    
    Return ONLY a raw JSON object (without markdown code blocks like ```json) with the exact keys:
    "scam_probability": A number between 0 and 100 representing risk.
    "heuristics": A list of short string flags like "urgency_detected", "financial_threat", etc.
    "explanation": A 1-3 sentence plain English explanation suitable for a non-technical user.
    """
    
    try:
        response = model.generate_content(prompt)
        raw_text = response.text.strip()
        # Clean any markdown formatting if present
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:-3]
        elif raw_text.startswith("```"):
            raw_text = raw_text[3:-3]
        return json.loads(raw_text.strip())
    except Exception as e:
        print(f"Gemini Response Parsing Error: {e}")
        raise ValueError(f"Gemini API Error: {str(e)}")


def detect_deepfake(image_bytes: bytes, mime_type: str) -> dict:
    """Uses Gemini to produce a detailed Markdown forensic deepfake report."""
    if not model:
        raise ValueError("No Gemini API key supplied.")
        
    prompt = """
    Analyze this media file (image/video) for signs of AI generation, manipulation, or deepfake characteristics.
    Provide a detailed forensic report strictly in Markdown format with the following exact sections:

    ## Authenticity Score
    Give a score from 0 to 100%, where 100% = completely authentic real photo, 0% = confirmed AI-generated/deepfake.
    Format: **Authenticity Score: XX%**

    ## Detection Indicators
    List specific visual artifacts, inconsistencies, or anomalies you detected (or state "None detected" if the image appears authentic):
    - Facial geometry and symmetry analysis
    - Lighting and shadow consistency
    - Background coherence
    - Texture and skin rendering quality
    - Edge artifacts or unnatural blending
    - Metadata anomalies (if visible)

    ## Conclusion
    State one of: **Likely Authentic**, **Possibly Manipulated**, or **Highly Suspicious / AI-Generated**
    Follow with 2-3 sentences explaining your reasoning in plain English.

    ## Credibility Assessment
    Brief note on whether this image could be trusted in a news or social media context.

    Be precise and forensic. Do NOT add any content outside the specified Markdown sections.
    """
    
    image_parts = [
        {
            "mime_type": mime_type,
            "data": image_bytes
        }
    ]
    
    try:
        response = model.generate_content([prompt, image_parts[0]])
        report_text = response.text.strip()
        
        # Parse authenticity score from the markdown
        import re
        score_match = re.search(r'\*\*Authenticity Score:\s*(\d+)%\*\*', report_text)
        authenticity_score = int(score_match.group(1)) if score_match else 50
        
        # Determine tier from score
        if authenticity_score >= 75:
            tier = "Authentic"
        elif authenticity_score >= 40:
            tier = "Suspicious"
        else:
            tier = "AI Generated"
        
        return {
            "report": report_text,
            "authenticity_score": authenticity_score,
            "tier": tier
        }
    except Exception as e:
        raise ValueError(f"Gemini API Error: {str(e)}") 


def analyze_code(code: str, heuristics: list) -> dict:
    """Uses Gemini 1.5 Flash to perform static analysis and identify code vulnerabilities."""
    if not model:
        raise ValueError("No Gemini API key supplied.")
        
    prompt = f"""
    You are an elite application security engineer and static analysis (SAST) tool. 
    Analyze the following code snippet for vulnerabilities.
    
    The backend "Semgrep-Lite" engine has pre-flagged these heuristic risks for you to evaluate:
    {heuristics}
    
    Code to analyze:
    {code}
    
    Detect vulnerabilities such as hardcoded secrets, unsafe functions (eval/exec), injection risks, and bad validation.
    
    Return ONLY a raw JSON object (without markdown blocks like ```json) adhering exactly to this structure:
    {{
        "ai_confidence": 95,
        "vulnerabilities": [
            {{
                "type": "Short name of vulnerability (e.g. SQL Injection)",
                "severity": "Low" | "Medium" | "High" | "Critical",
                "line_number": "Line number where the flaw exists (e.g., '12')",
                "description": "Clear 1-sentence description",
                "exploit_scenario": "How an attacker could exploit this in the real world",
                "impact": "What happens if exploited",
                "secure_fix_explanation": "Step-by-step how to fix it properly",
                "original_code_snippet": "The vulnerable lines exactly as they appear",
                "fixed_code_snippet": "The recoded, secured lines"
            }}
        ]
    }}
    
    If the code is perfectly safe, return an empty array for "vulnerabilities" and a low ai_confidence (e.g. 5).
    """
    
    try:
         response = model.generate_content(prompt)
         raw_text = response.text.strip()
         if raw_text.startswith("```json"):
             raw_text = raw_text[7:-3]
         elif raw_text.startswith("```"):
             raw_text = raw_text[3:-3]
         return json.loads(raw_text.strip())
    except Exception as e:
         print(f"Gemini Code API Error: {e}")
         raise ValueError(f"Gemini API Error: {str(e)}")

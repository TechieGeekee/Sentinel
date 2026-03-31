import sys
sys.path.append('.')
from core.config import GEMINI_API_KEY
import google.generativeai as genai

print("Key:", GEMINI_API_KEY)
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-1.5-flash')

try:
    resp = model.generate_content("Hello, this is a test. Reply with 'OK'.")
    print(resp.text)
except Exception as e:
    print(f"ERROR OCCURRED:\n{type(e).__name__}: {str(e)}")

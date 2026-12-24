# 🛡️ Sentinel-Main (Sentinel-X 2.0)

## 📌 Project Name
**Sentinel-Main – AI-Powered Cybersecurity Command Center**

---

## ⚠️ Problem Statement
Modern cybersecurity teams face an overwhelming volume of threats, making it difficult for analysts to quickly identify vulnerabilities, verify manipulated media (like deepfakes), triage alerts, and react to live network attacks in real-time without constantly switching between multiple disjointed tools.

---

## 🚀 Project Description
**Sentinel-Main (Sentinel-X 2.0)** is an advanced **AI-driven cybersecurity command center** designed as a unified platform for modern security operations.

Built with a futuristic cyberpunk interface, it enables:
- 🔍 Real-time threat monitoring & visualization  
- 🌐 Active attack mapping  
- 🧪 Interactive attack simulation environment  
- 🤖 AI-powered vulnerability detection & analysis  
- 🧠 Intelligent SOC assistant chatbot  

This platform reduces analyst workload by consolidating tools into a single, intelligent dashboard.

---

## 🤖 Google AI Usage

### 🧰 Tools / Models Used
- **Google Gemini 1.5 Pro** (`@google/genai` API)

---

### ⚙️ How Google AI Was Used
Google Gemini 1.5 Pro acts as the **core intelligence engine** powering multiple AI modules:

- 💬 **Interactive Security Chatbot**  
  Acts as a virtual SOC analyst for querying logs, threats, and mitigation strategies.

- 🧬 **Deepfake & Media Authenticator**  
  Detects AI-generated or manipulated media using artifact and metadata analysis.

- 🔐 **Code Vulnerability Scanner (SAST)**  
  Identifies OWASP vulnerabilities and suggests secure code fixes.

- 🕵️ **Fact-Checker & Payload Analyzer**  
  Detects phishing, malicious payloads, and validates domain credibility.

---

## 📊 Proof of Google AI Usage
- Proof 1 (src/services/deepfakeService.ts | lines 21 through 63)
```bash
export async function verifyMedia(fileData: string, mimeType: string): Promise<string> {
  const ai = getAiClient();
  const model = 'gemini-2.0-flash';

  const prompt = `
    Analyze this media file (image/video/audio) for signs of AI generation, manipulation, or deepfake characteristics.
    Provide a detailed report in Markdown format including:

    ## Authenticity Score
    Give a score from 0 to 100%, where 100% = completely authentic real media, 0% = confirmed AI-generated/deepfake.
    Format the score exactly as: **Authenticity Score: XX%**

    ## Detection Indicators
    List specific visual/audio artifacts, inconsistencies, or anomalies detected. Be thorough and specific:
    - Facial geometry and symmetry analysis
    - Lighting and shadow consistency
    - Background coherence and depth
    - Texture and skin rendering quality
    - Edge artifacts or unnatural blending
    - Hair and fine detail rendering
    - Eye reflections and pupil consistency
    - If no anomalies: state clearly "No significant artifacts detected"

    ## Conclusion
    State exactly one of: **Likely Authentic**, **Possibly Manipulated**, or **Highly Suspicious / AI-Generated**
    Followed by 2-3 sentences explaining your forensic reasoning.

    ## Credibility Assessment
    Brief note on whether this media could be trusted in a news, legal, or social media context.

    Be precise and forensic. Base your assessment on objective visual evidence only.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        { inlineData: { data: fileData.split(',')[1], mimeType } }
      ]
    },
  });

```

- Proof 2
**The "Proof of Concept" UI Output:**\
Run the web app, navigate to the Deepfake Authentication tab (or Text/Misinformation tab), upload a sample, and run the deep scan. You will understand the entire working upon seeing the result.

---

## 🖼️ Screenshots

### 🔹 Dashboard Views
<img width="1918" height="973" alt="Screenshot 2026-03-31 195609" src="https://i.ibb.co/0RMtVNnQ/Screenshot-2026-03-31-195609.png" />

<img width="1919" height="980" alt="Screenshot 2026-03-31 164432" src="https://github.com/user-attachments/assets/2a2bcf94-a7a4-4915-9506-ddc1dd644590" />

<img width="1918" height="982" alt="Screenshot 2026-03-31 164413" src="https://github.com/user-attachments/assets/56214a24-7ded-40e5-b10d-65b1f1779772" />

<img width="1918" height="973" alt="Screenshot 2026-03-31 164138" src="https://github.com/user-attachments/assets/0a93ae15-0a39-475b-b800-41bcfb2839b6" />

<img width="1917" height="958" alt="Screenshot 2026-03-31 164055" src="https://github.com/user-attachments/assets/a57f3a37-a750-419a-bf83-52def256ebdd" />

<img width="1918" height="975" alt="Screenshot 2026-03-31 164037" src="https://github.com/user-attachments/assets/f60cbcd4-016c-4c24-a632-7395c76b425f" />

<img width="961" height="739" alt="Screenshot 2026-03-31 164502" src="https://github.com/user-attachments/assets/5e52593a-54b3-4169-b050-21852539136a" />

<img width="1915" height="969" alt="Screenshot 2026-03-31 164025" src="https://github.com/user-attachments/assets/34d6c321-9f15-4dd0-802e-9f0e0ac6fdca" />

<img width="1918" height="973" alt="Dashboard" src="https://github.com/user-attachments/assets/df453ac8-8563-470e-8f6a-d54dba824f8e" />

<img width="1918" height="973" alt="Analytics" src="https://github.com/user-attachments/assets/17ea1c56-2977-4bfd-90f3-9f3adac02830" />

<img width="1918" height="973" alt="Threat Map" src="https://github.com/user-attachments/assets/27c04474-28d8-4978-a601-3f8349677442" />

<img width="1918" height="973" alt="Simulation" src="https://github.com/user-attachments/assets/86241ac1-9920-43e5-aef9-db5838a22fe7" />



---

## 🎥 Demo Video

▶️ [Watch Demo](https://vimeo.com/1178880305?share=copy&fl=sv&fe=ci)
▶️ [Watch Demo](https://drive.google.com/file/d/1NTVarD1SBIdHQ-LzcFHOJxurWkkrC3jJ/view?usp=sharing)

---

## ⚙️ Installation Steps

```bash
# Clone the repository
git clone <your-repo-link>

# Navigate to project folder
cd sentinel-main

# Create your settings file, then add your own API keys to it
cp .env.example .env
```

## PUBLIC PREVIEW LINK 
https://sentinel-1044578337343.europe-west1.run.app

Please use the following credentials to login!

Username: admin

Password: admin

An all-in-one intelligent cybersecurity dashboard that integrates advanced tools like AI Deep Scanner, deepfake authentication, and vulnerability analysis into a single unified platform. Designed for real-time analysis and smart insights, it provides a seamless and powerful interface to detect, analyze, and understand digital threats efficiently.


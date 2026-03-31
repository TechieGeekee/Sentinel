/**
 * Deepfake & Media Authenticity Service
 * Migrated from: /image video deep fake checker/src/services/gemini.ts
 * Calls Gemini directly from the browser using @google/genai JS SDK
 * for high-accuracy deepfake detection.
 */

import { GoogleGenAI } from '@google/genai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Lazy instantiation function to prevent React from crashing (white screen) on production boot
// if the .env variable is missing or blank during deployment.
function getAiClient() {
  if (!API_KEY) {
    throw new Error('VITE_GEMINI_API_KEY is missing. Please configure your environment variables in Google Cloud.');
  }
  return new GoogleGenAI({ apiKey: API_KEY });
}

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

  return response.text ?? 'No analysis returned.';
}

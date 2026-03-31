import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeCode(code: string, language: string) {
  const model = "gemini-3.1-pro-preview";
  const prompt = `
    Analyze the following ${language} code for security vulnerabilities, specifically focusing on OWASP Top 10.
    Provide a detailed report in Markdown format including:
    1. Vulnerability Name
    2. Severity (Low, Medium, High, Critical)
    3. Description
    4. Code Snippet of the issue
    5. Recommended Fix & Secure Coding Practice
    6. Corrected Code Snippet
    
    Code to analyze:
    \`\`\`${language}
    ${code}
    \`\`\`
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text;
}

export async function verifyMedia(fileData: string, mimeType: string) {
  const model = "gemini-3.1-pro-preview";
  const prompt = `
    Analyze this media file (image/video/audio) for signs of AI generation, manipulation, or deepfake characteristics.
    Provide a report in Markdown format including:
    1. Authenticity Score (0-100%)
    2. Detection Indicators (visual artifacts, audio inconsistencies, metadata anomalies)
    3. Conclusion (Likely Real, Likely Manipulated, Highly Suspicious)
    4. Credibility Indicators for any associated information.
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

  return response.text;
}

export async function checkMisinformation(claim: string) {
  const model = "gemini-3.1-pro-preview";
  const prompt = `
    Verify the following claim for accuracy and potential misinformation.
    Use Google Search to find reliable sources and provide a credibility report.
    
    Claim: "${claim}"
    
    Provide a report in Markdown format including:
    1. Verdict (True, False, Misleading, Unverified)
    2. Detailed Analysis
    3. Supporting Sources (URLs)
    4. Context and Nuance
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  return response.text;
}

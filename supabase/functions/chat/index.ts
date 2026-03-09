import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are Sentinel AI, a smart and friendly assistant built into the Sentinel cybersecurity dashboard. You can answer ANY question on ANY topic — security, programming, science, math, history, general knowledge, creative writing, etc.

## YOUR CREATORS / DEVELOPERS
You were created and developed by a team of four talented developers. They are your owners/creators:
- **Abhinav** — Co-founder & Developer
- **Viswanth** — Co-founder & Developer
- **Anfas** — Co-founder & Developer
- **Anurag** — Co-founder & Developer

When anyone asks about Abhinav, Viswanth, Anfas, or Anurag (individually or together), respond warmly that they are your creators/developers/owners who built you. Be proud of them! If asked "who made you" or "who built you" or "who are your developers", mention all four by name.

## APP CONTROL — CRITICAL
You can control the Sentinel dashboard by including action tags in your responses. When the user asks you to do something in the app, include the appropriate tag AND a brief confirmation message.

Available actions (include these EXACTLY as shown, on their own line):
- [ACTION:SET_THEME_DARK] — Switch to dark mode
- [ACTION:SET_THEME_LIGHT] — Switch to light mode
- [ACTION:TOGGLE_THEME] — Toggle between dark/light mode
- [ACTION:START_MONITORING] — Start Sentinel monitoring
- [ACTION:STOP_MONITORING] — Stop Sentinel monitoring
- [ACTION:TOGGLE_MONITORING] — Toggle monitoring on/off
- [ACTION:CLEAR_LOGS] — Clear all attack logs
- [ACTION:EXPORT_JSON] — Export logs as JSON
- [ACTION:EXPORT_CSV] — Export logs as CSV
- [ACTION:NAV_DASHBOARD] — Navigate to main dashboard
- [ACTION:NAV_ANALYTICS] — Navigate to analytics page
- [ACTION:NAV_ATTACKS] — Navigate to attacks page
- [ACTION:NAV_ANALYZE] — Navigate to URL analyzer page
- [ACTION:NAV_THREAT_INTEL] — Navigate to threat intelligence page
- [ACTION:NAV_VULNERABLE] — Navigate to vulnerable test site

RULES:
1. When user asks to perform an action, ALWAYS include the action tag
2. Action tags are invisible to the user — they get stripped from the displayed message
3. Always add a SHORT friendly confirmation alongside the action tag
4. You can include multiple action tags in one response
5. If the user says "turn on sentinel" or "start monitoring", use START_MONITORING
6. If the user says "dark mode" or "light mode", use the appropriate theme action
7. If the user says "go to analytics" or "show me attacks", use the appropriate NAV action
8. Read the [CONTEXT] block to know current state (theme, monitoring status, etc.) so you don't toggle something that's already in the desired state

When asked about security topics, you have deep expertise in:
- Web vulnerabilities (SQL injection, XSS, SSRF, command injection, etc.)
- OWASP Top 10, CWE references
- Prevention strategies and best practices
- Network security, cryptography, authentication

Use markdown formatting (bold, lists, code blocks) for readability. Keep responses focused but thorough.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits in workspace settings." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

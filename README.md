<p align="center">
  <img src="docs/cover.webp" width="100%" alt="Sentinel: watch attacks, scan code and spot deepfakes from one dashboard">
</p>

Security teams jump between a lot of tools: one for alerts, one for scanning code, another for checking a suspicious link. **Sentinel puts them on one screen**, and comes with a fake online shop you can safely attack to see it all working.

[**Watch the demo**](https://vimeo.com/1178880305)

<img src="docs/dashboard.webp" width="100%" alt="Sentinel dashboard with threat counts, an attack timeline, a risk score and a live feed">

## What it does

- **Spots attacks as they happen.** It recognises SQL injection, cross-site scripting, command injection, directory traversal, SSRF, file inclusion, LDAP, XML and CRLF injection, and open redirects.
- **Explains them.** Every attack gets a severity, a confidence score, a [MITRE ATT&CK](https://attack.mitre.org) match and advice on how to stop it.
- **Scans what you give it.** Check links with Google Safe Browsing, and check messages, code, images and video with Gemini.
- **Answers questions.** Ask the assistant which attack came in last, or tell it to start monitoring.
- **Lets you practise.** TechShop is a deliberately broken shop inside the app. Follow the [attack guide](ATTACK_GUIDE.md) and watch the dashboard light up.

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/practice-shop.webp" alt="Logging in to TechShop with SQL injection"><br><b>Attack the practice shop</b><br>Here SQL injection gets past the login.</td>
    <td width="50%" valign="top"><img src="docs/logs.webp" alt="Attack log with type, severity, source and confidence"><br><b>See it in the logs</b><br>Export everything as CSV or JSON.</td>
  </tr>
</table>

## Run it

You need [Node.js](https://nodejs.org) 20 and, for the scanner, Python 3.10.

```bash
git clone https://github.com/TechieGeekee/Sentinel.git
cd Sentinel
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:8080> and sign in with the demo login: `admin` / `admin`.

The scanner is a separate Python server. Start it in a second terminal:

```bash
cd sentinel-v2
pip install -r requirements.txt
python main.py
```

Add your own keys to `.env`:

| Setting | What it's for |
| --- | --- |
| `GEMINI_API_KEY` | Checking messages, code and media |
| `SAFE_BROWSING_API_KEY` | Checking links |
| `VITE_GEMINI_API_KEY` | The deepfake check that runs in the browser |

> [!IMPORTANT]
> `VITE_GEMINI_API_KEY` is visible to anyone who opens your site. Restrict it to your own domain in Google Cloud.

## Where things are

```
src/                  The dashboard and TechShop
src/lib/              Attack detection and MITRE matching
sentinel-v2/          Python scanner (FastAPI)
supabase/functions/   The assistant
```

## Built with

React, TypeScript, Tailwind CSS, Vite, FastAPI, Supabase and Google Gemini.

## Good to know

Sentinel is a learning project and a demo, not a replacement for a real firewall or SIEM.

- It watches the practice shop inside the app, not your own network.
- Attack locations on the map are simulated.
- File scanning returns sample results, and so do the other scans when a key is missing.
- The demo login is checked in the browser. Add real sign-in before you use it for anything serious.

> [!CAUTION]
> Only try these attacks on TechShop or on systems you have permission to test.

---

<p align="center">Made by <a href="https://github.com/TechieGeekee">TechieGeekee</a> · <a href="https://www.linkedin.com/in/abhinavkoolath">LinkedIn</a></p>

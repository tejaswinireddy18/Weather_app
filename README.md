# 🌤️ WeatherLens — Full-Stack Weather App

A production-ready weather forecast application built with **React + Vite** (frontend) and **Cloudflare Workers** (backend proxy). The OpenWeather API key is securely stored in Cloudflare secrets and never exposed to the browser.

---

## 🏗️ Project Structure

```
weather-app/
├── frontend/               ← React + Vite app
│   ├── src/
│   │   ├── components/     ← UI components
│   │   ├── hooks/          ← Custom React hooks
│   │   ├── services/       ← API call layer
│   │   ├── utils/          ← Helper functions
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── worker/                 ← Cloudflare Worker backend proxy
│   ├── src/
│   │   └── index.js
│   ├── .dev.vars.example
│   ├── package.json
│   └── wrangler.toml
│
├── .gitignore
└── README.md
```

---

## ✨ Features

- 🔍 Search any city worldwide
- 🌡️ Current temperature, feels-like, humidity, wind, pressure, visibility
- 📅 5-day weather forecast cards
- 📈 24-hour temperature + humidity trend chart (Recharts)
- 🌙 Dark / ☀️ Light theme toggle (persisted in localStorage)
- ⏳ Loading spinner
- ❌ Graceful error handling for invalid cities
- 🔒 API key never exposed to the frontend

---

## 📋 Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | Comes with Node |
| Wrangler CLI | 3+ | `npm install -g wrangler` |
| Cloudflare account | Free | https://dash.cloudflare.com/sign-up |
| OpenWeather account | Free | https://openweathermap.org/api |

---

## 🚀 Quick Start (Local Development)

### 1. Clone & Install

```bash
# Clone the repo
git clone <your-repo-url>
cd weather-app

# Install frontend dependencies
cd frontend
npm install

# Install worker dependencies
cd ../worker
npm install
```

### 2. Get your OpenWeather API Key

1. Sign up at https://openweathermap.org/api
2. Go to **API Keys** tab → copy your key
3. It may take up to 2 hours to activate on a new account

### 3. Configure the Worker (local secrets)

```bash
# In the worker/ directory
cd worker

# Copy the example file
cp .dev.vars.example .dev.vars

# Edit .dev.vars and paste your key:
# OPENWEATHER_API_KEY=your_actual_key_here
```

### 4. Configure the Frontend

```bash
# In the frontend/ directory
cd frontend

# The .env file already points to localhost:8787 (the local worker)
# No changes needed for local dev — just verify:
cat .env
# VITE_API_URL=http://localhost:8787
```

### 5. Run Both Services

Open **two terminal tabs**:

**Terminal 1 — Start the Worker:**
```bash
cd weather-app/worker
npm run dev
# Worker running at http://localhost:8787
```

**Terminal 2 — Start the Frontend:**
```bash
cd weather-app/frontend
npm run dev
# Frontend at http://localhost:5173
```

Open http://localhost:5173 in your browser. 🎉

---

## ☁️ Deployment

### Step 1: Deploy the Cloudflare Worker

```bash
# Log in to Cloudflare (one-time)
npx wrangler login

cd weather-app/worker

# Store the API key as a Cloudflare secret (secure — not in code)
npx wrangler secret put OPENWEATHER_API_KEY
# Paste your API key when prompted

# Deploy the worker
npm run deploy
# → Deployed to: https://weather-worker.<your-subdomain>.workers.dev
```

Copy the deployed worker URL — you'll need it next.

---

### Step 2: Deploy the Frontend to Cloudflare Pages

**Option A — Cloudflare Pages Dashboard (Recommended for beginners)**

1. Push your code to GitHub
2. Go to https://dash.cloudflare.com → **Workers & Pages** → **Create application** → **Pages**
3. Connect your GitHub repository
4. Set build settings:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `frontend`
5. Add environment variable:
   - `VITE_API_URL` = `https://weather-worker.<your-subdomain>.workers.dev`
6. Click **Save and Deploy**

**Option B — Wrangler CLI**

```bash
cd weather-app/frontend

# Build the frontend
npm run build

# Deploy to Cloudflare Pages
npx wrangler pages deploy dist --project-name=weather-app
```

Set `VITE_API_URL` in **Pages → Settings → Environment Variables** after first deploy.

---

## 🔑 Environment Variables Reference

### Frontend (`frontend/.env`)

| Variable | Local Value | Production Value |
|----------|-------------|-----------------|
| `VITE_API_URL` | `http://localhost:8787` | `https://weather-worker.<subdomain>.workers.dev` |

### Worker (`worker/.dev.vars` — local only)

| Variable | Description |
|----------|-------------|
| `OPENWEATHER_API_KEY` | Your OpenWeather API key (stored as Cloudflare secret in production) |

> ⚠️ **Never commit `.env` or `.dev.vars` to version control.**

---

## 🔌 Worker API Reference

All endpoints are proxied through the Cloudflare Worker.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/weather?city=London` | Current weather |
| GET | `/forecast?city=London` | 5-day forecast |

**Example response** (`/weather?city=London`):
```json
{
  "id": 2643743,
  "name": "London",
  "sys": { "country": "GB", "sunrise": 1699330000, "sunset": 1699366000 },
  "weather": [{ "id": 800, "main": "Clear", "description": "clear sky", "icon": "01d" }],
  "main": { "temp": 285.15, "feels_like": 283.5, "humidity": 72, "pressure": 1015 },
  "wind": { "speed": 4.1, "deg": 240 },
  "visibility": 10000
}
```

---

## 📦 Dependencies

### Frontend
| Package | Purpose |
|---------|---------|
| `react` + `react-dom` | UI framework |
| `recharts` | Temperature/humidity charts |
| `vite` + `@vitejs/plugin-react` | Build tool & dev server |

### Worker
| Package | Purpose |
|---------|---------|
| `wrangler` | Cloudflare Workers CLI |

---

## 🛠️ Useful Commands

```bash
# ── FRONTEND ──
cd frontend
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Build for production → dist/
npm run preview      # Preview production build locally

# ── WORKER ──
cd worker
npm install          # Install Wrangler
npm run dev          # Start local worker (http://localhost:8787)
npm run deploy       # Deploy to Cloudflare Workers
npm run tail         # Stream live logs from deployed worker

# ── WRANGLER ──
npx wrangler login                        # Authenticate
npx wrangler secret put OPENWEATHER_API_KEY  # Set production secret
npx wrangler secret list                  # List secrets
npx wrangler pages list                   # List Pages projects
```

---

## 🐛 Troubleshooting

**"City not found" error**
- Check spelling (e.g., "New York" not "NewYork")
- Try adding country code: "London,GB"

**CORS errors in browser**
- Make sure the worker is running (`wrangler dev`)
- Check `VITE_API_URL` matches the worker address exactly

**API key not working**
- New OpenWeather keys take up to 2 hours to activate
- Verify you copied the full key in `.dev.vars`

**Worker not found after deploy**
- Run `wrangler secret put OPENWEATHER_API_KEY` before deploying
- Check `wrangler.toml` has the correct `name`

---

## 📄 License

MIT — free to use and modify.

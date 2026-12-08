# Render + Vercel production checklist

## Why Google stays on “Checking sign-in options…”

The Vercel app calls **`VITE_API_URL`/api/auth/google/status** on Render. If Render is down, wrong URL, or env vars are missing, the Google button stays disabled.

## 1. Render (API)

1. [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint** → connect repo `Budget-Wow-Smart-AI` (uses `render.yaml`), **or** open existing **Web Service**.
2. Service name should match your public URL: **`budget-wow-smart-ai`** → `https://budget-wow-smart-ai.onrender.com`
3. **Environment** (required):

| Variable | Example |
|----------|---------|
| `MONGODB_URI` | `mongodb+srv://user:PASS%40%23%24@cluster.mongodb.net/budjet_wow?...` (URL-encode `@#$\` in password) |
| `JWT_SECRET` | long random string |
| `GOOGLE_CLIENT_ID` | `….apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-…` |
| `CLIENT_URL` | `https://budget-wow-smart-ai.vercel.app` |
| `API_URL` | `https://budget-wow-smart-ai.onrender.com` |
| `NODE_ENV` | `production` |

4. **Manual Deploy** → Deploy latest commit from `main`.
5. Wait until **Logs** show: `Server running on port` and `MongoDB Atlas connected`.
6. Open: `https://budget-wow-smart-ai.onrender.com/api/health` → should return JSON with `"database": "connected"` (HTTP 200).

## 2. Vercel (frontend)

1. Project **budget-wow-smart-ai** → **Settings** → **Environment Variables**
2. Add: `VITE_API_URL` = `https://budget-wow-smart-ai.onrender.com/api`
3. **Redeploy** production.

## 3. Google Cloud

Redirect URI (production):

`https://budget-wow-smart-ai.onrender.com/api/auth/google/callback`

Authorized JavaScript origin:

`https://budget-wow-smart-ai.vercel.app`

## 4. Verify

- https://budget-wow-smart-ai.vercel.app/auth — Google button enables after Render wakes (up to ~1 minute on free tier).
- Sign up with Google → lands on `/dashboard`.
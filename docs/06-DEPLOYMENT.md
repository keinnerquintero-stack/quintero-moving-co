# 06 Deployment (Render + MongoDB Atlas)

**Last updated:** 2026-12-17

One Render web service runs Express, which serves both the API (`/api/...`) and the built React app. The data lives in a free MongoDB Atlas cluster. `render.yaml` in the repo root holds the Render settings, so Render fills most of them in for you.

## 1. MongoDB Atlas (database)
1. Sign in at https://cloud.mongodb.com and create a **free (M0) cluster**. Any nearby AWS region is fine.
2. **Database Access** → Add New Database User → username `quintero-app`, a generated password (copy it somewhere safe), role **Read and write to any database**.
3. **Network Access** → Add IP Address → **Allow access from anywhere** (`0.0.0.0/0`). Render's free plan has no fixed IP, so this is required; the database password protects it.
4. **Connect** → Drivers → copy the connection string. Insert your password and add the database name `movers` before the `?`:
   `mongodb+srv://quintero-app:<password>@<cluster>.mongodb.net/movers?retryWrites=true&w=majority`

## 2. Render (web app)
1. Sign in at https://render.com with GitHub and allow access to `quintero-moving-co`.
2. **New** → **Blueprint** → pick the repo. Render reads `render.yaml` and asks for three values:
   - `MONGO_URI`: the Atlas string from step 1.4
   - `ADMIN_EMAIL`: the admin login for the live site
   - `ADMIN_PASSWORD`: a strong password, 12+ characters, not the one used locally
3. Click **Apply**. The first build takes a few minutes. When it shows **Live**, open the `https://quintero-moving-co.onrender.com` link (Render may add a suffix).

What `render.yaml` sets for you: Node 22, `NODE_ENV=production`, `TRUST_PROXY=1` (secure cookies behind Render's proxy), `CLIENT_DIST=../client/dist`, a random `SESSION_SECRET`, health check `/api/health`, and `SEED_ON_START=1`, which loads the 50 states + DC, the 7 services, the admin and the demo customer on every start. The seed never duplicates data, so running it on every start is safe.

## 3. Check the live site
- `/api/health` returns `{"status":"ok","db":"up"}`
- Request a quote as a guest, sign in as admin, send a quote, accept it from the status page, confirm the booking.
- Resize to phone width.

## Notes
- The free plan sleeps after 15 minutes idle; the first visit after that takes about a minute.
- Changing `ADMIN_PASSWORD` in Render and redeploying resets the admin password.
- Every push to `main` redeploys automatically.
- If deployment is not possible, the README's "Run it locally" steps run the same app on any computer.

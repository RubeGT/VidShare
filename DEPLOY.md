# Deploy VidShare to a Custom Domain

## Option 1: Render (Recommended – easiest)

### 1. Push your code to GitHub

```bash
cd C:\Users\teasl\vidshare
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vidshare.git
git push -u origin main
```

Create a new repo on [github.com](https://github.com/new) first if needed.

### 2. Deploy on Render

1. Go to [render.com](https://render.com) and sign up (free).
2. Click **New** → **Web Service**.
3. Connect your GitHub account and select the `vidshare` repo.
4. Render will auto-detect the Node.js app from `render.yaml`.
5. Click **Create Web Service**.
6. Wait for the build to finish (2–3 minutes).
7. Your app will be at `https://vidshare-xxxx.onrender.com`.

### 3. Add your custom domain

1. In your Render service dashboard, go to **Settings**.
2. Under **Custom Domains**, click **Add Custom Domain**.
3. Enter your domain (e.g. `videos.yourdomain.com`).
4. Add the CNAME record Render shows you at your DNS provider:

   | Type | Name   | Value                          |
   |------|--------|--------------------------------|
   | CNAME| videos | `vidshare-xxxx.onrender.com`   |

5. Wait for DNS to propagate (a few minutes to an hour).

---

## Option 2: Railway

### 1. Push to GitHub (same as above)

### 2. Deploy on Railway

1. Go to [railway.app](https://railway.app) and sign up.
2. **New Project** → **Deploy from GitHub repo**.
3. Select your `vidshare` repo.
4. Railway detects the Node app. Click **Deploy**.
5. When deployed, click the service → **Settings** → **Generate Domain**.
6. Your app will be at `https://vidshare-production-xxxx.up.railway.app`.

### 3. Add your custom domain

1. In your Railway project, open **Settings**.
2. Under **Domains**, click **Custom Domain**.
3. Enter your domain.
4. Add the CNAME record Railway shows at your DNS provider.

---

## Important: Storage

Render and Railway use **ephemeral disk** on the free tier. That means:

- Uploaded videos and the database are **lost when the app restarts** (e.g. after inactivity or redeploys).

To keep data across restarts, you need **persistent storage**:

- **Render**: Add a **Persistent Disk** in the dashboard (available on paid plans).
- **Railway**: Add a **Volume** and mount it to `/app/data` and `/app/uploads`.

For long-term use, consider migrating to cloud storage (e.g. S3, Cloudflare R2) for videos and a managed database. For testing or light use, the basic deploy is fine.

---

## Quick checklist

- [ ] Code pushed to GitHub
- [ ] App deployed on Render or Railway
- [ ] App loads in browser
- [ ] Custom domain added in dashboard
- [ ] CNAME record added at DNS provider
- [ ] HTTPS works (Render/Railway handle this for you)

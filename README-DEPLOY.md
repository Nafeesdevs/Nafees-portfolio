# Nafees Portfolio — Cloudinary + Vercel + Render

Full React/Vite frontend and Node/Express/Mongoose backend. The existing admin UI, REST endpoints, seeding, and contact flow are preserved. Admin uploads now go to Cloudinary, and Cloudinary HTTPS URLs are saved by the existing MongoDB CRUD handlers.

## Requirements
- Node.js **20 or later** (uses built-in `fetch`, `FormData`, `Blob`, `AbortSignal.timeout`)
- MongoDB running locally or MongoDB Atlas
- Cloudinary account with Cloud name, API key and API secret

## Local setup
1. `cd server` then `npm ci`
2. Copy `server/.env.example` to `server/.env`, fill in credentials. `server/.env` is intentionally **not included** in the ZIP to protect secrets.
3. `npm start` from the server directory (port 5000). The MongoDB connection details appear in the logs.
4. In a second terminal: `cd client`, `npm ci`, `npm run dev`. Local Vite proxies `/api` and legacy `/uploads` to port 5000.
5. Log into `/admin-side`, upload new media. The JSON response remains `{ "urls": ["https://res.cloudinary.com/..."] }`.

## Render backend deployment
Create a Node Web Service connected to this repository:
- Root directory: `server`
- Build: `npm ci`
- Start: `npm start`
- Environment: `NODE_ENV=production`, `MONGO_URI` (Atlas connection URI), `JWT_SECRET` (strong random string), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_URL=https://YOUR-PROJECT.vercel.app`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Set optional email env vars if needed.
- Do not put `.env` or Cloudinary secrets in Git/Vercel. For atlas, configure network access and credentials.

## Vercel frontend deployment
- Root directory: `client`
- Framework preset: Vite
- Build command: `npm run build`
- Output: `dist`
- Environment: `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com` (your actual Render URL; do not add `/api`).
- `client/vercel.json` supports SPA deep links. Redeploy after setting the env var.
- In Render, add the real frontend URL to `CLIENT_URL` (comma-separated for multiple allowed domains).

## Media behavior
- New admin uploads: signed server-side Cloudinary Upload API; no Cloudinary SDK dependency or npm install required. The server sends credentials only to Cloudinary and returns HTTPS URLs.
- Public React image display already supports `https://` URLs.
- Existing assets in `client/public/seed` are bundled in the frontend.
- Old MongoDB references starting `/uploads/` are **not automatically migrated**; keep the old media available until you reupload/update those URLs. Local `server/uploads` remains served for compatibility but is not persistent on free Render.
- Allowed new upload types: JPG, PNG, WEBP, GIF, AVIF, MP4, WEBM, MOV, PDF. Limit: 10 files/request, 15 MB/file.
- Admin route remains bearer-token protected; the API response remains `{ urls: [...] }`.

## Verification
- `node --check server/src/routes/api.js` and `node --check server/src/index.js`
- `cd client && npm ci && npm run build`
- Live Cloudinary uploads require **your** real account credentials and a network connection and must be tested after deployment.

## Security notes
The previous archive contained a server `.env`; it was removed from this ZIP. Rotate credentials if that original archive was ever shared publicly. On a new database, seeding creates an admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; always use a strong password. Uploaded MIME types are filtered using provided metadata, not a full binary malware scanner. Contact forms should use rate limiting and spam protection before heavy public traffic.

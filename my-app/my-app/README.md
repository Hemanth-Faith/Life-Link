LifeLink — Project Overview

**Project**
- Small blood-donor registry web app split into frontend and backend.

**Technologies**
- Frontend: React (v19.x), Vite (v7.x), plain JavaScript + inline CSS.
- Backend: Node.js + Express, Mongoose (MongoDB ODM), CORS, dotenv.
- Storage: LocalStorage (browser) used for offline/demo persistence; optional MongoDB when backend configured.

**Where the main files live**
- Frontend entry: [frontend/src/blood-donor-registry.jsx](frontend/src/blood-donor-registry.jsx)
Explanation: expanding README with full project details, file layout, API, schema, setup, security, and troubleshooting.

# LifeLink — Project Overview

This repository contains a lightweight blood-donor registry web app split into a frontend (React + Vite) and a backend (Express + MongoDB). The project is intended as a starting point for building a small MERN-style app with localStorage fallbacks for demo/offline use.

## Quick summary

- Frontend: React (v19.x) with Vite (v7.x). Single-file app located in `frontend/src/blood-donor-registry.jsx`.
- Backend: Node.js + Express using Mongoose for MongoDB interaction. Server lives in `backend/`.
- Local persistence: Browser `localStorage` (keys: `bdr2_donors`, `bdr2_user`, `bdr2_theme`). When backend is configured, the app will use `/api/donors` endpoints instead.

## Project layout

Top-level (important files/folders):

- `frontend/` — Vite + React frontend
  - `frontend/src/blood-donor-registry.jsx` — main app UI (single-file app)
  - `frontend/package.json` — frontend scripts and dependencies
  - `frontend/vite.config.js` — Vite config (add proxy here if desired)

- `backend/` — Express API
  - `backend/index.js` — Express app entry
  - `backend/routes/donors.js` — API routes for donors (GET/POST/PUT/DELETE)
  - `backend/models/Donor.js` — Mongoose schema for the donor document
  - `backend/.env.example` — example environment variables

## Run locally (development)

1. Start the frontend in one terminal:

```bash
cd frontend
npm install
npm run dev
```

2. (Optional) Start the backend in another terminal (to enable API persistence):

```bash
cd backend
npm install
npm run dev
```

Notes:

- The frontend uses relative fetch calls to `/api/donors`. In development you can either:
  - Run the backend on the same host/port (or configure a reverse proxy), or
  - Add a Vite proxy in `frontend/vite.config.js` to forward `/api` to your backend port (example below).

Vite proxy example (add to `vite.config.js`):

```js
server: {
  proxy: {
    '/api': 'http://localhost:4000' // backend dev server
  }
}
```

## Environment & database

- The backend reads `MONGODB_URI` from environment variables. See `backend/.env.example` for the expected variables.
- If `MONGODB_URI` is not provided or the backend is not running, the app will fall back to using browser `localStorage`.

## API (available endpoints)

The backend exposes a simple donors REST API in `backend/routes/donors.js`:

- GET /api/donors — list donors
- POST /api/donors — create donor (expects JSON body)
- GET /api/donors/:id — get single donor
- PUT /api/donors/:id — update donor
- DELETE /api/donors/:id — delete donor

Example: create a donor (JSON body):

```json
{
  "name": "Jane Doe",
  "bloodGroup": "A+",
  "phone": "9810011223",
  "city": "Delhi",
  "pincode": "110001",
  "available": true,
  "password": "secret" // note: plaintext in demo — see security notes
}
```

## Donor data model (fields)

The donor object in the app contains the following fields (frontend/backed mapping):

- `id` (string) — unique id (local uid or MongoDB _id)
- `name` (string)
- `bloodGroup` (string) — one of: A+, A-, B+, B-, AB+, AB-, O+, O-
- `phone` (string)
- `city` (string)
- `pincode` (string)
- `available` (boolean)
- `password` (string) — demo only; DO NOT use plaintext in production
- `createdAt` (timestamp)

## Why you were still seeing demo/dummy data

The app prefers persisted data (browser `localStorage` or a platform `window.storage`) over the bundled `SEEDS` constant. When you previously ran the app, sample donors were saved in `localStorage`. I removed the hardcoded `SEEDS` array from the source, but any existing stored data remains until you clear it.

To clear saved demo data from the browser console, run:

```js
localStorage.removeItem('bdr2_donors');
localStorage.removeItem('bdr2_user');
localStorage.removeItem('bdr2_theme');
location.reload();
```

If your host exposes `window.storage` (some environments), use:

```js
if (window.storage && typeof window.storage.delete === 'function'){
  await window.storage.delete('bdr2_donors');
  await window.storage.delete('bdr2_user');
  await window.storage.delete('bdr2_theme');
}
location.reload();
```

Or use DevTools → Application → Local Storage to remove the keys.

## Quick dev helpers you can add

- Add a UI button that clears `bdr2_donors` and `bdr2_user` and reloads the page (useful for demos).
- Add a Vite proxy so the frontend can call `/api/*` without changing fetch URLs.

Snippet to implement a Reset button in the UI (frontend):

```jsx
function resetDemoData(){
  localStorage.removeItem('bdr2_donors');
  localStorage.removeItem('bdr2_user');
  localStorage.removeItem('bdr2_theme');
  location.reload();
}

// Example usage inside a footer or nav
<button onClick={resetDemoData}>Reset demo data</button>
```

## Security & production notes

- Passwords are stored in plaintext in the demo — this is unsafe. For production:
  - Add `bcrypt` on the backend to hash passwords before saving.
  - Remove password storage from client-side localStorage.
  - Implement server-side authentication with secure session tokens or JWTs.
- Validate and sanitize all inputs on the server.
- Configure CORS appropriately (only allow trusted origins).

## Deploying (brief)

- Build the frontend:

```bash
cd frontend
npm run build
```

- Serve the build files from a static host (Netlify, Vercel, static S3) or serve them via Express `static` middleware and host the backend on the same domain.

- If hosting backend and frontend together, make sure API endpoints are reachable and secure.

## Troubleshooting

- If donor counts or donor list still shows data after editing the source, clear browser storage (see above).
- If `fetch('/api/donors')` returns network errors in dev, either run the backend or add a Vite proxy pointing to the backend port.
- If the app shows CORS errors, ensure the backend `CORS` configuration includes your frontend origin during dev.

## Tests & linting

- This project currently has no test suite. Recommended additions:
  - Unit tests for backend API endpoints (e.g., using Jest + supertest).
  - Linting (ESLint + Prettier) for consistent styling.

## Contributing

- Make changes in the `frontend/` or `backend/` folders and open a PR. Keep changes small and focused.

## License

- This workspace does not currently include a license file. Add one (e.g., MIT) if you plan to publish this project.

---
Generated on 2026-02-16

# AI-Powered Restaurant Recommendation Frontend

React + Vite + TypeScript web interface for collecting dining preferences and displaying grounded restaurant recommendations from the Node.js backend API.

---

## Prerequisites

- **Node.js 20+** (Node 24 LTS recommended)
- Running instance of the [Restatuarents-Recomandation-Backend](../Restatuarents-Recomandation-Backend/README.md) API

---

## Local Setup

1. **Install dependencies:**
   ```sh
   npm install
   ```

2. **Configure environment (optional for local dev):**
   ```sh
   cp .env.example .env
   ```
   ```env
   # Browser-safe public URL of the backend API (no secrets belong here)
   VITE_API_BASE_URL=http://localhost:3000
   ```
   *(In local dev, Vite proxies `/api` and `/health` to `http://localhost:3000` automatically.)*

3. **Start dev server:**
   ```sh
   npm run dev
   ```
   Open `http://localhost:5173`.

---

## Scripts & Quality Checks

```sh
npm run lint
npm run typecheck
npm run build
npm audit --audit-level=high
```

CI workflow: [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs lint, typecheck, production build, and dependency audit on PRs/pushes.

---

## Deploying to Render (Static Site)

1. Push the `Restatuarents-Recomandation-Frontend` repository to GitHub/GitLab and create a **New Static Site** on Render.
2. Configure:
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `dist`
3. Set Environment Variable in Render:
   - `VITE_API_BASE_URL=<https://your-backend-service.onrender.com>`
4. Ensure your backend's `CORS_ORIGIN` includes your Render Static Site URL.

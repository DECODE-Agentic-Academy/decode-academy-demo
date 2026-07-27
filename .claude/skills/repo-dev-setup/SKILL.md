---
name: repo-dev-setup
description: This skill should be used when the user asks to "set up the project", "onboard me", "get me running locally", "set up local dev", "how do I run the app", "configure my environment", "install dependencies", or says "/dev-setup", or on a first-time clone. Guides through full first-time local setup for the Decode Academy Demo repo (backend + frontend).
argument-hint: "[app - backend | frontend | omit for full stack]"
allowed-tools: Read, Bash(node:*), Bash(npm:*), Bash(curl:*)
---

> **Tools used:** `Read` (check `.env` files), `Bash(node:*)` (version check), `Bash(npm:*)` (install deps), `Bash(curl:*)` (verify server is up).

Walk the user through setting up their local development environment for the Decode Academy Demo repo.

This is a **multi-app repository**: two independent npm projects in one git repo - `backend/` (NestJS 11, port 3000) and `frontend/` (Next.js 16, port 4200). There is **no root install step**; dependencies are installed per app.

The optional argument selects what to set up: `backend`, `frontend`, or omit for the full stack.

---

## Step 1 - Check prerequisites

Run the following and report versions:

```bash
node --version       # needs v20+ (LTS) - Next.js 16 and NestJS 11 both require it
npm --version        # needs v10+
git --version
```

If Node is older than v20, tell the user to upgrade (recommend `nvm install --lts`) before continuing.

---

## Step 2 - Choose the setup path

- Argument `backend` → do **Step 3 (backend)** only, then **Step 6 - Verify**.
- Argument `frontend` → do **Step 4 (frontend)** only, then **Step 6 - Verify**.
- No argument (full stack) → do Step 3, Step 4, then Step 5 and Step 6.

---

## Step 3 - Backend setup (`backend/`)

1. Install dependencies:

   ```bash
   cd backend && npm install
   ```

2. Create the local `.env` from the template:

   ```bash
   cd backend && cp .env.example .env
   ```

   `.env` is read at startup by `ConfigModule.forRoot()` in `src/app.module.ts`, and values are consumed through `ConfigService` in `src/main.ts`. It is gitignored and must never be committed. The app also runs without it, on the defaults below.

3. Read `backend/.env` and flag any variables that are missing or still set to placeholder values. The backend currently reads exactly two:

   | Variable       | Default if unset        | Purpose                             |
   | -------------- | ----------------------- | ----------------------------------- |
   | `PORT`         | `3000`                  | Port the API listens on             |
   | `FRONTEND_URL` | `http://localhost:4200` | CORS origin for client-side fetches |

   Anything set in the shell environment overrides `.env`.

   > Real secrets (API keys, tokens) never live in the repo - they come from the team secret manager and are pasted into `.env` locally. See the `repo-secrets` skill.

4. Start the dev server (watch mode):

   ```bash
   cd backend && npm run start:dev
   ```

   Runs on `http://localhost:3000`.

---

## Step 4 - Frontend setup (`frontend/`)

1. Install dependencies:

   ```bash
   cd frontend && npm install
   ```

2. Create the local `.env.local` from the template:

   ```bash
   cd frontend && cp .env.example .env.local
   ```

   > Next.js reads env vars from `.env.local`; browser-exposed ones are prefixed `NEXT_PUBLIC_`. The app also runs on defaults without it.

3. Start the dev server:

   ```bash
   cd frontend && npm run dev
   ```

   Runs on `http://localhost:4200`.

---

## Step 5 - Run both apps together (full stack)

The backend serves the HTTP API on `:3000`; the frontend runs on `:4200` and calls the backend. Run each in its **own terminal**:

```bash
# Terminal 1
cd backend && npm run start:dev
```

```bash
# Terminal 2
cd frontend && npm run dev
```

Open `http://localhost:4200` in a browser. The frontend proxies / calls the API at `http://localhost:3000`.

---

## Step 6 - Verify

**Backend** - confirm it responds:

```bash
curl http://localhost:3000
```

You should get a response (a JSON body or a `200`/`404` from Nest means the server is up).

**Frontend** - open `http://localhost:4200` and confirm the app renders without console errors.

**Tests** - confirm the suites run:

```bash
cd backend && npm test
```

```bash
cd frontend && npm test
```

Both are Jest, and both run once and exit by default. Use `npm run test:watch` in
`frontend/` (or `npm run test:watch` in `backend/`) when you want the watcher.

The backend also has e2e tests:

```bash
cd backend && npm run test:e2e
```

---

## Summary

After completing these steps, present a checklist of what passed and what still needs attention, for example:

```
✅ Node v20.x, npm v10.x
✅ backend deps installed, .env created, server up on :3000
✅ frontend deps installed, server up on :4200
✅ backend tests passing
⚠️ frontend .env.example not found - running on defaults
```

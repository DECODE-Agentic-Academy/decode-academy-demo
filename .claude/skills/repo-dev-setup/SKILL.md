---
name: repo-dev-setup
description: This skill should be used when the user asks to "set up the project", "onboard me", "get me running locally", "set up local dev", "how do I run the app", "configure my environment", "install dependencies", or says "/dev-setup", or on a first-time clone. Guides through full first-time local setup for the Decode Academy Demo repo (backend + frontend).
argument-hint: "[app - backend | frontend | omit for full stack]"
allowed-tools: Read, Bash(node:*), Bash(npm:*), Bash(curl:*), Bash(git:*)
---

> **Tools used:** `Read` (check `.nvmrc` and `.env` files), `Bash(node:*)` (version check), `Bash(npm:*)` (install deps), `Bash(curl:*)` (verify server is up), `Bash(git:*)` (version check, hook state).

Walk the user through setting up their local development environment for the Decode Academy Demo repo.

This is a **multi-app repository**: two independent npm projects in one git repo - `backend/` (NestJS 11, port 3000) and `frontend/` (Next.js 16, port 4200). There are **three** `package.json` files and each is installed separately. The root one is not a workspace manager; it holds only the repo-wide git-hook tooling, but installing it is **mandatory**, not optional (see Step 2).

The optional argument selects what to set up: `backend`, `frontend`, or omit for the full stack.

---

## Step 1 - Check prerequisites

Read `.nvmrc` first, then run:

```bash
node --version       # must satisfy .nvmrc, and never below v20.9.0
npm --version        # needs v10+
git --version
```

The pinned version lives in `.nvmrc` (currently **24**) and CI reads that same file, so
that is the version to match. The hard floor is **v20.9.0**, which is what `next`
declares in its `engines` field; NestJS 11 asks for `>= 20`. A student on v20.5 will pass
a naive "v20+" check and then fail on `next build`, so compare against v20.9.0, not v20.

If the version does not match `.nvmrc`, tell the user to run:

```bash
nvm use              # reads .nvmrc, no version argument needed
```

`nvm` is a shell function, so it cannot be invoked usefully from a tool call. Ask the user
to run it in their own terminal. If they do not have the pinned version installed yet,
`nvm install` (also argument-free, also reads `.nvmrc`) fetches it. Do **not** suggest
`nvm install --lts`: it installs whatever the current LTS happens to be, which may not be
the pinned version.

---

## Step 2 - Install the repo tooling (root)

```bash
npm install
```

Run this from the repo root, and run it **first**, before either app.

**Do not skip this and do not describe it as optional.** The root `package.json` holds
Husky, commitlint, lint-staged and Prettier, and its `prepare` script is what points git
at the hooks by setting `core.hooksPath` to `.husky/_`. In a fresh clone that config is
unset, so `.husky/pre-commit` and `.husky/commit-msg` never execute. The failure is
silent and easy to misread:

- Commits with any message shape are accepted, so a bare `fixed stuff` goes through even
  though commitlint would reject it.
- Staged files are never linted or formatted, because `lint-staged` never runs.
- Everything looks fine locally, and then the `conventions` job fails on the PR.

`.husky/commit-msg` calls `npx --no-install commitlint`, so without root `node_modules`
that hook could not work even if `core.hooksPath` were set by hand.

Verify it took effect:

```bash
git config core.hooksPath      # expect: .husky/_
```

If that prints nothing, the install did not run its `prepare` script; run `npx husky` from
the root.

---

## Step 3 - Choose the setup path

- Argument `backend` → do **Step 4 (backend)** only, then **Step 7 - Verify**.
- Argument `frontend` → do **Step 5 (frontend)** only, then **Step 7 - Verify**.
- No argument (full stack) → do Step 4, Step 5, then Step 6 and Step 7.

Step 1 and Step 2 always apply, whichever path is taken.

---

## Step 4 - Backend setup (`backend/`)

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

## Step 5 - Frontend setup (`frontend/`)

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

## Step 6 - Run both apps together (full stack)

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

## Step 7 - Verify

**Backend** - confirm it responds:

```bash
curl http://localhost:3000
```

You should get a response (a JSON body or a `200`/`404` from Nest means the server is up).
A 404 on `/` is correct: the global `api` prefix puts the route at `/api/hello`.

**Frontend** - open `http://localhost:4200` and confirm the app renders without console errors.

**Hooks** - confirm they are active, since a silent miss here is the most common setup failure:

```bash
git config core.hooksPath      # expect: .husky/_
```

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
✅ Node v24.x matches .nvmrc, npm v11.x
✅ root deps installed, git hooks active (core.hooksPath = .husky/_)
✅ backend deps installed, .env created, server up on :3000
✅ frontend deps installed, .env.local created, server up on :4200
✅ backend tests passing (unit + e2e), frontend tests passing
⚠️ Node v20.5 is below the v20.9.0 floor - run `nvm use` before building
```

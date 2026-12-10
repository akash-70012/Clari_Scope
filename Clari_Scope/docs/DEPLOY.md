# Deploying ClariScope (Windows)

ClariScope is a 100% client-side Vite + React + TypeScript static app using HashRouter (`createHashHistory()`), outputting to `dist/`.

## 1. Local Preview (`vite preview`)

```powershell
npm.cmd install
npm.cmd run build
npm.cmd run preview
```

Open the local URL printed by Vite (for example, `http://localhost:4173/`).

## 2. VS Code Live Server on `/dist`

1. Build the static bundle:
   ```powershell
   npm.cmd run build
   ```
2. Install the recommended extension `ritwickdey.liveserver` (configured in `.vscode/extensions.json`).
3. `.vscode/settings.json` is already set to `"liveServer.settings.root": "/dist"`.
4. Click **Go Live** in the VS Code status bar to serve `dist/index.html`.

## 3. Vercel CLI Deploy

1. Install the Vercel CLI (if not already installed):
   ```powershell
   npm.cmd install -g vercel
   ```
2. Authenticate:
   ```powershell
   vercel login
   ```
3. Run the predeploy checks + production deploy:
   ```powershell
   npm.cmd run deploy
   ```
   (`predeploy` automatically runs `npm run lint && npm test -- --run && npm run build` before `vercel --prod`.)

## 4. GitHub-Import Deploy (Vercel Dashboard)

1. Push this repository to GitHub (make sure `node_modules`, `dist`, and `.vercel` remain in `.gitignore`).
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Vercel reads `vercel.json` automatically:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. No server rewrites are needed because ClariScope uses HashRouter (`#/`).

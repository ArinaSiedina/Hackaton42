# Publish First Shift on GitHub Pages

## What this deployment runs

GitHub Pages hosts the built React application and its artwork. The missions and saved progress run in the visitor's browser. The FastAPI/SQLite project remains separate and is not launched by this workflow.

Configured destination, once deployment succeeds:

**https://arinasiedina.github.io/Hackaton42/?employeeId=EMP-001**

The presence of this URL in documentation does not mean the site is already live. Check the workflow result and the link displayed by GitHub under **Settings → Pages**.

## One-time repository setup

1. Make sure the source is in **`ArinaSiedina/Hackaton42`**, with `frontend/`, `backend/`, `scripts/`, and `.github/` directly at the repository root.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **GitHub Actions** as the source.
4. Push the prepared source to `main`, or open **Actions → Deploy First Shift to GitHub Pages → Run workflow** if the workflow is already present.
5. Wait for both `build` and `deploy` to succeed. Open the deployment URL and start **Learn the portal**.

The repository owner or another account with the appropriate settings permission may need to enable Pages. An installed GitHub plugin must separately have access to this repository to push the prepared files. Changing action-confirmation settings in a chat does not grant GitHub repository access.

### First upload if the repository is still empty

Use an authenticated Git client with access to the intended account. From the prepared `Hackaton42` source directory:

```bash
git init -b main
git add .
git commit -m "Build First Shift interactive demo"
git remote add origin https://github.com/ArinaSiedina/Hackaton42.git
git push -u origin main
```

These commands are for an empty remote and a directory that is not already a Git checkout. If the repository already contains work, clone it and apply the prepared changes there instead. Do not force-push over existing work.

When using GitHub's file-upload interface, preserve the directory structure and include `.github/workflows/pages.yml`. Upload the contents of the prepared project directory, not an extra enclosing `Hackaton42` folder. Dependencies, `.venv`, local database files, and `node_modules` are not part of the source upload.

## Workflow contract

`.github/workflows/pages.yml`:

- Runs on pushes to `main` and manual dispatch.
- Uses Node.js 24 and `npm ci` in `frontend/`.
- Builds with **`VITE_BASE_PATH=/Hackaton42/`**.
- Verifies the build's asset paths before upload.
- Publishes only **`frontend/dist`**.
- Uses the `github-pages` environment.
- Gives the deployment job `pages: write` and `id-token: write`; source checkout needs only read permission.
- Pins official GitHub Actions to immutable commit SHAs.

The workflow does not modify repository settings, deploy a Python service, or require manually created API tokens.

## Paths, links, and profiles

The project is hosted below `/Hackaton42/`, so Vite must generate asset URLs with that prefix. Build-time `VITE_BASE_PATH` controls it.

The interface uses hash-based routes so a refreshed mission URL does not request a nonexistent server-side page from GitHub Pages. Keep the profile selector in the query string **before** the hash:

```text
https://arinasiedina.github.io/Hackaton42/?employeeId=EMP-001#/
```

The app's own links should preserve the selected profile. The profile is a fictional demo selector, not a login mechanism. Progress is local to the current browser/profile combination.

## Verify before publishing

From `frontend/` on macOS/Linux:

```bash
npm ci
VITE_BASE_PATH=/Hackaton42/ npm run build
node ../scripts/verify-pages.mjs
npm run preview
```

For PowerShell:

```powershell
npm ci
$env:VITE_BASE_PATH = '/Hackaton42/'
npm run build
node ../scripts/verify-pages.mjs
npm run preview
```

Open **http://127.0.0.1:4173/Hackaton42/?employeeId=EMP-001**. The static check detects incorrect project prefixes, missing linked files, unprefixed artwork paths in generated code, and public assets omitted from the build. It does not replace checking touch interaction, keyboard interaction, layout, and browser persistence.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| GitHub rejects the push | Confirm the connected account and the app's access to `ArinaSiedina/Hackaton42`; repository read access alone is insufficient. |
| Configure Pages fails | Enable **Settings → Pages → Source: GitHub Actions**, then rerun the workflow. |
| Workflow never starts | Ensure `.github/workflows/pages.yml` is committed at the root on `main`, and Actions are enabled for the repository. |
| Site returns 404 immediately after upload | Confirm the deployment succeeded; uploading source alone does not publish the site. |
| HTML loads but images/scripts return 404 | Rebuild with `/Hackaton42/` as `VITE_BASE_PATH`; verify files with `scripts/verify-pages.mjs`. |
| Refreshing a mission returns 404 | Use the hash route produced by the app instead of an invented server route. |
| Progress differs on another device | The current demo uses browser-local storage; it does not synchronize between devices. |
| Browser cannot save progress | Check the visible storage warning and browser restrictions; private modes and site-data policies may prevent persistence. |

## Backend and AI later

A future API can be hosted separately in the organizer-approved environment. The frontend would then need an explicit API origin, and the backend would need the appropriate CORS, authentication, authorization, and persistence configuration. Any AI credentials must remain server-side.

## Official references

- [GitHub: What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [GitHub: Custom workflows for Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Vite: Deploying to GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)

Action pins were verified against the official `actions/*` GitHub repositories when this workflow was prepared.

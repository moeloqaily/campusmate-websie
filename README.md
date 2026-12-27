# CampusMate Landing Page

Official frontend landing page for **CampusMate** — built with the exact color palette (`#5F45B8`, `#9278E8`, `#F8F8FC`, `#E9E2FA`, `#D5EAE2`, `#F8D7E4`), `Beiruti` typography, Light/Dark themes, and Arabic (RTL) + English (LTR) support.

## Adding the APK Download Link

1. Open `scripts/config.js`.
2. Paste your EAS build APK link into `apkUrl`.
3. Save the file — every download button on the page updates automatically.

## Running Locally

- Double-click `index.html` directly in your browser, **or**
- Run a local server:
  ```powershell
  npm run dev
  ```
  Then open localhost on port `5173`.

## Deploying

This is a zero-build static frontend project. Upload the `campusmate-landing` folder directly to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**.

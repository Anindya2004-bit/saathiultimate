# SAATHI — Personal Safety & Emergency Companion

SAATHI is a privacy-first, mobile-first personal safety web application built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.

## Key Features
- **Landing Page (`/`)**: Overview of SAATHI's privacy-first safety design.
- **Safety Dashboard (`/dashboard`)**: Prominent SOS trigger with a configurable countdown timer, readiness checklist, and direct `tel:112` phone dialer shortcut.
- **Emergency Contacts (`/contacts`)**: Add, prioritize, call, and manage trusted contacts stored locally in `localStorage`.
- **Location Sharing (`/location`)**: Explicit opt-in one-time GPS snapshot capture using the browser's native Geolocation API—zero background tracking.
- **Emergency Session (`/session`)**: Distraction-free active response workspace to prepare and copy an emergency status message with coordinates and initiate direct calls.
- **Emergency Settings (`/settings`)**: Customize SOS countdown duration, opt-in GPS behavior, and default emergency status text.

## Privacy & Safety Principles
- **No fake alerts**: Does not pretend SMS messages were sent.
- **No auto-dialing**: `tel:` links only open the user's native phone dialer upon explicit tap.
- **No background tracking**: Location is captured solely when explicitly triggered by the user.

## Requirements
- Node.js **20.9.0 or newer** (recommended: current Node.js LTS)
- npm 10 or newer
- A modern browser; location access requires HTTPS or `localhost`

Check your versions in PowerShell or Command Prompt:

```powershell
node -v
npm -v
```

If `node` is not recognized, install Node.js LTS from https://nodejs.org/en/download, then close and reopen the terminal. Do not install Node.js from unofficial download sites.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy on Vercel
1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Click **Deploy** (Next.js settings are detected automatically).

## Validation commands

```bash
npm run typecheck
npm run lint
npm run build
```

The browser prototype stores contacts and settings on this device only. It does not send SMS, notify contacts automatically, or provide guaranteed emergency response. Test with dummy contact details first.

## Windows troubleshooting

Open a **new** PowerShell window after installing Node.js. Run:

```powershell
node -v
npm -v
```

The Node version must be **v20.9.0 or newer**. This project is pinned to Node 22 in `.nvmrc` and is configured for Node 20.9+.

If PowerShell says `node is not recognized`:
1. Install the Windows x64 LTS installer from the official Node.js download page: https://nodejs.org/en/download
2. During installation, keep the option to add Node.js to PATH enabled.
3. Finish the installer and restart PowerShell (or restart Windows if PATH does not refresh).
4. Run `where.exe node`, then `node -v` and `npm -v`.
5. If `where.exe node` finds nothing, reinstall Node.js and ensure the PATH option is selected.

Then, from the extracted project folder:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. To check the production build:

```powershell
npm run check
```

If npm reports a dependency or cache error, try `npm cache verify` followed by `npm install` again.

## Important prototype limitations

This ZIP is a **front-end prototype**, not a complete emergency dispatch service. Contact details and settings are stored in the current browser's local storage and are not synchronized across devices. It does not send SMS or push notifications, cannot guarantee background location, and does not contact emergency services. Use the local prototype for interface testing only; do not rely on it as your only emergency plan. For a real emergency in India, use the official 112 service directly.

### One-click Windows start
After Node.js is installed, double-click `START-SAATHI-WINDOWS.bat` inside the extracted project folder. It checks Node.js, installs dependencies if needed, and starts the development server.

The app uses a system font stack so the Next.js build does not need to download a Google Font.

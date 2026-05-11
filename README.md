# F.925 / SYSTEM EXIT UNIT

This is the frontend for the F.925 Drop 01 site. It was extracted from a single-file React component into a Vite project for production readiness.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Changes Made for Launch Readiness

- Extracted 14MB of inline base64 images into standard image files (`public/images/`).
- Initialized a proper Vite + React build system for optimized bundling.
- Configured project structure (`src/App.jsx`, `src/main.jsx`, `index.html`).
- Set up `package.json` scripts and `.gitignore`.

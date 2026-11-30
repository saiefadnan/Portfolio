# Repository Guidelines

## Project Structure & Module Organization

The deployed app lives in `frontend/`: a React 18 and Vite SPA. Put routes/pages in `frontend/src/pages/`, shared UI in `frontend/src/components/`, reusable layout in `frontend/src/components/layout/`, hooks in `frontend/src/hooks/`, CSS in `frontend/src/styles/` or next to its component, and static content in `frontend/src/data/`. The WebGL particle portrait is modularized under `frontend/src/components/particle-portrait/`. Public files belong in `frontend/public/`; imported images are in `frontend/src/assets/` and `frontend/src/projectAssets/`. The email endpoint is `frontend/api/sendEmail.js`. `backend/` contains the optional local Fastify server and its `routes/` and `requests/` handlers.

## Build, Test, and Development Commands

Run frontend commands from `frontend/`:

- `npm install` installs dependencies.
- `npm run dev` starts the Vite development server (normally port 9100).
- `npm run build` creates the production bundle in `frontend/dist/`.
- `npm run preview` serves that built bundle locally.
- `npm run lint` runs ESLint on the frontend project.

For the optional backend, run `npm install` and `node server.js` from `backend/` (port 5000). `backend/package.json` has no test suite; its `npm test` script is a placeholder that exits with an error.

## Coding Style & Naming Conventions

Use JavaScript ES modules for frontend code and JSX for React components. Follow the existing ESLint configuration and use two spaces for indentation. Name components and pages in PascalCase (`ProjectCard.jsx`), hooks with a `use` prefix (`useReducedMotion.js`), and data/utilities in camelCase. Keep content in the existing data modules rather than embedding repeated project or personal details in components. Use the existing CSS custom properties in `frontend/src/styles/tokens.css` for shared design values.

## Testing Guidelines

No automated frontend or backend test framework is currently configured. Run `npm run lint` and `npm run build` in `frontend/` before submitting frontend changes. For behavioral changes, manually check the affected route and responsive layout in the browser. If adding tests, keep them near the code or in a clearly named test directory and document the chosen runner and command.

## Commit & Pull Request Guidelines

Recent history uses short, informal summaries and some conventional prefixes such as `fix:`. Use a concise imperative subject, optionally with a scope or type, such as `fix: preserve project hash scroll offset`. PRs should describe the change and its user-visible impact, link related issues when applicable, list verification performed, and include screenshots for visual changes. Call out any required environment variable changes.

## Security & Configuration

Keep email credentials in environment variables (`EMAIL` and `PASSWORD`); never commit `.env` files or expose secrets through `VITE_` variables. Local serverless-function setup uses `frontend/.env.local`; the optional backend uses `backend/.env`.

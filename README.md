# Saief Md. Hossain Adnan — Portfolio

Personal portfolio website for **Saief Md. Hossain Adnan**, a Software Engineer from Dhaka, Bangladesh. Built to showcase full-stack web development, Android platform engineering, and AI-integrated tooling.

**Live site:** [saiefadnan.vercel.app](https://saiefadnan.vercel.app)

---

## Architecture

```
Portfolio/
├── frontend/           # React + Vite SPA (deployed on Vercel)
│   ├── api/            # Vercel serverless functions
│   │   └── sendEmail.js  # Contact form email handler
│   ├── public/         # Static assets (robots.txt, sitemap.xml, favicon)
│   └── src/
│       ├── components/
│       │   ├── layout/   # Navbar, Footer
│       │   ├── sections/ # Hero, SelectedWork, About, TechStack, Contact
│       │   └── ui/       # ProjectCard, Badge (reusable primitives)
│       ├── data/         # Centralized content (projects, skills, personal info)
│       ├── hooks/        # useScrollPosition, useReducedMotion
│       ├── pages/        # HomePage, ProjectsPage, ProjectDetailPage
│       ├── styles/       # tokens.css (design system)
│       └── utils/        # useSEO (meta tag management)
└── backend/            # Fastify server (local dev alternative, not deployed)
```

### Deployment Architecture

The frontend is a **React SPA deployed on Vercel**. Email sending is handled by a **Vercel serverless function** at `/api/sendEmail` — no separate backend server is needed in production.

The `backend/` directory contains a Fastify server that can be used as a local development alternative but is not part of the production deployment.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 6, React Router v7 |
| Styling | Vanilla CSS with CSS custom properties (design tokens) |
| Icons | react-icons (Feather Icons) |
| Notifications | react-toastify |
| Serverless | Vercel Functions (Node.js) |
| Email | Nodemailer + Gmail SMTP |
| Backend (local) | Fastify, Node.js |
| Deployment | Vercel |

---

## Local Development

### Prerequisites
- Node.js 18+
- npm 9+

### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server starts at `http://localhost:9100`.

### Environment Variables

The contact form requires email credentials set as **Vercel environment variables** (not in `.env` files for the frontend):

| Variable | Description |
|---|---|
| `EMAIL` | Gmail address to send from and receive messages at |
| `PASSWORD` | Gmail App Password (not your account password — [create one here](https://myaccount.google.com/apppasswords)) |

**For local testing of the serverless function:**
Create `frontend/.env.local` (never commit this):
```
EMAIL=your@gmail.com
PASSWORD=your_app_password
```

> ⚠️ **Important:** Never prefix these with `VITE_` — that would expose them in the client-side JavaScript bundle.

### Backend (optional, local only)

```bash
cd backend
# Create backend/.env with EMAIL and PASSWORD
npm install
node server.js
```

The backend runs at `http://localhost:5000`.

---

## Production Build

```bash
cd frontend
npm run build
```

Output goes to `frontend/dist/`.

---

## Deployment (Vercel)

The project deploys automatically from the `frontend/` directory on Vercel.

**Vercel project settings:**
- **Root directory:** `frontend`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Framework preset:** Vite

**Required environment variables** (set in Vercel Dashboard > Settings > Environment Variables):
- `EMAIL`
- `PASSWORD`

---

## Project Structure Details

### Adding a New Project

Edit `frontend/src/data/projects.js` — add a new object following the existing schema. The project will automatically appear on the homepage (if `featured: true`), the projects grid, and have a case study page generated at `/projects/{slug}`.

### Updating Personal Info

Edit `frontend/src/data/personal.js` — name, email, links, bio, availability status.

### Updating Skills

Edit `frontend/src/data/skills.js` — add or remove skills from any group.

---

## Key Design Decisions

- **CSS custom properties** over CSS-in-JS or utility frameworks — simpler, faster, no build overhead
- **Vanilla CSS** over Tailwind — full control, no purge complexity, smaller production CSS
- **React.lazy** for route-level code splitting — project detail pages only load when visited
- **Vercel serverless** for email — no separate server to maintain or pay for
- **No percentage skill bars** — replaced with contextual "used for" descriptions (more honest and useful)
- **No hero background images** — large images removed in favor of CSS-only design (6–8MB savings)
- **`prefers-reduced-motion`** respected throughout all animations

---

## Accessibility

- WCAG 2.2 AA target
- Skip-to-content link
- Keyboard navigable throughout
- Focus trap on mobile navigation menu
- ARIA roles and labels on all interactive elements
- Form labels properly associated via `htmlFor`/`id`
- `prefers-reduced-motion` reduces all animations

---

## License

Personal portfolio — all rights reserved. Project code examples linked within are under their own respective licenses.

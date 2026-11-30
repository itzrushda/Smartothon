# 🚀 Smartothon — Innovation Gateway Webapp

> **React + Node.js + Firebase Cloud Firestore** event registration portal for Smart-o-thon 2026

---

## 👥 Roles

| Role | Access |
|------|--------|
| **Admin** | Create/delete CL accounts, Approve/Reject registrations (with reason), Change own credentials, View stats |
| **CL (Class Leader)** | Login → Register students for events → Track submission status |

> 🔑 **Students do NOT login** — their CL registers them on their behalf.

---

## 🎪 Events

- ⚔️ Tech Battle
- 👁️ Blind Coding
- 🚀 Founder Arena (Startup Pitch)
- 🎨 Palette of Pixels
- 🗺️ Trail Hunt

---

## 🛠️ Setup & Run

### Prerequisites
- Node.js (v18+)
- Access to the Firebase project and its Standard Firestore database
- A local Firebase service-account key for the backend (never commit this key)

### 1. Backend
```
cd backend
npm install
npm start
```

Add `FIREBASE_PROJECT_ID=smart-o-thon-sndt` and
`GOOGLE_APPLICATION_CREDENTIALS=./firebase-service-account.json` to
`backend/.env`. Keep any existing `JWT_SECRET`; if creating `.env` from
`.env.example`, replace its placeholder with a long random value.
Use a service-account key created in the `smart-o-thon-sndt` Firebase project.
The key is private, ignored by Git, and must never be committed or shared.
Save it locally as `backend/firebase-service-account.json`. Firestore rules and
indexes can be deployed with:

```
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes
```

The backend runs on: http://localhost:5000

### 2. Frontend
```
cd frontend
npm install
npm start
```
Runs on: http://localhost:3000

### GitHub Pages
The frontend is built and deployed automatically to GitHub Pages when changes are pushed to `main`.
In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.
GitHub Pages hosts only the frontend; login and other API requests also need a publicly hosted backend
and a `REACT_APP_API_BASE_URL` configured for the frontend build.

### Netlify + Render
The root `netlify.toml` configures Netlify to build and publish the frontend. Connect the repository
to Netlify and use the settings from that file. Set `REACT_APP_API_BASE_URL` in the Netlify site
environment to the deployed backend URL ending in `/api`, then redeploy the frontend.

The root `render.yaml` configures the Express backend as a Render web service. Deploy the blueprint
from the repository and set `FIREBASE_SERVICE_ACCOUNT` to the Firebase service-account JSON as a
single-line JSON value in Render's environment settings. Keep the key private; do not commit it.
Render generates `JWT_SECRET` for the service. Firestore remains the database.

---

## 🔐 Admin Setup

On a fresh database, open **Admin Login → Set up Admin credentials** to create the
first Admin account. On a database with the original seeded Admin, this setup
can replace those credentials after verifying the current Admin username and
password. After setup, sign in with the new credentials; username/password
changes are also available from **Admin → Settings**.

---

## 📋 Registration Flow

```
CL Login
  ↓
Fill: Student Name + Roll No + Select one or more Games/Events
  ↓
Submit → One pending registration per selected game/event
  ↓
Admin Reviews → APPROVE ✅  or  REJECT ❌ (with reason)
  ↓
CL sees updated status on dashboard
```

---

## 📁 Project Structure

```
Smartothon/
├── backend/
│   ├── routes/        → auth.js, admin.js, cl.js
│   ├── middleware/    → auth.js (JWT verify)
│   ├── .env.example
│   ├── firestoreStore.js
│   └── server.js
└── frontend/
    └── src/
        ├── pages/     → Landing, AdminLogin, CLLogin, Dashboards...
        ├── components/ → Sidebar, ProtectedRoute, StatsCard
        ├── context/   → AuthContext.js
        └── api/       → axios.js
```

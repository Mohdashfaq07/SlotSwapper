# SlotSwapper - Complete Starter

This package contains a complete starter for the SlotSwapper assignment (backend + minimal frontend).

## Backend (Node/Express)
- Folder: backend
- Run:
  - `cd backend`
  - `npm install`
  - create a `.env` with `PORT`, `MONGO_URI`, `JWT_SECRET`
  - `npm run dev` (requires nodemon) or `node server.js`

API endpoints include:
- POST /api/users/register
- POST /api/users/login
- GET/POST/PUT/DELETE /api/events (protected)
- GET /api/swaps/swappable (protected)
- POST /api/swaps/request (protected)
- POST /api/swaps/respond/:id (protected)
- GET /api/swaps/my-requests (protected)

## Frontend (React - Vite)
- Folder: frontend
- Run:
  - `cd frontend`
  - `npm install`
  - `npm run dev`
- The frontend is a minimal React app that talks to the backend at the same origin (so run backend at http://localhost:5000 and frontend at http://localhost:5173).

Notes:
- This is a starter; improve UI/UX and add validation before submission to any challenge.

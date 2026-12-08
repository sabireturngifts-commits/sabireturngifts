# Sabi Return Gifts

Full-stack e-commerce storefront and backend API for **Sabi Return Gifts**.

## Project Architecture

```text
sabi-return-gifts/
├── frontend/          # React + TypeScript + Vite + Tailwind CSS v4 storefront
├── backend/           # Node.js + Express + TypeScript + MongoDB (Mongoose) API
└── reference-repo/    # Reference UI component repositories (kept separate)
```

## Environment Setup

Both `backend/.env` and `frontend/.env` are configured for local development (`.env.example` files are provided for production):

- Backend default MongoDB URI: `mongodb://127.0.0.1:27017/sabi-return-gifts`
- Backend API port: `4000`
- Frontend dev server port: `5173` (proxies `/api` to `http://localhost:4000`)

## Running Locally

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

# Banquet Hall Management System

A Modular Monolith web application for managing banquet halls, built with **React + TypeScript + Vite + Tailwind CSS** on the frontend and **Rust + Axum + Tokio + SQLx + PostgreSQL** on the backend.

> **Phase 1 Status:** Project initialization, modular architecture, environment configuration, structured logging, centralized error handling, API versioning (`/api/v1`), database migrations, and health-check endpoints. Booking, payment, and revenue modules are intentionally excluded in this phase.

---

## Prerequisites

- **Node.js** `>= 20` and **npm** `>= 10`
- **Rust** toolchain (`rustup`, `rustc`, `cargo` — stable)
- **PostgreSQL** `>= 15` (local installation or Docker via `docker-compose.yml`)
- **Git**

Optional:
- `sqlx-cli` (`cargo install sqlx-cli --no-default-features --features postgres`) for running migrations manually.

---

## Project Structure

```text
banquate web/
├── backend/                 # Rust + Axum + Tokio + SQLx Modular Monolith
│   ├── migrations/          # SQLx database migrations
│   ├── src/
│   │   ├── config/          # Environment & application configuration
│   │   ├── db/              # PostgreSQL pool & migration runner
│   │   ├── error/           # Centralized AppError & JSON error responses
│   │   ├── middleware/      # CORS & HTTP tracing middleware
│   │   ├── modules/         # Domain modules (health, future: halls, media)
│   │   ├── routes/          # /api/v1 router registration
│   │   └── telemetry/       # Structured logging (tracing)
│   ├── .env.example
│   └── Cargo.toml
├── frontend/                # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── app/             # Application root & providers
│   │   ├── components/      # Shared UI components & layout
│   │   ├── config/          # Typed frontend environment config
│   │   ├── modules/         # Feature modules (health, future: halls)
│   │   ├── services/        # Centralized REST API client
│   │   └── types/           # Shared TypeScript interfaces
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── ARCHITECTURE.md          # Detailed system architecture documentation
├── docker-compose.yml       # Local PostgreSQL container setup
└── README.md
```

---

## Local Setup & Running

### 1. Start PostgreSQL

**Option A — Docker Compose (Recommended):**
```bash
docker compose up -d postgres
```

**Option B — Local PostgreSQL:**
Ensure PostgreSQL is running on `localhost:5432` and create the database and user:
```sql
CREATE USER banquet_user WITH PASSWORD 'banquet_password';
CREATE DATABASE banquet_db OWNER banquet_user;
```

### 2. Run the Backend (`backend/`)

```bash
cd backend
cp .env.example .env
cargo run
```

On startup, the backend will:
1. Load environment variables from `.env`.
2. Initialize structured logging (`RUST_LOG`).
3. Connect to PostgreSQL via SQLx connection pool.
4. Run pending database migrations from `backend/migrations/`.
5. Start the Axum HTTP server on `http://127.0.0.1:8080`.

**Verify Backend Health:**
```bash
curl http://127.0.0.1:8080/api/v1/health
```

Expected response (`200 OK`):
```json
{
  "status": "ok",
  "service": "banquet-backend",
  "version": "0.1.0",
  "database": "connected",
  "timestamp": "..."
}
```

### 3. Run the Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The Vite development server starts on `http://localhost:5173` and displays the system status dashboard connected to `/api/v1/health`.

---

## Available Scripts

### Frontend (`frontend/`)
- `npm run dev` — Start Vite dev server with HMR
- `npm run build` — Type-check and build production bundle
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

### Backend (`backend/`)
- `cargo run` — Run the API server
- `cargo check` — Fast compilation check
- `cargo test` — Run unit and integration tests

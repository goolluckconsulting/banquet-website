# System Architecture — Banquet Hall Management System

## 1. Architectural Style: Modular Monolith

The system is structured as a **Modular Monolith** with clear separation between the **Frontend SPA** and the **Backend REST API**:

- **Single deployable backend binary** (`banquet-backend`) organized into isolated domain modules under `backend/src/modules/`.
- **Strict module boundaries**: Each domain module owns its DTOs, handlers, services, and repository queries. Cross-module communication happens through well-defined service interfaces rather than ad-hoc database joins.
- **Future extraction ready**: If any domain (e.g., media processing or notifications) needs independent scaling later, its module boundary is already isolated.

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 19 + TypeScript | Component-based SPA with static typing |
| **Build Tool** | Vite | Fast dev server & optimized production bundling |
| **Styling** | Tailwind CSS | Utility-first responsive design system |
| **Backend API** | Rust + Axum + Tokio | High-performance async REST API server |
| **Data Access** | SQLx (PostgreSQL) | Compile-time checked / async SQL queries & migrations |
| **Database** | PostgreSQL | Primary relational data store |
| **Object Storage** | AWS S3 *(Planned)* | Media, hall photos, floorplans, and documents |

---

## 3. Backend Architecture (`backend/`)

```text
HTTP Request
  │
  ▼
Tower Middleware Stack (CORS, TraceLayer / Request ID)
  │
  ▼
API Router (/api/v1/*)
  │
  ▼
Module Handler (Deserialization & Validation)
  │
  ▼
Module Service (Business Logic)
  │
  ▼
Repository / SQLx PgPool ──▶ PostgreSQL
```

### Cross-Cutting Concerns
- **API Versioning (`/api/v1`)**: All REST endpoints are mounted under `/api/v1` via `routes::api_v1_router()`.
- **Centralized Error Handling (`error::AppError`)**: Domain, validation, configuration, and database (`sqlx::Error`) errors map into a single `AppError` enum implementing Axum's `IntoResponse`, returning consistent JSON:
  ```json
  {
    "error": {
      "code": "DATABASE_ERROR",
      "message": "A database error occurred"
    }
  }
  ```
- **Structured Logging (`telemetry`)**: Powered by `tracing` and `tracing-subscriber` with `RUST_LOG` environment filtering and optional JSON output (`LOG_FORMAT=json`).
- **CORS (`middleware::cors_layer`)**: Configured via `CORS_ALLOWED_ORIGINS` environment variable.
- **Database Migrations (`backend/migrations/`)**: Embedded via `sqlx::migrate!("./migrations")` and executed automatically on startup.

---

## 4. Frontend Architecture (`frontend/`)

```text
frontend/src/
├── app/          # Root App component & global providers
├── components/   # Reusable UI primitives & layout shells
├── config/       # Validated environment variables (VITE_*)
├── modules/      # Feature-sliced domain modules (e.g., health/)
├── services/     # Shared HTTP client (fetch wrapper + ApiError)
└── types/        # Shared API response & error contracts
```

- **Centralized API Client (`services/apiClient.ts`)**: Handles base URL resolution (`/api/v1`), JSON serialization, and uniform `ApiError` parsing.
- **Feature Modules (`modules/<feature>/`)**: Each feature encapsulates its own types, API calls, hooks, and UI components.

---

## 5. Future Integration Points (Out of Scope for Phase 1)

- **AWS S3 Storage**: Planned `modules/storage` abstraction using `aws-sdk-s3` for pre-signed upload/download URLs for hall galleries and documents.
- **Domain Modules**: Halls, availability, bookings, payments, and revenue reporting will be added in subsequent phases.

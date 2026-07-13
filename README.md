# DocVault — Compliance Document Management

A compliance automation platform demonstrating **document lifecycle management**, **KYC validation workflows**, **license tracking**, and **role-based approval pipelines** — aligned with enterprise compliance systems.

## Highlights (Resume-aligned)

- Multi-module compliance: Company Registration, License, KYC, and Compliance documents
- JWT authentication with RBAC (Admin / Compliance Officer / Client)
- Document upload with Multer, file validation, and metadata tracking
- Approval workflow: pending → under review → approved/rejected/expired
- MongoDB indexing on category, status, company, and expiry dates
- Dashboard with compliance stats, expiring document alerts, and filtering
- Express.js RESTful API with TypeScript and Mongoose ODM

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express.js, TypeScript, JWT, Multer |
| Database | MongoDB, Mongoose |

## Quick Start

```bash
# Backend
cd server && cp .env.example .env && npm install && npm run seed && npm run dev

# Frontend (new terminal)
cd client && npm install && npm run dev
```

- API: http://localhost:5003
- App: http://localhost:5175

### Demo Credentials
- **Admin:** admin@docvault.com / admin123
- **Compliance Officer:** officer@docvault.com / officer123
- **Client:** client@acmecorp.com / client123

## Key API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/login` | Public | Authenticate |
| GET | `/api/documents` | Auth | List documents |
| GET | `/api/documents/stats` | Auth | Compliance dashboard |
| POST | `/api/documents` | Auth | Upload document |
| PUT | `/api/documents/:id/review` | Officer/Admin | Approve/reject |
| DELETE | `/api/documents/:id` | Admin | Delete document |

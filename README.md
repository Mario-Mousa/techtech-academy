# Tech&Tech Academy

Tech&Tech Academy is a full-stack bilingual course marketplace for technical courses and diploma tracks. It provides a responsive React storefront, Arabic/English RTL-LTR localization, conventional user authentication, learner accounts, a protected administrator dashboard, and commerce safeguards that prevent duplicate purchases.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Tailwind CSS 4, Wouter, tRPC React Query |
| Backend | Node.js, Express, tRPC, Zod |
| Database | MySQL and Drizzle ORM |
| Authentication | scrypt password hashing and JWT-signed HTTP-only cookies |
| Testing | Vitest |

## Repository layout

```text
client/       React storefront and administrator dashboard
server/       Express and tRPC application server
drizzle/      Database schema and migration configuration
shared/       Shared types and constants
dotnet-api/   Optional .NET 10 API handoff scaffold
```

## Local setup

1. Install Node.js 22+ and pnpm.
2. Create a local `.env` file with `DATABASE_URL`, `JWT_SECRET`, `PORT`, and `NODE_ENV`; provide a MySQL connection string and a strong session secret.
3. Install dependencies and start the application.

```bash
pnpm install
pnpm db:push
pnpm dev
```

The application starts on `http://localhost:3000` by default.

## Available scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the full-stack development server. |
| `pnpm build` | Build the React client and server bundle. |
| `pnpm start` | Run the production bundle. |
| `pnpm check` | Run TypeScript checking. |
| `pnpm test` | Run the Vitest test suite. |
| `pnpm db:push` | Generate and apply database migrations. |

## Commerce integrity

The checkout workflow creates pending orders and enforces one purchase per learner per catalog item with a database-level composite unique constraint and transactional purchase reservations. A live payment gateway is intentionally not included; integrate a provider webhook before treating an order as paid or granting learning access.

## .NET handoff

The optional `dotnet-api` directory is a .NET 10 Minimal API scaffold for catalog, contact, and order endpoints. The Node/tRPC application is the default runnable backend in this repository.

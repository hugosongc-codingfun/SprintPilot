# Quick start

Install Node.js 22.13+ and npm, then use a dedicated development PostgreSQL database.

    npm install
    cp .env.example .env

Set DATABASE_URL and JWT_SECRET in .env. Add ANTHROPIC_API_KEY if you want to test generated plans.

    npm run db:generate
    npm run db:deploy
    npm run dev

Open http://localhost:5173. Alternatively run bash scripts/setup-local.sh for interactive setup.

Run npm test for the scheduling unit tests. With the development service running and a disposable test database, run bash scripts/verify-local.sh for API integration checks. Do not use a production database for these tests.

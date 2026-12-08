# Deployment

Production uses a single Railway service serving the React build and Express API. PostgreSQL is hosted on Neon.

- [GitHub source](https://github.com/hugosongc-codingfun/SprintPilot)
- [Railway project](https://railway.com/project/4824ecbd-cf67-4044-90c2-4e0cd9339eb7)
- [Assigned production domain](https://sprintpilot-production.up.railway.app)
- Health endpoint: https://sprintpilot-production.up.railway.app/api/health

The domain is provisioned, not yet verified as a live application.

## Configuration

Connect the service to the main branch. The root Dockerfile installs dependencies, builds both applications and runs Prisma migration before starting Express. Railway supplies the runtime port; the application defaults to 4000 locally.

Configure DATABASE_URL, JWT_SECRET, OPENAI_API_KEY, OPENAI_MODEL and NODE_ENV in Railway Variables. The five variables have been staged in the production service. Apply them with the deployment. Never publish their values. Rotate any exposed API key before opening the app to users.

## Verify a release

1. Check Railway build and runtime logs.
2. Confirm the Prisma migration succeeds and health returns HTTP 200.
3. Register a disposable account and create a project and tasks.
4. Verify task updates persist after reloading.
5. Test plan generation, draft acceptance and risk analysis.
6. Confirm another account cannot access the first account's project.
7. Capture screenshots and record the demo only after the checks succeed.

## Troubleshooting

If the build fails, inspect the TypeScript diagnostics before redeploying. If migration fails, confirm the database connection string and privileges. If the application starts but authentication fails, verify JWT_SECRET and HTTPS cookie settings. If AI requests fail, check the API key, billing and model access without logging credentials.

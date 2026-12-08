# SprintPilot

SprintPilot is a project planning workspace that turns project specifications into editable task plans and tracks progress on a Kanban board. It is designed for students and small teams managing deadlines, dependencies, and competing priorities.

**Release status:** Live on Railway. Production registration, authentication, project creation and deletion, task updates, Claude plan generation, plan acceptance and risk analysis have been verified.
- [Production domain](https://sprintpilot-production.up.railway.app) (production application)
- [Build and test workflow](https://github.com/hugosongc-codingfun/SprintPilot/actions)
- [API reference](docs/API.md) · [Deployment](docs/DEPLOYMENT.md) · [Verification](docs/VERIFICATION.md)

## Motivation and functionality

A project brief describes what needs to be built, but not necessarily how to break the work into manageable pieces. SprintPilot brings planning and tracking into one workflow. Instead of a general-purpose chatbot, the planner produces structured task suggestions that users can review, edit and validate before saving them to the database.

- Register, sign in, and manage private projects.
- Create, edit and delete projects and tasks, with priorities, estimates, deadlines and prerequisites.
- Organize tasks on a three-column Kanban board using drag-and-drop or the status menu.
- Generate editable draft plans from text, PDFs or images.
- Validate dependency graphs and accept draft plans transactionally.
- Review overdue tasks, prerequisite conflicts, estimated workload and critical path; save risk analyses.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Material UI, React Router, dnd-kit |
| Backend | Node.js, Express, TypeScript, Zod, Multer |
| Data | PostgreSQL 17 (Neon), Prisma ORM |
| Authentication | Passport Local, Passport JWT, bcryptjs, HTTP-only cookies |
| AI features | Anthropic Claude Messages API, structured JSON outputs |
| Hosting | Railway, Docker |
| Tests | Node test runner, GitHub Actions |

The browser sends same-origin requests to the Express API. Passport checks credentials and the signed session cookie; protected routes also verify ownership of individual projects. Prisma maps application entities and dependency edges to relational tables. Scheduling calculations are separate from model calls, and generated plans must pass schema and graph validation before saving. A database transaction prevents partially accepted plans.

## Local development

Requires Node.js 22.13 or newer, npm and a development PostgreSQL database.

    git clone https://github.com/hugosongc-codingfun/SprintPilot.git
    cd SprintPilot
    npm install
    cp .env.example .env

Edit the local .env file before continuing. Set DATABASE_URL to a development database and JWT_SECRET to a random value of at least 32 characters. ANTHROPIC_API_KEY is required for live plan generation; manual task management and deterministic risk analysis work without it.

    npm run db:generate
    npm run db:deploy
    npm run dev

Open http://localhost:5173. Vite proxies API requests to port 4000. For a production-style local build:

    npm run build
    npm start

Keep NODE_ENV=development for local HTTP cookies. Use NODE_ENV=production and HTTPS on the hosted service.

| Environment variable | Description |
|---|---|
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Random signing secret; never commit |
| ANTHROPIC_API_KEY | Server-only key |
| ANTHROPIC_MODEL | Defaults to claude-opus-5-5 |
| PORT | Backend port, default 4000 |
| NODE_ENV | development locally; production on the hosted service |

Generate a local secret with: node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"

## Codebase

    client/
      src/main.tsx          Routes, dashboard, board, planner, risk analysis
      src/api.ts            HTTP client and shared client-side types
      src/style.css         Responsive layout
    server/
      src/index.ts          Express entry point and static hosting
      src/routes/           Authentication, project and task endpoints
      src/middleware/       Session authentication and HTTP errors
      src/services/         Scheduling and structured AI calls
      prisma/               Schema and initial SQL migration
      tests/                Unit and API integration tests
    docs/                   API, deployment, verification and demo guide
    scripts/                Local setup and integration-test helpers

## User guide

1. Register an account or sign in.
2. Create a project with a description and optional deadline.
3. Add a task manually, including priority, estimated effort, due date and dependencies.
4. Open AI planner and enter a project brief or attach a PDF/image (maximum 4 MB). Do not upload confidential content.
5. Review the generated draft, edit tasks and dependency links, and select Accept plan to persist it.
6. Move tasks between To do, In progress and Done. Reload the page to check persistence.
7. Run Risk analysis to review schedule findings and suggested next steps.

### Screenshots and demo

The Campus Event Platform example demonstrates a workspace with 26 saved tasks and a three-column board. Its risk analysis identifies a blocked prerequisite and an estimated workload of 152 hours against approximately 117 available hours, with suggestions from Claude. See the [demo guide](docs/DEMO.md) and [screenshot index](docs/screenshots/README.md). The captured screenshots are being prepared for inclusion; the recording link is pending.

## Testing

    npm test
    npm run build
    npm run test:claude
    npm run test:api

The scheduling unit suite recorded 13 passing tests and zero failures on December 7, 2026 (Pacific time). See [test output](docs/unit-test-output.txt). [CI run #1](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48016849368) passed dependency installation, TypeScript build, unit tests, migration and API integration for the initial release. [Claude release CI](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48021716800) passed installation, full build, scheduling tests, mocked Claude request tests, Prisma migration and API integration. Production requests independently confirmed successful plan generation, transactional acceptance and risk analysis. The mocked provider tests cover text, PDF and image request construction; independent live attachment tests remain to be documented. Run the integration test on a dedicated test database, not on production.

## Deployment

The production design uses one Railway service serving the built React frontend and Express API, with a Neon PostgreSQL 17 database. The initial production deployment succeeded, its database migration completed and health, registration and project CRUD endpoints responded successfully. The Claude release (commit 0425072) was deployed successfully on December 8, 2026; the database reported no pending migrations, and live plan generation, acceptance and risk analysis succeeded. See [deployment instructions](docs/DEPLOYMENT.md).

## Technical design and future directions

Prisma ORM provides relational data access, migrations and transactional plan acceptance. Passport provides local credential verification and JWT authentication. The Claude Messages API implements a structured planning workflow, rather than a chat interface, with separately validated output. These three technologies are proposed for course extra credit; eligibility is determined by the instructor.

Important design tradeoffs include validating ownership on every resource, rejecting cyclic dependencies, separating rule-based schedule calculations from generated recommendations, and keeping model output subject to explicit user approval. Current limitations include single-owner projects, a simplified eight-hour-per-calendar-day capacity model and no automatic date rescheduling. Future work could include team collaboration, GitHub OAuth, more realistic calendars and granular roles.

## Course and development attribution

This project was developed with substantial AI assistance. Detailed development attribution, prompt records and supporting course materials are maintained separately for instructor review. The personal learning reflection and demo recording remain to be completed.

# SprintPilot

SprintPilot is a project planning workspace that turns project specifications into editable task plans and tracks progress on a Kanban board. It is designed for students and small teams managing deadlines, dependencies, and competing priorities.

**Release status:** Live on Railway. Production registration, authentication, project creation and deletion, task updates, Claude plan generation, plan acceptance and risk analysis have been verified.
- [Watch the final project demo](https://www.youtube.com/watch?v=XhjeGD9e1Rg)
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

The Campus Event Platform example demonstrates a workspace with 26 saved tasks and a three-column board. Its risk analysis identifies a blocked prerequisite and an estimated workload of 152 hours against approximately 117 available hours, with suggestions from Claude. See the [demo guide](docs/DEMO.md) and [screenshot index](docs/screenshots/README.md). Ten production screenshots are included below and in the screenshot index. [Watch the recorded demonstration on YouTube](https://www.youtube.com/watch?v=XhjeGD9e1Rg).

**Project dashboard**

![Project dashboard](docs/screenshots/03-dashboard.webp)

**Kanban task board**

![Kanban task board](docs/screenshots/05-kanban.webp)

**Editable 13-task generated draft**

![Editable 13-task generated draft](docs/screenshots/09-ai-generated-draft.webp)

**Risk findings and Claude suggestions**

![Risk findings and Claude suggestions](docs/screenshots/08-risk-analysis.webp)

[View all ten application screenshots](docs/screenshots/README.md)

## Testing

    npm test
    npm run build
    npm run test:claude
    npm run test:api

The scheduling unit suite recorded 13 passing tests and zero failures on December 7, 2026 (Pacific time). See [test output](docs/unit-test-output.txt). [CI run #1](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48016849368) passed dependency installation, TypeScript build, unit tests, migration and API integration for the initial release. [Claude release CI](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48021716800) passed installation, full build, scheduling tests, mocked Claude request tests, Prisma migration and API integration. Production requests confirmed successful plan generation, transactional acceptance and risk analysis. The mocked provider tests cover text, PDF and image request construction; a production screenshot shows an attached PDF and a 13-task draft. Image request construction is covered by automated mock tests; a separate live image-input test is outside the recorded production test scope. Run the integration test on a dedicated test database, not on production.

## Deployment

The production design uses one Railway service serving the built React frontend and Express API, with a Neon PostgreSQL 17 database. The initial production deployment succeeded, its database migration completed and health, registration and project CRUD endpoints responded successfully. The Claude release (commit 0425072) was deployed successfully on December 8, 2026; the database reported no pending migrations, and live plan generation, acceptance and risk analysis succeeded. See [deployment instructions](docs/DEPLOYMENT.md).

## Extra Credit Technologies

SprintPilot requests three distinct 10% extra-credit awards under the CIS 1962 final-project rubric.

| Technology | Requested credit | Substantial functionality |
|---|---:|---|
| Prisma ORM | +10% | Relational PostgreSQL models, migrations, foreign keys, cascading deletion and transactional plan acceptance |
| Passport.js | +10% | Local password authentication and JWT authentication for protected routes |
| Claude Messages API | +10% | Structured multimodal planning and risk recommendations integrated into application workflows |

### Prisma ORM

The database schema models users, projects, tasks, task dependencies and saved risk analyses. Prisma provides typed queries, relational integrity and transactions that commit the generated tasks and their dependency edges together. See [schema](server/prisma/schema.prisma) and [project routes](server/src/routes/projects.ts).

### Passport.js

Passport Local verifies email/password credentials using bcrypt. Passport JWT authenticates subsequent requests using a signed HTTP-only cookie. Project ownership checks provide a separate authorization layer. See [authentication middleware](server/src/middleware/auth.ts) and [authentication routes](server/src/routes/auth.ts).

### Claude Messages API

This is a non-chat integration, using direct HTTP requests to the Messages API rather than an SDK. The planner processes text or attachments into structured JSON, checks the output with Zod and dependency-graph validation, presents editable task objects, and saves the accepted plan transactionally. The risk analyzer combines deterministic scheduling rules with model-generated recommendations, and retains rule-based findings if the provider is unavailable. See [model integration](server/src/services/ai.ts) and [scheduling rules](server/src/services/planning.ts).

**Total extra credit requested: 30%, subject to instructor approval.**

## Design and limitations

Important design tradeoffs include validating ownership on every resource, rejecting cyclic dependencies, separating rule-based schedule calculations from generated recommendations, and keeping model output subject to explicit user approval. Current limitations include single-owner projects, a simplified eight-hour-per-calendar-day capacity model and no automatic date rescheduling. Future work could include team collaboration, GitHub OAuth, more realistic calendars and granular roles.

## Personal Reflection

My reflection focuses on what I learned through defining the project, making technical decisions, deploying the application, testing its features, and investigating problems along the way.

### Why SprintPilot

I initially considered two project ideas, including a trend tracker that relied on the YouTube API. I ultimately chose SprintPilot because I wanted to build something that would remain useful even if an external API stopped working.

The idea also came from something familiar to me as a student. We often receive detailed project requirements and deadlines, but figuring out how to break the work into smaller tasks can be difficult. I wanted to make that process easier while still giving users control over their own plans.

### Connecting React, Express, and PostgreSQL

My original proposal placed the frontend on Vercel and the backend on Railway. The final version instead runs as a single Railway service, with Express serving both the React application and the API, while PostgreSQL is hosted on Neon.

One thing I learned was how much deployment decisions can affect application architecture. Serving the frontend and backend from the same origin simplifies cookie-based authentication and avoids unnecessary cross-origin configuration. During local development, the Vite proxy provides a similar experience.

This project also helped me better understand how frontend actions connect to backend routes, authentication middleware, input validation, and database operations.

### Prisma and Passport

Prisma helped me understand how relational database design works in a practical application. Instead of storing task dependencies as a simple array, SprintPilot uses a separate dependency table. This allows the database to enforce relationships between tasks and maintain data integrity.

Accepting an AI-generated plan also uses a database transaction, so the tasks and their dependencies are either saved together or not saved at all.

Another important distinction I learned was the difference between authentication and authorization. Passport verifies the user's identity through local authentication and JWTs, but the application still needs to check whether that user owns the project they are trying to access.

### Working with AI APIs

One of the more interesting challenges was the failure of the original OpenAI integration because of API quota limitations. Initially, the error message did not clearly distinguish between a billing problem and an invalid model response.

The error handling was improved, and both model-based features were migrated to the Claude Messages API. Because the routes, database operations, and validation logic were separated from the provider integration, the migration did not require redesigning the entire application.

This experience helped me understand that external APIs introduce their own failure modes, including authentication, billing, rate limits, and service availability.

I also learned why structured AI output still needs application-level validation. A response can follow the correct JSON schema while containing invalid task dependencies. SprintPilot therefore validates the dependency graph before allowing a generated plan to be saved.

### Testing and Limitations

Testing helped me recognize the difference between working code and a working application. Passing unit tests does not necessarily mean that the application will build, deploy, connect to the database, or communicate successfully with an external API.

The project eventually passed its automated build, unit tests, API integration tests, and mocked Claude tests. I also tested the deployed application through project creation, AI planning, task management, and risk analysis.

There are still limitations. For example, the scheduling algorithm assumes eight available working hours per calendar day, including weekends. This can overestimate a user's actual availability. The application also uses UTC-based deadline calculations, which may not match a user's local expectations.

### Future Improvements

If I continue developing SprintPilot, my first priority would be supporting shared projects and team collaboration. I would also like to add real-time board updates, more realistic scheduling, and automatic rescheduling when task dependencies change.

Overall, this project helped me develop a more complete understanding of how a full-stack application works beyond individual features. It also showed me the importance of validating AI-generated results, handling failures, testing real deployments, and making architectural decisions that keep different parts of an application independent.

## AI Usage

AI tools were used throughout the project to help clarify project requirements, review the grading criteria, organize project materials, and support the development and review process.

# Verification

## Automated checks

[Initial CI run](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48016849368) and [Claude release CI run](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48021716800) completed successfully. The latter passed dependency installation, the full client/server build and typecheck, scheduling unit tests, mocked Claude provider tests, Prisma migration and API integration tests on a dedicated PostgreSQL database.

## Production checks — December 8, 2026

Release: `0425072`. Railway deployment `aa3db137-908f-432e-a1f9-4726d560513a` succeeded.

| Check | Evidence |
|---|---|
| Production HTTP and health | Successful HTTP responses; application available |
| PostgreSQL migration | Startup reported no pending migrations |
| Register / login / logout | HTTP 201 / 200 / 204 |
| Project creation / deletion | HTTP 201 / 204 |
| Task updates / retrieval | HTTP 200 |
| Claude plan generation | HTTP 200 |
| Transactional plan acceptance | HTTP 201 |
| Risk analysis creation / retrieval | HTTP 201 / 200 |
| Browser dashboard and board | Captured screenshots show 26 tasks, including a task in progress |
| Claude risk suggestions | Screenshot displays source `rules + Claude` and two risk findings |
| PDF and image planning | Mocked request tests passed; production screenshots show a PDF attachment and 13-task draft. Live image input not independently verified |
| Manual task creation/deletion and cycle rejection | Forms and automated checks available; complete production UI verification pending |
| Drag gesture and persistence after refresh | Board status visible; exact gesture and refresh sequence not independently documented |
| Dependency lockfile | Pending |
| Screenshots and video | Ten production screenshots committed; [demo recording](https://www.youtube.com/watch?v=XhjeGD9e1Rg) linked. Signed-out playback not independently verified. |

Production status codes and browser screenshots are complementary evidence. A successful request does not independently establish every interaction or input variant.

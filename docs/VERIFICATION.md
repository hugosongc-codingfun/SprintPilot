# Testing and verification

## Automated testing

- [Initial CI](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48016849368): dependency installation, build, scheduling unit tests, database migration and API integration.
- [Claude release CI](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48021716800): the same checks plus mocked Claude requests.
- [Documentation release CI](https://github.com/hugosongc-codingfun/SprintPilot/actions/runs/48041795799): passed.
- [Scheduling test output](unit-test-output.txt): 13 passing tests.

API integration exercises authentication, ownership checks, CRUD, invalid inputs, cyclic dependencies, transactional draft acceptance and risk persistence. Provider mock tests cover text, PDF and image requests, structured output, invalid plans and error handling.

## Production checks

The Claude release (commit `0425072`) deployed successfully on December 8, 2026.

| Workflow | Result |
|---|---|
| Health and application pages | HTTP 200 |
| Prisma migration | No pending migrations after startup |
| Register, login, logout | HTTP 201, 200, 204 |
| Project creation and deletion | HTTP 201, 204 |
| Task updates and retrieval | HTTP 200 |
| Task deletion | HTTP 204 |
| Claude plan generation | HTTP 200 |
| Plan acceptance | HTTP 201 |
| Risk analysis creation and retrieval | HTTP 201, 200 |
| Browser interface | Ten [screenshots](screenshots/README.md), including an editable 13-task draft, PDF attachment, board and Claude risk suggestions |

## Test scope and limitations

The production evidence covers the principal workflows. Live image-only input, every browser interaction edge case, and signed-out video playback are not part of the verified test scope. Automated API tests use a dedicated test database. Installation currently uses npm install; a dependency lockfile is not included in this release.

[Recorded demonstration](https://www.youtube.com/watch?v=XhjeGD9e1Rg)

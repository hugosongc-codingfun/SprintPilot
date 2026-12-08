# Release verification log

| Date (Pacific) | Operation | Observed result |
|---|---|---|
| Dec 7, 2026 | Scheduling test suite | 13 passed |
| Dec 7, 2026 | TypeScript syntax transpilation | 11 files checked |
| Dec 7, 2026 | Local npm registry access | DNS failure; build subsequently verified in CI |
| Dec 7–8, 2026 | Repository, database and Railway provisioning | GitHub repository, Neon PostgreSQL 17 and Railway production service configured |
| Dec 8, 2026 | Initial CI | Installation, full build, unit tests, migration and API integration passed |
| Dec 8, 2026 | Initial production deployment | Application running; migration applied |
| Dec 8, 2026 | Initial model provider | Planning requests failed with API quota/credit errors |
| Dec 8, 2026 | Claude migration | Structured planning and risk suggestions migrated to Claude Messages API |
| Dec 8, 2026 | Claude release CI | Build, unit tests, provider mock tests, migration and API integration passed |
| Dec 8, 2026 | Claude production release | Deployment succeeded; no pending database migrations |
| Dec 8, 2026 | Live project workflow | Plan generation HTTP 200, acceptance HTTP 201, task updates HTTP 200 |
| Dec 8, 2026 | Live risk analysis | HTTP 201 creation; screenshot shows rules + Claude and two risks |
| Dec 8, 2026 | Browser screenshots | Ten screens captured from deployed application, including a 13-task editable draft and PDF attachment |

See [Verification](VERIFICATION.md) for remaining checks. The screenshot assets are committed under docs/screenshots. The [demo recording](https://www.youtube.com/watch?v=XhjeGD9e1Rg) is linked in the README and demo guide. Signed-out playback remains to be confirmed.

# Demo and screenshots

The instructor requires a typical user demo video, without mandatory narration, and screenshots where applicable. The instructions below are suggested content, not completed evidence.

## Prepare a reproducible sample

Create a project named **Campus event website**, with a future project deadline. Use this example project brief:

> Build a small responsive website for a student event. Visitors should be able to browse the schedule and register. Organizers need a list of registrations. Include database design, authentication, accessibility checks and deployment.

Use a dedicated demo account with no private information. Avoid recording account passwords, API keys, terminal environment variables or other sensitive details. If you want to demonstrate the risk analyzer reliably, manually create an unfinished task with a past due date, or set a dependent task to In progress while its prerequisite remains unfinished. That is legitimate test data, not a fabricated AI response.

## Capture sequence (suggested 3–4 minutes)

| Time | Action |
|---|---|
| 0:00 | Open the public production URL and sign in |
| 0:20 | Create and open a project; show dashboard progress |
| 0:45 | Open AI planner, enter a brief, optionally attach a small example PDF/image, generate the real draft |
| 1:30 | Edit a task title/priority, review dependencies, accept the draft |
| 2:00 | Create, edit and delete a manual task; move a task between board columns |
| 2:50 | Run risk analysis and show actual findings and source |
| 3:30 | Refresh to prove persistence, then sign out |

On macOS, press Shift–Command–5, choose Record Selected Portion or Record Entire Screen, and stop when finished. Narration is optional. If the AI request takes a while, wait for the actual response; trimming a waiting period is fine, but do not misrepresent functionality. Upload the recording to an accessible host (for example, an unlisted video), and test the link while signed out.

## Screenshots to capture

Save actual browser screenshots in `docs/screenshots/` with names like:

- `01-dashboard.png`
- `02-project-board.png`
- `03-ai-draft.png`
- `04-task-edit.png`
- `05-risk-analysis.png`

Add Markdown references to the README after the files exist, for example `![Project board](docs/screenshots/02-project-board.png)`. Include local installation screenshots if useful. Do not use mockups as proof of working functionality.

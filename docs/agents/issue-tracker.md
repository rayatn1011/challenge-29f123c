# Issue tracker: Local Markdown

Issues and specs (also known as PRDs) for this repository live as Markdown files in `.scratch/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`; never use a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Implementation lifecycle is recorded separately as `State: open`, `State: in-progress`, or `State: done`
- Comments and conversation history are appended under a `## Comments` heading at the bottom of the file

## Implementation ticket lifecycle

`Status` routes unfinished work to the appropriate owner. `State` records whether implementation work has started or finished. Do not use a triage role as a completion or review state.

- **Ready queue**: a ticket can be picked up when `State: open`, `Status: ready-for-agent`, and every ticket listed in `Blocked by` has `State: done`
- **Start**: set `State: in-progress` before implementation begins
- **Human implementation**: use `Status: ready-for-human` only when the remaining implementation requires a person; keep lifecycle separate
- **Complete**: after the acceptance checklist and required verification pass, append a completion comment and set `State: done`
- **Completed triage status**: once `State: done`, `Status` is retained as the ticket's last routing classification and is ignored when selecting work
- **Review**: human review or acceptance is not represented by `ready-for-human`; record it separately if the project later adopts a review convention

Implementation blocker resolution always uses `State: done`, never a `Status` value.

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/`, creating the directory if needed.

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or issue number directly.

## Wayfinding operations

Used by `/wayfinder`. The map is a file with one child file per ticket.

Wayfinding child tickets use the `claimed`/`resolved` status lifecycle below and do not use the implementation-ticket `State` field.

- **Map**: `.scratch/<effort>/map.md` — the Notes / Decisions-so-far / Fog body
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins
- **Claim**: set `Status: claimed` and save before any work
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist and link) to the map's Decisions-so-far in `map.md`

# Handoff: STAYROMAX review to Claude Code

- Date: 2026-12-03
- From / to: Codex to Claude Code
- Branch: main
- Base commit: dbe8cb51778b0d7637072ba11d00719911534697
- Handoff commit: none; open the same checkout so uncommitted work remains visible

## Goal and context

Continue the STAYROMAX XPS website from D:\Codex\STAYROMAX - WEBSITE. The owner asked to move the project to Claude Code after a Codex review. Full product brief: D:\Codex\Old\Personal\Old\STAYROMAX XPS - Prompt.txt.

## Decisions and constraints

- Preserve the bilingual site, supplied brand assets, and evidence-based claims.
- The owner declined a separate intro and dislikes scroll fades on the main site.
- Keep the existing board choreography; mobile aligns a board slot with each chapter.
- scroll-preview.html is a separate experiment, not the main site. Do not add its fades to the main site. Do not delete or republish it without a clear request.
- Quote selections and request forms are local prototype behavior. Forms prepare a text draft; they do not send.
- Do not reset or clean this working tree. Do not copy its uncommitted changes to the existing Claude worktree implicitly.
- Do not publish unless asked.

## Findings

- The 2026-12-02 browser review found no horizontal overflow at 320, 390, 768, and 1440 CSS px on the homepage. English and Arabic quote pages also fit at 320 and 390 px.
- The quote drawer close button worked. Pressing Escape twice in the browser preview collapsed the page to a blank screen showing only “Inspect in 360°”. Reproduce in a regular browser before changing code.
- Cart, projects, and resources pages have a few headings that jump from H1 to H3.
- Some mobile controls measured 37–42 px high; consider raising them toward 44 px.
- The scroll-preview.html route is publicly accessible. The owner rejected scroll fades for the main site; confirm before removing or republishing the experiment.
- Quote/contact forms are not connected to an email or backend. Copy says requests are prepared locally.
- Prior review rating: visual design 8.5/10, mobile 8/10.

## Changes and checks

- New handoff files: CLAUDE.md and docs/handoffs/2026-12-03-stayromax-codex-to-claude.md.
- Before this handoff, the root had 18 modified tracked site files and untracked .impeccable/ and Models/.
- Current branch is main at dbe8cb5. Claude Code CLI 2.1.334 is installed.
- Separate worktree .claude/worktrees/jolly-meitner-69b670 is on claude/jolly-meitner-69b670 at df2a95b. Do not overwrite it or assume it includes this checkout's dirty changes.
- Root has no package.json or dist directory although .openai/hosting.json points to dist. Verify serving/build workflow before any deploy.
- No site files were changed during this transfer. The hosted preview was last inspected on 2026-12-02; verify it matches this checkout before using it to verify new work.

## Open questions

- Can the Escape issue be reproduced in a regular browser?
- Should the separate scroll-preview remain public?
- What serving/build workflow should be used for the root-level static site?

## Next action

Start Claude Code in this exact checkout. Read CLAUDE.md and this handoff; investigate the Escape behavior first while preserving dirty files. Do not deploy.


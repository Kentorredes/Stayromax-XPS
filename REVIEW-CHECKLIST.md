# Review checklist for the supervisor

A one-page routine for reviewing agent work without reading every line of code.

## Before work starts

- [ ] The request matches a section of `specs/` (or the expected behavior is written down).
- [ ] The agent named the files it will touch and the files it will not.
- [ ] You know what "done" will look like (a page, a form, a passing check).
- [ ] The change is small enough to review in one sitting; if not, ask to split it.

## While work happens

- [ ] The agent works on a branch, never directly on `main`.
- [ ] It asks before deleting files, changing global config, installing tools, or touching another agent's area.
- [ ] It does not edit `specs/` (only you do).

## When reviewing the result

- [ ] The plain-language summary says what changed and why.
- [ ] Evidence is attached: commands run, output, numbers, screenshots.
- [ ] "Tested" lists what was tested and what was not.
- [ ] You clicked through the changed pages yourself (EN and AR, phone width).
- [ ] Forms validate, submit, and open WhatsApp with sensible text.
- [ ] Language, cart and saved data survive a reload.
- [ ] Nothing claims success when it quietly failed (try a blocked popup).

## Before merging

- [ ] CI is green, or every failure is explained and pre-existing.
- [ ] The diff is the size you expected; no unrelated files.
- [ ] No secrets, phone numbers or personal data added without a privacy note.
- [ ] You know how to undo it (the branch and commit are enough).
- [ ] The PR description points to the spec section it implements.

## Red flags

- "Done" with no evidence.
- "Should work", "probably unrelated", "minor issue".
- A giant diff for a small request.
- Silent failures or swallowed errors.
- Touching another agent's files without flagging it.
- Force-push, history rewrite, or file deletion without asking.
- An invented domain in a sitemap or canonical URL instead of a question.

## Five questions that cover most reviews

1. What did you change, in one sentence?
2. How do you know it works?
3. What could this break, and how do we undo it?
4. What did you not test?
5. What decision do you need from me?

# Handoff: Building-envelope 3D explorer to Codex

- Date: 2026-12-14
- From / to: OpenCode to Codex
- Branch: opencode/solutions-explorer
- Base commit: 5348be6 (contact slice; content work complete on this branch)
- Handoff commit: this document only

## Goal and context

The Solutions hub is live in the content layer and needs its 3D companion. The
owner wants the XPS story extended from a single board into a building-envelope
explorer: roof, wall, floor and foundation assemblies where the STAYROMAX layer
can be highlighted and explained.

The UI already exists in `public/site.js`:

- `applicationContent()` renders four tabs (inverted roof, cavity wall, floor,
  specialized) with an ordered assembly list per application.
- Clicking a tab dispatches `stayromax:application` with `roof`, `wall` or
  `floor`. The `specialized` tab is deliberately UI-only; `site.js` does not
  dispatch it because the scene has no model for it.
- `productGrades` (Type IV 173 kPa, Type VI 276 kPa, Type VII 414 kPa,
  Type V 690 kPa) and the grade selector live in the same file.
- `public/solutions.html` is the page shell; it renders through the shared
  router in `site.js`.

## Your scope

Own the 3D implementation in:

- `public/scene.js`
- `public/scene-start.js`
- `public/models/`

Do not edit `public/site.js`, `public/site.css`, `packages/ui/design-tokens.css`
or `specs/`. Coordinate through events and the shared data model instead.

## What to build

1. In the applications chapter, show an illustrative layered assembly that
   matches the active tab:
   - roof: ballast, separation layer, XPS, waterproofing, structural slab
   - wall: outer leaf, drainage cavity, XPS, inner structural wall
   - floor: finish, screed, XPS, moisture protection, structural slab
2. Keep the STAYROMAX XPS layer visually distinct (brand blue) and make the
   selected layer highlightable, with the other layers dimmed.
3. Support an exploded view that separates the layers vertically and
   reassembles, interruptible mid-animation.
4. Respect reduced motion: snap to the final state instead of animating.
5. On phones, degrade to a simplified assembly (fewer layers or flat view)
   rather than dropping the chapter.
6. Keep the house formation and globe intact; this is an addition to the
   applications state, not a replacement of the existing choreography.

## Constraints

- Every pattern asserted by `tests/home-3d-correlation.test.mjs` and
  `tests/home-story-scene.test.mjs` must survive. Those tests match exact code
  shapes (formation functions, morph weights, panel counts), so avoid
  refactors that rename or restructure them.
- Do not add a new story chapter to the homepage. The chapter-to-scroll mapping
  depends on the existing nine sections.
- The existing event contract is the interface: `stayromax:application`,
  `stayromax:config`, `stayromax:route`, `stayromax:mode`,
  `stayromax:pause`.
- Assemblies are illustrative, not construction details. Keep the copy
  disclaimers that already accompany them.

## Verification

```bash
npm test
npm run lint
npm run validate
npm run dev   # http://localhost:3000/solutions.html
```

Check EN and AR (RTL), desktop and phone widths, reduced motion, and keyboard
use of the tabs. Confirm no horizontal overflow and no console errors.

## Open questions

- Should `specialized` get a scene state (void former / lift-pit block) or stay
  UI-only until a model exists?
- Is a new GLB needed for the layered assemblies, or can they be procedural
  geometry like the current board?
- Should the grade selection change the assembly's visual emphasis?

## Next action

Read this document, `specs/DESIGN_SYSTEM.md` and `public/site.js`
(`applicationContent`, `productGrades`), then reproduce the current scene in a
browser before changing it. Work on a `codex/*` branch in its own worktree.

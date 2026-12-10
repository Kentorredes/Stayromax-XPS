# Homepage story ↔ 3D correlation - design

Date: 2026-12-10
Author: OpenCode (implementation), reviewed by the project owner
Status: draft for approval

## Intent

The homepage 3D was replaced wholesale by a port of the SPF-XPS source story (`public/home-story-scene.js`, PR #11). The board that the owner liked disappeared, and the 3D no longer reads as connected to the nine chapters of text.

The owner's decision: go back to the original board scene and borrow only two moments from the SPF-XPS source - the **house assembly** and the **globe animation**. At **Manufacturing**, the globe replaces the factory photo; the photo and the globe are never shown together.

## Goals

- Restore the board-based homepage 3D (`public/scene.js`) with its one-pose-per-chapter correlation.
- Add the house assembly at **Applications** and the globe at **Manufacturing** from the SPF-XPS source.
- Remove the factory photo and caption from Manufacturing.
- On phones, show the 3D in a dedicated stage under the text, never behind it.
- Keep the English and Arabic copy in both `public/index.html` (static) and `public/site.js` (`home()` runtime) in sync.

## Non-goals

- No new 3D art, models, or materials beyond the two borrowed moments.
- No changes to the desktop story layout other than the two new moments.
- No new performance or export claims beyond the 105-countries reach the owner asked to copy from the EPS site.
- Not a rewrite of the other pages' 3D.

## Anti-goals (a failure even if it "works")

- Factory photo and globe visible together in Manufacturing.
- The source's six-pose choreography (K0-K5) as the homepage story.
- Text sitting on top of the 3D on a phone.
- English changed in one copy source but not the other, or Arabic left untranslated.

## Constraints

- Desktop (1280x800) and phone (390x844) must both work.
- `public/index.html` is static and `public/site.js` re-renders the same page at runtime; both carry the copy.
- Arabic must stay in sync. The owner reviews the Arabic after it is drafted.
- File ownership per `AGENTS.md`: `site.css` is Claude's, `home-story-scene.js`/`scene-start.js` are Codex's, `index.html` is Claude/Codex's, `site.js` is OpenCode's. The owner has asked OpenCode to implement this cross-domain change; other agents rebase afterwards.
- Verified claims only (`specs/PRD.md`). The 105-countries reach is the owner's explicit decision, copied from the EPS site for the same company.

## Approaches considered

1. **Restore the board scene and graft the two moments (chosen).** Use `scene.js` on the homepage again, re-enable its mobile board slots, port the house group and the globe group from `home-story-scene.js`. Smallest new 3D code; keeps the look the owner liked; the per-chapter pose system already exists.
2. **Keep the current story scene and swap its board model.** Replace the procedural board in `home-story-scene.js` with the real board and re-map the six poses. Fewer files, but the camera language and choreography the owner disliked remain, and untangling them is riskier than grafting two moments.
3. **Two scenes with a handoff.** Board scene for most chapters, a separate globe/house scene at 4 and 6. Purpose-built per moment, but two renderers and seams at every handoff.

The owner picked **1**.

## Storyboard

| # | Chapter | 3D moment | Copy |
|---|---|---|---|
| 0 | Hero | Board, hero angle | unchanged |
| 1 | Engineering | Board, edge callout | unchanged |
| 2 | Cells | Cell close-up | unchanged |
| 3 | Edges | Edge profile | unchanged |
| 4 | Applications | **House assembly** | light edit (below) |
| 5 | Products | Board with dimensions | unchanged |
| 6 | Manufacturing | **Globe**, factory photo removed | reach line added (below) |
| 7 | Quality | Quiet board | unchanged |
| 8 | Final | Board, closing | unchanged |

The old board scene already had this chapter-to-pose mapping; that is why most copy does not need to change once it is restored.

## Copy

### Applications

The chapter is an interactive set of roof / wall / floor assemblies, so the house represents the whole envelope while the tabs carry the technical detail. The default tab title currently says "An inverted roof, layer by layer", which no longer matches a house.

- EN: `An inverted roof, layer by layer.` -> `The envelope, layer by layer.`
- AR: `السقف المقلوب، طبقةً بعد طبقة.` -> `الغلاف، طبقةً بعد طبقة.`

The other two tab titles and all layer lists stay:

- `Performance within the wall.` / `الأداء داخل الجدار.`
- `A considered layer underfoot.` / `طبقة مدروسة تحت قدميك.`

Optional (stretch, only if cheap): when a tab is selected, emphasise the matching part of the house.

### Manufacturing

Remove `.photo-frame` and `.photo-caption` (the factory image and its caption). Keep the heading, paragraph and facts, and append the reach line as a second sentence of the existing paragraph (no new layout block):

- EN: `From Dammam's Second Industrial City to customers in 105 countries.`
- AR: `من المدينة الصناعية الثانية بالدمام إلى عملاء في 105 دول.`

Hub label on the globe (desktop only):

- EN: `Dammam · Factory`
- AR: `الدمام · المصنع`

## Technical plan

### `public/scene-start.js`

- Import `./scene.js` on the home route again (drop the `home ? home-story-scene.js : scene.js` branch).
- `installMobileBoardSlots()` currently skips the home page. Remove that skip so home chapters get their `.mobile-board-slot`, which `scene.js` uses to clip the canvas to a stage under the text on phones.
- Manufacturing is a `.solid-section`, so it is skipped by the slot loop today. Give it a slot too (target `[data-scene="manufacturing"]` explicitly) so the globe has a stage.
- Keep the `data-webgl` failed state on import error.

### `public/scene.js`

- Add a **globe group** ported from `home-story-scene.js` (`updateGlobe`, the sphere, dots, arcs, hub label, pulse). It is self-contained THREE code.
- Add a **house group** - the six-board wall/roof arrangement plus gables from `home-story-scene.js` K2 - and show it at the Applications pose. It **replaces** the exploded assembly there; the two are never visible together. The roof/wall/floor tabs do not drive the 3D in this version (possible follow-up).
- Weight the globe at Manufacturing and fade the board there. The board fade must follow the pose opacity on phones too: the mobile slot branch currently forces `opacity: 1`, which needs to respect the per-pose opacity for this chapter.
- Keep the existing pose table, chapter reader, and mobile slot clipping.
- Desktop framing: the copy keeps the left column and the globe sits on the right; in Arabic (RTL) both mirror, as the board poses already do.
- On phones, the globe's hub label is hidden. It is a viewport-positioned DOM label and can float outside the clipped stage; the copy already names Dammam.

### `public/home-story-scene.js`

No longer imported on the home route. Leave the file in place for now; remove it in a later cleanup once the other agents have rebased.

### `public/index.html` and `public/site.js`

Apply the copy changes above in both places, English and Arabic.

### `public/site.css`

No structural change expected. Verify the Manufacturing chapter still reads well as a single column once the photo is gone, and that the mobile slot heights give the globe room.

## Verification

- Chromium at 390x844 and 1280x800: walk all nine chapters. Each shows its intended 3D; Manufacturing shows only the globe; no factory photo anywhere.
- Phone: the 3D is visible in the stage and not behind the text (measure the painted coverage as in PR #18).
- Toggle English/Arabic and check both copy sources.
- `npm run lint`, `npm run validate`, `npm test`.

## Decisions made by the builder (to check while reading)

- Applications: the house replaces the exploded assembly. The roof/wall/floor tabs keep their layer lists but do not change the 3D in this version.
- Manufacturing: the board fades to its pose opacity (0.15) on desktop and phone alike; the globe is the only focal object.
- Desktop: copy left, globe right; mirrored in Arabic. Phone: globe in the manufacturing stage, hub label hidden.
- The 105-countries line is the second sentence of the existing Manufacturing paragraph, and nowhere else.

## Open questions

None blocking. Two possible follow-ups after this ships: making the house react to the roof/wall/floor tabs, and deciding whether the board should stay faintly visible behind the globe.

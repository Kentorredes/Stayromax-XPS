# Homepage 3D morph - design

Date: 2026-12-10
Author: OpenCode (implementation), reviewed by the project owner
Status: draft for approval

## Intent

The homepage currently cross-fades between three separate 3D objects: the XPS board, a house assembly and a Dammam globe. The owner wants one continuous object that visibly **morphs** between them instead of fading. The owner also reports that the globe still feels "on the back", and has approved relaying out the Manufacturing section to fix it.

The owner picked **Approach 1**: one set of XPS panels arranged three ways - stacked as the board, reassembled as the house, wrapped as the globe - accepting that the globe becomes a panelled sphere and the detailed board model is replaced by panels.

## Goals

- A single persistent set of XPS panels is always on screen while the story moves; only their arrangement changes.
- No cross-fade between the board, the house and the globe: opacity stays 1 through the morph.
- The globe's map details (land dots, Dammam marker, export arcs, hub label) appear once the panel shell has closed.
- The Manufacturing section is relaid out so the globe is visible while the Manufacturing text is read, on phones and desktop.
- Desktop and phone, English and Arabic.
- Reduced motion jumps to the target arrangement instead of animating.

## Non-goals

- No copy changes.
- No new models or image assets.
- No change to which chapter owns which moment (the existing per-chapter pose map stays: Applications = house, Manufacturing = globe).

## Anti-goals (a failure even if it "works")

- A visible fade, pop or double-exposure between formations.
- Two representations of the same moment on screen at once.
- The globe only reachable after the Manufacturing text has scrolled away.
- Panels crossing through each other in obvious, ugly ways.

## Constraints

- `public/scene.js` is the only 3D file for the home route; `public/site.js`/`index.html` carry the story copy; `public/site.css` carries layout.
- Phone stage is the existing `.mobile-board-slot` clipping (max-width 850).
- The XPS foam material and bead texture already exist in `scene.js`; reuse them.
- Reduced motion must stay static and readable.
- File ownership per `AGENTS.md` spans Claude, Codex and OpenCode; the owner has requested this cross-domain work and other agents rebase afterwards.

## Approaches considered

1. **One panel set, three arrangements (chosen).** Every formation is expressed as transforms for the same N panels, so the morph is a straight interpolation. Truest continuity; the board loses its detailed GLB and the globe becomes a panelled shell.
2. **Grow from the board.** Keep the detailed board and peel/bend it into the other shapes. Keeps the board look, but the board cannot really be split and the globe cannot be grown from one slab, so most of it is a visual trick.
3. **Continuous travel.** The board flies into the next shape while that shape unfolds from the arrival point. No fade, but it is "grows out of", not "morphs into".

The owner picked 1.

## The design

### The panel set

- `PANELS = 12` reusable panels. One shared box geometry, one shared foam material (the smooth XPS material), each panel its own mesh.
- A formation is an array of 12 `{ p: [x, y, z], q: [x, y, z, w], s: [x, y, z] }` targets in the panel group's local space.

### Formations

- **Board:** the 12 panels stack face-to-face along z into one slab with the board's proportions (1.25 x 0.6, total thickness from `config.thickness`). The outermost panel carries the existing stamp texture, so the object still reads as a STAYROMAX board.
- **House:** panels 0-5 become the floor, back wall, left wall, right wall and the two roof planes, using the transforms already in `createHouse()` (ported from the SPF-XPS source). Panels 6-11 shrink into the house core. Two of them become the gable triangles.
- **Globe:** panels wrap into meridian ribs around a sphere, six pairs at 30 degree steps. A smooth globe core (the existing sphere) inflates from the centre as the ribs close, and the land dots, Dammam marker, arcs and hub label become visible at the end of the morph.

### The morph driver

- The existing `current` weights gain `house` and `globe` (they already exist from the last branch); board weight is `1 - house - globe`, clamped.
- Each frame the target for panel `i` is the weighted blend of the three formations: position and scale lerped, rotation slerped.
- The existing damping in `frame()` (and its reduced-motion path) applies to the weights, so motion stays smooth and reduced motion snaps.
- The panel group is the single moving frame. The globe core, land dots, arcs, atmosphere and hub label are reparented into it, so ribs, core and overlays share one transform; the hub label projects from the core's world position. `updateGlobe()` keeps its animation and drops its per-breakpoint placement.
- The old `board`, `assembly`, `house` and `globe`-as-separate-object code paths are retired. The globe core and its overlays stay.

### Board identity

The board formation keeps the product's identity, so the visible controls do not become lies:

- The stack is built as two half-thickness skins offset by the 12 mm lap, so the shiplap seam the Engineering callout points at still exists.
- `config.finish` selects the smooth or rough material; `config.edge` keeps the shiplap or square profile.
- The stamp rides the outer panel of the stack and fades out as the board formation gives way to the house or globe.

### Applications tabs

The roof/wall/floor tabs keep switching the copy list, as agreed in the previous design; they do not drive the 3D. The exploded layer assembly is retired, since the house now owns that moment.

### Gables and geometry

All 12 panels share one box geometry. The gable ends are two thin box panels angled along the roof ridge rather than true triangles - close enough at story scale, and it keeps the one-geometry claim.

### Opacity

Pose opacity does not apply to the morph object. The Manufacturing and Quality poses dim other elements (`.15` and `.12`), but the panels stay at full opacity so nothing fades; only the formation weights change.

### Chapter to formation

| Chapter | Formation |
|---|---|
| Hero | board |
| Engineering | board |
| Cells | board |
| Edges | board |
| Applications | house |
| Products | board |
| Manufacturing | globe |
| Quality | globe closing back to board |
| Final | board |

### Manufacturing relayout

- On phones the Manufacturing chapter currently has a forced `min-height: 1040px`, which pushes its stage below the fold. Set its phone `min-height` to `0` and place the stage between the reach paragraph and the fact row, so the globe appears while the text is still being read.
- Keep the solid section transparent while it is active (existing behaviour).
- Desktop: copy in the left column, globe on the right.

### Accessibility and performance

- `prefers-reduced-motion`: jump to the target formation; the globe's arcs stay static and the pulse is off.
- 12 panels, one geometry, one material: no per-frame allocation, no new textures.
- The hub label stays desktop-only (as now).

## What is left to the builder

- Exact formation transforms and panel-to-part assignment, chosen to minimise panel crossings.
- Whether the globe core is the existing sphere or a simpler one.
- The exact insertion point of the Manufacturing stage and the CSS needed.

## Risks

- The board's detailed GLB look is lost by design; the panel stack must still read as a premium product board.
- A 12-rib globe may look sparse; the core sphere is what makes it read as a globe.
- Morph paths can intersect; assignment order matters.

## Decisions made by the builder (to check while reading)

- The globe keeps a smooth core under the ribs so it still reads as the Dammam globe, not a cage.
- Quality returns the formation to board, ending the globe cleanly.
- The board stack uses the existing stamp texture on its outer panel.
- The globe core and overlays join the panel group's transform; `updateGlobe` loses its placement code.
- Applications tabs are copy-only and the exploded assembly is retired.
- Finish/edge/stamp keep working in the board formation.
- The gables are thin angled box panels, not triangles.
- Pose opacity is ignored by the morph object.

## Open questions

None blocking.

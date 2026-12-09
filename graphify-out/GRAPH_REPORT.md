# Graph Report - Stayromax-xps-website  (2026-12-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 320 nodes · 419 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f3e2a041`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11

## God Nodes (most connected - your core abstractions)
1. `rules` - 26 edges
2. `rules` - 22 edges
3. `with` - 19 edges
4. `render()` - 17 edges
5. `render()` - 17 edges
6. `scripts` - 10 edges
7. `initialize()` - 8 edges
8. `initialize()` - 8 edges
9. `targetPose()` - 7 edges
10. `targetPose()` - 7 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (35): env, browser, es2022, extends, overrides, parserOptions, ecmaVersion, sourceType (+27 more)

### Community 1 - "Community 1"
Cohesion: 0.09
Nodes (34): api, canvas, chapters, clamp(), config, createAssembly(), createBoard(), current (+26 more)

### Community 2 - "Community 2"
Cohesion: 0.10
Nodes (34): api, canvas, chapters, clamp(), config, createAssembly(), createBoard(), current (+26 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (31): AnalyticsEvent, AnalyticsEventName, ApiError, ApiErrorCode, BoardKeyframe, Brand, CartId, CartItem (+23 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (28): description, devDependencies, eslint@^8.56.0, htmlhint@^1.1.0, prettier@^3.2.0, serve@^14.2.0, stylelint@^16.0.0, engines (+20 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (28): steps, NETLIFY_AUTH_TOKEN, NETLIFY_SITE_ID, VERCEL_TOKEN, env, if, name, run (+20 more)

### Community 6 - "Community 6"
Cohesion: 0.16
Nodes (25): aboutPage(), applicationContent(), applicationsPage(), careersPage(), cartContent(), controls(), dispatch(), footer() (+17 more)

### Community 7 - "Community 7"
Cohesion: 0.16
Nodes (25): aboutPage(), applicationContent(), applicationsPage(), careersPage(), cartContent(), controls(), dispatch(), footer() (+17 more)

### Community 8 - "Community 8"
Cohesion: 0.08
Nodes (25): stylelint-config-standard, extends, ignoreFiles, rules, at-rule-name-case, color-hex-case, color-hex-length, color-no-invalid-hex (+17 more)

### Community 9 - "Community 9"
Cohesion: 0.12
Nodes (16): jobs, lint-and-validate, runs-on, steps, name, on, pull_request, push (+8 more)

### Community 10 - "Community 10"
Cohesion: 0.22
Nodes (4): aim(), area_light(), make_box(), move_to_collection()

### Community 11 - "Community 11"
Cohesion: 0.18
Nodes (10): environment, if, runs-on, jobs, deploy, name, on, push (+2 more)

## Knowledge Gaps
- **2 isolated node(s):** `eslint:recommended`, `stylelint-config-standard`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 182 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `steps` connect `Community 5` to `Community 11`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `render()` (e.g. with `aboutPage()` and `applicationsPage()`) actually correct?**
  _`render()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslint:recommended`, `stylelint-config-standard` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Are the 9 inferred relationships involving `render()` (e.g. with `aboutPage()` and `applicationsPage()`) actually correct?**
  _`render()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.09365079365079365 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09747899159663866 - nodes in this community are weakly interconnected._
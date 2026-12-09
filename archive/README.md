# Archive — not deployed

`legacy-site/` is the previous STAYROMAX website, kept for reference only.

- Nothing here is served. Deployment publishes `public/` (`wrangler.toml` →
  `pages_build_output_dir = "public"`), so these files are not reachable on the
  live site.
- Nothing in `public/` links to this folder. Do not add links from the live
  site to `archive/`; those paths will 404 once deployed.
- Lint and HTML validation skip this folder. It is a frozen snapshot and should
  not be reformatted.
- To restore any single page, copy it back into `public/` and update its asset
  paths (it expects to sit at the same depth it did in `public/`).

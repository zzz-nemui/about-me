# ADR 0004 — Owner-managed pages and articles

Status: Proposed

## Context

The owner can draft, preview, and publish the home page. The application stores an ordered list of blocks in D1. The starter articles are bundled MDX on fixed routes. The next milestone lets an owner create pages and articles in the browser and publish them under new URLs without rebuilding.

## Decision

Keep the site-wide draft and published snapshots and the existing revision check. Add a versioned document with a home page and collections of owner-created pages and articles. Adapt legacy tool-list and version 2 documents when reading them, and write the new version when the owner saves. The currently published revision stays visible until the owner publishes a saved draft. Existing installations require no D1 schema change for this step.

A page or article has a stable identifier, a slug, a title, an optional description, and ordered content. The owner supplies all published copy, including headings and navigation link labels. Start with the existing text and link-list blocks for pages and articles. Keep the editor's interface copy in the UI and treat authored content as data. Add math and code as typed blocks in a separate increment. The bundled MDX examples and their existing URLs continue to work.

Use `/pages/:slug/` for pages and `/articles/:slug/` for articles. Require lowercase ASCII URL slugs, unique within each collection. Reject duplicate and invalid slugs at save time. Keep entry IDs stable while editing a slug. Publishing a changed slug removes the old URL. Redirects are outside this milestone. References from a page or navigation to another managed entry use its stable ID so a slug change does not break them. Validate referenced IDs before saving or publishing.

The editor lists entries and lets the owner create, edit, and remove them in the draft. Draft preview uses the authenticated editor. Public requests resolve entries against the published snapshot and return 404 for missing, deleted, or draft-only entries. Keep the existing request-size and field limits and add count limits for entries. This bounds the cost of reading and publishing a whole-site snapshot.

## First implementation slice

1. Verify in a Workers preview that an entry slug created after a build can return rendered HTML, without disrupting the bundled MDX routes or their 404 behavior. Record any vinext configuration change required by this spike before changing production routing.
2. Add document compatibility and validation tests. Cover legacy reads, slug collisions, stale saves and publishes, and draft-only entries.
3. Add one browser flow for creating a page, saving it, previewing it, publishing it, and opening its public URL. Verify that the same URL returns 404 before publication. Extend the proven flow to articles.

## Alternatives considered

Per-entry D1 rows would allow independently published entries and larger sites. They would require additional storage and a policy for navigation and cross-entry links during partial publication. Revisit this when there is a need for independent publishing or the bounded site snapshot becomes too small.

## Workers routing verification

A temporary App Router route at `/pages/[slug]/` exposed the slug in the initial HTML and called `notFound()` for a missing entry. With the original `output: 'export'` setting, vinext rejected the build because the dynamic route had no `generateStaticParams()`. Owner-created slugs are unknown at build time, so use the Workers runtime build for managed routes.

In the isolated checkout, removing `output: 'export'` let `npm run cf:build` succeed. Workers preview rendered the initial HTML for a slug chosen after the build. The probe's missing route returned 404, both bundled MDX article URLs returned 200, and an unknown article returned 404. All 18 existing Playwright tests passed against the runtime build.

The probe verified routing and rendering. The implementation still needs to resolve slugs from the published D1 snapshot and verify that saved drafts stay private.

The public routes now use the runtime build, look up the requested slug in the published D1 snapshot, and render entry metadata and blocks in the initial HTML. Development tests use a real local D1 store to verify publication, anonymous 404 responses for draft-only entries, and slug changes. The editor can switch between the home page, managed pages, and managed articles. Owners can add or remove entries, edit their slugs and blocks, and preview each entry before saving and publishing the site revision.

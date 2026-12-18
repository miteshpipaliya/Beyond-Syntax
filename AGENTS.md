<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
# Rustport development

- Keep the existing lesson IDs, grading, prerequisites, XP, learner records, list view, keyboard access, Skip, reduced motion, and NEXT_PUBLIC_RUSTPORT=off fallback.
- Never draw route lines, ribbons, or directional road arrows in the world or maps. Ordinary road markings are allowed.
- Use textured, detailed surfaces in finished scenes. Record external asset authors, URLs and licenses in public/rustport/CREDITS.md.
- Use redistributable assets. Do not use Rockstar assets or branding.
- Avoid React state updates every frame. Use refs or transient store reads.
- Run lint, typecheck, tests and build after each phase. Capture browser screenshots and compare with docs/references. Wait for user approval between phases.

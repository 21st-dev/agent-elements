# Agent Elements skill

Source for the `agent-elements` skill referenced on
[https://agent-elements.21st.dev/docs/skills](https://agent-elements.21st.dev/docs/skills).

A **skill** is a bundle of project-aware context an AI assistant (Claude Code,
Cursor, etc.) loads when it detects an Agent Elements project, so it picks the
right components, prop shapes, and composition patterns instead of
hallucinating.

## Files

- [`SKILL.md`](./SKILL.md) — the skill content. YAML frontmatter at the top is
  the canonical Claude Code skill format: `name` + `description` drive when
  the skill is triggered, the markdown body is loaded as context.

## Use it locally with Claude Code

You can install this skill manually without waiting for any distribution step:

```bash
mkdir -p ~/.claude/skills/agent-elements
cp skills/agent-elements/SKILL.md ~/.claude/skills/agent-elements/
```

Claude Code picks it up on the next start (see the
[Claude Code skills docs](https://docs.claude.com/en/docs/claude-code/skills)).

## Publish to skills.sh

[skills.sh](https://skills.sh) is the hub the docs page links to for the
`pnpm dlx skills add agent-elements` command. Publishing is a separate step
outside of this repo:

1. Follow the skills.sh onboarding for registry authors.
2. Point the bundle at this directory (or a stable snapshot of it).
3. Verify `pnpm dlx skills add agent-elements` installs the skill into
   `~/.claude/skills/agent-elements/` (or the equivalent path for other
   assistants).

Until then, the docs page links to manual install via Claude Code — no broken
promise.

## Maintenance

Keep [`SKILL.md`](./SKILL.md) in sync with:

- The component catalog in
  [`app/data/component-docs.ts`](../../app/data/component-docs.ts).
- The post-install target paths in
  [`scripts/build-registry.mts`](../../scripts/build-registry.mts) — if those
  change, the `Paths` section here must follow.
- The import table in
  [`app/data/component-docs.ts`](../../app/data/component-docs.ts)
  (`COMPONENT_IMPORT_PATH`).

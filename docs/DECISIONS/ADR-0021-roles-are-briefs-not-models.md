# ADR-0021 — Roles are briefs, not models

**Status:** Accepted · **Date:** 2026-11-28 · **Milestone:** M4c

## Context

The narrative-room proposal assumed a swarm of agents with separate memory, each pinned to a
model. This repository has one agent (`sotw-playtester`) and twelve skills that are
instructions, not running processes. The harness exposes one model per session, so a
routing table would be fiction: there is nothing to route.

The real problem was craft coverage. Prose was reviewed by gates that look at mechanics,
voice and anachronism, but nothing required a story to exist before scenes were wired, no
per-scene card recorded who wanted what, clarity was never audited, canon and drafts shared
a folder, and no page had been declared the standard.

## Decision

Roles in the narrative room are written briefs, not models:

- The five roles (director, character writer, dialogue editor, continuity editor,
  developmental editor) are definitions of **what each pass produces and what it may look
  at**, in `.agents/skills/sotw-narrative-room/SKILL.md`.
- One session may play every role. Independence is enforced by the artefact, not by a
  separate process: the critique sees the brief and the draft, never the reasoning that
  produced them.
- Story architecture and dialogue drafting use the best free model available at the time.
  Code, gates and formatting stay on the working model. No model is pinned anywhere in the
  repository, and nothing in the pipeline depends on which model wrote a scene.
- The quality levers are the artefacts — story, card, budgeted brief, clarity rubric,
  benchmark — plus the critique-and-revise cycle with a cap of two revisions before the
  structure is redesigned.

## Consequences

- The pipeline works with any model, including a future better one, without edits.
- Nothing may claim a model wrote something; provenance records the human decision and the
  artefact, which is what the design owner can actually audit.
- When an artefact is weak, the fix is the artefact. A better model will not repair a story
  that was never planned.
- No automated taste scoring exists or is planned: the benchmark is read by the design
  owner, never ranked.

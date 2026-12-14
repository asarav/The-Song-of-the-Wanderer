# M9k — Act I world references: who rules, and what people remember

**Outcome:** Act I's copy and dialogue carry the reasons the world is the way it is — who
rules, which war is still being paid for, where a house's claim comes from, why the road has a
toll — in short lines from people with a reason to speak. No walls of text, no narrator.
**Depends on:** M9g, M9j. **Feeds:** M10-T00.
**Design:** `docs/design/act-one-dossier.md` §"Who rules, and what people remember".

## Tasks

### M9k-T01 — The facts, with status

- [ ] Give every ruler, past war, noble claim, toll and border a fact id and a provenance
      status, following the dossier table. A ruler whose name is uncertain for the act's year
      appears as an office, not a name.
- [ ] Add the fact ids to `docs/design/act-one-dossier.md` and to the codex plan, so a codex
      entry can be unlocked by the scene that teaches it.
- [ ] `pnpm canon:check` and `pnpm content:lint` pass with the new facts.

### M9k-T02 — Four kinds in play

- [ ] Every Act I region carries at least two references, drawing on the four kinds: a ruler,
      a past war, a noble's claim, or the reason a road, toll or border exists.
- [ ] Each reference is a line or two in a scene, a dialogue card or an ambient beat, and each
      has a speaker with a reason to say it.
- [ ] Kadesh, the treaty, Nihriya and the taking of Babylon are used only where a speaker could
      know them: an old soldier for Kadesh, a scribe for the treaty, an officer for Nihriya, a
      priest or a divided family for Babylon.

### M9k-T03 — Ambient and codex

- [ ] Ambient lines at gates, markets, temples and harbours carry references that need no
      reply: a toll, a muster, a king's name in a prayer.
- [ ] A codex entry appears only after the scene or line that teaches it. No entry is shown
      before it is learned.
- [ ] No reference repeats the same fact twice in one region.

### M9k-T04 — Length and honesty

- [ ] No reference runs past two sentences, and none explains a system.
- [ ] No hindsight: nobody says the age is ending, and nobody names a people who have not come.
- [ ] A wrong reference is authored as wrong, and a later source can correct it.
- [ ] `pnpm prose:lint`, `pnpm content:lint` and `pnpm story:check` pass.

## Acceptance

- [ ] Each Act I region has at least two world references from the four kinds.
- [ ] Every ruler named in copy has a documented name; every other ruler appears as an office.
- [ ] No reference line is longer than two sentences.
- [ ] Every reference has a speaker, a reason and a fact id with a status.
- [ ] Codex entries unlock only after the reference that teaches them.
- [ ] `pnpm check` passes.

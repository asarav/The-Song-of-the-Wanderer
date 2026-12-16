# Canon register

Everything content may assume. A document is canon when `status: canon` sits in its front
matter **and** it is listed here; `pnpm canon:check` fails on either half being missing.
Anything under `docs/design/drafts/`, or marked `status: draft`, is working material: it
may contradict canon while it is being worked out, and no story, card or content file may
cite it as settled.

The distinction is the one the narrative-room pass was built on: approved facts cannot be
changed casually, working material is expected to churn, and the two must never be
confused in the same breath.

## Where each fact lives

A fact is written once and pointed at from elsewhere. When two pages disagree, the first one
in this list wins.

| Fact                                                | Owner                            |
| --------------------------------------------------- | -------------------------------- |
| Act windows and regional anchors                    | `00-timeline.md`                 |
| Act dates, story time and skips                     | `act-clock.md`                   |
| Act promises, shapes and the thematic spine         | `03-acts.md`                     |
| Rules an act obeys, main threads, war outcomes      | `threads-and-climaxes.md`        |
| Rules a line obeys                                  | `writing-guardrails.md`          |
| Act I wants, costs, unknowns, rulers and references | `act-one-dossier.md`             |
| Places, landscapes and what people live on          | `05-the-world-in-1230.md`        |
| Cast wants, pressures and through-lines             | `cast-threads.md`, `characters/` |
| What a destination is like for a day                | `dossiers/`                      |
| What gets built, and in what order                  | `docs/milestones/`               |
| Why a choice was made                               | `docs/DECISIONS/`                |
| What happened when                                  | `docs/WORKLOG.md`                |

## World and history

- `00-timeline.md` — the long chronology the game runs through.
- `01-regions.md` — the regions the timeline reaches, and what each is for.
- `05-the-world-in-1230.md` — the world as it stands when the slice opens.
- `04-demography.md` — who lives where, and the age and household profile of each place.
- `06-observances.md` — the five seasons, local festivals, weather and the one reported
  sign: what content may assume about the year, and what it must not claim.

## Story and protagonist

- `07-player.md` — the reader every scene is written for: what they know, what they do not, and the reader test.
- `02-protagonist.md` — the traveler, the mystery ladder, and what is never explained.
- `03-acts.md` — the act structure, the thematic spine, and the intended emotional arc.
- `act-clock.md` — when each act starts, how much story time passes inside it, and what the
  player sees of the skips. The single source for act dates.
- `threads-and-climaxes.md` — the five thread sizes, the eleven rules an act obeys, the main
  thread of each act, and the fixed history each one sits in.
- `stakes-and-provisioning.md` — what the player is risking, and what it costs to go on.

## Cast and places

- `cast-threads.md` — each recurring character's want, pressure and through-line.
- `characters/` — one brief per authored character, from the character template.
- `dossiers/` — one dossier per destination, from the destination template.
- `act-one-dossier.md` — the Act I wants, costs, unknowns and where each is surfaced; and
  the rulers, past wars and noble claims its copy may name.
- `cast.json` — the cast summary the generated design tables are built from.
- `canon/facts.json` — the machine-checked facts the timeline, content and docs agree on.

## Systems that shape writing

- `afflictions-and-road-hazards.md` — what can go wrong on the road, and how it reads.
- `contracts.md` — the nine slice contracts, their parties, the repeatable land escorts and
  the merchant/palace tension.
- `escort-work.md` — escort work: the four escorts, the repeatable rule and what failing costs.
- `clarity-rubric.md` — the seven rules a scene has to pass before a reader sees it.
- `act-one-character-art-briefs.md` — the canonical look for recurring Act I speakers and
  the Sibtu plate audit, including the rejected residual plates.
- `writing-guardrails.md` — the rules our design added: no ledger framing, history does not
  bend, short Act I lines, earned access, one voice, and the four proof lines on a scene card.
- `copy-review.md` — the editorial pass: economy, AI-slop shapes, scene contracts and the forest/tree review pipeline.
- `difficulty.md` — the numbers a scene may lean on without retuning the slice.

## Working material, deliberately not canon

- `dialogue-audit.md` — a post-hoc audit of what each recurring scene is for.
- `slice-arc-audit.md` — an audit of which threads are complete in the slice.
- `generated/` — tables written by tools; never cited, always regenerated.
- `drafts/` — proposals and unfinished work.
- `stories/`, `cards/`, `briefs/` — the planning pipeline's own artefacts.

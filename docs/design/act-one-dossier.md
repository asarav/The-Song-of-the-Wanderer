---
status: canon
---

# Act I dossier

**Status:** authored · 2026-12-06
**Scope:** the opening, Ugarit, Cyprus and Emar in `pack.slice`.
**Gate:** `pnpm story:audit`.

The act is one offer after another, each made by someone with work and something to lose.
This dossier records the ordinary want, the cost and the thing that can only be learned
there. It is a map of the content, not a script.

## The opening

|               |                                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Ordinary want | Sell two jars of oil and become a name the harbor will write down.                                                     |
| Cost          | The gate shuts at dark. A stranger who is late sleeps on the mole or pays the harbor master.                           |
| Unknown       | Why a porter holds the traveller's eye a moment too long, and what the name will be worth here.                        |
| Paid off in   | `dlg.slice.opening`; `journal.slice.opening`; the three aim entries and the first person the traveller chooses to ask. |

## Ugarit

|               |                                                                                                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ordinary want | Amnit wants the winter ledger to balance without a public quarrel; Hannu wants the gate to stay his; Belet wants the hymn to keep its name; Sibtu wants a woman's cloth to stay in the workshop.         |
| Cost          | Grain measured short, a sealed tablet carried past a guard, a hymn copied with a name changed, a workshop that can lose the quarter.                                                                     |
| Unknown       | The archive keeps a second script almost nobody past the next port reads; the palace's letter is sealed and the seal is the point.                                                                       |
| Paid off in   | `arc.amnit.ledger`, `arc.ugarit.hannu-gate`, `arc.ugarit.belet-votive`, `arc.ugarit.sibtu-house`; errands `grain-palace`, `grain-share`, `escort-sibtu`, `letter-shipti`; `codex.ugarit`, `codex.names`. |

## Cyprus

|               |                                                                                                                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ordinary want | Kinyras wants a share held without a seal that can be read against him; Ada wants the yard's copper weighed honestly once; Shipti wants a letter that is not from her brother.                            |
| Cost          | A partnership bought in silver, two ingots carried across the island, a palace letter put in a woman's hand.                                                                                              |
| Unknown       | Who the nameless buyer is, and why the copper yard will pay a stranger to carry what its own men would sell.                                                                                              |
| Paid off in   | `arc.cyprus.kinyras-share`; errands `tin-ada`, `copper-buyer`; `escort-sibtu` handover with Amnit; `letter-shipti` handover with Shipti; `codex.cyprus`, `codex.alashiya`; `rumor.cyprus.nameless-buyer`. |

## Emar

|               |                                                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ordinary want | Bēlessunu wants her grain count heard without the temple losing face; Shaggar-abu wants the feast measured on time; Dagan-belu wants the elders' court to keep its authority.   |
| Cost          | Carry a short count into a room where the temple and the king will each hear it differently.                                                                                    |
| Unknown       | What the count is short of, and whether the elders will settle it or make the temple carry the difference.                                                                      |
| Paid off in   | `arc.emar.temple-count`; `contract.emar.feast-measure`; `promise.emar.count`; seven `journal.emar.*` entries; `codex.emar`; `rumor.emar.short-count`; the elders' court scenes. |

## Who rules, and what people remember

Act I's copy and dialogue name the world for a reason: a road has a toll because a king needs
an army, a shrine is poor because a treaty moved the border, and a family is careful because
someone lost a war two generations ago. The references stay short, and each one comes from a
person with a reason to speak.

| Place                       | Who rules                                               | What the game may say                                         | Status                                                             |
| --------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Hatti**                   | Tudhaliya IV                                            | "the king in Hattusa"; queen Puduhepa by those who served her | documented                                                         |
| **Egypt**                   | Ramesses II, then Merneptah                             | "the king", "the old king", "the great wife"                  | documented                                                         |
| **Assyria**                 | Tukulti-Ninurta I                                       | "the king of Ashur"                                           | documented                                                         |
| **Babylon**                 | Kashtiliash IV, then Adad-šuma-uṣur                     | "the king of Babylon", "the god's steward"                    | documented                                                         |
| **Ugarit**                  | its own king, under Hittite overlordship                | "the king", "the palace", the queen mother                    | documented office; the king's name for the act's year is uncertain |
| **Alashiya**                | a king the letters treat as Egypt's brother             | never a name: "the king of Alashiya"                          | documented office; personal name unknown                           |
| **Byblos, Kadesh, Emar**    | local kings, under Egypt or Hatti; Emar also has elders | "the king", "the elders", "the garrison"                      | documented institution; names uncertain for the year               |
| **Mycenae, Pylos, Knossos** | a wanax and his officials                               | "the king", "the wanax", "my lord"                            | documented office; the Atreus story is legend, not record          |

### Four kinds of reference

1. **A ruler.** Who holds the road, who is owed, who will hear a petition. One line, and only
   if the speaker would care.
2. **A past war.** Kadesh (c. 1274), the Egyptian–Hittite treaty (c. 1259), Nihriya
   (c. 1230), the taking of Babylon (c. 1225): a veteran, a widow, a scribe, or a man paying a
   debt to a shrine.
3. **A noble's claim.** Why a house has its land, its seat at the gate, or its grudge. The
   claim is a person's, and it can be wrong.
4. **Why the road is like this.** A toll, a garrison, a treaty clause, a border that moved. The
   reason is historical, and the person paying it says so.

### The rules

- **A ruler is named only where the name is documented.** Otherwise the office: the king, the
  old king's son, the woman who rules in his name.
- **Every reference has a mouth and a reason.** No narrator explaining the world.
- **One or two sentences.** No "as you know", no lecture, no list of kings.
- **A reference can be wrong.** People misremember names, inflate armies and blame the wrong
  king. If it is wrong, another source can correct it later.
- **No hindsight.** Nobody in Act I says the age is ending, and nobody names a people who have
  not come.
- **Each reference cites a fact id and a status**, so the codex can teach it after the scene
  and content lint can check it.

## What the act refuses

- A person who only hands out work. Every issuer is also in an arc, and the arc can end
  without the player.
- A contract nobody offers. Every Act I errand has a scene that proposes it and a scene
  that closes it.
- A codex entry shown before it is learned. Place and people entries wait on a fact a
  scene teaches.
- A journal entry nothing writes. Every entry is referenced by a scene, an event or a
  choice.
- A repeated long beat or a template echo. `story:audit` fails one.
- A scene over the CONTENT §4 budget: 1,200 words, 400 codex words, 12 cast, seven
  choices, 80 characters per choice label.

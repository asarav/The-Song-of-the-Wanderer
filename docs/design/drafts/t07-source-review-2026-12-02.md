---
status: draft
---

# M9-T07 — source review of the historical claims, 2026-12-02

**What this is:** the nine load-bearing historical claims in the M9 dossiers and destination
content, checked with the sources open. **What it is not:** the independent review T07 asks
for. The reader who did this wrote the content. The pass converts each claim into a cited
verdict so that a reviewer who did not write the content can accept or refute it in one
sitting; T07 stays open until that person is named.

## Method

Claims were taken from the evidence ledgers of the eleven dossiers, from the phase table, and
from the player-facing codex entries — the only place the game states history in its own
voice. Each was checked against a literature summary or an edition-level summary listed at the
end, not against the dossier's own notes. Where the content asserted something the sources
contest or leave open, that was treated as a defect and fixed, not footnoted.

The subagent review route is unusable while the platform returns `freebuff_catalog_stale`
(409); the record of that refusal is in `t07-independent-review-blocked-2026-12-02.md`.

## Verdicts

| #   | Claim in the game                                                                 | Where                                           | Verdict           | Basis                                                                                                                                                                          |
| --- | --------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Kadesh is Tell Nebi Mend on the Orontes, occupied through the Late Bronze Age     | `dossiers/kadesh.md`, `dest.kadesh`             | holds             | Identification is accepted; LBA levels are only partly exposed, which the dossier already says in its open questions                                                           |
| 2   | A battle was fought there and a treaty ended the war                              | `dest.kadesh` intro, provenance                 | holds             | Battle 1274 BCE; Egyptian–Hittite treaty c. 1259 BCE; the intro's "older than most of the soldiers here" is consistent at 1230                                                 |
| 3   | A shekel of silver weighed about 9–10 g on this coast                             | `codex.shekel`, `codex.mina`                    | holds             | 9.4 g for the Ugarit/Syrian shekel in the weighed-metal literature                                                                                                             |
| 4   | Fifty shekels made a mina, sixty minas a talent                                   | `codex.shekel`, `codex.mina`                    | contested — fixed | The 50-shekel mina is the common Syrian count; Ugarit's own tablets are argued to use 60 shekels to the mina and 50 minas to the talent. Both give 3,000 shekels to the talent |
| 5   | The talent was of the order of 28 kg                                              | `codex.mina`                                    | holds             | 3,000 × 9.4 g ≈ 28 kg under either division                                                                                                                                    |
| 6   | Ugaritic was an alphabetic cuneiform of about thirty signs, written left to right | `dossiers/ugarit.md`                            | holds             | 30 signs, left to right, 14th–12th c. BCE                                                                                                                                      |
| 7   | A Hittite king cannot be securely named for 1230                                  | `dossiers/hattusa.md` open questions            | holds             | Tudhaliya IV is the plausible reign (c. 1237–1209), and the dossier declines to assert him; naming him would be a claim, not an error                                          |
| 8   | Pylos was destroyed around 1180, after this phase ends                            | `dossiers/pylos.md`, phase table                | holds             | Destruction conventionally c. 1180 BCE; the phase boundary of 1185 keeps the game before it                                                                                    |
| 9   | Rhodes was in Mycenaean-period contact with Cyprus and the Aegean                 | `dossiers/rhodes.md`                            | holds             | Ialysos shows Cypriot imports peaking in LH IIIA2, with the island's political unity left open as the dossier has it                                                           |
| 10  | Cyprus was a copper source called Alashiya abroad; its script is undeciphered     | `codex.cyprus`, `codex.alashiya`, `dest.cyprus` | holds             | Enkomi's copper workshops and the Alashiya correspondence are attested; the identification is widely but not universally accepted, which both entries say                      |

## Findings

1. **The mina was asserted as a local fact (fixed).** `codex.shekel` said "**Fifty shekels**
   make **one mina**" and `codex.mina` opened "A **mina** is fifty shekels", both with
   `documented` provenance. The count is not fixed: the Ugaritic archives are argued to use
   60 shekels to the mina with 50 minas to the talent. The prose now says the count depends on
   whose weights are on the mat, rests the stable figure on the talent's 3,000 shekels, and the
   provenance note records both counts and why the screen declines to pick one. No rule reads
   the mina, so nothing in play changed.
2. **A Cypriot called her own island Alashiya (fixed).** `codex.cyprus` tells the player that
   "the people of the island do not call it Alashiya. That is what other people's scribes call
   it." Shipti, who is Cypriot, used the name three times in her inn dialogue. The three lines
   now say "the nameless copper man"; the epithet still identifies him, and the codex and the
   dialogue no longer contradict each other in the same harbor.
3. **A gate guard shares the reigning king's name (accepted, not changed).** `char.hattusa.tudhaliya`
   is a fictional walk-on at Hattusa in 1230, when Tudhaliya IV is the plausible king. Hittite
   name stock was narrow and dynastic names recur, and no scene makes him royal; the provenance
   says `fictional`. Left as authored. If a player reads the guard as the king, the fix is a
   rename to a non-royal attested name, which costs three references.
4. **The dossier bibliographies cite "general" works (open).** Only Hattusa names an edition
   (Bryce 2005). The claims above are checkable, but a reader cannot follow a dossier to a page.
   Named editions are M10 documentation work rather than a content defect.
5. **Kadesh is honest about its archaeology (no change).** The dossier stages a ford, a muster
   and a market, and its open questions say the garrison's size and permanence are debated —
   which matches a site whose Late Bronze Age levels are only partly exposed. No architecture
   is asserted from the excavations.

## What this pass did not check

- The local title of Byblos's city goddess and the name of Kadesh's storm god: both dossiers
  hedge, and no player-facing line names either, so there is no claim on screen to check.
- Prices, cargo weights, fares, schedules, crowd sizes and every individual: declared
  fictional in their provenance blocks.
- Aegean cult detail beyond the palace-administration frame the content uses.

## For the independent reviewer

Read the verdicts and the five findings. If you accept the verdicts, the dossiers' open
questions as they stand, and the two fixes, T07's second box can be ticked with your name on
that basis. If you refute a verdict, name the claim and the source; the provenance block of
that entry is where the change belongs. The 409 is not a reason to skip this: it only means
the subagent route is unavailable.

## Sources

- Pfälzner, "Levantine Kingdoms of the Late Bronze Age" (2012) — Qadesh/Tell Nebi Mend
  identification; LBA exposure at the tell; battle 1275/1274 and treaty 1259.
  <https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Levant/LevantLBA-Pf%C3%A4lzner2012.pdf>
- Britannica, "Battle of Kadesh" — date, combatants, chariot numbers, treaty.
  <https://www.britannica.com/event/Battle-of-Kadesh>
- "The Metal Trade of Ugarit and the Problem of Transportation of Commercial Goods", IRAQ
  (Cambridge) — shekel 9–9.4 g; the 60-shekel mina and 50-mina talent argued from the tablets.
  <https://www.cambridge.org/core/journals/iraq/article/abs/metal-trade-of-ugarit-and-the-problem-of-transportation-of-commercial-goods/288D631EBD77E72D691B387AAD0453D3>
- "Weights in Context", AJA 112.2 review — Levantine shekels, Ugarit/Syrian c. 9.4 g.
  <https://ajaonline.org/book-review/551/>
- Mnamon (SNS), "Ugaritic" — 30 consonantal signs, 14th–12th c. BCE.
  <https://mnamon.sns.it/index.php?id=30&lang=en&page=Scrittura>
- Bryce, _The Kingdom of the Hittites_ (2005), king list — Tudhaliya IV c. 1237–1228 and
  1227–1209.
  <https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Hittites-Bryce2005.pdf>
- Davis (ed.), _A Greek State in Formation_ (Luminos) and "Pylos: From princes to a palace" —
  palace destruction c. 1180 BCE.
  <https://www.luminosoa.org/books/136/files/72517d04-26fd-45b2-997e-161e768d56bb.pdf>
- Markétou, "Rhodes and Cyprus in the Bronze Age" — Ialysos as a maritime hub; Cypriot
  imports peaking in LH IIIA2.
  <https://www.academia.edu/download/29930067/TOULA_MARKETOU.pdf>
- "One city to rule them all? The production of copper in Enkomi, Cyprus" (2024) — Enkomi's
  copper workshops and their organisation.
  <https://link.springer.com/article/10.1007/s12520-024-02067-5>
- Mnamon (SNS), "Cypro-Minoan" — undeciphered, c. 200 documents; Livius, "Enkomi" — Alashiya
  in Amarna and other correspondence, on Cyprus.
  <https://mnamon.sns.it/index.php?id=34&lang=en&page=Scrittura>

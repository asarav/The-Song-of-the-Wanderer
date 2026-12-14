# cyprus-arrival — checkpoint session (the arrival scene and the first room)

**Session type: agent session (not human evidence).**

**Checkpoint:** `cyprus-arrival` · **Seed:** `cargo-8` · **Loaded:** day 95, Cyprus,
85 silver, one copper ingot, pending `dlg.cyprus.arrival@door`.
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`,
Chrome 1280×800.
**Persona:** curious traveller.

## Run

1. The checkpoint opens **inside the arrival scene** — the town "rises up gray and long", the
   inn's two rooms and courtyard, Shipti in the doorway: "You came over the water, then.
   Everyone comes over the water." (This is the landfall scene the earlier report said was
   missing at Emar; at Cyprus it plays.)
2. _What is the price of a room?_ → "A night, and keep your cargo where you can see it. The
   yard is honest. The harbor is not." → _Take the room. Costs 3 shekels · 1 day_.
3. _Take the room._ → **day 95 → 96, silver 85 → 82**, health 6, back to the chart.

## Branches

| Branch                                                                   | Class       | Mark                               |
| ------------------------------------------------------------------------ | ----------- | ---------------------------------- |
| `evt.cyprus.arrival` / `dlg.cyprus.arrival` door                         | **crossed** | scene presented on load            |
| `dlg.cyprus.arrival` → _What is the price of a room?_                    | **crossed** | room node, price 3 shekels + 1 day |
| _Take the room._                                                         | **crossed** | day +1, silver −3                  |
| _In a small boat, and I paid for the privilege_ / _I sleep where I land_ | not taken   | same node                          |
| `promise.shipti.brother` / letter shelf                                  | not reached | needs the `letters` branch         |

## Verdict

Arrival content exists and is good — the smell of charcoal arriving before the harbour does
more work than any of the Emar map cards. **B18's Emar claim was already withdrawn**, and
this run is the positive control: where an arrival scene is authored and the player arrives
through normal play, it plays. Nothing new to file from this checkpoint.

# Tier B — the machine-coverage debt, named (historical snapshot)

The counts below are the 2026-12-09 run, kept verbatim. The reach figure in the same sitting was
later found to be a tool blind spot: `coverage:reach` ignored the `sceneNode` opening of generated
road variants. The live report is 497/497 reachable, 0 DEAD.

Captured from `pnpm coverage:choices` on 2026-12-09, last run after the S19 attempt, on the working
tree above `e87f8bd`. The tool prints every node no scenario visits and every answer no scenario
takes, grouped by dialogue; the accepted reason for each is its entry in
`content/quality-baseline.json`. Output, verbatim:

```
dlg.ugarit.amnit.meeting
  choice advice/counsel-board
  node advice-board
  choice advice-board/counsel-again-board
  choice advice-board/counsel-leave-board
  node board-due
  choice board-due/weigh-the-morning
  choice board-due/not-yet-board
  choice harbour/which-road-goes
  choice harbour/thank-her-and-go
  node inland-road
  choice inland-road/remember-the-road
  choice inland-road/ask-about-the-market
  … 9 more
dlg.byblos.abiram.meet
  choice yard/ask-about-the-brother
  choice yard/name-your-own-business
  choice contract/ask-what-he-wants
  node brother
  choice brother/ask-why-you
  choice brother/refuse-the-errand
  node price
  choice price/take-the-figure
  choice price/leave-the-figure
  choice price/ask-the-canaanite-word
  choice offer/leave-the-tally
dlg.byblos.abiram.refused
  node close
dlg.byblos.abiram.resolve
  node road
  choice road/cover-the-debt
  choice road/hold-the-road
dlg.byblos.abiram.settled
  node close
dlg.byblos.nebet.again
  node return
  choice return/write-against
  choice return/leave-tablets
dlg.byblos.nebet
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/pay-for-the-rendering
  choice account/ask-about-the-second-tally
  node close
  choice close/go-on
dlg.cyprus.ada.smithy
  choice advice/counsel-bench
  node advice-bench
  choice advice-bench/counsel-again-bench
  choice advice-bench/counsel-leave-bench
  node bench-due
  choice bench-due/work-the-morning
  choice bench-due/not-yet-bench
  choice again-tin/do-you-need-tin
  choice again-tin/i-have-the-copper
  node again-word
  choice again-word/ask-what-is-on
  choice again-word/leave-her-to-it
  … 2 more
dlg.cyprus.amnit.collection
  node return
dlg.cyprus.amnit.ledger-bad
  node present-after
  choice present-after/leave-it-closed
  choice present-after/offer-the-yard-again
  node yard
  choice yard/offer-to-make-it-right
  choice yard/let-the-ledger-close
dlg.cyprus.amnit.ledger-settled
  node force-after
  node silver-after
  node yard
  choice yard/ask-what-she-owes
  node answer
  choice answer/leave-her-to-it
dlg.cyprus.amnit
  node advice
  choice advice/counsel-witness
  choice advice/counsel-debt
  choice advice/counsel-done
  node advice-witness
  choice advice-witness/counsel-again-witness
  choice advice-witness/counsel-leave-witness
  node advice-debt
  choice advice-debt/counsel-again-debt
  choice advice-debt/counsel-leave-debt
  choice again/what-is-worth-the
  choice again/let-her-work
  … 6 more
dlg.cyprus.arrival
  choice door/what-is-the-price
  choice door/i-sleep-where-i
  choice room/not-at-that-price
  choice room/take-the-room
  node outside
  choice outside/remember-the-smithy
dlg.cyprus.charcoal
  choice yard/take
  choice yard/watch
  node take-result
  choice take-result/leave-take
  node watch-result
  choice watch-result/leave-watch
dlg.cyprus.copper-offer
  choice offer/ask-him-to-translate
  choice offer/not-today
  node mediated
  choice mediated/back-to-offer
dlg.cyprus.enkomi-news
  choice news/buy-answer
  choice news/refuse-news
  node buy-result
  choice buy-result/leave-buy
  node refuse-result
  choice refuse-result/leave-refuse
dlg.cyprus.harbour.net
  choice shore/work-the-knot
  choice shore/ask-whose
  node whose
  choice whose/hold-the-edge
  choice whose/work-the-knot
  choice whose/cut-it-free
  node knot
  choice knot/shrug
dlg.cyprus.hospitality
  node bench
  choice bench/pay-for-the-bench
  choice bench/owe-the-yard-a-morning
  choice bench/take-the-inn
  node paid
  choice paid/leave-paid
  node guest
  choice guest/leave-guest
dlg.cyprus.kinyras.arc
  node open
  choice open/ask-what-is-at-stake
  choice open/step-back
  choice choice/cover-the-share
  choice choice/break-the-seal
  node close
  choice close/go
dlg.cyprus.kinyras.meeting
  choice greet/ask-who-holds-the-island
  choice greet/pay-for-the-cypriot
  choice again/show-him-the-seal
  choice again/ask-about-the-yard-copper
  node after-deal
  choice after-deal/what-is-copper-worth
  choice after-deal/show-him-the-seal
  choice after-deal/leave-him-to-the
  choice after-deal/ask-about-the-yard-copper
  choice share/i-will-think-about-it
  node ada-errand
  choice ada-errand/take-the-copper
  … 5 more
dlg.cyprus.kinyras.refused
  node close
dlg.cyprus.kinyras.settled
  node close
dlg.cyprus.night-kiln
  choice greet/ask-why-she-is
  choice greet/leave-her-to-it
  node why
  choice why/ask-what-she-thinks
  choice why/let-her-get-back
  node worth
  choice worth/leave-her-the-dark
  node again
  choice again/ask-whether-the-mold
  choice again/sit-with-her-until
  node mend
  choice mend/let-her-get-back
dlg.cyprus.shipti.inn
  choice letters/deliver-hannu-letter
  node hannu-letter
  choice hannu-letter/leave-the-letter-with-her
dlg.cyprus.temple-votive
  choice shrine/let-the-smoke-hear-yes
  choice shrine/i-am-not-an-offering
  choice shrine/watch-before-i-answer
  choice shrine/i-do-not-know-what-i-am
dlg.cyprus.tiro
  node greet
  choice greet/ask-what-he-needs
  node thanks
  choice thanks/leave-him-to-the-tide
dlg.cyprus.yard.pouring
  choice bench/hold-the-blade
  choice promised/hold-the-blade
  choice pour/step-back
dlg.emar.belessunu.temple
  choice greet/ask-about-the-two-kings
  choice greet/leave-the-doorway
  node kings
  choice kings/remember-the-two-kings
  node again-count
  choice again-count/leave
  node advice
  choice advice/counsel-count
  choice advice/counsel-leave-count
  node advice-count
  choice advice-count/counsel-carry-count
  choice advice-count/counsel-drop-count
dlg.emar.dagan-belu.gate
  choice greet/ask-whose-names
  choice greet/ask-what-the-peace-costs
  choice greet/go-through
  choice list/give-name-and-house
  choice list/give-a-false-name
  node toll
  choice toll/pay-the-gate
  choice toll/ask-what-fee-buys
  node again-known
  choice again-known/go-on
  node again-false
  choice again-false/leave-it
  … 3 more
dlg.emar.shaggar-abu.market
  choice greet/ask-who-the-elders-are
  choice greet/step-away
  choice wool/buy-the-cloth
  choice wool/ask-for-credit
  choice wool/leave-the-wool
  choice errand/leave-the-errand
  node elders
  choice elders/remember-the-elders
  node advice
  choice advice/counsel-ask-credit
  choice advice/counsel-leave-hub
  node advice-credit
  … 8 more
dlg.emar.temple-count.refused
  node refused
dlg.emar.temple-count.settled
  node settled
dlg.emar.temple-count
  node open
  choice open/ask-who-hears-this
  node court
  choice court/back-to-the-count
  choice choice/let-her-speak
dlg.hattusa.kupanta.again
  node return
  choice return/read-correction
  choice return/ask-which-seal
dlg.hattusa.kupanta
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/pay-for-the-reading
  choice account/ask-about-the-road-tongue
  node close
  choice close/go-on
dlg.journey.exhaustion
  node returned
  choice returned/take-stock
  node stock
  choice stock/get-up
dlg.kadesh.ahat-milku.again
  node return
  choice return/carry-forward
  choice return/wait-for-water
dlg.kadesh.ahat-milku
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/pay-for-the-akkadian
  choice account/ask-about-the-watch-list
  node close
  choice close/go-on
dlg.kadesh.teshub-milku.meet
  choice ford/ask-who-is-lying
  choice ford/offer-a-witness
  choice case/ask-for-the-fee
  node belief
  choice belief/name-the-habit
  choice belief/step-back-from-it
  node offer
  choice offer/accept-the-witness
  choice offer/refuse-the-witness
  choice hearing/leave-the-ford
dlg.kadesh.teshub.refused
  node close
dlg.kadesh.teshub-milku.resolve
  node hearing
  choice hearing/pay-the-difference
  choice hearing/hold-the-ford
dlg.kadesh.teshub.settled
  node close
dlg.knossos.arrival
  choice gate/wool-and-no-one
  choice gate/ask-what-the-palace
  choice gate/wait-for-the-porters
  choice wool/ask-how-long
  choice wool/give-the-yard
  node count
  choice count/say-wool
  choice count/ask-who-reads
  node reads
  choice reads/go-through
  node porters
  choice porters/state-your-cargo
  … 2 more
dlg.knossos.kore.again
  node return
  choice return/count-again
  choice return/leave-chalk
dlg.knossos.kore
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/ask-about-the-wool-count
  node close
  choice close/go-on
dlg.mycena.klymenos.again
  node return
  choice return/name-the-house
  choice return/leave-blank
dlg.mycena.klymenos
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/ask-the-mycenaean-word
  choice account/ask-about-the-gate-name
  node close
  choice close/go-on
dlg.pylos.arrival
  choice landing/give-your-name
  choice landing/ask-whose-list
  choice landing/look-at-the-palace
  choice list/correct-the-number
  choice list/let-the-number
  choice correct/remember-the-month
  node record
  choice record/ask-missing
  choice record/make-sure
  node missing
  choice missing/leave-him-to-it
  node silence
  … 2 more
dlg.pylos.echephron.again
  node return
  choice return/enter-both-names
  choice return/choose-one-name
dlg.pylos.echephron
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/ask-about-the-bay-record
  node close
  choice close/go-on
dlg.rhodes.arrival
  choice quay/ask-which-harbor
  choice quay/follow-the-rope
  choice quay/read-the-masts
  choice dues/ask-who-keeps
  choice dues/choose-the-north
  choice book/remember-two-books
  node rope
  choice rope/ask-what-waiting
  choice rope/leave-the-rope
  node waiting
  choice waiting/take-the-south
  node read
  … 2 more
dlg.rhodes.iason.again
  node return
  choice return/recount-load
  choice return/sign-as-stands
dlg.rhodes.iason
  node greet
  choice greet/ask-what-is-wrong
  choice greet/offer-a-hand
  choice greet/say-you-are-passing
  node account
  choice account/name-a-price
  choice account/take-the-count
  choice account/leave-it
  choice account/ask-about-the-dues-list
  node close
  choice close/go-on
dlg.road.ambush
  node rockslide
  choice rockslide/pay-for-the-stones
  choice rockslide/stand-under-the-slope
  node night-shapes
  choice night-shapes/pay-for-the-night
  choice night-shapes/kick-the-coals
  node bridge-block
  choice bridge-block/pay-the-blocked-bridge
  choice bridge-block/help-move-the-cart
  node after
  choice after/walk-on-from-the-ambush
dlg.road.cargo
  choice shifted-load/cargo-load-help-retie
  choice shifted-load/cargo-load-show-knot
  choice broken-axle/cargo-axle-help-lift
  choice broken-axle/cargo-axle-wish-well
  choice spilled-grain/cargo-grain-stand-between
  choice spilled-grain/cargo-grain-kneel-scoop
  node help-tied
  choice help-tied/cargo-after-help-tied
  choice knot-shown/cargo-after-knot-shown
  node axle-lifted
  choice axle-lifted/cargo-after-axle-lifted
  choice axle-left/cargo-after-axle-left
  … 3 more
dlg.road.enforcer
  node debt-men
  choice debt-men/pay-the-claimed-debt
  choice debt-men/refuse-the-claim
  node temple-men
  choice temple-men/give-the-promised-offering
  choice temple-men/deny-the-temple-list
  node faction-men
  choice faction-men/pay-part-of-the-sum
  choice faction-men/promise-the-house
  node after
  choice after/go-on-from-the-claim
dlg.road.faction-boat.enforcer-galley
  node enforcer-galley
  choice enforcer-galley/give-them-the-name-they-ask-for
  choice enforcer-galley/stand-at-the-rail-and-say-nothing
  node after
  choice after/watch-the-sail-fill
dlg.road.faction-boat.tribute-hull
  choice tribute-hull/pay-the-tribute
  choice tribute-hull/name-the-temples-protection
  choice after/watch-the-sail-fill
dlg.road.faction-boat.war-boat
  choice war-boat/let-them-come-aboard-and-show-the-manifest
  choice war-boat/refuse-and-put-your-hand-on-the-tiller
  choice after/watch-the-sail-fill
dlg.road.patrol.approach-search
  node approach-search
  choice approach-search/open-the-bales-and-let-them-count
  choice approach-search/name-the-temple-and-ask-for-the-seal-keeper
  node after
  choice after/let-the-boat-go-on
dlg.road.patrol.coast-hail
  node coast-hail
  choice coast-hail/answer-plainly-and-let-them-look
  choice coast-hail/offer-the-speaker-a-shekel
  node after
  choice after/let-the-boat-go-on
dlg.road.patrol.river-warden
  node river-warden
  choice river-warden/show-the-tally-and-pay-the-river-fee
  choice river-warden/name-the-wardens-man
  node after
  choice after/let-the-boat-go-on
dlg.road.people
  choice starving-family/people-family-share-bread
  choice starving-family/people-family-tell-water
  choice lost-child/people-child-walk-to-cart
  choice lost-child/people-child-point-on
  choice driver-parcel/people-parcel-testify-sealed
  choice driver-parcel/people-parcel-refuse-witness
  choice after-starving/people-after-starving
  choice after-lost/people-after-lost
  choice after-parcel/people-after-parcel
dlg.road.quiet
  choice night-watch/night-watch-wake-master
  choice night-watch/night-watch-watch-light
  choice anchorage/anchorage-double-rope
  choice anchorage/anchorage-listen-shore
  choice calm-day/calm-day-take-oar
  choice calm-day/calm-day-share-water
  choice after-night/quiet-take-place-night
  choice after-anchor/quiet-take-place-anchor
  choice after-calm/quiet-take-place-calm
dlg.road.sea-help.boat-in-distress
  choice boat-in-distress/come-alongside-and-take-them-off
  choice boat-in-distress/toss-them-a-rope-and-hold-your-course
  choice after/keep-the-watch-you-were-given
dlg.road.sea-help.leaking-hull
  choice leaking-hull/take-the-pump-and-work-it
  choice leaking-hull/put-a-bale-over-the-side
  choice after/keep-the-watch-you-were-given
dlg.road.sea-help.man-overboard
  choice man-overboard/take-the-steering-oar-and-bring-her-round
  choice man-overboard/shout-the-alarm-and-keep-the-cargo-lashed
  choice after/keep-the-watch-you-were-given
dlg.road.toll
  choice gate-clerk/pay-the-gate-clerk
  choice gate-clerk/ask-what-the-fee
  node bridge-fee
  choice bridge-fee/pay-the-bridge-keeper
  choice bridge-fee/wait-for-a-cart
  node harbor-seal
  choice harbor-seal/pay-the-landing-fee
  choice harbor-seal/show-the-harbor-seal
  choice after/go-on-past-the-fee
dlg.road.water
  choice dry-well/water-well-share-water
  choice dry-well/water-well-ask-rain
  node rain-answer
  choice rain-answer/water-after-rain-answer
  choice well-shared/water-after-well-shared
  choice muddy-spring/water-spring-wait-turn
  choice muddy-spring/water-spring-drink-middle
  choice spring-filled/water-after-spring-filled
  node spring-sick
  choice spring-sick/water-after-spring-sick
  choice river-ford/water-ford-cross-where
  choice river-ford/water-ford-look-shallows
  … 3 more
dlg.road.weather
  choice squall/squall-take-bucket
  choice squall/squall-hold-rope
  choice fog-bank/fog-bank-sound-depth
  choice fog-bank/fog-bank-hold-place
  choice headwind/headwind-take-oar
  choice headwind/headwind-watch-oar
  choice after-squall/weather-sleep-squall
  choice after-fog/weather-sleep-fog
  choice after-headwind/weather-sleep-headwind
dlg.road.wreckage
  choice broken-hull/broken-hull-go-aboard
  choice broken-hull/broken-hull-call-out
  choice floating-cargo/floating-cargo-take-bale
  choice floating-cargo/floating-cargo-leave-bales
  choice lost-oar/lost-oar-take-oar
  choice lost-oar/lost-oar-let-pass
  choice after-broken/wreckage-back-place-broken
  choice after-cargo/wreckage-back-place-cargo
  choice after-oar/wreckage-back-place-oar
dlg.slice.opening
  choice price/go-up-the-hill
  choice aim-second/aim-second-enough
dlg.ugarit.archive.baskets
  choice north/ask-about-another-basket
dlg.ugarit.archive.lamp
  node step
  choice step/hold-the-lamp
  choice step/tell-him-it-will-not
  choice step/take-it-to-the-steward
  node writes
  choice writes/let-the-clay-dry
  node counts
  choice counts/let-him-finish
  node steward
  choice steward/let-him-finish
  node done
  choice done/leave-him-the-lamp
  … 2 more
dlg.ugarit.arrival
  choice ledger/ask-where-a-person
  choice silence/go-up-the-hill
dlg.ugarit.belet.arc
  node open
  choice open/ask-what-is-at-stake
  choice open/step-back
  choice choice/pay-for-the-copy
  choice choice/hold-the-court
  node settled-copied
  choice settled-copied/leave-copied
  node settled-forced
  choice settled-forced/leave-forced
  node close
  choice close/go
dlg.ugarit.belet.refused
  node close
dlg.ugarit.belet.settled
  node close
dlg.ugarit.belet.temple
  choice again-hymn/do-you-need-oil
  choice after-mystery/leave-her-the-silence
dlg.ugarit.faction-request
  choice ask/i-am-not-a
  node refuse
  choice refuse/let-him-go
dlg.ugarit.gate-queue
  choice gate/ask-who-holds-the-city
  node closed
  choice closed/leave-closed
  choice preparing/leave-him-closed
dlg.ugarit.hannu.arc
  node open
  choice open/ask-what-is-at-stake
  choice open/step-back
  choice choice/pay-the-envoy
  choice choice/bar-the-gate
  node close
  choice close/go
dlg.ugarit.hannu.gate
  choice greet/ask-about-the-letter
  choice again/i-have-two-measures
  choice again/ask-about-the-letter
  node after-answered
  choice after-answered/ask-whether-the-errand
  choice after-answered/i-have-two-measures
  choice after-answered/give-him-the-tablet
  choice after-answered/refuse-to-say
  choice after-answered/only-passing
  node tablet-handed
  choice tablet-handed/ask-what-happens
  node tablet-refused
  … 13 more
dlg.ugarit.hannu.refused
  node close
dlg.ugarit.hannu.settled
  node close
dlg.ugarit.hospitality
  choice roof/pay-for-the-corner
  choice roof/find-another-roof
  node paid
  choice paid/leave-paid
  choice guest/work-the-morning
dlg.ugarit.ilu-habdu
  node after-crossing
  choice after-crossing/ask-the-next-crossing
  choice after-crossing/ask-inland-price
  choice after-crossing/leave-him-to-the-next
  node inland-price
  choice inland-price/after-inland-price
  choice rail/settle-the-wage
  choice rail/leave-the-rail
  choice rail-wage/settle-the-wage
  node advice
  choice advice/counsel-ask-the-wage
  choice advice/counsel-leave-the-rail
  … 10 more
dlg.ugarit.law
  node board
  choice board/pay-the-fine
  choice board/call-amnit
  choice board/refuse-the-board
  node receipt
  choice receipt/leave-receipt
  node witness
  choice witness/leave-witness
  node refused
  choice refused/leave-refused
dlg.ugarit.letter
  node letter
  choice letter/go-to-the-gate
  choice letter/burn-it
  node gate
  choice gate/walk-back-down-to
  node burn
  choice burn/walk-away
dlg.ugarit.market.weighing
  choice scale/call-it-true
  choice scale/shade-the-beam
  choice scale/refuse-to-call
  choice true/take-the-silver
  node shade
  choice shade/put-the-silver-away
  node refuse
  choice refuse/let-her-finish
  choice done/leave-her-to-the
dlg.ugarit.mystery
  choice recognize/i-have-never-heard
  choice recognize/what-do-you-want
  node never
  choice never/say-nothing
  choice want/and-if-it-is
  node joke
  choice joke/leave-her-to-her
dlg.ugarit.night-watch
  choice greet/say-you-could-not
  choice greet/leave-him-to-the
  node sleepless
  choice sleepless/walk-a-while
  node again
  choice again/walk-with-him-as
  node again-walked
  choice again-walked/walk-back-to-the
dlg.ugarit.shipti-brother
  choice harbor/keep-the-words
dlg.ugarit.sibtu.arc
  node open
  choice open/ask-what-is-at-stake
  choice open/step-back
  choice choice/buy-the-cloth
  choice choice/block-the-door
  node close
  choice close/go
dlg.ugarit.sibtu.ask
  node bundle-missing
  choice bundle-missing/take-the-bundle
dlg.ugarit.sibtu.refused
  node close
dlg.ugarit.sibtu.settled
  node close
dlg.ugarit.temple.omen
  choice threshold/ask-her-name
  choice threshold/step-back
  node name
  choice name/leave-name
dlg.ugarit.tiro.passage
  choice again-booked/ask-inland-road-booked
dlg.ugarit.water-line
  choice queue/keep-place
  choice queue/ask-keeper
  node answer
  choice answer/leave-answer
dlg.ugarit.yada.lesson
  choice advice-audience/counsel-again-audience
  choice advice-begin/counsel-again-begin
  choice return/ask-him-to-teach
coverage:choices - stale baseline entry dlg.cyprus.night-kiln bellows/drink-and-watch-the (New Act I second beats change which Cypriot night event a scenario reaches; the two answers stay authored and reachable)
coverage:choices - stale baseline entry dlg.cyprus.night-kiln greet/take-the-bellows-without (New Act I second beats change which Cypriot night event a scenario reaches; the two answers stay authored and reachable)
coverage:choices - 221 scenarios, 189 unvisited nodes, 499 untried answers, 499 accepted, 0 unexpected
```

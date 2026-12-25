# Helping friends: roles, rules and events

Everything here lives in `src/sim.js` (search for "helping friends"). It matters in 3v3. In duels and practice nobody else is there, and each hero is balanced to stand alone.

## Who does what
`HEROES.<id>.role` is one or two words, `HEROES.<id>.help` is one or two plain lines ("how you help your team"), and `sup: 1` marks the three supporters. The abilities screen shows `role` and `help`.

| Hero | Role | How friends are helped | Reaches friends |
|---|---|---|---|
| Tang Sanzang `sup` | Healer | Aura heals slowly. Cold Mountain Bell heals and frees from slows and holds | aura 9 m; bell 4 m either side of its path, and right round him as it starts |
| Bai Longma `sup` | Healing mage | The Burned Pearl Weeps heals friends in the rain, and him a little less. Every third attack chills | 5.2 m from the middle of the rain (it hurts foes in 3.6 m) |
| Sha Wujing `sup` | Protector | Four of his nine skulls guard the friend who is worst off; Drowned Man's Stride leaves a water shield for 3.5 s, and his river hurries friends | 3.4 m either side of his path |
| Zhu Bajie | Tank | A Hundred Buns feeds friends too. He takes a quarter of each blow for a friend below half health | buns 7 m, blows 5.5 m |
| Princess Iron Fan | Wind dancer | Begone, Monkey and her ultimate give friends 30% speed; friends who step through her wall of wind get 32% | 9 m, ultimate 10 m |
| White Bone Spirit | Necromancer | Fetch Me a Soul weakens for 3 s: 25% less damage dealt, half the healing | whoever the skull bites |
| Sun Wukong | Fighter | Makes space: shoves, clones | |
| Bull Demon King | Tank | Makes space: stuns, tosses | |

No ability needs a friend to be picked. A tap on a phone goes to the nearest foe as before, unless a friend below 60% health would be missed: then `sim.helpAim(hero, ability, foe)` sends it to the friend (one line in `aimFor`, `view.js`).

## Rules that keep it fair and quick (`TUNE.aid`)
- **Healing the same friend again and again is worth less:** down to 35% once friends have lately given them 30% of their health. It wears off at 3% a second. One healer at a normal pace hardly notices it; two healers on one friend do.
- **Healing and shields for friends fade to half** between 2:30, when the gate opens, and 4:00.
- **Shields do not add up.** The bigger one counts, and a small one never cuts a big one short.
- **A curse halves healing.**
- **After 3:00 a fallen hero stays away 0.07 s longer for each second played** (`TUNE.lateFall`), so a won fight ends the match.
- A helper gets the assist when a friend they helped in the last 5 seconds strikes someone down.

## Events (`sim.ev`)
| Event | Fields | When |
|---|---|---|
| `aid` | `k` what, `u` id of the giver, `to` id of the receiver, `n` how much, `t` seconds, `i` ability 0 to 3 or -1, `x z` the receiver's place | Someone is helped or hindered. Draw and sound this one |
| `heal` | as before, now with `by` (giver's id, only when a friend gave it) | Numbers and "who healed you" |
| `shield` | `x z to by n` | The same for a friend's shield |

| `aid.k` | `n` | `t` | Colour (`AIDFX` in `fx.js`) |
|---|---|---|---|
| `heal` | health gained | | green |
| `shield` | health of the shield | how long | white-gold |
| `haste` | share of speed, .3 | how long | white and pale cyan |
| `cleanse` | 0 | | white flash |
| `guard` | the blow taken for them, added up over half a second. `u` is Bajie, `to` is the friend | | warm orange, runs from the friend to Bajie |
| `slow` | share of speed lost | how long | blue at the feet |
| `hold` | 1 (stun, root or air time) | how long | nothing drawn: the ability shows it |
| `weaken` | share of damage lost, .25 | how long | violet drops from the head |

`slow`, `hold` and `weaken` are sent when an enemy hero's ability or attack does it to a hero, once each time it starts, not on every tick. The rain sends a `heal` for each friend every 0.4 s: `fx.aid` skips repeats by itself. Tang's aura is silent. `heal` and `shield` come in pairs with `aid`, so do not add their numbers together.

State to read at any time: `unit.st.weak`, `unit.st.slow`, `unit.st.haste` (seconds left), `unit.sh` (shield), `unit.shBy` (who gave it, or null).

## For the result table
`unit.stats`: `heal` (health friends gained from this hero), `shield` (damage this hero's shields really stopped on friends), `guard` (blows taken for friends), `hold` (seconds enemy heroes were slowed, held or weakened by this hero). The table shows the first three together as "Helped".

## Computer players (`lookAfter`)
It runs right after `think` and may change its choice of ability and where it walks.
- Heals when a friend has lost enough for it to matter, the player a little sooner than others. A friend at nearly full health gets nothing.
- Sha shields whoever is about to be in the thick of it. Rain falls between the friend and the foe on them.
- When a friend is badly hurt, anything that slows, holds or throws back goes at whoever is on them.
- Supporters walk a few steps behind the friend who leads (the player if there is one). They leave shrines to others unless the leader is near one, and do not follow under an enemy guardian without troops.
- How often they manage it follows the difficulty: `cast` + 0.15 is the chance each time they think.

Team picks give each side one supporter, never three soft mages, and keep the player's own hero.

## Measuring
- `node tools/balance.js 3|1 <0-2> [rounds]`: win rate per hero and arena, 80 matches a round. `STATS=1` adds healing and shielding.
- `node tools/balance.js sup [rounds]`: sides of equal skill with and without supporters, 40 matches a line and round.
- `OV='{"TUNE.duel.dragon":1.4}'` in front tries a number without editing.
- `tools/shoot.sh tools/scene-support.js '{"shots":[["tang",2,[0.4,0.65]]]}'` photographs an ability among hurt friends.

## Where the balance stands (25 Dec, casual bot, all ten arenas)
Win rate in %. Normal and Hard: 480 matches each, 60 a hero, so one hero's number is good to about 6 either way. Easy: 160 each. Wukong's duels were measured again after a last change (120 matches each).

| | All | Wukong | Tang | Sha | Bajie | Longma | Iron Fan | Bull | White Bone |
|---|---|---|---|---|---|---|---|---|---|
| 3v3 Easy | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| 3v3 Normal | 69 | 70 | 77 | 70 | 77 | 65 | 55 | 80 | 55 |
| 3v3 Hard | 44 | 53 | 45 | 47 | 38 | 45 | 30 | 58 | 38 |
| Duel Easy | 99 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 95 |
| Duel Normal | 70 | 73 | 73 | 63 | 62 | 67 | 67 | 67 | 78 |
| Duel Hard | 44 | 39 | 43 | 47 | 37 | 52 | 40 | 37 | 50 |

The knobs: `TUNE.diff` (strength of the other side; `team` is for 3v3), `TUNE.duel` (health in duels, both sides), then the hero's own numbers. `node test-support.js` checks the rules one by one.

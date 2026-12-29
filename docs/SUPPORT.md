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
- `node tools/tune.js curve|kits|arts`: the bench of the tuning pass. `curve` plays Easy, Normal and Hard with a beginner, a casual and a good player; `arts` shows what every ability does in a match (casts, damage, help, damage a cast) for both versions; `kits` swaps in one second version at a time. `PAR=0/2` and `PAR=1/2` share the work between two processes.
- `node tools/balance.js 3|1 <0-2> [rounds]`: win rate per hero and arena, 80 matches a round. `STATS=1` adds healing and shielding.
- `node tools/balance.js sup [rounds]`: sides of equal skill with and without supporters, 40 matches a line and round.
- `OV='{"TUNE.duel.dragon":1.4}'` in front tries a number without editing.
- `tools/shoot.sh tools/scene-support.js '{"shots":[["tang",2,[0.4,0.65]]]}'` photographs an ability among hurt friends.

## Where the balance stands (29 Dec, after the tuning pass and the final pass, all ten arenas)
Win rate in %, from `node tools/tune.js curve`. Three stand-ins play: a beginner (slow, aims badly, seldom casts), the casual player of the older tables, and a good player (as quick and exact as the computer on Hard). Casual and good: 240 matches a number (160 before the last small changes to five heroes, 80 after; the two runs agree within 6), good to about 3 either way. Beginner: 80 matches, good to about 5. In brackets: before the two passes, 80 matches each.

| | Beginner | Casual | Good |
|---|---|---|---|
| 3v3 Easy | 94 (100) | 99 (100) | 99 (100) |
| 3v3 Normal | 38 (43) | 68 (65) | 85 (78) |
| 3v3 Hard | 11 | 29 (44) | 55 (74) |
| Duel Easy | 90 (99) | 99 (100) | 99 (100) |
| Duel Normal | 23 (25) | 67 (66) | 94 (96) |
| Duel Hard | 6 | 30 (51) | 73 (88) |

What was wrong before: on Easy with two friends even the beginner never lost and died 0.4 times a match, and Hard was hardly a step up from Normal for a good player. Easy in 3v3 now has its own `team` line.

Each hero on Normal, casual player, 60 matches with the first versions of the abilities and 60 with the second (the "before" lines: 40 and 40). The computer uses first versions only here, so these run higher than the table above. One number is good to about 6 either way, a hero's two together to about 4.

| | Wukong | Tang | Sha | Bajie | Longma | Iron Fan | Bull | White Bone |
|---|---|---|---|---|---|---|---|---|
| 3v3, first / second | 80 / 78 | 68 / 75 | 77 / 70 | 78 / 82 | 58 / 70 | 63 / 73 | 82 / 72 | 75 / 73 |
| 3v3 before | 73 / 93 | 60 / 68 | 78 / 83 | 78 / 68 | 50 / 55 | 60 / 70 | 80 / 75 | 83 / 78 |
| Duel, first / second | 65 / 85 | 65 / 77 | 70 / 75 | 60 / 85 | 73 / 85 | 68 / 75 | 73 / 87 | 70 / 58 |
| Duel before | 68 / 98 | 85 / 75 | 33 / 53 | 58 / 48 | 78 / 88 | 43 / 83 | 60 / 95 | 80 / 75 |

Read these with care:
- One line of 40 to 60 matches moves by 7 to 10 points when anything else in the rules changes, because one changed blow sends the whole match another way. Judge a hero over several runs, not one.
- In 3v3 no hero's two kits are more than 12 apart now. In duels the second kits still do better in the stand-in's hands (68 against 78 on average): most of them act around the hero, so nothing has to be aimed.
- In duels the hero's health is set per hero (`TUNE.duel`); it cannot close a gap between a hero's two kits.

### What the pass changed
- **Easy, 3v3**: its own `team` line (quicker, more exact, stronger foes than in an Easy duel). **Hard**: the foe hits harder and lasts longer in both kinds of match. **Normal**: within a point or two of where it was.
- **Heroes**: Wukong's blows 60 to 54 and health 880 to 860 (his abilities took the difference: staff 105 to 120, leap 95 to 115, pillar 150 to 200, clones 34% to 40% of his attack). Tang's health 745 to 825 and his aura heals friends 1.3% a second (was 0.9%). The dragon prince: health 775 to 870, attack 47 to 53, his third blow splashes wider and harder, rain and cloud heal more. Sha a little less health and attack. Giant form adds 30% to blows (was 40%), the Bull's rage 34% speed (was 40%).
- **Second versions that were plainly ahead**: One Good Hair (clone 90% to 66% of his attack), Thief of a Thousand Peaches, The Stable Boy Resigns, Equal of Heaven's shield and length, The River Remembers (dearer, slower), A Wife's Last Word (44 to 35 a tick), Four Seas (72 to 62 a spear), The Great White Bull.
- **Versions that were plainly behind**: Nine Hungry Mouths, Eighteen Thousand Li on Foot, Carry Me Little Wife, Downhill All the Way, Second Supper, A Fence of Ribs, Three Small Souls, Leaf on a High Wind, and Iron Fan's first versions (gust, wall, leaf, ultimate).
- **Duel health** (`TUNE.duel`) set again for every hero after all that.
- The app gave duel foes no second versions; the web game gave them 35%. Both do now.

### What the final pass changed (the same day)
- **The computer uses its leaps and charges inside a fight**, not only to catch up. An ability marked `hit: 1` lands a blow worth using up close: Leap to World's Edge, Thief of a Thousand Peaches, Runaway Bridegroom, Carry Me Little Wife, Meet the Horns, Come Along Little Brother, Drowned Man's Stride. Wukong's leap went from 3.7 to 5.9 casts a match. This is what closed Wukong's and the Bull's gap between kits: the stand-in threw the staff first and never leapt.
- **Weakest ultimates up**: The Pillar 200 to 225, Downhill All the Way 200 to 220. Graveyard Bouquet 58 to 64.
- **Second kits that were still ahead**: Wukong's (Thief's shield 16% to 12% at most, One Good Hair's health 60% to 50%, Equal of Heaven 8 to 7 seconds), Tang's (the heals of Eighteen Thousand Li and The Bell Stays), White Bone's (Three Small Souls 70 to 66, A Fence of Ribs holds 1 second).
- **Bajie**: Heaven Drops a Pig stuns 1.25 seconds (was 1.4), Second Supper's shield 40% (was 36%). **Bull and Bajie**: blows 3% lighter, they gained most from charging in a fight. **Sha**: health 800.
- **Two texts were wrong since the tuning pass**: Equal of Heaven said 10 seconds and The Great White Bull 8. Both are 7 seconds now, text and rule (the Bull's burning ground too).
- Duel health set again. Difficulty settings did not need to move.
- **App**: damage numbers are sized by the hit, pop, and stack over their target as in the web game (they were one size). Ability buttons glow in the hero's colour when ready, flash when they come back, and a ready ultimate breathes; a long name goes on two lines instead of running off its button. The field sharpens again once the phone keeps up (`Hud.suited`, `test/suit.gd`): before, one slow moment left the picture soft until the app was closed.

The knobs: `TUNE.diff` (strength of the other side; `team` is for 3v3), `TUNE.duel` (health in duels, both sides), then the hero's own numbers. `node test-support.js` checks the rules one by one.

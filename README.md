# best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yashlive2002-sudo/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yashlive2002-sudo/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Sundown Sketches** is a spot the difference game played against the setting sun. Two field sketches of a real place sit side by side: the original and a copy where 5 to 10 things have changed. **The sun is setting on both sketches.** Every second it sinks, the sky turns from day to gold to dusk and the dark creeps over the land. **Every find lifts the sun back +6 s; every miss drops it −4 s.** Find them all before nightfall, or the rest are lost to the dark.

![cover](screenshots/1-hunt.jpg)

- **The hook:** the timer is the light in the picture itself. The live sky, the sun's path on the water and the dusk are painted from the daylight you have left, so the time pressure is in the frame.
- **What you decide with:** a DIFFERENCES LEFT counter with pips, the daylight clock, and a PLAN line that says what a find or a miss does right now ("a find now → sunset in 40 s, +125 pts · a miss → 30 s").
- **Tools:** `1` BINOCULARS ring a patch that hides a difference (2 a set), `2` FLARE holds the sun still for 8 s (1 a set), hold `SPACE` to FLICKER the copy over the original (the sun sinks twice as fast while you do).
- **Content:** 8 real places in 4 biomes (Lake Bled, Hallstatt, Moraine Lake, Manarola, Reine in Lofoten, the Serengeti, Amboseli under Kilimanjaro, Kinkaku-ji in Kyoto), 50 real species, 8 kinds of difference (gone, added, recoloured, resized, moved, turned around, swapped species, a detail added or taken away), 120 sets over 5 tiers that hide more and subtler differences, 360 stars.
- **Field journal:** every changed animal you find is a real species logged in your journal (`J`).

Controls: click either sketch (or move the crosshair with the arrows and press Enter) to mark a difference · `1` binoculars · `2` flare · hold `SPACE` flicker · `Esc` pause · `J` journal · `R` replay a set.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the entry's dossier
node tools/shoot.mjs "<path to chrome or msedge>" screenshots   # retakes the screenshots
```

Code layout (`game/src`): `places.js` the eight places, `species.js` the 50 species, `scene.js` lays out a sketch, `differences.js` hides the differences, `sprites.js` paints every object and animal, `painter.js` bakes the land and paints the live sky, sun and dusk, `game.js` the rules of a hunt, `hud.js` the banner, counter, clock, PLAN line, tools and tiles, `marks.js` the rings and crosses, `screens.js` the title, result and journal, `audio.js` the synth sounds, `input.js` keyboard and mouse, `progress.js` saving, `shots.js` the screenshot scenes, `main.js` the loop.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>

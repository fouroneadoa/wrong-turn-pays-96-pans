# Wrong Turn Pays

[![competition](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/c/best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/fouroneadoa/wrong-turn-pays-96-pans/rank.svg)](https://make.fun/c/best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/fouroneadoa/wrong-turn-pays-96-pans/reward.svg)](https://make.fun/c/best-maze-game-20261212-1200)

**Every dead end you dare doubles the purse — bank it at a bell before the tide takes it.**

Mina crosses the morning salt pans to the HOME GATE, where grandpa holds the
red kite. The maze is brine channels between thick salt blocks. Every dead
end holds a lost thing: dare it and the thing joins her bag and the purse
multiplier doubles (×2, ×4, ×8…). A bell stone banks bag × multiplier and
tolls the tide back; running home pays only half of what she still carries.
Every wrong turn brings the sea three tiles closer, and if the tide catches
her it takes the whole unbanked purse. At every fork a wooden signpost
prices the three choices in real BFS steps: DARE, BANK, HOME.

- 96 salt mazes (8 tides × 12 pans), 384 named dead ends, 24 lost things
- 192 bell stones, 288 shells, 36 badges, 12 tools, 3 modes
  (Dawn Run, Tide Race, Night Bell)
- Tools: Spade digs through a salt wall (priced in steps saved), Ladder
  climbs one, Kite String charts the pan, Bell Oil holds the tide
- The map fills gold as she walks; dead ends are stamped when they pay
- Timed and counted: time, par, steps, wrong turns, junctions read right

## Play

Open `game/index.html` in a desktop browser — no network, no build step.

- WASD / arrow keys, or click a tile to walk there
- Click a signpost plank to take that priced choice
- SPACE: bank at a bell, or dig through the wall she faces
- 1–4: Spade, Ladder, Kite String, Bell Oil
- M: change mode · R: restart pan · ENTER: next pan after coming home

## Layout

- `game/src/data.js` — every named thing and the counts the title promises
- `game/src/engine.js` — maze generation, BFS prices, tide, purse, scoring
- `game/src/art.js` / `actors.js` — the salt-pan world, Mina, grandpa, kite
- `game/src/render.js` — payoff, climax, boss and trophy frames, HUD, signpost
- `game/src/main.js` — scenes built by really playing the engine, input, sound
- `main.ts` — copies `game/` and `screenshots/` out and writes the dossier

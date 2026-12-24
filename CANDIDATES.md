# Emberfall Vale — concept analysis (3x) and build review (3x)

Bounty: best-open-world-game-20261224-0000, $175 over top 50, opened
2026-12-24 07:00 WIB, deadline 2026-12-27 07:00 WIB. Entry fee verified free
(kit CLI `fee show` -> HTTP 404 `no_entry_fee`, "free to enter").

Skill: game-development (awesome-muse-skills skills-imported) — state machine
first, fixed-timestep loop, input abstraction, 60 fps budget, culling by
camera. Supporting: eval-frameworks — judge-perspective rubric, sliced by
criterion, never aggregate-only. Both read fully and security-checked
(methodology only; no scripts run, no credential requests).

Judge reality (from RULES.txt): pairwise, from a 1536-token view = one
contact sheet (cover large, three small) + a short source outline. Criteria
in order: (1) complete open world in screenshots — map, character, route,
landmarks, task, world crossable on foot or by vehicle; (2) fun/depth —
navigation, discovery, systems; (3) feel/polish; (4) look/originality, map
matches world; (5) source split into clearly named one-job files.

## Analysis pass 1 — three concepts compared

A. **Emberfall Vale (chosen)** — 2D top-down courier valley, 3200x2400,
   10 named landmarks, road network with Dijkstra gold route, foot/sprint +
   steam-cart + skiff, 6-delivery quest chain, minimap + full map, shards,
   NPCs, day-dusk cycle. Every criterion-1 element can be shown in ONE cover
   frame: big named character, cart with E prompt, gold route to a star,
   quest card, minimap with route, labelled volcano/towns/lake.
B. **3D low-poly island (three.js vendored)** — stronger "horizon" feel
   (criterion 3/4) but the contact sheet shrinks it hard: labels, route, map
   and task all compete with perspective; vendored library adds dossier
   bulk; build risk in the window is high and a half-empty 3D plain reads
   worse than a dense 2D valley at 768x480.
C. **Pixel-art RPG town + overworld** — charming, but hand-placed pixel art
   in code is slow, sprites shrink to mush in the small cells, and vehicle
   traversal (explicit in criterion 1) fits poorly.

Verdict: A. It is the only concept where criterion 1 is fully legible at
contact-sheet size and criteria 2/5 are provable from HUD + outline.

## Analysis pass 2 — judge-perspective rubric (eval-frameworks slice)

- C1 completeness: cover must show character+name, vehicle+prompt, route,
  quest card, minimap, 3+ labelled landmarks incl. volcano. Drive shot
  proves vehicle traversal; map shot proves map-matches-world; night shot
  proves systems (day cycle, lighthouse) and a second vehicle (skiff).
- C2 depth: 6 deliveries around the whole map, route choice (foot/cart/
  skiff, two bridges), 24 shards, coins, waypoint routing, NPCs.
- C3 feel: fixed-step movement, sprint stamina, cart throttle/steer with
  dust, skiff drag, camera lead + zoom, bouncing destination star.
- C4 look: one consistent vector style, terrain variety (forest, ash field,
  fields, lake, river, sea), labels readable at distance, minimap drawn
  from the same world data so it cannot disagree with the terrain.
- C5 structure: world/render/hud/input/audio/main, one job each, function
  names say what they do (routeTo, drawLandmark, drawMapInto, stageShot).

## Analysis pass 3 — risks and counters

- Risk: cover reads as "a map, not a game". Counter: character drawn large
  with name tag, cart beside with E prompt, quest card + stamina HUD.
- Risk: HUD text clipped at 1280x800. Counter: fixed panels sized to text,
  screenshots inspected visually, re-shot after fixes.
- Risk: route line invisible when shrunk. Counter: 12px gold dots with dark
  underlay, animated, plus star + ring at target, mirrored on minimap.
- Risk: transcript gate (thinking_in_window / reproduces / revised).
  Counter: this session began after opening; every file hand-written here;
  vendor/makefun-game.ts copied unchanged from the kit (sha256 verified);
  main.ts and game/src/main.js each got a genuine second editing pass.
- Risk: gate caps. Counter: 4 JPEGs <=262144 B at 1280x800, game/ a handful
  of small files, no network references anywhere in game/, dossier built
  locally with the exact caps before reporting.

## File review 1 — compliance vs RULES.txt

Static game/ with index.html, no build step, no network loads (checked: no
http/https strings in game/), screenshots 4 real headless-Chrome renders,
vendor file byte-identical to kit starter, LICENSE MIT with SPDX line,
main.ts copies game/+screenshots/ and writes dossier via buildDossier with
caps text 163840 / screenshots 4x262144 / game 993 files, 48 MiB, path 1000.

## File review 2 — entry contents

game/index.html + game/src/{world,render,hud,input,audio,main}.js,
main.ts, serve.ts, vendor/makefun-game.ts, screenshots/1-cover.jpg ..
4-night.jpg, README.md, LICENSE, CANDIDATES.md, shots.json. Nothing else;
no credentials, no symlinks, no assets to license.

## File review 3 — README / LICENSE / badges

README carries the three live badges for bento14/emberfall-vale-open-world-v2
(bounty, rank, reward) linking to the make.fun competition page, controls
table, and layout list matching the real files. LICENSE is MIT with the
SPDX-License-Identifier line. Repo homepage set to the competition page.

# Emberfall Vale — an open-world courier game

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/bento14/emberfall-vale-open-world-v2/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/bento14/emberfall-vale-open-world-v2/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

Entered in the make.fun **best open world game** bounty:
https://make.fun/c/best-open-world-game-20261224-0000

You are Wren, courier of Emberfall Vale — a volcanic valley you can cross
however you like. Walk or sprint the roads, drive the steam-cart, or sail
the skiff down the river, across Crystal Lake and out to sea. Six deliveries
carry you from Harbor Town to Market Square, Pinewood, the Ember Peak camp,
Crystal Lake, Sunfield Farms and finally Lighthouse Point, with 24 ember
shards hidden along the way, wandering villagers, and a day that fades
through dusk to a lighthouse-lit night.

## Play

```sh
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static file server. No build step, no network,
no assets — every tree, house and lava seam is drawn in code on Canvas 2D.

| Input | Action |
|---|---|
| WASD / arrows | move on foot; throttle & steer in cart and skiff |
| Shift | sprint (stamina) |
| E | drive the steam-cart / sail the skiff / hop off |
| Mouse click | set a waypoint, gold route redraws |
| Mouse wheel | zoom |
| M | full courier map |
| P | pause |
| R | restart the deliveries |

The gold dotted line is a real route: Dijkstra over the road graph, drawn in
the world and on the minimap, ending in a bouncing star over your target.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/world.js` — geography: landmarks, road graph, river/sea, quests, routing
- `game/src/render.js` — Canvas 2D world painting (terrain, landmarks, people, vehicles)
- `game/src/hud.js` — quest card, minimap, full map, prompts, banners
- `game/src/input.js` — keyboard/mouse abstracted into named actions
- `game/src/audio.js` — WebAudio chimes made in code
- `game/src/main.js` — state machine (foot / cart / skiff), fixed-timestep loop
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (cover first)

## License

MIT — see [LICENSE](LICENSE).

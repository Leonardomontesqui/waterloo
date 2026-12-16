# Waterloo

A multiplayer WebGL 2 game of the University of Waterloo and the streets around it. Live at waterloo.hanzpo.com. three.js and Vite on the client. One Cloudflare Worker with Durable Objects (`CampusRoom`, `Profile`, `Admin`) serves multiplayer, accounts, telemetry and `/admin`. The map uses metres.

## Layout

- `src/` is flat. Files for one place share a prefix: `davis*` is the Davis Centre, `e3*` is Engineering 3. Suffixes: `-floor` walkable floors, doors and stairs; `-walls` collision lines; `-plan` room data; `-grade` outdoor ground height.
- Many areas pass through these files. Keep edits small: `src/main.js`, `src/architecture.js`, `src/grounds.js`, `src/model-list.js`, `src/places.js`, `src/build.js`.
- `worker/` is the server. `models/` has the Blender scenes. `references/` has floor plans. `.refs/` is local scratch for downloads.
- The city outside the hand-made area is generated from OpenStreetMap. A hand-made place replaces the generated one.

## Process

More than one agent works in this repo at the same time (Claude and one or two Codex sessions).

1. Work in your own worktree and branch, never in the main checkout: `git worktree add ../waterloo-<task> -b <task>`, then symlink `node_modules`. Never stash, reset or commit another agent's uncommitted files.
2. Take one area (a building, a street, a system). Do not edit an area that another agent has. Where two areas meet, agree on the seam coordinates and heights one time, then trust the other side.
3. Port 5173 is often in use. Use a different port.
4. Small fixes: merge into `main`, push and deploy. Large or visual work: merge into `staging` (checked out at `../waterloo-staging`, dev server on port 5180), give the user the local link and wait. When the user says "merge into main" after a staging test, merge the whole `staging` branch.
5. Before you merge into `main`, make sure the files you changed are not dirty in the main checkout.
6. Deploy after each finished change. Do not ask first. Run `npm run deploy` from a clean checkout of `main`.
7. Ship one finished item at a time (one building, one fix). If work stops, the result must be one item that can merge, not ten half-done items.
8. Use subagents for separate areas. When usage is low, work on one item at a time with no subagents.
9. When the user says to finish the work in progress and stop, start nothing new.
10. Commit after each working chunk. Follow the style in `git log`. Do not add AI attribution.

## Checks

- Do not write new tests unless the user asks. Do not add back the per-building tests.
- Before a merge, run `npm run build` and the check for the change: `npm run overlaps` for new geometry (coplanar faces), `npm run ground` for ground heights. CI runs `npm test`, `npm run overlaps` and `npm run build`.
- Do not open a browser or take screenshots to test unless the user asks. Think through the change, or write a short script against the scene. The user tests on staging.
- Do not spend time on merge conflicts in tests.

## Art

- The target is photoreal, like GTA V. Low poly is only for performance. It is never the style.
- Match the real place. Use photos, Street View, Google Earth, CanElevation LiDAR, floor plans and walkthrough videos.
- Make signs, doors, windows and door buttons as decals and textures from photos, not as shapes that stick out.
- Trees: use only the high-res models (sugar maple, silver birch, Norway spruce, willow). Never use the icosahedron crowns.
- No coplanar faces, no flicker, no floating objects. Ground and paving must not cross. Hand-made ground must join the OSM base with no gaps and no clipping.
- Do the places that players visit first: DC, SCH, CPH, DWE, the Plaza, Laurier. A place that few players visit (Tatham) gets a clean model and nothing more.

## Gameplay

- Add a quick spawn on the map for each new area far from existing spawn points. Put the player on a clear path facing the destination.
- It plays like GTA: F does most actions. Animations come from Mixamo or a similar library, never hand-keyed. Transitions are smooth. Feet do not slide.
- Performance comes first. Players complain about it. A change must not make the frame rate lower.
- Never add or suggest TAA or any other temporal method.
- The character randomizer gives different and normal looks.

## UI and copy

- The font is Jost, self-hosted in `public/fonts`. Do not use the system font.
- No AI tells: no helper tooltips, no "·" separators, no names on skin tones, no glows, no gradients, no emoji. Use sentence case. The interact chip says "Press F to" and the action, such as "Press F to open door". Action names start with a verb.
- A place name shows for a short time when you enter, then fades.
- No code comments unless they are necessary.

## Economy

- Money changes only in `updateAccount` in `src/account.js`. The `Profile` Durable Object runs it for accounts, and the browser runs it for guests.
- The browser sends what the player did, never a price or a balance. Prices are in the menus in `src/directory.js`. Pay and limits are in `src/economy.js`.
- To add something to earn or buy, add an action to `actions` in `src/account.js`. `Profile` writes it to the `payments` table by itself.

## Live game

- Workers Logs is off and stays off. To watch telemetry, run `npx wrangler tail waterloo --format json`.
- Fix the real errors and freezes that you find. Give one summary at the end.
- Chat and names are moderated. Keep the slur filter working for spelling variants.

## Data rebuilds

- Campus map: download the OSM bbox `-80.5535,43.464,-80.535,43.477` to `.refs/osm`, then run `python3 scripts/map.py`.
- City tiles: use osmium to make `.refs/city.geojsonseq` from the Geofabrik Ontario extract (bbox `-80.625,43.415,-80.465,43.535`), run `node scripts/city.mjs .refs/city.geojsonseq`, then run `python3 scripts/city-streets.py`.
- Characters: `npm install --no-save --no-package-lock --prefix scripts/characters @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0 sharp@0.35.6`, then `node scripts/characters/build.mjs`.

## Talking to the user

- When the user asks "status?", reply with a short list: done, in progress, blocked.
- A question gets an answer, not a code change.
- No time estimates.

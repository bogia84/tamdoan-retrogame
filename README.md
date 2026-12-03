# Arcade Attic

Homemade 8-bit style browser games. Every sprite, stage and sound is original and drawn in code.

## Games
- **Iron Outpost**: top-down tank defence. Six stages, four raider types, six power-ups, 2 players on one keyboard, touch controls on phones.
- **Alley Kings**: side-scrolling street brawler. Five city blocks with a gang boss each, punch combos, kicks, jump kicks, pick-up-and-throw items, a corner shop for stat upgrades between blocks, and two-player co-op on one keyboard.

The page opens on a game-select screen: arrow keys and Enter, or a click/tap on a cartridge. **◀ Games** returns to it.

## Run locally
Open `index.html` in a browser, or serve the folder: `python3 -m http.server`.

## Add a game
Create `games/<id>.js` that calls `window.ArcadeAttic.register({ id, title, genre, players, stages, blurb, features, cover(canvas), mount(host) })`, then add a `<script src="games/<id>.js">` line to `index.html`. The shelf lists it and `#<id>` opens it.

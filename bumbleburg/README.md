# Bumbleburg

A town-building game for children, with 42 logic puzzles. Plain HTML, CSS and JavaScript: no build step, no libraries, no tracking, no network calls.

Put this folder anywhere on a GitHub Pages site, for example `/games/bumbleburg/`. All paths are relative.

- `js/sim.js` town rules, prices, unlocks and goals (start here to adjust difficulty)
- `js/puzzles.js` puzzle levels and the solver that proves each one can be finished
- `js/art.js` all drawings, `js/view.js` map drawing and visitors, `js/sound.js` sounds and read-aloud
- `js/game.js` menus, touch, mouse, saving
- `sw.js` offline copy. **Change `VERSION` whenever any file changes**, or devices keep the old copy.

Towns are saved on the device in the browser's local storage.

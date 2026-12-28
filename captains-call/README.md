# Captain's Call

A puzzle game for readers of about eight. Plain HTML, CSS and JavaScript: no build step, no libraries, no tracking, no network calls.

The player is the captain, and five crew mates bring them problems. Ten puzzles each, playable in any order:

- **Gus, harbour jam:** slide boats to clear a way out (planning ahead)
- **Odette, light works:** bend beams with mirrors, split them and mix colours (working backwards)
- **Tick, exact orders:** write a list of orders, repeats and a reusable trick (sequencing, finding mistakes)
- **Plume, mysteries:** place everybody using written clues (deduction)
- **Marigold, ferry trips:** get everyone across without trouble (constraints)

Three unsolved puzzles are always open for each crew mate. There are no timers, lives or lost progress. Help comes only when asked for: first a question, then a clue, then one move. Five story moments ask the captain to decide, and no choice is wrong. In the workshop, players make and test their own puzzles.

- `js/levels.js` every level and every spoken word, `js/solve.js` the rules and the solvers that prove each level can be finished
- `js/puzzles.js` the five puzzle screens, `js/game.js` map, story, shipyard, workshop and saving
- `js/art.js` all drawings, `js/sound.js` sounds and music, `js/voice.js` plays the recorded voices
- `sw.js` offline copy. **Change `VERSION` whenever any file changes**, or devices keep the old copy.

Progress is saved only on the device, in the browser's local storage.

The voices are recorded ahead of time in `voice.mp3` with Chatterbox Turbo by Resemble AI (an open text-to-speech model, MIT license), using synthetic voices made with Kokoro (Apache 2.0). `js/voice-index.js` lists every recorded line. A line without a recording shows as text only; the game never uses the device's computer voice. Fonts: Andika and Bowlby One (SIL Open Font License).

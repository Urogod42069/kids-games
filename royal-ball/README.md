# The Royal Ball

A princess game for ages three to five that needs no reading. Plain HTML, CSS and JavaScript: no build step, no libraries, no tracking, no network calls.

Help five friends get ready, win dress-up presents, then dance at the ball: hide and seek (memory), cakes (copying in order, counting), necklaces (patterns), hedge mazes (planning), stained glass (shapes). Each game has seven difficulty steps that move by themselves.

- `js/rooms.js` the five puzzle games. The table at the top of each one sets its difficulty steps
- `js/castle.js` castle, presents, dressing room, ball, grown-ups panel
- `js/art.js` all drawings, `js/sound.js` sounds, music and talking, `js/core.js` touch, hints and saving
- `sw.js` offline copy. **Change `VERSION` whenever any file changes**, or devices keep the old copy.

The princess's name and all progress are saved only on the device, in the browser's local storage. The name is not in these files.

The talking is recorded ahead of time in `voice.mp3` with Kokoro (an open text-to-speech model, Apache 2.0 license), so it needs no internet. `js/lines.js` lists every recorded line. If you change words that are spoken, that line needs a new recording; until then the device's own voice reads it.

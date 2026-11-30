[Español](README.md)

# Paintbox

A pixel art paint-by-numbers web game: every color is a note, the finished drawing plays like a music box, and every drawing travels whole in the link. The whole game weighs 4,836 bytes zipped.

![The house from the third level, painted one color at a time: two wrongly painted cells keep their number, and once it is done the music box bar runs across the drawing](docs/media/pintar.gif)

> **Released** · v1.0.0 · Browser (phone, tablet or PC) · English UI · Play it at [paintbox.pages.dev](https://paintbox.pages.dev) · itch page: [cgrassdev.itch.io/paintbox](https://cgrassdev.itch.io/paintbox)

## How to play

- Every cell has a number. Pick a color in the bar at the bottom and paint **one cell per tap or click**. The chosen color does not highlight its cells: finding them by eye is the whole challenge.
- A right cell plays its note and loses its number. A wrong one sounds really bad and keeps its number showing, so you can paint it again. You can never lose.
- Once it is done, the drawing plays like a **music box**, top to bottom and left to right. The most used color is the background and stays silent, so the shape of the drawing is the melody.
- A path of five drawings teaches a bit at a time: a note, a rising line, a house, a heart and, last, the author's avatar (16×16, 16 colors). Finishing it unlocks the **editor**, where you draw and share your own levels.
- The ⇩ button saves: it makes a link with the drawing and what you have painted so far. Progress is also kept in the browser.

| Action | Mouse | Touch screen |
|---|---|---|
| Pick a color | Click the bar | Tap the bar |
| Paint a cell | Click | Tap |
| Move the drawing | Drag, or the wheel | Drag |
| Zoom | Ctrl + wheel | Pinch |

![The author's avatar with its last cells left to paint; once it is done, the music box bar runs across its bands](docs/media/caja-de-musica.gif)

## Drawings travel in the link

The game has no server and no level system: it only knows how to read links. Everything after the `#` is the drawing, so it never reaches the server. There are two forms:

- **Compiled**, the one the editor makes for sharing: bits in base64url, with no compression. A 16×16 drawing with 16 colors is 206 characters long.
- **Readable**, for writing by hand: `4x4.fff000.0011.0010.1110.1100` is the first note of the path (size, palette in hex and one digit per cell).

The game takes both in the address bar. The editor opens with [`#~new`](https://paintbox.pages.dev/#~new), and its ⇄ button shows the readable form of what you draw, to edit it as text. A cut link never shows as half a drawing: the game says "Broken link". The full format is in [docs/link.md](docs/link.md).

![In the editor, the readable form of a heart is typed row by row; once it is complete the drawing appears, and ▶ turns it into a level](docs/media/editor.gif)

## Background

Paintbox is a personal project from November 2026. It is playing [js13kGames](https://js13kgames.com/) without the time pressure: the game, the editor, the link reader and compiler, and the music box fit in a zip of **13,312 bytes** or less, built from scratch. Being tiny is the point, and it also makes sure it runs on old, cheap phones.

The weight of every part was estimated before writing it and measured after. The figures, the decisions and the paths not taken are in [`CONCEPTO.md`](CONCEPTO.md) and [`AVANCE.md`](AVANCE.md) (in Spanish).

## How it is made

| | |
|---|---|
| Language | JavaScript (ES2015), no frameworks or libraries |
| Graphics and sound | Canvas 2D and Web Audio, no image or audio files |
| Weight | 9,220 B raw · **4,836 B** zipped (36.3% of 13,312 B) |
| Tests | 42, with Node's test runner |
| Browsers | ES2015 and Pointer Events (iOS 13 and Chrome 2017 on, roughly) |

- **A single file.** `src/*.js` are ES modules so the tests can import them. The build joins them, strips `import` and `export`, minifies them with terser and inlines them into `dist/index.html`. It also checks that no top-level name is repeated across files.
- **Each cell's note comes from its color, its row and its column.** The column picks the chord, in a chain of fifths (C, G, D, A, E). The row picks the pitch inside a pentatonic scale in just intonation, so no combination clashes. The color picks the wave: sine, square, triangle or sawtooth. It is the same note when you paint it and in the music box: painting is rehearsing the song in pieces.
- **The music box reads the drawing in bands of 5 rows**, like staves. Each shape is one note that sounds where its color starts and rings as long as it runs (0.6 to 2 s). Darker colors sound louder, as they weigh more to the eye.
- **Getting it wrong sounds bad on purpose:** the wrong note sits a semitone off the scale and plays together with the right one, both sinking.
- **A valid link can only have two lengths.** The header carries the size and the number of colors, so the length of the drawing, with or without progress, is fixed. Any other length is a cut link.

## Running and measuring it

You need [Node.js](https://nodejs.org/) (Cloudflare builds with 22) and `zip` (Info-ZIP).

```
npm ci          # installs terser 5.51.4, the only dependency (build only)
npm test        # the 42 tests
npm run build   # builds dist/index.html
npm run size    # builds game.zip and prints both figures; fails if the zip goes over 13,312 B
```

`dist/index.html` opens straight in the browser. Cloudflare Pages publishes `main` at [paintbox.pages.dev](https://paintbox.pages.dev).

The v1.0.0 zip is in [Releases](https://github.com/clemgrass/small-web-game/releases): unzip it and open `index.html`, offline. From there the ⇩ button saves a link that only works on that computer. To share drawings, use the web version.

## Credits and license

- **Clemente Grass Briones** ([clemgrass](https://github.com/clemgrass)): design, programming and sound. The last level of the path is the author's avatar: 16×16 pixel art of their own.

There are no third-party images, audio or fonts: everything is drawn and synthesized with code.

Code and docs were written together with Claude (AI pair programming) and reviewed by the author. There is no AI-generated art or audio.

**Code:** [MIT](LICENSE).

# The link format

A drawing travels whole in the link, after the `#`, so it never reaches the server.
The game accepts two forms: a **compiled** form, short and unreadable, and a
**readable** form, made to be written by hand. Neither uses compression tricks.

Limits: grids from 1×1 to 64×64, from 1 to 16 colors.

## Compiled form

A bit stream written in base64url without padding (`A–Z a–z 0–9 - _`), 6 bits per
character, most significant bit first.

| Field | Bits | Value |
|---|---|---|
| Width − 1 | 6 | 0–63, meaning 1–64 |
| Height − 1 | 6 | 0–63, meaning 1–64 |
| Colors − 1 | 4 | 0–15, meaning 1–16 |
| Palette | 12 per color | `r`, `g`, `b`, 4 bits each, like CSS `#rgb` |
| Cells | 4 per cell | color index, row by row, from the top left |
| Padding | 0–5 | zeros up to the end of the character |
| Progress (optional) | 1 per cell | 1 = painted right, same order as the cells |
| Padding | 0–5 | zeros up to the end of the character |

With W = width, H = height and C = colors:

- Drawing length: `D = ceil((16 + 12C + 4WH) / 6)` characters.
- Progress length: `P = ceil(WH / 6)` characters.

Progress starts on a fresh character, so a drawing is always the same prefix,
with or without progress. `P` is at least 1, so `D` and `D + P` never match.

A compiled link is valid only if:

1. its length is exactly `D` or `D + P`,
2. every character is in the alphabet,
3. every cell is lower than C.

Anything else is a cut or broken link, and the game says so instead of showing
part of a drawing.

## Readable form

```
4x4.fff0008c4f00.0000.0110.0120.0000
```

- `WxH` in decimal, then `.`.
- The palette: 3 hex digits per color, one after another, then `.`.
- The cells: 1 hex digit per cell, row by row. Dots between rows are optional.
- Hex digits may be upper or lower case.

The readable form always has a `.` and the compiled form never does: that is how
the game tells them apart.

A readable link is valid only if W and H are between 1 and 64, the palette has
from 1 to 16 colors, there are exactly W × H cells, and every cell is lower than C.

The decompiler writes one row per dot-separated group.

## Editor links

`#~` followed by a drawing, in either form, opens that drawing in the editor. Anything
after `~` that is not a drawing opens a blank 8×8: share `#~new`. A link should not end
in `~` alone: some apps leave a trailing symbol out of the link they make.

## Sharing links

Tested by hand in Chrome and through WhatsApp into Safari: the worst-case link, 3,449
characters plus the domain, arrives whole. Readable links and links ending in `-`
arrive whole too.

A link that ends in `_` may not. Many apps that turn text into links follow GitHub
Flavored Markdown, which leaves trailing punctuation out of a link: `.`, `,`, `:`, `*`,
`_` and `~`. The game then shows "Broken link", never a cut drawing. A save link ends
in `_` when its last six cells are done, so it happens near the end of a drawing. The
progress is still kept in the browser, and one more right cell changes the ending.
The format was left as is on purpose (a spare zero bit at the end would avoid it, but
would break the links already shared).

## Worst case

| Grid, colors | Drawing | + progress | Total | Readable |
|---|---|---|---|---|
| 64×64, 16 | 2,766 | 683 | 3,449 | 4,214 |
| 48×48, 16 | 1,571 | 384 | 1,955 | 2,406 |
| 32×32, 16 | 718 | 171 | 889 | 1,110 |
| 1×1, 1 | 6 | 1 | 7 | 9 |

Lengths are characters after the `#`, so the domain adds to them.
Only the limits guarantee these lengths: no compression can shrink every drawing.

A "save" link cut exactly at `D` reads as the drawing without progress. It is
still a valid drawing, and the progress saved in the browser is kept.

# Make your own sprite

You can add your own character and use it for any model, any provider, or your helpers.
There are two kinds:

- **Skin**: colors and a small picture made of text. It does everything Clawd does, in every scene, by itself. Start here.
- **Sheet**: your own PNG with animation frames. One row is enough.

![The built-in characters](avatars.png)

## A character in two minutes

**1.** Make a starter. Run this in the `t3-busy-clawd` folder:

```sh
node bin/t3-busy-clawd.mjs sprite new my-cat
```

(If you installed the command, `t3-busy-clawd sprite new my-cat` does the same.)

It prints the folder it made. On Linux and Mac that is `~/.config/t3-busy-clawd/sprites/my-cat`.

**2.** Open `sprite.json` from that folder in a text editor, change a color and save.

```json
"body": "#ff9ecb"
```

**3.** In T3 Code, open Settings, then Busy Clawd, and pick **My Cat** as an avatar.

That is all. While T3 Code is open, every time you save the file the character changes on screen.

To see it at work without T3 Code, make a picture of it:

```sh
node bin/t3-busy-clawd.mjs sprite preview my-cat
```

## Two examples to copy

Both are in [`examples/sprites`](../examples/sprites):

- `bee`: a skin with wings and feelers
- `duck`: a sheet with four rows

Copy one into your sprites folder:

```sh
mkdir -p ~/.config/t3-busy-clawd/sprites
cp -r examples/sprites/bee ~/.config/t3-busy-clawd/sprites/
```

You can also drop a `sprite.json` (and its PNG) on the Busy Clawd settings page.

## Skins

A whole skin, ready to paste into `~/.config/t3-busy-clawd/sprites/my-robot/sprite.json`:

```json
{
  "type": "skin",
  "name": "My robot",
  "about": "Beeps when the tests pass.",
  "colors": {
    "body": "#7f8cff",
    "hands": "#5a64c9",
    "eyes": "#ffffff",
    "a": "#ff6b6b",
    "b": "#2b2f55"
  },
  "art": [
    "......aa......",
    "......bb......",
    ".############.",
    ".#bbbbbbbbbb#.",
    "b#b@bbbbbb@b#b",
    "b#b@bbbbbb@b#b",
    ".#bbbbbbbbbb#.",
    ".############."
  ]
}
```

### Colors

| Name | What it colors |
| --- | --- |
| `body` | Body, arms and legs. The only one you must have. |
| `hands` | Hands and feet. Left out, it is a darker `body`. |
| `eyes` | The eyes. Left out, they are almost black. Use a light color on a dark face. |
| `a`, `b`, `1`, ... | Any single letter or digit, for use in the picture. |

### The picture

`art` is a drawing in text. Each character is one dot.

| Character | Means |
| --- | --- |
| `.` | Nothing |
| `#` | The body |
| `@` | Where the eyes are, to help you see the face. The eyes are drawn for you, because they move and blink. |
| `_` | A piece cut out of the body, for round corners |
| `-` | The `hands` color |
| A letter or digit | That color |

The rules:

- **The body is the middle 12 characters.** Draw wider for things at the sides, the same amount on both sides.
- **The first line with a `#`, `@` or `_` is the top of the head.** Use letters for everything above it, such as ears and antennas.
- **All lines need the same length.** Fill up with dots.
- The body is 8 lines high. The eyes are in the third and fourth line of it.
- The arms stick out at the fifth and sixth line of the body.
- Keep things above the head to 4 or 5 lines, or they get cut off in some scenes.

Leave `art` out and you have Clawd in other colors.

Hats, clothes and accessories from the settings go on top of a skin. A hat takes the place of what is over the middle of the head. Ears and horns at the sides stay.

For finer detail add `"dot": 1`. Then the body is 24 characters wide and 16 lines high. Helpers are drawn at half the size, so fine details blur there.

## Sheets

Make a starter with a picture to paint over:

```sh
node bin/t3-busy-clawd.mjs sprite new my-ghost --sheet
```

The folder gets a `sprite.json` and a `sheet.png`. Open `sheet.png` in any pixel editor.

In the PNG, **each row is one animation** and **each column is one frame**. All frames are the same size. The background must be transparent.

```json
{
  "type": "sheet",
  "name": "My ghost",
  "about": "Boo.",
  "frameWidth": 24,
  "frameHeight": 24,
  "fps": 5,
  "rows": { "idle": 4, "code": 4 },
  "hat": [12, 3]
}
```

| Name | What it is |
| --- | --- |
| `frameWidth`, `frameHeight` | The size of one frame, 8 to 96 pixels |
| `rows` | Your rows from top to bottom, each with its number of frames (up to 32) |
| `fps` | Frames per second, 1 to 10. Left out, it is 6. |
| `hat` | Optional. The middle of the top of the head in a frame, as `[across, down]`. Without it, the sprite wears no hat. If the head moves, give a spot for each row: `{ "idle": [12, 3], "sleep": [12, 9] }`. |
| `dot` | Optional. How big a pixel of yours is drawn: 0.5, 1 or 2. Left out, it is picked so the sprite is about Clawd's size. |

If the PNG has only one row, you can leave `rows` out: it becomes `idle`.

Good to know:

- Stand the feet on the bottom edge of the frame, in the middle.
- Clawd is 24 pixels wide and 20 high. Up to 44 high fits.
- The desk and the screen are still drawn beside your sprite, so do not draw your own.
- Clothes and accessories do not go on sheets.
- Pixels are either there or not. Half-transparent ones are rounded.

### What a row can be for

Only `idle` is needed. For each action, the first of these that you have is used:

1. a row for the action itself, such as `test`
2. a row for the scene it belongs to, such as `command`
3. `idle`

So one `command` row covers running commands, tests, builds, installs and Git.

| Scene row | Used for these actions |
| --- | --- |
| `idle` | `idle`, and everything without a row |
| `code` | `edit`, `write`, `image`, `pr` |
| `command` | `command`, `test`, `build`, `install`, `git`, `checkpoint` |
| `read` | `read`, `search`, `skill`, `thread` |
| `reply` | `reply`, `message`, `handoff`, `issue` |
| `web` | `web`, `preview` |
| `mouse` | `browser`, `desktop` |
| `team` | `delegate`, `wait` |
| `think` | `think` |
| `plan` | `plan`, `todo`, `schedule` |
| `compact` | `compact` |
| `shielded` | `approval`, `question`, `secret` |
| `stuck` | `error` |
| `done` | `done` |
| `sleep` | `sleep` |

## When something is wrong

Ask what it is:

```sh
node bin/t3-busy-clawd.mjs sprite check
```

It says what to change, in plain words. The settings page shows the same message.

| What you see | What to do |
| --- | --- |
| It is not in the list | Run `sprite check`. The folder must hold a file named exactly `sprite.json`. |
| "sprite.json is not written correctly" | Mostly a missing comma between two lines, or one too many after the last. |
| "All lines need the same length" | Add dots to the short lines of `art`. |
| The picture sits too far to one side | Make both sides equally wide: the body is always the middle 12 characters. |
| Frames slide or are cut in half | `frameWidth` or `frameHeight` is not the real size of a frame. |
| A sheet shows a box around the character | The background is not transparent. Delete it and export the PNG again. |
| "saved in a way that cannot be read" | Export as a normal 8-bit PNG, without interlacing. |
| It looks blurry or muddy as a helper | Helpers are half as big. Use fewer, bigger shapes. |

## Limits

- Folder names: small letters, digits and dashes, 40 at most. Names of built-in characters are taken.
- `sheet.png`: 512 KB at most, saved at its real size.
- 60 sprites at most.

## Commands

| Command | What it does |
| --- | --- |
| `sprite new <name>` | Makes a skin to start from. Add `--sheet` for a PNG one. |
| `sprite check [name]` | Says what is wrong, for one or for all |
| `sprite list` | Shows yours and the built-in ones |
| `sprite preview <name>` | Saves a picture of it at work. Works for built-in ones too. Add `--out file.png` to say where. |

To remove a sprite, use the settings page or delete its folder.

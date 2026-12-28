# Make a sprite

A sprite is your own character. You can use it for the lead, for helpers, for a provider or for a model.

There are two types:

| Type | Contents | Use it when |
| --- | --- | --- |
| Skin | Colors and a small picture made of text | You make your first sprite |
| Sheet | A PNG file with animation frames | You can make pixel art |

A skin shows all actions automatically.

## Make a skin in three steps

1. Make the sprite:

   ```sh
   node bin/t3-busy-clawd.mjs sprite new my-cat
   ```

   The command shows the folder of the sprite. On Linux and macOS, it is `~/.config/t3-busy-clawd/sprites/my-cat`.

2. Open `sprite.json` in a text editor. Change a color and save the file:

   ```json
   "body": "#ff9ecb"
   ```

3. In T3 Code, open **Settings**, then **Busy Clawd**. Select **My Cat** as an avatar.

T3 Code shows each new version when you save the file.

To make a picture of the sprite, run:

```sh
node bin/t3-busy-clawd.mjs sprite preview my-cat
```

## Use an example

There are two examples in [`examples/sprites`](../../examples/sprites):

- `bee` is a skin with wings.
- `duck` is a sheet with four rows.

To use an example, copy its folder:

```sh
mkdir -p ~/.config/t3-busy-clawd/sprites
cp -r examples/sprites/bee ~/.config/t3-busy-clawd/sprites/
```

You can also move a `sprite.json` file and its PNG file onto the **Character** tab.

## Skins

This is a full skin:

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

| Name | Part |
| --- | --- |
| `body` | The body, arms and legs. This color is mandatory. |
| `hands` | The hands and feet. The default is a darker `body` color. |
| `eyes` | The eyes. The default is very dark. For a dark face, use a light color. |
| `a`, `b`, `1` | One letter or number for each color in the picture |

### Picture

`art` is a picture made of text. Each character is one dot.

| Character | Meaning |
| --- | --- |
| `.` | Empty |
| `#` | The body |
| `@` | The position of the eyes. The plugin draws the eyes, because they move. |
| `_` | A part that you remove from the body, for example a corner |
| `-` | The `hands` color |
| Letter or number | The color with that name |

Obey these rules:

- Make all lines the same length. Fill the empty positions with dots.
- The middle 12 characters are the body. Add the same number of characters on each side.
- The first line with `#`, `@` or `_` is the top of the head.
- For parts above the head, use letters only.
- Use a maximum of 5 lines above the head.
- The body has 8 lines. The eyes are in lines 3 and 4. The arms are at lines 5 and 6.

If you do not include `art`, the sprite is Clawd with your colors.

An outfit goes on top of a skin. A hat replaces the parts above the middle of the head.

For more detail, add `"dot": 1`. Then the body is 24 characters wide and 16 lines high.

## Sheets

To make a sheet, add `--sheet`:

```sh
node bin/t3-busy-clawd.mjs sprite new my-ghost --sheet
```

Then change `sheet.png` in a pixel editor. Each row is one animation. Each column is one frame. All frames have the same size. The background must be transparent.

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

| Name | Function |
| --- | --- |
| `frameWidth`, `frameHeight` | The size of one frame, 8 to 96 pixels |
| `rows` | The rows from top to bottom, and the number of frames in each. The maximum is 32 frames. |
| `fps` | Frames for each second, 1 to 10. The default is 6. |
| `hat` | Optional. The top of the head, as `[across, down]`. Without this value, the sprite has no hat. |
| `dot` | Optional. The size of one pixel: 0.5, 1 or 2 |

If the head moves, give a position for each row: `{ "idle": [12, 3], "sleep": [12, 9] }`.

Obey these rules:

- Put the feet on the bottom edge, in the middle of the frame.
- Do not draw a desk or a computer. The plugin draws them.
- Do not use pixels that are partially transparent.
- Clawd is 24 pixels wide and 20 pixels high. The maximum height is 44 pixels.

Clothes and accessories do not go on sheets.

### Rows

Only the `idle` row is mandatory. For each action, the plugin uses the first row that it finds:

1. The row of the action, for example `test`
2. The row of the scene, for example `command`
3. The `idle` row

| Scene row | Actions |
| --- | --- |
| `idle` | `idle`, `refused`, and each action without a row |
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

## Find errors

```sh
node bin/t3-busy-clawd.mjs sprite check
```

The command tells you what to change. The settings tab shows the same message.

| Problem | Solution |
| --- | --- |
| The sprite is not in the list | Make sure that the file name is `sprite.json`. |
| "sprite.json is not written correctly" | Look for a missing comma, or a comma after the last item. |
| "All lines need the same length" | Add dots to the short lines. |
| The picture is too far to one side | Make the two sides the same width. |
| The frames move or are not complete | Set the correct `frameWidth` and `frameHeight`. |
| There is a box around the character | Remove the background from the PNG file. |
| "saved in a way that cannot be read" | Export the file as an 8-bit PNG that is not interlaced. |
| The helper is not clear | Use larger shapes. Helpers have half the size. |

## Limits

- A folder name can have lowercase letters, numbers and hyphens. The maximum is 40 characters.
- You cannot use the name of a built-in character.
- The maximum size of `sheet.png` is 512 KB.
- The maximum number of sprites is 60.

## Remove a sprite

Use the **Your own sprites** section on the **Character** tab. As an alternative, delete the folder of the sprite.

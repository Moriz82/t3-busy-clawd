# Ticker and hyperspace

## Ticker

The ticker is the status line near the message box. It can show:

- A phrase, for example `Megacooking...`
- The current action
- The tokens that go in (↓) and out (↑)
- The time of the turn

Some providers do not give the two token values. For these, the ticker shows the quantity of context that is in use.

### Position

| Position | Location |
| --- | --- |
| **On the message box** | Above the box, on the left |
| **Below it** | Below the box |
| **Floating in the chat** | In the chat area |
| **Hidden** | The ticker is off |

The plugin does not change the inside of the message box.

### Your own phrases

1. Open **Settings**, then **Busy Clawd**, then **Ticker**.
2. In the **Phrases** section, type a phrase.
3. Select **Add**.

To remove the 32 built-in phrases, set **Only my phrases** to on.

## Hyperspace

Hyperspace is a purple space effect. It shows that many agents do work together.

![Hyperspace with the backdrop and the rail](../hyperspace-ultracode.png)

### When it starts

| Option | Hyperspace starts when |
| --- | --- |
| **Ultracode and workflows** | The thread uses Ultracode or has an active workflow |
| **Also with 2 or more agents** | The thread has two or more active subagents |
| **Always** | The plugin is on |

The first option is the default.

### Styles

**Backdrop and rail** puts stars behind the chat and the agents in a thin bar. The picture above shows it.

**Stage** shows the agents in a window above the message box:

![The Stage style](../hyperspace-stage.png)

**Ribbon** puts a thin band along the message box:

![The Ribbon style](../hyperspace-ribbon.png)

### Do a test

1. Open **Settings**, then **Busy Clawd**, then **Hyperspace**.
2. Set **Try it in the chat** to on.
3. Look at your open thread. It shows five sample agents.
4. Set **Try it in the chat** to off.

## Matrix rain

Matrix rain puts green characters behind the chat. At first, it starts only with the Matrix theme. To change this, go to **Matrix rain** on the **Hyperspace** tab.

## Less motion

If your system is set to reduce motion, hyperspace and Matrix rain stay off. On Windows, this occurs when **Animation effects** is off. The red chat after a [refusal](Actions.md#a-refusal) stays, but it does not move and there is no lightning.

To see hyperspace on such a system, set **Also with reduced motion** on the **Hyperspace** tab to on. The other effects do not change.

# How it operates

## The parts

```mermaid
flowchart LR
  DB[(T3 Code database)] -- read only --> B[Bridge<br>127.0.0.1]
  C[config.json and sprites] <--> B
  B --> P[Plugin in the T3 Code window]
  P --> S[Clawd, ticker, hyperspace, settings]
```

| Part | Function |
| --- | --- |
| Interface copy | A copy of the T3 Code interface that loads the plugin |
| Service | Starts the [bridge](Installation.md#how-the-bridge-starts) |
| Bridge | Reads the data and the settings, and gives them to the plugin |
| Plugin | Draws the characters and the settings tab in the T3 Code window |
| Theme | Gives colors and a simple Clawd. This part is optional. |

## When T3 Code starts

1. T3 Code shows the interface copy. This is the **Custom frontend** function of T3 Code.
2. The bridge sees that T3 Code is open.
3. The bridge compares the interface copy with T3 Code. If T3 Code or the plugin has an update, the bridge makes a new copy. T3 Code then loads the new copy.
4. When T3 Code closes, the bridge stops. On systems other than Linux with systemd, a new bridge then waits for T3 Code.

If the interface copy is missing, T3 Code shows its own interface. If the bridge is off, Clawd stays on the message box, but he knows only what is on the screen.

## The current action

The bridge reads the newest steps of the open thread from the T3 Code database. It changes each step into one of the 37 [actions](Actions.md). The plugin then draws that action.

Many steps are very short. Thus the plugin continues to show a completed step for two seconds.

## Your data

- The bridge opens the T3 Code database as read-only.
- The bridge listens only on `127.0.0.1`. Other computers cannot connect to it.
- The plugin does not send your data to the internet.
- The bridge accepts requests only from T3 Code and from pages on your computer. It refuses requests from websites.
- The bridge has no password. Other programs on your computer can read its data, for example the titles of your threads.
- The plugin writes your settings and sprites in `~/.config/t3-busy-clawd`.
- When you select a T3 Code color, the plugin also installs a theme in T3 Code.

## After a T3 Code update

The plugin makes a new interface copy automatically. The plugin finds the message box and the settings in the T3 Code window. If an update changes these parts, the plugin can stop until it gets an update too. In that condition, T3 Code continues to operate.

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
| Startup hook | Loads the plugin when T3 Code starts |
| Bridge | Reads the data and the settings, and gives them to the plugin |
| Plugin | Draws the characters and the settings tab in the T3 Code window |
| Theme | Gives colors and a simple Clawd. This part is optional. |

## The startup hook

1. The launcher starts T3 Code with a `NODE_OPTIONS` value. This value loads the hook.
2. The hook immediately removes its part of this value. Thus terminals and agents do not get it.
3. The hook starts the bridge, or uses a bridge that is active on port 4193.
4. The hook loads the plugin in the T3 Code window.

If the hook has an error, T3 Code starts without the plugin. The hook does not change `app.asar`.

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

The startup hook does not change T3 Code, so an update does not remove it. The plugin finds the message box and the settings in the T3 Code window. If an update changes these parts, the plugin can stop until it gets an update too. In that condition, T3 Code continues to operate.

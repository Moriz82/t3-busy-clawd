# Configuration file

The settings are in this file:

```text
~/.config/t3-busy-clawd/config.json
```

If `XDG_CONFIG_HOME` has a value, the file is in `$XDG_CONFIG_HOME/t3-busy-clawd`.

Use the settings tab for usual changes. If you change the file manually, reload T3 Code to see the change. If a value is not correct, the plugin uses the default value. If the JSON has an error, the plugin uses the default for all values.

## Lead

| Value | Function | Default |
| --- | --- | --- |
| `him` | The outfit: `hat`, `clothes`, `accessory` | `{}` |
| `computer` | The computer, `0` to `4` | `0` |
| `size` | The size in percent | `100` |
| `position` | `left`, `center` or `right` | `right` |
| `fx` | `none`, `blue-team`, `red-team` or `hacked` | `none` |
| `idle` | The movement when there is no work | `default` |

## Avatars

| Value | Function | Default |
| --- | --- | --- |
| `avatars.lead` | The ID of an avatar, or `auto` | `auto` |
| `avatars.providers` | An avatar for each provider | `{}` |
| `avatars.models` | An avatar for each model | `{}` |
| `avatars.dressAll` | Gives outfits to all helpers | `false` |

This example changes Mythos and all Codex models:

```json
{
  "avatars": {
    "models": { "mythos": "mythos-self-made" },
    "providers": { "codex": "luna" }
  }
}
```

To see all IDs, run `node bin/t3-busy-clawd.mjs sprite list`.

## Helpers

| Value | Function | Default |
| --- | --- | --- |
| `showMinis` | Shows helpers | `true` |
| `maxMinis` | The maximum number, `1` to `4` | `4` |
| `overflowMode` | `swarm`, `compact` or `badge` | `swarm` |
| `minis` | Five outfits, one for each place | Five empty outfits |
| `subagents.everyone` | Shows every agent, also the agents that the subagents start | `false` |
| `subagents.avatarMode` | `auto`, `lead` or `fixed` | `auto` |
| `subagents.avatar` | The avatar for the `fixed` mode | `clawd` |
| `subagents.outfitMode` | `squad`, `own`, `lead` or `none` | `squad` |
| `subagents.size` | The size in percent, `60` to `140` | `100` |
| `subagents.actOut` | Each helper shows its own action | `true` |
| `subagents.showNames` | Shows names | `false` |
| `subagents.showStatus` | Shows status marks | `true` |

## Ticker

| Value | Function | Default |
| --- | --- | --- |
| `ticker.enabled` | Shows the ticker | `true` |
| `ticker.placement` | `top-left`, `below-bar`, `floating-hud` or `hidden` | `top-left` |
| `ticker.showTokens` | Shows tokens | `true` |
| `ticker.showElapsed` | Shows the time | `true` |
| `ticker.rotateSec` | The seconds for each phrase, `1.5` to `30` | `4.5` |
| `ticker.customQuips` | Your phrases, 100 maximum | `[]` |
| `ticker.excludeDefaults` | Uses only your phrases | `false` |

## Hyperspace

| Value | Function | Default |
| --- | --- | --- |
| `hyperspace.style` | `backdrop-rail`, `stage`, `ribbon` or `off` | `backdrop-rail` |
| `hyperspace.trigger` | `ultracode-workflow`, `auto` or `always` | `ultracode-workflow` |
| `hyperspace.opacity` | The strength, `0.15` to `1` | `0.72` |
| `hyperspace.warpSpeed` | The speed, `0.3` to `3` | `1` |
| `hyperspace.showInteractions` | Shows messages between agents | `true` |
| `hyperspace.ignoreReducedMotion` | Shows hyperspace also when your system is set to reduce motion | `false` |
| `hyperspace.previewMode` | Shows sample agents | `false` |

## Effects

| Value | Function | Default |
| --- | --- | --- |
| `effects.enabled` | Sets the full plugin to on or off | `true` |
| `effects.paperPlanes` | Paper planes | `true` |
| `effects.idleLife` | Small movements and entrances | `true` |
| `effects.interactive` | The status card and the petting function | `true` |
| `effects.celebrations` | Confetti | `true` |
| `effects.faces` | A different face for each action | `true` |
| `effects.evilMode` | The evil lead and the red chat after a refusal | `true` |
| `effects.intensityScaling` | More speed when there is more work | `true` |
| `effects.matrixRain` | `auto`, `on` or `off` | `auto` |
| `effects.matrixRainOpacity` | The strength, `0.05` to `0.7` | `0.24` |
| `effects.sound` | Sounds | `false` |
| `effects.soundVolume` | The volume, `0.05` to `1` | `0.25` |

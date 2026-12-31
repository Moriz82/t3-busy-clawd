# Helpers

The plugin shows one helper for each subagent that is active. A helper has the avatar of its model and shows its own action.

The number of helpers is the same as the number of subagents that T3 Code shows for the chat. A subagent can have messages that wait for it. The plugin counts such a subagent one time only.

A subagent can start its own subagents. To see their helpers, open the chat of that subagent.

![Helpers for nine subagents](../subagents-swarm.png)

## More than four subagents

The plugin shows a maximum of four helpers. For more subagents, it shows a counter. For example, `+5 (9)` means "5 more, 9 in total".

There are three modes:

| Mode | What you see |
| --- | --- |
| **Swarm** | Four helpers, small riders on their computers, a counter and a special screen |
| **Compact** | Four helpers, small riders and a counter |
| **Badge only** | One helper and a counter |

To change the maximum, use **Most helpers at once**. You can select 1 to 4.

## Settings for helpers

Open **Settings**, then **Busy Clawd**, then **Subagents**.

| Setting | Function |
| --- | --- |
| **Show helpers** | Sets the helpers to on or off |
| **Helper size** | Sets the size, from 60% to 140% |
| **Act out their own work** | Each helper shows its own action |
| **Show names** | Shows the name of each subagent |
| **Show status** | Shows a mark when a subagent waits or has a failure |

### Who they are

| Option | Result |
| --- | --- |
| **Automatic** | Each helper has the avatar of its own model |
| **Same as the lead** | All helpers look like the lead |
| **One avatar** | All helpers have the avatar that you select |

### What they wear

| Option | Result |
| --- | --- |
| **Squad** | Each of the five places has its own outfit |
| **The lead's outfit** | All helpers have the outfit of the lead |
| **Nothing** | The helpers have no outfit |

At first, only Clawd and your own sprites get these outfits. To give outfits to all helpers, set **Dress every helper** to on.

A squad does not change the lead.

## See the subagents in a terminal

```sh
node bin/t3-busy-clawd.mjs subagents
```

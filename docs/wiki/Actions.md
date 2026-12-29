# Actions

The lead shows the current action of the agent in the open thread. Each helper shows the action of its subagent.

![All actions](../actions.png)

| Group | Actions |
| --- | --- |
| Rest | Standing by, Out of usage, Finished, Refused |
| Thought | Thinking, Drafting a plan, Updating the to-do list, Compacting context, Reading a skill |
| Code | Reading files, Searching the code, Editing a file, Writing a new file, Running a command, Running tests, Building, Installing packages, Using Git |
| Web and desktop | Searching the web, Driving a browser, Using the desktop, Working on an image |
| T3 Code | Writing a reply, Messaging a thread, Starting an agent, Waiting for agents, Organizing threads, Handing off, Scheduling a task, Showing a visual, Working on a pull request, Working on an issue, Saving a checkpoint |
| Your input is necessary | Waiting for approval, Asking you a question, Waiting for a secret, Hit an error |

## Paper planes

A paper plane shows a real event. A plane flies only when:

- An agent sends a message.
- An agent starts a subagent.
- A subagent sends a result.

## A refusal

A safeguard of a provider can stop the agent. Then the lead becomes evil:

- Lightning hits the lead.
- It becomes red, with horns, a tail and fire.
- The chat becomes red.
- The ticker shows **Refused**.

![Lightning hits the lead](../lightning.png)

![The lead and the chat after a refusal](../refusal.png)

The lightning shows only when the refusal occurs. It does not show when you open the thread again later.

This stays until the next turn starts in the thread. To stop it before then, click the lead.

The plugin finds a refusal only when T3 Code records it as an error. If the agent writes in a usual message that it will not do the work, the lead does not change. A usage limit or a connection error is not a refusal.

To set this effect to off, go to **Evil after a refusal** on the **Animations** tab.

## See an action

1. Open **Settings**, then **Busy Clawd**, then **Animations**.
2. In the **Actions** section, select an action.

The preview plays the action.

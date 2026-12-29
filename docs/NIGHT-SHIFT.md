# Night Shift

Open [night-shift.html](night-shift.html) from disk in a recent browser. Select **Play**.
The file includes the office, the characters and the [synthetic recording](../examples/night-shift.json).
It runs offline without T3 Code, a server or a plugin.

![Astra, Fable and Neon at their desks, with the timeline and shift log](night-shift.png)

## Try the demo

- At **120×**, one hour takes 30 seconds. Select **Site preview** during playback and return to **Release checks**. The clock keeps running. Each thread has its own crew and log.
- In **Release checks**, select **Tests failed** at 08:00. The same helper retries at 14:00 and passes at 18:00.
- Select **Waiting for approval** at 27:00. A build also passed at this time. Use the previous and next buttons to step through both entries. The approval came at 38:00.
- In **Site preview**, the approval at 45:00 stays open until the recording ends. Night Shift can show a request or its recorded result. It cannot approve anything.

The log covers the full recording. Select **Outcomes** for explicit results or **Pauses** for waits and breaks. A result appears at the end of its event. The desk can already show the next action at that second. Night Shift does not run the checks or confirm the source of an imported result.

## Controls and totals

Each line on the timeline follows one desk, from left to right. On a small screen, read the upper row first. Point at a line to see its worker and action. Drag the playhead or select a log entry to pause there.

Use **Tab** to move between controls. Use the arrow keys to change the selected thread. On the timeline, the arrows step one second and **Home** and **End** go to the edges. **Space** plays or pauses on the timeline or page background. The replay uses still poses when your system requests reduced motion.

| Reading | Meaning at the playhead |
| --- | --- |
| Elapsed | Seconds from the start of the shared recording |
| Worker time | Sum of active seconds on the selected thread, including retry work |
| Paused time | Sum of `idle`, `sleep`, `wait`, `approval`, `question` and `secret` intervals |
| Retries | Number of distinct retries that have started |

Concurrent workers add time separately. At the end of **Release checks**, elapsed time is 1:00:00. Worker time is 2:08:00 and paused time is 24:00. Gaps, `done`, `error` and `refused` add to neither total.

## Import a sanitized recording

Create a **new** UTF-8 JSON file from approved, sanitized metadata. Start with [the example](../examples/night-shift.json). Use local numbers in place of real identifiers. Omit titles, prompts, commands, paths, private reasoning, message bodies and tool output. Never select raw logs or a database. Validation checks the format. It cannot sanitize an arbitrary source file.

1. Select **Import JSON** and **Choose JSON file**.
2. Select the sanitized file. The page reads it into memory. A rejected file leaves the previous recording available.
3. Select **Load demo** or reload the page to discard the imported replay.

The page has no network or storage integration. It reads only a file you choose. Its content policy blocks network connections and permits only the bundled script.

### Format, version 1

Only the fields below are accepted. The file limit is 1 MiB.

```json
{
  "version": 1,
  "duration": 3600,
  "threads": [
    {
      "id": 1,
      "workers": [
        {
          "avatar": "astra",
          "events": [
            { "id": 1, "start": 0, "end": 480, "action": "test", "result": "failed" },
            { "id": 2, "start": 480, "end": 840, "action": "edit" },
            { "id": 3, "start": 840, "end": 1080, "action": "test", "retryOf": 1, "result": "passed" },
            { "id": 4, "start": 1080, "end": null, "action": "approval" }
          ]
        }
      ]
    }
  ]
}
```

- `duration` is an integer from 1 to 86400 seconds. All 1 to 12 threads use that clock.
- Thread and event IDs are integers from 1 to 999999. Give each thread a distinct ID.
- The first worker in each thread is its lead. Add up to four helpers in that same array. Use a [built-in avatar ID](../src/avatars/roster.js), such as `astra`, `fable` or `neon`.
- Give each worker 1 to 2000 events. Use an [action ID](../src/activity.mjs). Event IDs belong to that worker. Identical repeats count once. Conflicting IDs are rejected.
- Use integer seconds. An event includes `start` and excludes `end`. It must fit within the recording and have positive length. Use `end: null` only for an event still open at the end. Gaps show **No record**. Events on one desk cannot overlap.
- Optional `result` requires an end time. For `test` or `build`, use `passed` or `failed`. For `approval`, use `approved` or `declined`. Omit the result when unknown. An action ending does not imply success.
- Optional `retryOf` points to an earlier failed event with the same action on the same desk. Reference each failure at most once. If a retry fails, the next attempt points to that failed retry.

## Development

Edit [the replay source](../src/night-shift/) or [the sample data](../examples/night-shift.json). Rebuild the standalone page with Bun. Do not edit the generated HTML.

```sh
npm run night-shift
node --test test/night-shift.test.mjs
```

For the optional offline browser check, use a system with Node.js, Chromium and Python Playwright already available.

```sh
python3 test/night-shift-ui.py
```

This check runs headless with a fresh browser context and a controlled clock. Pass a directory as the last argument to save screenshots. The test uses only synthetic data.

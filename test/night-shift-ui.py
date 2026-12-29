"""Optional offline check. Use installed Python Playwright and system Chromium."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FILE = (ROOT / "docs/night-shift.html").as_uri()
DEMO = (ROOT / "examples/night-shift.json").read_bytes()


def check(page):
    def text(name):
        return page.locator("#" + name).inner_text()

    def content():
        return " ".join(page.locator("body > :not(script)").all_text_contents())

    def seek(second):
        page.locator("#scrub").evaluate("""(slider, n) => {
            slider.value = n
            slider.dispatchEvent(new Event('input'))
        }""", second)

    def snapshot():
        return page.locator("canvas").evaluate_all("nodes => nodes.map(c => c.toDataURL())")

    def capture(name):
        if len(sys.argv) > 1:
            page.screenshot(path=Path(sys.argv[1]) / (name + ".png"), full_page=True)

    def upload(data):
        with page.expect_file_chooser() as picker:
            page.locator("#choose").click()
        picker.value.set_files({"name": "example.json", "mimeType": "application/json", "buffer": data})

    page.clock.install(time="2026-01-01T00:00:00Z")
    page.clock.pause_at("2026-01-01T00:00:02Z")
    page.goto(FILE)
    assert text("elapsed") == "00:00" and text("count") == "3 workers"
    start = snapshot()
    assert len(start) == 1 and len(start[0]) > 10000
    capture("desktop")

    page.locator("#play").press("Space")
    page.clock.fast_forward(4000)
    assert text("elapsed") == "08:00" and text("work") == "24:00"
    assert "Hit an error" in text("office") and text("play") == "Pause"
    failed = snapshot()
    assert failed != start
    page.locator("#threads input:checked").press("ArrowRight")
    assert text("elapsed") == "08:00" and text("play") == "Pause"
    assert "Luna" in text("office") and "Fable" not in content()
    page.clock.fast_forward(3000)
    assert text("elapsed") == "14:00" and text("retries") == "0"
    page.locator("#threads input:checked").press("ArrowLeft")
    assert text("retries") == "1" and "Retry" in text("office")
    page.locator("#play").press("Space")
    page.clock.fast_forward(5000)
    assert text("elapsed") == "14:00"
    capture("retry")
    print("PASS keyboard, mid-run switch, retry and pause")

    page.locator("#previous").press("Enter")
    assert text("elapsed") == "08:00" and snapshot() == failed
    page.locator("#scrub").press("End")
    assert [text(s) for s in ("elapsed", "work", "paused", "retries")] == ["1:00:00", "2:08:00", "24:00", "1"]
    page.locator("#play").press("Enter")
    assert snapshot() == start
    page.clock.fast_forward(4000)
    assert snapshot() == failed
    page.clock.fast_forward(26000)
    assert text("play") == "Replay" and text("elapsed") == "1:00:00"
    page.locator("#scrub").press("Home")
    assert snapshot() == start
    page.locator("#scrub").press("ArrowRight")
    assert text("elapsed") == "00:01"
    page.locator("#scrub").press("ArrowLeft")
    assert text("elapsed") == "00:00"
    bounds = page.locator("#tracks").bounding_box()
    page.mouse.click(bounds["x"] + bounds["width"] / 2, bounds["y"] + 5)
    assert abs(int(page.locator("#scrub").input_value()) - 1800) <= 4
    print("PASS replay, seek and canvas pixel equality")

    page.get_by_role("button", name="Build passed").first.click()
    assert text("elapsed") == "27:00" and text("play") == "Play"
    page.locator("#next-event").press("Enter")
    assert text("elapsed") == "27:00"
    assert "Waiting for approval" in page.locator("#entries [aria-current]").inner_text()
    assert "Waiting for approval" in text("office")
    capture("approval")
    page.locator("#next-event").press("Enter")
    assert text("elapsed") == "38:00" and "Using Git" in text("office")
    page.locator("button[value=outcome]").click()
    assert page.locator("#entries li").count() == 5 and "Paused" not in text("entries")
    page.locator("button[value=pause]").click()
    assert page.locator("#entries li").count() == 3
    page.get_by_role("button", name="Waiting for approval").click()
    page.locator("#threads input:checked").press("ArrowRight")
    assert "Astra" not in content()
    assert "15m open" in text("entries") and "Approval granted" not in text("entries")
    page.get_by_role("button", name="Waiting for approval").click()
    assert text("elapsed") == "45:00" and "Waiting for approval" in text("office")
    capture("open-request")
    print("PASS same-second jumps, filtered outcomes, open and closed approvals")

    page.locator("#threads input:checked").press("ArrowLeft")
    page.emulate_media(reduced_motion="reduce")
    seek(0)
    still = snapshot()
    seek(150)
    assert snapshot() == still
    seek(190)
    assert snapshot() != still
    page.locator("#help").press("Enter")
    assert page.locator("#guide").is_visible()
    page.keyboard.press("Escape")
    assert page.locator("#help").evaluate("b => b === document.activeElement")
    page.locator("#rate").select_option("60")
    seek(0)
    page.locator("#scrub").press("Space")
    page.clock.fast_forward(2000)
    assert text("elapsed") == "02:00" and snapshot() == still
    page.locator("#scrub").press("Space")
    print("PASS reduced motion, speed change, focus and Escape")

    page.locator("#load").click()
    for data, message in [(b"not-for-display", "valid Night Shift JSON"),
                          (b'{"extra":"not-for-display"}', "only the fields"),
                          (b"x" * 1048577, "1 MiB")]:
        upload(data)
        page.wait_for_function("msg => document.querySelector('#problem').textContent.includes(msg)", arg=message)
        assert "not-for-display" not in content()
        assert text("elapsed") == "02:00" and text("source") == "Synthetic demo"
    upload(DEMO)
    page.locator("#importer").wait_for(state="hidden")
    assert text("elapsed") == "00:00" and text("source") == "Local file"
    assert text("threads").splitlines() == ["Thread 1", "Thread 2"]
    print("PASS local import, private error messages and retained playback state")

    fixture = json.loads(DEMO)
    crew = fixture["threads"][0]["workers"]
    crew.extend(fixture["threads"][1]["workers"])
    crew[0]["avatar"] = "hydrogen-self-made"
    fixture["threads"] = [{"id": 999999 - n, "workers": crew} for n in range(12)]
    page.locator("#load").click()
    upload(json.dumps(fixture).encode())
    page.locator("#importer").wait_for(state="hidden")
    for width in (1400, 1024, 906, 768, 660, 428, 390, 360, 320):
        page.set_viewport_size({"width": width, "height": 800})
        page.wait_for_function("(n) => document.querySelectorAll('canvas').length === n", arg=2 if width <= 660 else 1)
        assert page.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll('.transport,.desks,.time,.key,#filters')].every(el =>
                el.scrollWidth <= el.clientWidth + 1)"""), width
        if width in (1024, 360):
            capture(f"five-workers-{width}")
    page.locator("#threads input:checked").press("ArrowLeft")
    assert page.locator("#threads input:checked").evaluate("el => el.parentElement.getBoundingClientRect().right <= innerWidth")
    page.locator("#restore").click()
    page.set_viewport_size({"width": 360, "height": 800})
    page.get_by_role("button", name="Tests failed").click()
    assert text("elapsed") == "08:00" and page.locator("#scrub").evaluate("s => s === document.activeElement")
    capture("mobile")
    print("PASS responsive widths 320–1400, twelve threads, five workers, restore demo and mobile jump")

    # Exercise the actual bundle with the complete vocabulary from this checkout.
    ids = subprocess.check_output(["node", "--input-type=module", "-e", """
        import { BUILTIN_AVATARS } from './src/avatars/index.js'
        import { ACTIONS } from './src/activity.mjs'
        console.log(JSON.stringify([BUILTIN_AVATARS.map(a => a.id), Object.entries(ACTIONS).map(([id, a]) => [id, a.label])]))
    """], cwd=ROOT)
    avatars, actions = json.loads(ids)
    events = [{"id": i + 1, "action": a, "start": i * 180, "end": (i + 1) * 180} for i, (a, _) in enumerate(actions)]
    threads = [{"id": i + 1, "workers": [{"avatar": a, "events": events} for a in avatars[i:i + 5]]}
               for i in range(0, len(avatars), 5)]
    page.set_viewport_size({"width": 1280, "height": 800})
    page.locator("#load").click()
    upload(json.dumps({"version": 1, "duration": len(actions) * 180, "threads": threads}).encode())
    page.locator("#importer").wait_for(state="hidden")
    for preference in ["no-preference", "reduce"]:
        page.emulate_media(reduced_motion=preference)
        count = page.evaluate("""actions => {
            const slider = document.querySelector('#scrub')
            let count = 0
            for (const thread of document.querySelectorAll('#threads input')) {
                thread.click()
                for (const [i, [, label]] of actions.entries()) {
                    for (const offset of [0, 90, 179]) {
                        slider.value = i * 180 + offset
                        slider.dispatchEvent(new Event('input'))
                        for (const desk of document.querySelectorAll('.desks span')) {
                            if (desk.textContent !== label) throw new Error('Incorrect action at ' + slider.value)
                            count++
                        }
                    }
                }
            }
            return count
        }""", actions)
        assert count == 3 * len(actions) * len(avatars)
    print(f"PASS {len(actions)} actions, {len(avatars)} avatars, {2 * count} desk frames in both motion modes")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"), args=["--disable-background-networking"])
        context = browser.new_context(offline=True, viewport={"width": 1366, "height": 900})
        page = context.new_page()
        page.set_default_timeout(3500)
        requests, errors = [], []
        page.on("request", lambda r: requests.append(r.url))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        check(page)
        assert requests == [FILE] and not errors, (requests, errors)
        print("PASS one file request, no page or console errors")
        browser.close()

#!/usr/bin/env python3
"""Capture leg for client guide packages: reads the capture
specifications declared in a package's guide.json and writes
each shot into the package's assets under its declared name.
Stdlib only at import; the browser driver loads lazily."""

import json
import sys
from dataclasses import dataclass
from pathlib import Path


class ToolingUnavailable(Exception):
    """The browser tooling cannot be imported or launched."""


@dataclass
class Shot:
    asset: str
    address: str
    wait: tuple  # (kind, value); kind is selector, text, ms, or none
    target: str | None
    clip: dict | None


# Wait precedence: waitFor (CSS selector) beats waitText (visible
# text), which beats waitMs (fixed wait). First present wins.
def resolve_wait(capture: dict) -> tuple:
    if capture.get("waitFor"):
        return ("selector", capture["waitFor"])
    if capture.get("waitText"):
        return ("text", capture["waitText"])
    if capture.get("waitMs") is not None:
        return ("ms", capture["waitMs"])
    return ("none", None)


def collect_shots(package_dir: Path) -> list[Shot]:
    guide = json.loads(
        (package_dir / "guide.json").read_text(encoding="utf-8"))
    shots = []
    for part in guide.get("parts", []):
        for block in part.get("blocks", []):
            image = block.get("image") or {}
            capture = image.get("capture")
            if not capture:
                continue
            shots.append(Shot(
                asset=image["file"],
                address=capture["address"],
                wait=resolve_wait(capture),
                target=capture.get("target"),
                clip=capture.get("clip"),
            ))
    return shots


def describe(shot: Shot) -> str:
    kind, value = shot.wait
    wait = "none" if kind == "none" else f"{kind} {value!r}"
    if shot.target:
        frame = f"target {shot.target!r}"
    elif shot.clip:
        frame = f"clip {shot.clip}"
    else:
        frame = "full page"
    return f"{shot.asset} <- {shot.address} | wait: {wait} | {frame}"


class PlaywrightDriver:
    """Production driver; Playwright is imported here, lazily,
    so importing this module never requires the tooling."""

    def __init__(self):
        try:
            from playwright.sync_api import sync_playwright
        except ImportError as exc:
            raise ToolingUnavailable(
                "playwright is not installed") from exc
        try:
            self._manager = sync_playwright().start()
            self._browser = self._manager.chromium.launch()
        except Exception as exc:
            raise ToolingUnavailable(
                f"browser launch failed: {exc}") from exc
        self._page = self._browser.new_page()

    def open(self, address: str) -> None:
        if "://" not in address and Path(address).exists():
            address = Path(address).resolve().as_uri()
        self._page.goto(address)

    def wait(self, spec: tuple) -> None:
        kind, value = spec
        if kind == "selector":
            self._page.wait_for_selector(value)
        elif kind == "text":
            self._page.wait_for_selector(f"text={value}")
        elif kind == "ms":
            self._page.wait_for_timeout(value)

    def shoot(self, target, clip, out_path: Path) -> None:
        if target:
            self._page.locator(target).screenshot(path=str(out_path))
        elif clip:
            self._page.screenshot(path=str(out_path), clip=clip)
        else:
            self._page.screenshot(path=str(out_path))

    def close(self) -> None:
        self._browser.close()
        self._manager.stop()


def make_driver() -> PlaywrightDriver:
    return PlaywrightDriver()


def run(package_dir: Path, driver_factory=make_driver,
        out=None) -> int:
    out = out if out is not None else sys.stdout
    shots = collect_shots(package_dir)
    if not shots:
        print(f"no capture specifications in {package_dir}",
              file=out)
        return 0
    try:
        driver = driver_factory()
    except ToolingUnavailable:
        print("browser tooling unavailable; "
              "shot list for manual capture:", file=out)
        for shot in shots:
            print(describe(shot), file=out)
        return 0
    assets = package_dir / "assets"
    assets.mkdir(exist_ok=True)
    try:
        for shot in shots:
            driver.open(shot.address)
            driver.wait(shot.wait)
            driver.shoot(shot.target, shot.clip,
                         assets / shot.asset)
            print(f"captured {describe(shot)}", file=out)
    finally:
        driver.close()
    return 0


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("usage: capture.py <package-dir>", file=sys.stderr)
        return 2
    package_dir = Path(argv[1])
    if not (package_dir / "guide.json").is_file():
        print(f"no guide.json in {package_dir}", file=sys.stderr)
        return 2
    return run(package_dir)


if __name__ == "__main__":
    sys.exit(main(sys.argv))

"""Drills for skills/handover/client_guide/capture.py: the degraded
shot-list path with tooling unavailable, the live path at the
driver seam with a fake driver, and the no-captures report."""

import base64
import importlib.util
import io
import json
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "skills" / \
    "handover" / "client_guide" / "capture.py"

spec = importlib.util.spec_from_file_location("guide_capture",
                                              SCRIPT)
capture = importlib.util.module_from_spec(spec)
spec.loader.exec_module(capture)

PNG_BYTES = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4"
    "2mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=")


def write_package(root: Path, parts: list) -> Path:
    package = {"title": "Fixture guide", "parts": parts}
    (root / "guide.json").write_text(json.dumps(package),
                                     encoding="utf-8")
    return root


def two_spec_parts() -> list:
    return [{
        "heading": "Getting in",
        "blocks": [
            {"type": "paragraph", "text": "Two screens follow."},
            {"type": "step", "text": "Open the sign-in page.",
             "image": {"file": "login.png", "caption": "Sign-in.",
                       "capture": {
                           "address": "https://example.test/login",
                           "waitFor": "#main",
                           "target": ".panel"}}},
            {"type": "step", "text": "Read the plain picture.",
             "image": {"file": "plain.png",
                       "caption": "No capture declared."}},
            {"type": "step", "text": "Fill in the form.",
             "image": {"file": "form.png", "caption": "The form.",
                       "capture": {
                           "address": "https://example.test/form",
                           "waitText": "Ready",
                           "clip": {"x": 0, "y": 0,
                                    "width": 800, "height": 600}}}},
        ],
    }]


def unavailable_factory():
    raise capture.ToolingUnavailable("masked for the drill")


class FakeDriver:
    def __init__(self):
        self.calls = []
        self.closed = False

    def open(self, address):
        self.calls.append(("open", address))

    def wait(self, spec):
        self.calls.append(("wait", spec))

    def shoot(self, target, clip, out_path):
        self.calls.append(("shoot", target, clip, out_path.name))
        out_path.write_bytes(PNG_BYTES)

    def close(self):
        self.closed = True


def test_degraded_path_prints_complete_shot_list(tmp_path):
    write_package(tmp_path, two_spec_parts())
    out = io.StringIO()
    result = capture.run(tmp_path, driver_factory=unavailable_factory,
                         out=out)
    assert result == 0
    text = out.getvalue()
    for needle in ("login.png", "https://example.test/login",
                   "selector", "#main", ".panel",
                   "form.png", "https://example.test/form",
                   "text", "Ready", "clip", "800"):
        assert needle in text, needle
    assert "plain.png" not in text


def test_live_path_at_the_seam(tmp_path):
    write_package(tmp_path, two_spec_parts())
    driver = FakeDriver()
    out = io.StringIO()
    result = capture.run(tmp_path, driver_factory=lambda: driver,
                         out=out)
    assert result == 0
    assert driver.calls == [
        ("open", "https://example.test/login"),
        ("wait", ("selector", "#main")),
        ("shoot", ".panel", None, "login.png"),
        ("open", "https://example.test/form"),
        ("wait", ("text", "Ready")),
        ("shoot", None, {"x": 0, "y": 0, "width": 800,
                         "height": 600}, "form.png"),
    ]
    for name in ("login.png", "form.png"):
        landed = tmp_path / "assets" / name
        assert landed.is_file()
        assert landed.read_bytes().startswith(b"\x89PNG\r\n\x1a\n")
    assert driver.closed


def test_package_without_captures_reports_none(tmp_path):
    parts = [{"heading": "Only prose",
              "blocks": [{"type": "step", "text": "Just read.",
                          "image": {"file": "x.png",
                                    "caption": "Shot by hand."}}]}]
    write_package(tmp_path, parts)
    called = []

    def factory():
        called.append(True)
        return FakeDriver()

    out = io.StringIO()
    result = capture.run(tmp_path, driver_factory=factory, out=out)
    assert result == 0
    assert "no capture specifications" in out.getvalue()
    assert not called


def test_wait_precedence_selector_then_text_then_ms():
    assert capture.resolve_wait(
        {"waitFor": "#a", "waitText": "Hi", "waitMs": 5}
    ) == ("selector", "#a")
    assert capture.resolve_wait(
        {"waitText": "Hi", "waitMs": 5}) == ("text", "Hi")
    assert capture.resolve_wait({"waitMs": 5}) == ("ms", 5)
    assert capture.resolve_wait({}) == ("none", None)

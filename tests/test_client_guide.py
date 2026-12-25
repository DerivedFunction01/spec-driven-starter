"""Drills for skills/handover/client_guide/build_guide.py: the fixture's
planted warnings, the clean build, the refusals, self-containment."""

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILDER = ROOT / "skills" / "handover" / "client_guide" / "build_guide.py"
FIXTURE = ROOT / "skills" / "handover" / "client_guide" / "fixtures" / "sample-package"

FIXTURE_WARNINGS = [
    'warning: part "Before you start", block 3: prose run reaches '
    "131 words with no image (budget 120)",
    'warning: part "The screen you will see", step 1: image '
    '"screen.png" has no caption',
    'warning: part "Confirming the change", step 1: step text is '
    "101 words (budget 80)",
]


def run_builder(package_dir, *extra):
    return subprocess.run(
        [sys.executable, str(BUILDER), str(package_dir), *extra],
        capture_output=True, text=True, timeout=120)


def warning_lines(result):
    return [line for line in result.stdout.splitlines()
            if line.startswith("warning:")]


class FixturePackageTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.package = Path(self.tmp.name) / "sample-package"
        shutil.copytree(FIXTURE, self.package)

    def tearDown(self):
        self.tmp.cleanup()

    def test_fixture_builds_with_exactly_its_planted_warnings(self):
        result = run_builder(self.package)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(warning_lines(result), FIXTURE_WARNINGS)

    def test_built_html_is_self_contained(self):
        result = run_builder(self.package)
        self.assertEqual(result.returncode, 0, result.stderr)
        built = (self.package / "guide.html").read_text(encoding="utf-8")
        self.assertNotIn("http://", built)
        self.assertNotIn("https://", built)
        self.assertIn('src="data:image/png;base64,', built)
        self.assertIn("<title>Changing Your Display Name</title>", built)


class CleanAndRefusalTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.package = Path(self.tmp.name) / "pkg"
        (self.package / "assets").mkdir(parents=True)
        shutil.copy(FIXTURE / "assets" / "screen.png",
                    self.package / "assets" / "ok.png")

    def tearDown(self):
        self.tmp.cleanup()

    def write_package(self, data):
        (self.package / "guide.json").write_text(
            json.dumps(data), encoding="utf-8")

    def test_clean_package_builds_warning_free(self):
        self.write_package({
            "title": "A Clean Guide",
            "parts": [{"heading": "Only part", "blocks": [
                {"type": "step", "text": "Do the one thing.",
                 "image": {"file": "ok.png", "caption": "The button."}},
            ]}],
        })
        result = run_builder(self.package)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(warning_lines(result), [])
        self.assertTrue((self.package / "guide.html").is_file())

    def test_invalid_package_is_refused_before_rendering(self):
        self.write_package({
            "parts": [{"heading": "X", "blocks": [{"type": "step"}]}],
        })
        result = run_builder(self.package)
        self.assertEqual(result.returncode, 2)
        self.assertIn("$.title", result.stderr)
        self.assertIn("$.parts[0].blocks[0]", result.stderr)
        self.assertFalse((self.package / "guide.html").exists())

    def test_missing_image_is_a_named_build_error(self):
        self.write_package({
            "title": "T",
            "parts": [{"heading": "H", "blocks": [
                {"type": "step", "text": "Look.",
                 "image": {"file": "nope.png", "caption": "c"}},
            ]}],
        })
        result = run_builder(self.package)
        self.assertEqual(result.returncode, 1)
        self.assertIn('"nope.png"', result.stderr)
        self.assertFalse((self.package / "guide.html").exists())


@unittest.skipUnless(shutil.which("soffice") or shutil.which("libreoffice"),
                     "LibreOffice not present on this machine")
class PdfTests(unittest.TestCase):
    def test_pdf_flag_builds_a_pdf_beside_the_html(self):
        with tempfile.TemporaryDirectory() as tmp:
            package = Path(tmp) / "pkg"
            shutil.copytree(FIXTURE, package)
            result = run_builder(package, "--pdf")
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertTrue((package / "guide.pdf").is_file())


if __name__ == "__main__":
    unittest.main()

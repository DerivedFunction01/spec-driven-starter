import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from backend.foundation.scanners.base import SEVERITY_ERROR
from backend.foundation.scanners.content.programme_tokens import scan

TOKEN = "ZXQWV_WATCHER_"
ENV_VAR = "STARTER_PROGRAMME_TOKENS_FILE"


def write(root, relpath, text):
    path = Path(root) / relpath
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def without_env():
    env = dict(os.environ)
    env.pop(ENV_VAR, None)
    return mock.patch.dict(os.environ, env, clear=True)


class ProgrammeTokensScannerTests(unittest.TestCase):
    def test_unprovisioned_reports_nothing(self):
        with tempfile.TemporaryDirectory() as tmp, without_env():
            write(tmp, "note.md", "plain text\n")
            self.assertEqual(scan(Path(tmp)), [])

    def test_env_provisioned_token_is_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "tokens.txt", TOKEN + "\n")
            write(tmp, "note.md", f"home is {TOKEN}STATE\n")
            env = {ENV_VAR: str(Path(tmp) / "tokens.txt")}
            with mock.patch.dict(os.environ, env, clear=True):
                findings = scan(Path(tmp))
            errors = [f for f in findings if f.severity == SEVERITY_ERROR]
            self.assertEqual(len(errors), 1)
            self.assertEqual(errors[0].path, "note.md")
            for finding in findings:
                self.assertNotIn(TOKEN, str(finding))

    def test_case_variant_is_not_the_contract(self):
        # Tokens match exactly: a contract string is a
        # specific string, never case-folded.
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "tokens.txt", TOKEN + "\n")
            write(tmp, "note.md", f"home is {TOKEN.lower()}state\n")
            env = {ENV_VAR: str(Path(tmp) / "tokens.txt")}
            with mock.patch.dict(os.environ, env, clear=True):
                self.assertEqual(scan(Path(tmp)), [])

    def test_the_inventory_itself_is_never_scanned(self):
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "tokens.txt", TOKEN + "\n")
            env = {ENV_VAR: str(Path(tmp) / "tokens.txt")}
            with mock.patch.dict(os.environ, env, clear=True):
                self.assertEqual(scan(Path(tmp)), [])

    def test_default_path_provisions(self):
        with tempfile.TemporaryDirectory() as tmp, without_env():
            write(tmp, "var/config/programme-tokens.txt", TOKEN + "\n")
            write(tmp, "note.md", f"home is {TOKEN}STATE\n")
            self.assertEqual(len(scan(Path(tmp))), 1)


if __name__ == "__main__":
    unittest.main()

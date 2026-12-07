import tempfile
import unittest
from pathlib import Path

from backend.foundation.scanners.content.prose_length import scan


def write(root, relpath, text):
    path = Path(root) / relpath
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def scan_text(text, relpath="mod.py"):
    with tempfile.TemporaryDirectory() as tmp:
        write(tmp, relpath, text)
        return scan(Path(tmp))


class ProseLengthScannerTests(unittest.TestCase):
    def test_module_docstring_over_cap_is_a_finding(self):
        text = '"""One.\n\nTwo.\nThree.\nFour.\nFive.\n"""\n'
        findings = scan_text(text)
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/module-docstring")

    def test_module_docstring_at_cap_is_clean(self):
        text = '"""One.\n\nTwo.\nThree.\nFour.\n"""\n'
        self.assertEqual(scan_text(text), [])

    def test_def_docstring_over_cap_is_a_finding(self):
        text = 'def f():\n    """One.\n\n    Two.\n    Three.\n    Four.\n    """\n'
        findings = scan_text(text)
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/def-docstring")

    def test_comment_block_over_cap_is_a_finding(self):
        text = "# one\n# two\n# three\n# four\nx = 1\n"
        findings = scan_text(text)
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/comment-block")

    def test_trailing_comments_do_not_form_a_block(self):
        text = "x = 1  # a\ny = 2  # b\nz = 3  # c\nw = 4  # d\n"
        self.assertEqual(scan_text(text), [])

    def test_tests_path_part_classifies_at_any_depth(self):
        text = '"""One.\nTwo.\nThree.\nFour.\n"""\n'
        self.assertEqual(scan_text(text, relpath="backend/x.py"), [])
        findings = scan_text(text, relpath="backend/tests/test_x.py")
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/module-docstring")

    def test_check_py_module_docstring_over_cap_is_a_finding(self):
        text = '"""One.\n\nTwo.\nThree.\nFour.\nFive.\nSix.\n"""\n'
        findings = scan_text(text, relpath="check.py")
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/module-docstring")


class ProseLengthScriptTests(unittest.TestCase):
    def test_head_comment_run_over_head_cap_is_a_finding(self):
        text = "// one\n// two\n// three\n// four\n// five\nexport const x = 1;\n"
        findings = scan_text(text, relpath="ui/mod.ts")
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/script-comment")

    def test_head_comment_run_at_head_cap_is_clean(self):
        text = "// one\n// two\n// three\n// four\nexport const x = 1;\n"
        self.assertEqual(scan_text(text, relpath="ui/mod.ts"), [])

    def test_interior_comment_run_uses_the_tighter_cap(self):
        text = "export const x = 1;\n// one\n// two\n// three\n// four\n"
        findings = scan_text(text, relpath="ui/mod.ts")
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/script-comment")

    def test_block_comment_over_cap_is_a_finding(self):
        text = "const x = 1;\n/* one\ntwo\nthree\nfour */\n"
        findings = scan_text(text, relpath="ui/mod.ts")
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0].rule, "prose_length/script-block")

    def test_comment_markers_inside_strings_are_not_read(self):
        text = 'const a = "// not a comment";\nconst b = `/* nor this */`;\n'
        self.assertEqual(scan_text(text, relpath="ui/mod.ts"), [])

    def test_trailing_line_comments_do_not_form_a_run(self):
        text = "const a = 1; // one\nconst b = 2; // two\nconst c = 3; // x\nconst d = 4; // y\n"
        self.assertEqual(scan_text(text, relpath="ui/mod.ts"), [])

    def test_test_file_caps_are_tighter(self):
        text = "// one\n// two\n// three\n// four\nexport const x = 1;\n"
        findings = scan_text(text, relpath="ui/mod.test.ts")
        self.assertEqual(len(findings), 1)


if __name__ == "__main__":
    unittest.main()

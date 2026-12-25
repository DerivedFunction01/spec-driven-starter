#!/usr/bin/env python3
"""Build a self-contained HTML guide from a declarative package
(build_guide.py <package-dir> [-o out.html] [--pdf]): the package
holds guide.json and its images under assets/; stdlib only.
Lint warnings print on the build's face and never block it."""

import argparse
import base64
import html
import json
import mimetypes
import shutil
import subprocess
import sys
from pathlib import Path

SCHEMA_PATH = Path(__file__).with_name("guide-package.schema.json")


class BuildError(Exception):
    """A build failure that is not a lint warning (exit 1)."""


# ---------------------------------------------------------------- schema
# Hand-rolled validator for the schema subset the package schema uses
# (type, required, properties, items, const, oneOf, $ref and kin).

def _resolve(ref, root):
    node = root
    for part in ref.lstrip("#/").split("/"):
        node = node[part]
    return node


def _type_ok(value, type_name):
    if type_name == "object":
        return isinstance(value, dict)
    if type_name == "array":
        return isinstance(value, list)
    if type_name == "string":
        return isinstance(value, str)
    if type_name == "integer":
        return isinstance(value, int) and not isinstance(value, bool)
    if type_name == "number":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    return True


def validate(instance, schema, root, path="$", errors=None):
    """Collect (path, message) errors for instance against schema."""
    if errors is None:
        errors = []
    if "$ref" in schema:
        schema = _resolve(schema["$ref"], root)
    if "oneOf" in schema:
        for option in schema["oneOf"]:
            sub = []
            validate(instance, option, root, path, sub)
            if not sub:
                return errors
        errors.append((path, "matches none of the allowed forms"))
        return errors
    if "const" in schema and instance != schema["const"]:
        errors.append((path, f"must be {schema['const']!r}"))
        return errors
    type_name = schema.get("type")
    if type_name and not _type_ok(instance, type_name):
        errors.append((path, f"must be of type {type_name}"))
        return errors
    if isinstance(instance, dict):
        for key in schema.get("required", []):
            if key not in instance:
                errors.append((f"{path}.{key}", "is required"))
        properties = schema.get("properties", {})
        if schema.get("additionalProperties") is False:
            for key in instance:
                if key not in properties:
                    errors.append((f"{path}.{key}", "is not an allowed key"))
        for key, subschema in properties.items():
            if key in instance:
                validate(instance[key], subschema, root, f"{path}.{key}",
                         errors)
    if isinstance(instance, list):
        if "minItems" in schema and len(instance) < schema["minItems"]:
            errors.append((path, f"must hold at least "
                                 f"{schema['minItems']} item(s)"))
        item_schema = schema.get("items")
        if item_schema:
            for index, item in enumerate(instance):
                validate(item, item_schema, root, f"{path}[{index}]", errors)
    if isinstance(instance, str):
        if "minLength" in schema and len(instance) < schema["minLength"]:
            errors.append((path, f"must be at least "
                                 f"{schema['minLength']} character(s)"))
    if isinstance(instance, (int, float)) and not isinstance(instance, bool):
        if "minimum" in schema and instance < schema["minimum"]:
            errors.append((path, f"must be at least {schema['minimum']}"))
        if "exclusiveMinimum" in schema \
                and instance <= schema["exclusiveMinimum"]:
            errors.append((path, f"must be over "
                                 f"{schema['exclusiveMinimum']}"))
    return errors


# ------------------------------------------------------------------ lint

def _words(text):
    return len(text.split())


def lint(package, budgets):
    """Return the build's warning lines, in reading order."""
    step_budget = budgets["stepWordBudget"]
    run_budget = budgets["proseRunWordBudget"]
    warnings = []
    for part in package["parts"]:
        heading = part["heading"]
        step_no = 0
        run_words = 0
        run_warned = False
        for block_no, block in enumerate(part["blocks"], start=1):
            image = block.get("image") if block["type"] == "step" else None
            if block["type"] == "step":
                step_no += 1
                count = _words(block["text"])
                if count > step_budget:
                    warnings.append(
                        f'warning: part "{heading}", step {step_no}: '
                        f"step text is {count} words "
                        f"(budget {step_budget})")
                if image is not None and not image.get("caption"):
                    warnings.append(
                        f'warning: part "{heading}", step {step_no}: '
                        f'image "{image["file"]}" has no caption')
            if image is not None:
                run_words = 0
                run_warned = False
                continue
            run_words += _words(block["text"])
            if run_words > run_budget and not run_warned:
                warnings.append(
                    f'warning: part "{heading}", block {block_no}: '
                    f"prose run reaches {run_words} words with no image "
                    f"(budget {run_budget})")
                run_warned = True
    return warnings


# ---------------------------------------------------------------- render

STYLE = """
body { font-family: -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
       max-width: 44rem; margin: 2rem auto; padding: 0 1rem;
       line-height: 1.55; color: #1a1a1a; }
h1 { font-size: 1.7rem; line-height: 1.25; }
h2 { font-size: 1.25rem; margin-top: 2rem; }
.audience { font-size: 1.05rem; color: #444; }
figure { margin: 1rem 0; }
figure img { max-width: 100%; border: 1px solid #ccc; }
figcaption { color: #555; font-size: 0.9rem; margin-top: 0.35rem; }
li { margin: 0.4rem 0; }
""".strip()


def _image_data_uri(package_dir, part_heading, step_no, image):
    asset = package_dir / "assets" / image["file"]
    if not asset.is_file():
        raise BuildError(
            f'part "{part_heading}", step {step_no}: image '
            f'"{image["file"]}" is declared but missing from assets/')
    mime = mimetypes.guess_type(asset.name)[0] or "application/octet-stream"
    encoded = base64.b64encode(asset.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def render(package, package_dir):
    out = ["<!DOCTYPE html>", '<html lang="en">', "<head>",
           '<meta charset="utf-8">',
           f"<title>{html.escape(package['title'])}</title>",
           f"<style>{STYLE}</style>", "</head>", "<body>",
           f"<h1>{html.escape(package['title'])}</h1>"]
    if package.get("audience"):
        out.append(
            f'<p class="audience">{html.escape(package["audience"])}</p>')
    for paragraph in package.get("intro", []):
        out.append(f"<p>{html.escape(paragraph)}</p>")
    for part in package["parts"]:
        heading = part["heading"]
        out.append("<section>")
        out.append(f"<h2>{html.escape(heading)}</h2>")
        step_no = 0
        list_open = False
        for block in part["blocks"]:
            if block["type"] == "paragraph":
                if list_open:
                    out.append("</ol>")
                    list_open = False
                out.append(f"<p>{html.escape(block['text'])}</p>")
                continue
            step_no += 1
            if not list_open:
                out.append(f'<ol start="{step_no}">' if step_no > 1
                           else "<ol>")
                list_open = True
            item = [f"<li>{html.escape(block['text'])}"]
            image = block.get("image")
            if image is not None:
                uri = _image_data_uri(package_dir, heading, step_no, image)
                caption = image.get("caption", "")
                item.append("<figure>")
                item.append(f'<img src="{uri}" '
                            f'alt="{html.escape(caption, quote=True)}">')
                if caption:
                    item.append(
                        f"<figcaption>{html.escape(caption)}</figcaption>")
                item.append("</figure>")
            item.append("</li>")
            out.append("".join(item))
        if list_open:
            out.append("</ol>")
        out.append("</section>")
    out.append("</body>")
    out.append("</html>")
    return "\n".join(out) + "\n"


# ------------------------------------------------------------------ main

def load_package(package_dir):
    guide_json = package_dir / "guide.json"
    if not guide_json.is_file():
        raise BuildError(f"no guide.json in {package_dir}")
    try:
        return json.loads(guide_json.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise BuildError(f"guide.json is not valid JSON: {exc}") from exc


def convert_pdf(html_path):
    """Convert the built HTML to PDF; return (pdf_path, note)."""
    soffice = shutil.which("soffice") or shutil.which("libreoffice")
    if soffice is None:
        return None, ("PDF skipped: LibreOffice (soffice) is not "
                      "available on this machine.")
    result = subprocess.run(
        [soffice, "--headless", "--convert-to", "pdf",
         "--outdir", str(html_path.parent), str(html_path)],
        capture_output=True, text=True)
    pdf_path = html_path.with_suffix(".pdf")
    if result.returncode != 0 or not pdf_path.is_file():
        raise BuildError("LibreOffice PDF conversion failed: "
                         f"{result.stderr.strip()}")
    return pdf_path, None


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Build a self-contained HTML guide from a package.")
    parser.add_argument("package_dir", type=Path)
    parser.add_argument("-o", "--output", type=Path, default=None,
                        help="output HTML path "
                             "(default: guide.html in the package directory)")
    parser.add_argument("--pdf", action="store_true",
                        help="also convert to PDF via headless LibreOffice")
    args = parser.parse_args(argv)

    package_dir = args.package_dir
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    try:
        package = load_package(package_dir)
    except BuildError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    errors = validate(package, schema, schema)
    if errors:
        for path, message in errors:
            print(f"error: {path}: {message}", file=sys.stderr)
        print(f"refused: {package_dir}/guide.json does not validate "
              f"against guide-package.schema.json", file=sys.stderr)
        return 2
    warnings = lint(package, schema["x-lint"])
    output = args.output or (package_dir / "guide.html")
    try:
        rendered = render(package, package_dir)
    except BuildError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    output.write_text(rendered, encoding="utf-8")
    for line in warnings:
        print(line)
    print(f"built {output} ({len(warnings)} warning(s))")
    if args.pdf:
        try:
            pdf_path, note = convert_pdf(output)
        except BuildError as exc:
            print(f"error: {exc}", file=sys.stderr)
            return 1
        if pdf_path is not None:
            print(f"built {pdf_path}")
        else:
            print(note)
    return 0


if __name__ == "__main__":
    sys.exit(main())

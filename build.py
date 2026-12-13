"""Inject partials/header.html into each page between HEADER:START and HEADER:END."""

from pathlib import Path
import re

ROOT_DIR = Path(__file__).resolve().parent
HEADER_TEMPLATE = (ROOT_DIR / "partials" / "header.html").read_text(encoding="utf-8").rstrip("\n")

PAGES = [
    ("index.html", "."),
    ("cv/index.html", ".."),
    ("thesis/index.html", ".."),
    ("projects/index.html", ".."),
    ("lessons/index.html", ".."),
    ("tutoring/index.html", ".."),
    ("roadtrips/index.html", ".."),
]

PATTERN = re.compile(
    r"<!-- HEADER:START -->.*?<!-- HEADER:END -->",
    re.DOTALL,
)


def render_header(page_path: str, root: str) -> str:
    header = HEADER_TEMPLATE.replace("{{ROOT}}", root)
    target_href = f"{root}/{page_path}"

    # Match the <a ... href="...page_path..."> tag and add active-nav
    link_pattern = re.compile(
        rf'(<a\b[^>]*\bhref="{re.escape(target_href)}"[^>]*)(>)'
    )

    def add_active_class(match: re.Match[str]) -> str:
        opening, closing = match.group(1), match.group(2)
        if 'class="' in opening:
            return re.sub(r'class="([^"]*)"', r'class="\1 active-nav"', opening, count=1)
        return f'{opening} class="active-nav"{closing}'

    return link_pattern.sub(add_active_class, header, count=1)


def main() -> None:
    for page_path, root in PAGES:
        path = ROOT_DIR / page_path
        text = path.read_text(encoding="utf-8")
        header = render_header(page_path, root)
        block = f"<!-- HEADER:START -->\n{header}\n    <!-- HEADER:END -->"
        updated, count = PATTERN.subn(block, text, count=1)
        if count != 1:
            raise ValueError(f"Expected 1 header block in {page_path}, found {count}")
        path.write_text(updated, encoding="utf-8")
        print(f"Updated {page_path}")


if __name__ == "__main__":
    main()
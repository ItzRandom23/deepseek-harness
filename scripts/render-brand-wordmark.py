"""Build outlined Turbo Agent wordmark SVGs from the master icon and bundled Montserrat."""

from pathlib import Path
import re

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets/branding-source"
FONT = ROOT / "packages/client/ui-theme/src/styles/montserrat-medium.woff2"
TEXT = "Turbo Agent"
ICON_SIZE = 24
VIEWBOX = (0, 0, 150, 24)
SCALE = 0.018
TEXT_X = 32
BASELINE = 18.25


def icon_markup(source: Path) -> str:
    raw = source.read_text(encoding="utf-8")
    return raw[raw.index(">", raw.index("<svg")) + 1 : raw.rindex("</svg>")].strip()


def text_path() -> str:
    font = TTFont(FONT)
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    pen = SVGPathPen(glyphs)
    cursor = TEXT_X
    for character in TEXT:
        name = cmap[ord(character)]
        glyphs[name].draw(TransformPen(pen, (SCALE, 0, 0, -SCALE, cursor, BASELINE)))
        cursor += hmtx[name][0] * SCALE
    return pen.getCommands()


def document(icon: str, text: str, text_fill: str, style: str = "") -> str:
    return "\n".join([
        '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="24" viewBox="0 0 150 24" fill="none">',
        "  <title>Turbo Agent</title>",
        style,
        f'  <g id="turbo-agent-mark" transform="scale({ICON_SIZE / 1024})">{icon}</g>',
        f'  <path id="turbo-agent-wordmark" fill="{text_fill}" d="{text}"/>',
        "</svg>",
        "",
    ])


def main() -> None:
    color_icon = icon_markup(SOURCE / "logo.svg")
    mono_icon = icon_markup(SOURCE / "logo-mono.svg")
    mono_icon = re.sub(r"<title>.*?</title>", "", mono_icon, flags=re.S)
    path = text_path()
    (SOURCE / "turbo-agent-icon.svg").write_text((SOURCE / "logo.svg").read_text(encoding="utf-8"), encoding="utf-8")
    (SOURCE / "turbo-agent-wordmark-on-light.svg").write_text(document(color_icon, path, "#0F1115"), encoding="utf-8")
    (SOURCE / "turbo-agent-wordmark-on-dark.svg").write_text(document(color_icon, path, "#F9FAFB"), encoding="utf-8")
    (SOURCE / "turbo-agent-wordmark-mono.svg").write_text(document(mono_icon, path, "#0F1115"), encoding="utf-8")
    style = (
        "  <style>.tg-wordmark-text{fill:#0F1115}"
        "@media (prefers-color-scheme: dark){.tg-wordmark-text{fill:#F9FAFB}}</style>"
    )
    adaptive = document(color_icon, path, "#0F1115", style).replace(
        '<path id="turbo-agent-wordmark" fill="#0F1115" d="', '<path class="tg-wordmark-text" id="turbo-agent-wordmark" d="'
    )
    (SOURCE / "turbo-agent-wordmark-adaptive.svg").write_text(adaptive, encoding="utf-8")


if __name__ == "__main__":
    main()

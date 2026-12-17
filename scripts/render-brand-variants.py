"""Render the checked-in PNG branding exports from the Turbo Agent master."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets/branding-source/logo-1024.png"
EXPORTS = ROOT / "assets/branding-source/exports"


def resize(size: tuple[int, int]) -> Image.Image:
    return Image.open(SOURCE).convert("RGBA").resize(size, Image.Resampling.LANCZOS)


def save(name: str, image: Image.Image) -> None:
    destination = EXPORTS / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, "PNG", optimize=True)


def main() -> None:
    for size in (16, 24, 32, 44, 48, 50, 64, 71, 128, 150, 180, 192, 256, 310, 512, 1024):
        save(f"icon-{size}.png", resize((size, size)))

    for name, size in {
        "store-logo-50.png": (50, 50),
        "square44x44logo.png": (44, 44),
        "square71x71logo.png": (71, 71),
        "square150x150logo.png": (150, 150),
        "square310x310logo.png": (310, 310),
    }.items():
        save(name, resize(size))

    wide = Image.new("RGBA", (310, 150), (0, 0, 0, 0))
    logo = resize((150, 150))
    wide.alpha_composite(logo, (80, 0))
    save("wide310x150logo.png", wide)

    splash = Image.new("RGBA", (620, 300), (0, 0, 0, 0))
    logo = resize((260, 260))
    splash.alpha_composite(logo, (180, 20))
    save("splashscreen-620x300.png", splash)

    social = Image.new("RGBA", (1200, 630), "#050806")
    logo = resize((420, 420))
    social.alpha_composite(logo, (390, 105))
    save("social-preview-1200x630.png", social)

    for name, size in {
        "favicon-16.png": (16, 16),
        "favicon-32.png": (32, 32),
        "favicon-48.png": (48, 48),
        "apple-touch-icon-180.png": (180, 180),
        "icon-192.png": (192, 192),
        "icon-512.png": (512, 512),
        "icon-maskable-512.png": (512, 512),
        "tray-16.png": (16, 16),
        "tray-32.png": (32, 32),
        "tray-48.png": (48, 48),
        "tray-256.png": (256, 256),
    }.items():
        save(name, resize(size))


if __name__ == "__main__":
    main()

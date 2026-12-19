"""Render the checked-in PNG branding exports from the Turbo Agent master."""

from pathlib import Path
from shutil import copyfile
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets/branding-source/logo-1024.png"
EXPORTS = ROOT / "assets/branding-source/exports"
APPX = ROOT / "apps/desktop/build/appx"
BRAND_SOURCE = ROOT / "assets/branding-source"
BRAND_DESTINATIONS = (
    ROOT / "apps/desktop/renderer/assets",
    ROOT / "apps/web/public",
    ROOT / "packages/client/ui-brand-official/src/client/assets",
)
WORDMARK_ASSETS = (
    "turbo-agent-icon.svg",
    "turbo-agent-wordmark-on-light.svg",
    "turbo-agent-wordmark-on-dark.svg",
    "turbo-agent-wordmark-mono.svg",
    "turbo-agent-wordmark-adaptive.svg",
)


def resize(size: tuple[int, int]) -> Image.Image:
    return Image.open(SOURCE).convert("RGBA").resize(size, Image.Resampling.LANCZOS)


def save(name: str, image: Image.Image) -> None:
    destination = EXPORTS / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, "PNG", optimize=True)


def save_appx(name: str, image: Image.Image) -> None:
    """Write the export and the AppX build-resource copy."""
    destination = EXPORTS / "appx" / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, "PNG", optimize=True)
    APPX.mkdir(parents=True, exist_ok=True)
    copyfile(destination, APPX / name)


def main() -> None:
    for destination in BRAND_DESTINATIONS:
        destination.mkdir(parents=True, exist_ok=True)
        for name in WORDMARK_ASSETS:
            copyfile(BRAND_SOURCE / name, destination / name)
    copyfile(BRAND_SOURCE / "turbo-agent-wordmark-adaptive.svg", ROOT / "apps/desktop/renderer/assets/welcome-brand.svg")
    primitives = ROOT / "packages/client/ui-primitives/src/client/assets"
    primitives.mkdir(parents=True, exist_ok=True)
    copyfile(BRAND_SOURCE / "turbo-agent-icon.svg", primitives / "turbo-agent-icon.svg")
    copyfile(BRAND_SOURCE / "logo-mono.svg", ROOT / "packages/client/ui-chat/src/client/assets/running-mark.svg")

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

    save_appx("StoreLogo.png", resize((50, 50)))
    for scale in (100, 125, 150, 200, 400):
        save_appx(f"StoreLogo.scale-{scale}.png", resize((50 * scale // 100, 50 * scale // 100)))

    save_appx("Square44x44Logo.png", resize((44, 44)))
    for scale in (100, 125, 150, 200, 400):
        save_appx(f"Square44x44Logo.scale-{scale}.png", resize((44 * scale // 100, 44 * scale // 100)))
    for target in (16, 24, 32, 48, 256):
        save_appx(f"Square44x44Logo.targetsize-{target}.png", resize((target, target)))

    save_appx("Square150x150Logo.png", resize((150, 150)))
    for scale in (100, 125, 150, 200, 400):
        save_appx(f"Square150x150Logo.scale-{scale}.png", resize((150 * scale // 100, 150 * scale // 100)))

    wide = Image.new("RGBA", (310, 150), (0, 0, 0, 0))
    logo = resize((150, 150))
    wide.alpha_composite(logo, (80, 0))
    save("wide310x150logo.png", wide)
    save_appx("Wide310x150Logo.png", wide)
    for scale in (100, 125, 150, 200, 400):
        scaled_wide = Image.new("RGBA", (310 * scale // 100, 150 * scale // 100), (0, 0, 0, 0))
        scaled_logo = resize((150 * scale // 100, 150 * scale // 100))
        scaled_wide.alpha_composite(scaled_logo, (80 * scale // 100, 0))
        save_appx(f"Wide310x150Logo.scale-{scale}.png", scaled_wide)

    splash = Image.new("RGBA", (620, 300), (0, 0, 0, 0))
    logo = resize((260, 260))
    splash.alpha_composite(logo, (180, 20))
    save("splashscreen-620x300.png", splash)
    save_appx("SplashScreen.png", splash)
    for scale in (100, 125, 150, 200, 400):
        scaled_splash = Image.new("RGBA", (620 * scale // 100, 300 * scale // 100), (0, 0, 0, 0))
        scaled_logo = resize((260 * scale // 100, 260 * scale // 100))
        scaled_splash.alpha_composite(scaled_logo, (180 * scale // 100, 20 * scale // 100))
        save_appx(f"SplashScreen.scale-{scale}.png", scaled_splash)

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

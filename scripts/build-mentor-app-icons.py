#!/usr/bin/env python3
"""Generate ROYAL CHESS launcher icons from the approved Arman mentor portrait."""
from pathlib import Path
import shutil
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
APPROVED_SOURCE = ROOT / "academy-standalone" / "assets" / "mentors" / "approved-pack" / "arman" / "portrait.png"
SOURCE = ROOT / "www" / "assets" / "app-icon.png"
if not APPROVED_SOURCE.is_file():
    raise SystemExit(f"Approved Arman portrait is missing: {APPROVED_SOURCE}")
SOURCE.parent.mkdir(parents=True, exist_ok=True)

portrait = Image.open(APPROVED_SOURCE).convert("RGBA")
square = ImageOps.fit(portrait, (512, 512), method=Image.Resampling.LANCZOS, centering=(0.5, 0.38))
# Flatten transparency so Android launchers never fall back to a generic system icon.
opaque = Image.new("RGBA", (512, 512), (8, 43, 37, 255))
opaque.alpha_composite(square)
square = opaque
square.save(SOURCE, format="PNG", optimize=True)
android_web_icon = ROOT / "android" / "app" / "src" / "main" / "assets" / "public" / "assets" / "app-icon.png"
if android_web_icon.parent.exists():
    shutil.copy2(SOURCE, android_web_icon)

# Windows executable icon: retain the actual approved painted face at multiple sizes.
desktop_icon = ROOT / "desktop" / "app-icon.ico"
desktop_icon.parent.mkdir(parents=True, exist_ok=True)
square.save(desktop_icon, format="ICO", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])

android_res = ROOT / "android" / "app" / "src" / "main" / "res"
if android_res.exists():
    density_sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, size in density_sizes.items():
        target = android_res / folder
        target.mkdir(parents=True, exist_ok=True)
        icon = square.resize((size, size), Image.Resampling.LANCZOS)
        icon.save(target / "royal_chess_launcher.png", optimize=True)
        round_icon = icon.copy()
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
        round_icon.putalpha(mask)
        round_icon.save(target / "royal_chess_launcher_round.png", optimize=True)

    # Android adaptive icon foreground stays inside the system safe zone.
    foreground_dir = android_res / "drawable-nodpi"
    foreground_dir.mkdir(parents=True, exist_ok=True)
    foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    face = square.resize((288, 288), Image.Resampling.LANCZOS)
    foreground.alpha_composite(face, (72, 72))
    foreground.save(foreground_dir / "royal_chess_launcher_foreground.png", optimize=True)

    values_dir = android_res / "values"
    values_dir.mkdir(parents=True, exist_ok=True)
    (values_dir / "royal_chess_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<resources><color name="royal_chess_launcher_background">#082B25</color></resources>\n',
        encoding="utf-8",
    )
    adaptive_dir = android_res / "mipmap-anydpi-v26"
    adaptive_dir.mkdir(parents=True, exist_ok=True)
    adaptive_xml = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">'
        '<background android:drawable="@color/royal_chess_launcher_background"/>'
        '<foreground android:drawable="@drawable/royal_chess_launcher_foreground"/>'
        '</adaptive-icon>\n'
    )
    (adaptive_dir / "royal_chess_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
    (adaptive_dir / "royal_chess_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")

    manifest = ROOT / "android" / "app" / "src" / "main" / "AndroidManifest.xml"
    if not manifest.exists():
        raise SystemExit(f"Android manifest not found after Capacitor sync: {manifest}")
    if manifest.exists():
        android_ns = "http://schemas.android.com/apk/res/android"
        ET.register_namespace("android", android_ns)
        tree = ET.parse(manifest)
        application = tree.getroot().find("application")
        if application is None:
            raise SystemExit("AndroidManifest.xml has no application element")
        application.set(f"{{{android_ns}}}icon", "@mipmap/royal_chess_launcher")
        application.set(f"{{{android_ns}}}roundIcon", "@mipmap/royal_chess_launcher_round")
        # Explicitly set the launcher activity too; some Android launchers prefer its icon.
        for activity in application.findall("activity"):
            is_launcher = any(
                any(action.get(f"{{{android_ns}}}name") == "android.intent.action.MAIN" for action in intent.findall("action"))
                and any(category.get(f"{{{android_ns}}}name") == "android.intent.category.LAUNCHER" for category in intent.findall("category"))
                for intent in activity.findall("intent-filter")
            )
            if is_launcher:
                activity.set(f"{{{android_ns}}}icon", "@mipmap/royal_chess_launcher")
        tree.write(manifest, encoding="utf-8", xml_declaration=True)
        verified = ET.parse(manifest).getroot().find("application")
        if verified is None or verified.get(f"{{{android_ns}}}icon") != "@mipmap/royal_chess_launcher":
            raise SystemExit("Android application launcher icon was not applied to the manifest")
        for folder in density_sizes:
            if not (android_res / folder / "royal_chess_launcher.png").is_file():
                raise SystemExit(f"Missing generated Android launcher icon: {folder}/royal_chess_launcher.png")
        if not (adaptive_dir / "royal_chess_launcher.xml").is_file() or not (foreground_dir / "royal_chess_launcher_foreground.png").is_file():
            raise SystemExit("Android adaptive launcher icon resources were not generated")

print(f"Generated Windows ICO from approved Arman portrait: {desktop_icon}")
if android_res.exists():
    print(f"Generated Android adaptive and legacy launcher icons: {android_res}")

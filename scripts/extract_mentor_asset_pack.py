#!/usr/bin/env python3
"""Safely unpack the approved Royal Chess mentor art pack and emit an inventory."""
from pathlib import Path, PurePosixPath
import hashlib, json, zipfile

ROOT = Path(__file__).resolve().parents[2]
ARCHIVE = ROOT / "academy-standalone/assets/ROYAL_CHESS_Academy_Mentor_Assets_v1.zip"
DEST = ROOT / "academy-standalone/assets/mentors/approved-pack"
MANIFEST = ROOT / "academy-standalone/assets/mentors/approved-pack-manifest.json"
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg"}

if not ARCHIVE.is_file():
    raise SystemExit(f"Asset archive not found: {ARCHIVE}")
DEST.mkdir(parents=True, exist_ok=True)
entries = []
with zipfile.ZipFile(ARCHIVE) as zf:
    for info in zf.infolist():
        if info.is_dir():
            continue
        raw = info.filename.replace("\\", "/")
        rel = PurePosixPath(raw)
        if rel.is_absolute() or ".." in rel.parts or raw.startswith("__MACOSX/"):
            continue
        if rel.suffix.lower() not in IMAGE_EXTS:
            continue
        target = (DEST / Path(*rel.parts)).resolve()
        if DEST.resolve() not in target.parents:
            raise SystemExit(f"Unsafe archive path rejected: {raw}")
        target.parent.mkdir(parents=True, exist_ok=True)
        data = zf.read(info)
        target.write_bytes(data)
        entries.append({
            "archive_path": raw,
            "path": target.relative_to(ROOT).as_posix(),
            "bytes": len(data),
            "sha256": hashlib.sha256(data).hexdigest(),
            "extension": rel.suffix.lower()
        })

if not entries:
    raise SystemExit("No supported image assets were found in the approved archive.")
entries.sort(key=lambda x: x["archive_path"].lower())
manifest = {
    "schema_version": 1,
    "source_archive": "academy-standalone/assets/ROYAL_CHESS_Academy_Mentor_Assets_v1.zip",
    "asset_count": len(entries),
    "assets": entries
}
MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
print(f"Extracted {len(entries)} image assets.")
for item in entries:
    print(f'{item["archive_path"]} -> {item["path"]} ({item["bytes"]} bytes)')

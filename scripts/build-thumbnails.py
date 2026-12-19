"""Generate optimized gallery previews; originals remain unchanged."""
from pathlib import Path
import re
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent.parent
for category, prefix in (("ellos", "h"), ("ellas", "m")):
    src = root / "img" / category
    dst = root / "img" / "thumbs" / category
    dst.mkdir(parents=True, exist_ok=True)
    if not src.is_dir():
        raise SystemExit(f"Missing original gallery: {src}")
    sources = {}
    for ext in (".png", ".webp"):
        for file in src.glob("*" + ext):
            if re.fullmatch(prefix + r"\d+", file.stem):
                sources[file.stem] = file
    for name, file in sorted(sources.items()):
        with Image.open(file) as im:
            preview = ImageOps.exif_transpose(im).convert("RGB")
            preview.thumbnail((560, 840), Image.Resampling.LANCZOS)
            preview.save(dst / (name + ".webp"), quality=79, method=6)
    # Remove only obsolete, generated thumbnails in the dedicated directory.
    for preview in dst.glob(prefix + "*.webp"):
        if re.fullmatch(prefix + r"\d+", preview.stem) and preview.stem not in sources:
            preview.unlink()
    print(f"{category}: {len(sources)} thumbnails")

# Package posters use smaller card previews and full art in the modal.
for name in ("despedida-mixta", "payaso-y-bombon", "fiesta-movil"):
    poster = root / "img" / "mixto" / (name + ".webp")
    if not poster.is_file():
        continue
    dst = root / "img" / "thumbs" / "mixto"
    dst.mkdir(parents=True, exist_ok=True)
    with Image.open(poster) as im:
        preview = ImageOps.exif_transpose(im).convert("RGB")
        preview.thumbnail((800, 1200), Image.Resampling.LANCZOS)
        preview.save(dst / (name + ".webp"), quality=86, method=6)
    print(f"mixto: {name}")

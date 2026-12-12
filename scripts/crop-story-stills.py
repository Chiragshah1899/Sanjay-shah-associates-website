"""Crop the raw story renders to 4:3 stills (see scripts/render-story-stills.cjs).

Finds each scene's subject in the daylight render and uses the same box for
all three lights, so switching light never shifts the picture. Needs Pillow.
"""
from PIL import Image, ImageFilter, ImageStat

OVERRIDE = {8: (760, 360, 1380, 640)}  # swatch plus the drawn curve and its labels

for k in range(1, 9):
    im = Image.open(f"review/stills/raw-d65-{k}.png").convert("RGB")
    W, H = im.size
    g = im.convert("L")
    base = ImageStat.Stat(g.crop((0, 0, 40, H))).median[0]
    mask = g.point(lambda v: 255 if v > base + 38 else 0).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7))
    bb = OVERRIDE.get(k) or mask.getbbox()
    cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
    h = min(max((bb[3] - bb[1]) * 1.45, (bb[2] - bb[0]) * 1.3 * 3 / 4, 520), H)
    w = h * 4 / 3
    if w > W:
        w, h = W, W * 3 / 4
    x0 = min(max(cx - w / 2, 0), W - w)
    y0 = min(max(cy - h / 2, 0), H - h)
    box = (int(x0), int(y0), int(x0 + w), int(y0 + h))
    for light in ("d65", "a", "uv"):
        out = Image.open(f"review/stills/raw-{light}-{k}.png").convert("RGB").crop(box).resize((1200, 900), Image.LANCZOS)
        out.save(f"public/story/scene-{k}-{light}.webp", "WEBP", quality=82, method=6)
        print("wrote", f"public/story/scene-{k}-{light}.webp")

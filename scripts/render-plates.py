"""
Renders the atmospheric "plates" used as story imagery until real photography exists.

Each frame gets a procedurally drawn landscape (ridges, sea, forest, water, interior
light...) tinted with that frame's two atmosphere colours, finished with fog, film
grain and a vignette so the set reads as one quiet, consistent series.

    python3 scripts/render-plates.py            # writes public/plates/<slug>-<n>.jpg

Deterministic: the same slug/frame always renders the same image.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

W, H = 1080, 1920
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "plates"

# slug/frame -> (scene kind, options). Colours come from lib/data/threads.ts.
SCENES: dict[str, tuple[str, dict]] = {
    "coastal-bothy-two-nights/0": ("interior", {"window": 0.62, "warm": 0.25}),
    "coastal-bothy-two-nights/1": ("coast", {"cliff": "left", "grass": True}),
    "coastal-bothy-two-nights/2": ("interior", {"window": 0.3, "warm": 1.0, "glow": True}),
    "coastal-bothy-two-nights/3": ("coast", {"cliff": "right", "grass": True, "bright": True}),
    "ridge-at-first-light/0": ("night", {"torch": True}),
    "ridge-at-first-light/1": ("mountain", {"layers": 4, "sun": False, "slope": True}),
    "ridge-at-first-light/2": ("mountain", {"layers": 5, "sun": True}),
    "ridge-at-first-light/3": ("mountain", {"layers": 3, "sun": False, "flat": True}),
    "quarry-in-may/0": ("quarry", {"jetty": True}),
    "quarry-in-may/1": ("underwater", {}),
    "quarry-in-may/2": ("quarry", {"jetty": False}),
    "forest-boulders-afternoon/0": ("forest", {"boulder": True, "leaves": True}),
    "forest-boulders-afternoon/1": ("forest", {"boulder": True, "close": True}),
    "forest-boulders-afternoon/2": ("forest", {"boulder": False, "dusk": True}),
    "winter-surf-before-work/0": ("surf", {"calm": True}),
    "winter-surf-before-work/1": ("surf", {"wave": True}),
    "winter-surf-before-work/2": ("surf", {"sleet": True}),
    "three-days-by-the-lake/0": ("lake", {"tarp": True}),
    "three-days-by-the-lake/1": ("lake", {"bright": True}),
    "three-days-by-the-lake/2": ("campfire", {}),
    "three-days-by-the-lake/3": ("lake", {"mist": True}),
}


# ---------------------------------------------------------------- helpers
def rng_for(key: str) -> np.random.Generator:
    return np.random.default_rng(int(hashlib.sha256(key.encode()).hexdigest()[:12], 16))


def hex_rgb(h: str) -> np.ndarray:
    h = h.lstrip("#")
    return np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255.0


def mix(a, b, t):
    return a + (b - a) * t


def lighten(c, t):
    return mix(c, np.ones(3, np.float32), t)


def darken(c, t):
    return mix(c, np.zeros(3, np.float32), t)


def noise1d(rng, n, octaves=5, base=6, persistence=0.5):
    """Fractal 1-D value noise in [-1, 1], length n."""
    out = np.zeros(n, np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        k = base * (2**o)
        pts = rng.uniform(-1, 1, k + 2)
        x = np.linspace(0, k, n)
        i = np.floor(x).astype(int)
        f = x - i
        f = f * f * (3 - 2 * f)
        out += amp * (pts[i] * (1 - f) + pts[i + 1] * f)
        total += amp
        amp *= persistence
    return out / total


def noise2d(rng, h, w, scale=8):
    small = rng.uniform(0, 1, (scale, max(2, int(scale * w / h)))).astype(np.float32)
    img = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(img, np.float32) / 255.0


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
YN, XN = YY / H, XX / W


def vertical(top, bottom, curve=1.0):
    t = (YN**curve)[..., None]
    return mix(top[None, None, :], bottom[None, None, :], t)


def paint(img, mask, color, alpha=1.0):
    m = np.clip(mask, 0, 1)[..., None] * alpha
    col = color if np.ndim(color) == 3 else color[None, None, :]
    return img * (1 - m) + col * m


def ridge_mask(line_y):
    """Mask of everything below a per-column y (0..1) line, softly anti-aliased."""
    return np.clip((YN - line_y[None, :]) * H / 1.5, 0, 1)


def soft_disc(cx, cy, r, feather):
    d = np.sqrt((XN - cx) ** 2 * (W / H) ** 2 + (YN - cy) ** 2)
    return np.clip((r - d) / feather, 0, 1)


def reflect(img, row, wash, amount, soften=0):
    """Mirror everything above `row` into the water below it (edge-padded if short)."""
    below = H - row
    refl = img[:row][::-1]
    if len(refl) < below:
        refl = np.concatenate([refl, np.repeat(refl[-1:], below - len(refl), axis=0)])
    refl = refl[:below]
    if soften:
        refl = blur(refl, soften)
    img[row:] = mix(refl, wash[None, None, :], amount)
    return img


def blur(arr, radius):
    img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))
    return np.asarray(img.filter(ImageFilter.GaussianBlur(radius)), np.float32) / 255.0


# ---------------------------------------------------------------- scenes
def scene_coast(rng, a, b, o):
    sky_top, sky_bot = lighten(b, 0.25 if o.get("bright") else 0.05), lighten(b, 0.45)
    img = vertical(sky_top, sky_bot, 1.3)
    horizon = 0.46
    # cloud banks
    clouds = noise2d(rng, H, W, 5) * (1 - YN / horizon).clip(0, 1)
    img = paint(img, clouds, lighten(b, 0.6), 0.25)
    # sea
    sea = (YN > horizon).astype(np.float32)
    sea_col = vertical(mix(a, b, 0.55), darken(a, 0.15))
    img = paint(img, sea, sea_col)
    streaks = (np.sin(YY * 0.9 + noise2d(rng, H, W, 40) * 9) > 0.93) * (YN > horizon)
    img = paint(img, streaks.astype(np.float32) * ((YN - horizon) * 2).clip(0, 1), lighten(b, 0.5), 0.25)
    # headland layers
    left = o.get("cliff") == "left"
    for i, (depth, top) in enumerate([(0.75, 0.43), (0.45, 0.50), (0.0, 0.60)]):
        n = noise1d(rng, W, 4, 3) * 0.02
        x = np.linspace(0, 1, W) if left else np.linspace(1, 0, W)
        # steep headland that drops into the sea part-way across
        line = top + np.clip((x - (0.35 - 0.08 * i)) * 3.5, 0, 1) + n
        col = mix(darken(a, 0.35), mix(a, b, 0.5), depth)
        img = paint(img, ridge_mask(line), col)
    if o.get("grass"):
        blades = noise2d(rng, H, W, 120) * (YN > 0.80)
        img = paint(img, (blades > 0.55).astype(np.float32) * ((YN - 0.8) * 5).clip(0, 1), darken(a, 0.5), 0.5)
    return img


def scene_interior(rng, a, b, o):
    warm = np.array([0.85, 0.62, 0.38], np.float32)
    wall = mix(darken(a, 0.25), mix(a, warm, 0.25), o.get("warm", 0.3))
    img = vertical(wall, darken(a, 0.45), 1.0)
    # window
    wx = o.get("window", 0.6)
    win = ((np.abs(XN - wx) < 0.16) & (np.abs(YN - 0.30) < 0.14)).astype(np.float32)
    light = lighten(b, 0.55)
    img = paint(img, blur(win, 40) * 0.8, light, 0.6)
    img = paint(img, win, lighten(b, 0.35), 0.85)
    # mullions
    mull = (((np.abs(XN - wx) < 0.004) | (np.abs(YN - 0.30) < 0.0025)) & (win > 0)).astype(np.float32)
    img = paint(img, mull, darken(a, 0.5), 0.9)
    # light falling on the floor
    floor = 0.66
    beam = ((YN > floor) & (np.abs(XN - wx + (YN - floor) * 0.5) < 0.12 + (YN - floor) * 0.3)).astype(np.float32)
    img = paint(img, (YN > floor).astype(np.float32), mix(darken(a, 0.2), warm, 0.18))
    boards = ((np.sin(XX / W * 70 + (YN - floor) * 0) > 0.96) & (YN > floor)).astype(np.float32)
    img = paint(img, boards, darken(a, 0.55), 0.35)
    img = paint(img, blur(beam, 30), lighten(b, 0.4), 0.35)
    if o.get("glow"):
        g = soft_disc(0.32, 0.72, 0.09, 0.12)
        img = paint(img, g, np.array([1.0, 0.62, 0.28], np.float32), 0.75)
        img = paint(img, soft_disc(0.32, 0.72, 0.5, 0.6), np.array([0.9, 0.5, 0.25], np.float32), 0.18)
    return img


def scene_mountain(rng, a, b, o):
    img = vertical(darken(a, 0.1), lighten(b, 0.2), 1.6)
    if o.get("sun"):
        img = paint(img, soft_disc(0.62, 0.42, 0.05, 0.015), np.array([1.0, 0.92, 0.78], np.float32))
        img = paint(img, soft_disc(0.62, 0.42, 0.55, 0.6), lighten(b, 0.6), 0.5)
    layers = o.get("layers", 4)
    for i in range(layers):
        t = i / max(1, layers - 1)
        top = 0.40 + t * 0.30
        amp = 0.08 - t * 0.03
        line = top + noise1d(rng, W, 6, 2 + i) * amp
        if o.get("slope") and i == layers - 1:
            line = 0.55 + np.linspace(0.25, -0.05, W) + noise1d(rng, W, 5, 3) * 0.02
        if o.get("flat") and i == layers - 1:
            line = np.full(W, 0.86) + noise1d(rng, W, 3, 2) * 0.005
        col = mix(lighten(b, 0.15), darken(a, 0.55), 0.25 + t * 0.75)
        img = paint(img, ridge_mask(line), col)
        mist = np.exp(-((YN - (top + 0.04)) ** 2) / 0.002)
        img = paint(img, mist, lighten(b, 0.3), 0.18 * (1 - t))
    return img


def scene_night(rng, a, b, o):
    img = vertical(darken(a, 0.4), mix(a, b, 0.6), 1.2)
    stars = (rng.uniform(0, 1, (H, W)) > 0.9993) * (YN < 0.55)
    img = paint(img, blur(stars.astype(np.float32), 0.6) * 3, np.ones(3, np.float32), 0.9)
    line = 0.52 + noise1d(rng, W, 6, 3) * 0.05
    img = paint(img, ridge_mask(line), darken(a, 0.6))
    line2 = 0.70 + np.linspace(0.12, -0.02, W) + noise1d(rng, W, 5, 4) * 0.015
    img = paint(img, ridge_mask(line2), darken(a, 0.8))
    if o.get("torch"):
        img = paint(img, soft_disc(0.40, 0.69, 0.006, 0.004), np.array([1.0, 0.95, 0.85], np.float32))
        img = paint(img, soft_disc(0.40, 0.69, 0.10, 0.12), np.array([1.0, 0.85, 0.6], np.float32), 0.35)
    return img


def scene_underwater(rng, a, b, o):
    img = vertical(lighten(b, 0.15), darken(a, 0.55), 0.8)
    rays = np.zeros((H, W), np.float32)
    for _ in range(9):
        x0 = rng.uniform(0.1, 0.9)
        width = rng.uniform(0.01, 0.04)
        slant = rng.uniform(-0.15, 0.15)
        rays += np.exp(-((XN - x0 - YN * slant) ** 2) / (width**2)) * (1 - YN) ** 1.5
    img = paint(img, rays.clip(0, 1), lighten(b, 0.6), 0.35)
    caustic = noise2d(rng, H, W, 30) * (YN < 0.15)
    img = paint(img, caustic, lighten(b, 0.7), 0.2)
    motes = (rng.uniform(0, 1, (H, W)) > 0.9985).astype(np.float32)
    img = paint(img, blur(motes, 1.2) * 2, lighten(b, 0.5), 0.5)
    floor = ridge_mask(0.86 + noise1d(rng, W, 5, 3) * 0.03)
    img = paint(img, blur(floor, 6), darken(a, 0.7), 0.8)
    return img


def scene_quarry(rng, a, b, o):
    img = vertical(lighten(b, 0.35), lighten(b, 0.1), 1.0)
    water = 0.55
    # rock walls
    for side in (0, 1):
        edge = (0.18 if side == 0 else 0.82) + noise1d(rng, H, 6, 4) * 0.05
        x = XN if side == 0 else 1 - XN
        e = edge if side == 0 else 1 - edge
        wall = np.clip((e[:, None] - x) * W / 2, 0, 1) * (YN < water + 0.02)
        img = paint(img, wall, mix(darken(a, 0.3), b, 0.15))
        strata = (np.sin(YY * 0.08 + noise2d(rng, H, W, 12) * 6) > 0.8).astype(np.float32) * wall
        img = paint(img, strata, darken(a, 0.5), 0.3)
    # water with mirrored top half
    img = reflect(img, int(H * water), mix(darken(a, 0.2), b, 0.35), 0.55)
    ripple = (np.sin(YY * 1.3 + noise2d(rng, H, W, 60) * 4) > 0.9) * (YN > water)
    img = paint(img, ripple.astype(np.float32), lighten(b, 0.4), 0.15)
    if o.get("jetty"):
        jetty = ((np.abs(XN - 0.5) < 0.09 + (YN - 0.62) * 0.5) & (YN > 0.62)).astype(np.float32)
        img = paint(img, jetty, darken(a, 0.55))
        planks = jetty * (np.sin(YY * 0.35) > 0.85)
        img = paint(img, planks.astype(np.float32), darken(a, 0.75), 0.6)
    return img


def scene_forest(rng, a, b, o):
    dusk = o.get("dusk", False)
    img = vertical(lighten(b, 0.05 if dusk else 0.3), darken(a, 0.2), 1.0)
    for layer in range(4):
        t = layer / 3
        count = 10 - layer * 2
        col = mix(lighten(b, 0.1), darken(a, 0.6 + 0.2 * dusk), 0.3 + t * 0.7)
        for _ in range(count):
            x0 = rng.uniform(0, 1)
            wdt = 0.008 + t * 0.03
            trunk = (np.abs(XN - x0 - (YN - 0.5) * rng.uniform(-0.02, 0.02)) < wdt).astype(np.float32)
            img = paint(img, trunk, col)
        fog = np.exp(-((YN - 0.72) ** 2) / 0.01)
        img = paint(img, fog, lighten(b, 0.2), 0.12 * (1 - t))
    ground = ridge_mask(0.80 + noise1d(rng, W, 4, 3) * 0.02)
    img = paint(img, ground, darken(a, 0.35))
    if o.get("boulder"):
        cx, cy = (0.55, 0.78) if not o.get("close") else (0.5, 0.74)
        r = 0.26 if not o.get("close") else 0.42
        shape = (((XN - cx) / r) ** 2 * (W / H) ** 2 * 0.9 + ((YN - cy) / (r * 0.55)) ** 2 < 1) & (YN < 0.86)
        rock = shape.astype(np.float32)
        img = paint(img, rock, mix(darken(a, 0.2), b, 0.25))
        shade = rock * np.clip((XN - cx) * 3 + (YN - cy) * 3, 0, 1)
        img = paint(img, shade, darken(a, 0.6), 0.5)
        lichen = blur(rock * (noise2d(rng, H, W, 90) > 0.7), 3)
        img = paint(img, lichen, lighten(b, 0.25), 0.12)
    if o.get("leaves"):
        leaves = (rng.uniform(0, 1, (H, W)) > 0.996) * (YN > 0.8)
        img = paint(img, blur(leaves.astype(np.float32), 2.5) * 3, np.array([0.62, 0.45, 0.22], np.float32), 0.7)
    return img


def scene_surf(rng, a, b, o):
    img = vertical(mix(a, b, 0.5), lighten(b, 0.25), 1.2)
    clouds = noise2d(rng, H, W, 4) * (YN < 0.45)
    img = paint(img, clouds, lighten(b, 0.5), 0.3)
    horizon = 0.45
    sea = (YN > horizon).astype(np.float32)
    img = paint(img, sea, vertical(mix(a, b, 0.3), darken(a, 0.2)))
    y = horizon + 0.02
    for k in range(9):
        y += 0.012 + 0.006 * k + rng.uniform(0, 0.012)
        line = y + noise1d(rng, W, 4, 3) * (0.004 + 0.002 * k)
        broken = np.clip(noise1d(rng, W, 4, 5) * 2.5 + 0.3, 0, 1)[None, :]
        crest = np.exp(-((YN - line[None, :]) ** 2) / (0.000004 + 0.000006 * k)) * broken
        img = paint(img, crest, lighten(b, 0.65), 0.5 if not o.get("calm") else 0.22)
    if o.get("wave"):
        lip = 0.60 + noise1d(rng, W, 4, 2) * 0.02 + np.linspace(-0.04, 0.03, W)
        face = ridge_mask(lip) * (YN < 0.74)
        img = paint(img, face, mix(darken(a, 0.25), b, 0.4))
        foam = np.exp(-((YN - lip[None, :]) ** 2) / 0.00008)
        img = paint(img, foam, lighten(b, 0.8), 0.8)
    sand = ridge_mask(0.84 + noise1d(rng, W, 3, 2) * 0.01)
    img = paint(img, sand, mix(darken(a, 0.3), b, 0.3))
    if o.get("sleet"):
        streak = (rng.uniform(0, 1, (H, W)) > 0.9975).astype(np.float32)
        streak = np.asarray(Image.fromarray((streak * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(1)).resize((W, H)), np.float32)
        img = paint(img, blur(streak / 255, 1.5) * 4, lighten(b, 0.8), 0.35)
    return img


def scene_lake(rng, a, b, o):
    img = vertical(lighten(b, 0.25 if o.get("bright") else 0.1), lighten(b, 0.45), 1.3)
    shore = 0.48
    trees = shore - 0.06 + noise1d(rng, W, 7, 10, 0.65) * 0.05
    img = paint(img, ridge_mask(trees) * (YN < shore), mix(darken(a, 0.45), b, 0.2))
    hills = shore - 0.14 + noise1d(rng, W, 4, 2) * 0.04
    hill_mask = ridge_mask(hills) * (YN < trees[None, :])
    img = paint(img, hill_mask, mix(a, b, 0.55), 0.6)
    img = reflect(img, int(H * shore), mix(a, b, 0.5), 0.35, soften=2)
    if o.get("mist"):
        mist = np.exp(-((YN - shore) ** 2) / 0.003)
        img = paint(img, mist, lighten(b, 0.6), 0.55)
    bank = ridge_mask(0.82 + noise1d(rng, W, 4, 3) * 0.015 + np.linspace(0.04, -0.02, W))
    img = paint(img, bank, darken(a, 0.45))
    if o.get("tarp"):
        tri = (YN > 0.70) & (YN < 0.83) & (np.abs(XN - 0.38) < (YN - 0.70) * 1.6)
        img = paint(img, tri.astype(np.float32), mix(darken(a, 0.1), np.array([0.62, 0.58, 0.48], np.float32), 0.5))
    return img


def scene_campfire(rng, a, b, o):
    img = vertical(darken(a, 0.35), mix(a, b, 0.4), 1.0)
    stars = (rng.uniform(0, 1, (H, W)) > 0.9994) * (YN < 0.4)
    img = paint(img, blur(stars.astype(np.float32), 0.6) * 3, np.ones(3, np.float32), 0.8)
    shore = 0.46
    trees = shore - 0.05 + noise1d(rng, W, 7, 10, 0.65) * 0.05
    img = paint(img, ridge_mask(trees) * (YN < shore), darken(a, 0.75))
    img = reflect(img, int(H * shore), darken(a, 0.4), 0.4)
    bank = ridge_mask(0.78 + noise1d(rng, W, 4, 3) * 0.015)
    img = paint(img, bank, darken(a, 0.8))
    fire = np.array([1.0, 0.6, 0.25], np.float32)
    img = paint(img, soft_disc(0.6, 0.79, 0.012, 0.01), np.array([1.0, 0.9, 0.6], np.float32))
    img = paint(img, soft_disc(0.6, 0.79, 0.2, 0.25), fire, 0.35)
    return img


RENDER = {
    "coast": scene_coast,
    "interior": scene_interior,
    "mountain": scene_mountain,
    "night": scene_night,
    "underwater": scene_underwater,
    "quarry": scene_quarry,
    "forest": scene_forest,
    "surf": scene_surf,
    "lake": scene_lake,
    "campfire": scene_campfire,
}


def finish(rng, img):
    """Film-like finish: slight softness, vignette, desaturation, grain."""
    img = blur(img, 1.1)
    lum = img.mean(axis=2, keepdims=True)
    img = mix(img, lum, 0.18)
    v = 1 - 0.38 * (((XN - 0.5) ** 2 * 1.3 + (YN - 0.48) ** 2) ** 1.1)[..., None]
    img = img * v
    grain = rng.normal(0, 0.035, (H, W, 1)).astype(np.float32)
    img = img + grain * (0.6 + 0.4 * (1 - lum))
    return np.clip(img, 0, 1)


def main():
    frames = json.loads((ROOT / "scripts" / "frames.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    for key, (kind, opts) in SCENES.items():
        a, b = (hex_rgb(c) for c in frames[key])
        rng = rng_for(key)
        img = finish(rng, RENDER[kind](rng, a, b, opts))
        slug, idx = key.split("/")
        path = OUT / f"{slug}-{idx}.jpg"
        Image.fromarray((img * 255).astype(np.uint8)).save(path, quality=80, optimize=True, progressive=True)
        print(f"{path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB  ({kind})")


if __name__ == "__main__":
    main()

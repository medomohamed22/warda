"""Builds the social-share (Open Graph) pictures in public/og/.

Run:  python3 scripts/make_og.py <dir with Cairo .woff files from @fontsource/cairo>
Needs Pillow with libraqm (for Arabic shaping). Re-run after adding built-in product pictures;
products added from the admin panel use their uploaded photo directly.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, features

assert features.check("raqm"), "Pillow needs libraqm to shape Arabic text"
FONTS = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
W, H = 1200, 630
PRIMARY, INK, MUTE, BLUSH, TILE = (158, 42, 74), (42, 30, 34), (122, 106, 110), (251, 238, 241), (248, 240, 242)
PHOTOS = {"prod-red-envelope", "prod-magenta-cone", "prod-tulips", "prod-rose-box"}


def font(script: str, weight: int, size: int):
    return ImageFont.truetype(str(FONTS / f"cairo-{script}-{weight}-normal.woff"), size)


def text(d, xy, s, f, fill, anchor, rtl):
    kw = {"direction": "rtl", "language": "ar"} if rtl else {}
    d.text(xy, s, font=f, fill=fill, anchor=anchor, **kw)


def fit(im: Image.Image, box: tuple[int, int]) -> Image.Image:
    im = im.copy()
    im.thumbnail(box, Image.LANCZOS)
    return im


def cover(im: Image.Image) -> Image.Image:
    scale = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    left, top = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((left, top, left + W, top + H))


def brand_pill(canvas: Image.Image):
    d = ImageDraw.Draw(canvas)
    ar, la = font("arabic", 800, 40), font("latin", 800, 34)
    x1, y1 = W - 40, H - 40
    d.rounded_rectangle((x1 - 250, y1 - 72, x1, y1), radius=36, fill=(255, 255, 255), outline=(239, 227, 230), width=3)
    text(d, (x1 - 28, y1 - 36), "وردة", ar, PRIMARY, "rm", True)
    d.text((x1 - 222, y1 - 36), "Warda", font=la, fill=MUTE, anchor="lm")


def site_card(lang: str):
    rtl = lang == "ar"
    canvas = Image.new("RGB", (W, H), BLUSH)
    d = ImageDraw.Draw(canvas)
    hero = Image.open(ROOT / "public/images/prod-round.webp").convert("RGBA")
    # Picture on the reading-end side, text on the start side.
    cx = 300 if rtl else 900
    d.ellipse((cx - 270, 45, cx + 270, 585), fill=TILE)
    pic = fit(hero, (500, 500))
    canvas.paste(pic, (cx - pic.width // 2, 315 - pic.height // 2), pic)
    if rtl:
        x, f1, f2 = 1120, font("arabic", 800, 128), font("arabic", 700, 48)
        text(d, (x, 175), "وردة", f1, PRIMARY, "rs", True)
        text(d, (x, 290), "ورد طبيعي متنسّق بإيد", f2, INK, "rs", True)
        text(d, (x, 362), "بيوصل في نفس اليوم", f2, INK, "rs", True)
        text(d, (x, 434), "في القاهرة والجيزة", f2, INK, "rs", True)
        pill_f = font("arabic", 700, 32)
        label = "صورة البوكيه قبل ما يخرج"
        w = d.textlength(label, font=pill_f, direction="rtl", language="ar")
        d.rounded_rectangle((x - w - 56, 512, x, 572), radius=30, outline=PRIMARY, width=3)
        text(d, (x - 28, 542), label, pill_f, PRIMARY, "rm", True)
    else:
        x, anchor, f1, f2 = 80, "la", font("latin", 800, 140), font("latin", 700, 50)
        d.text((x, 80), "Warda", font=f1, fill=PRIMARY, anchor=anchor)
        for i, line in enumerate(["Hand-tied fresh flowers", "delivered the same day", "in Cairo & Giza"]):
            d.text((x, 285 + i * 70), line, font=f2, fill=INK, anchor=anchor)
        pill_f = font("latin", 700, 32)
        label = "A photo before it leaves"
        w = d.textlength(label, font=pill_f)
        d.rounded_rectangle((x, 512, x + w + 56, 572), radius=30, outline=PRIMARY, width=3)
        d.text((x + 28, 542), label, font=pill_f, fill=PRIMARY, anchor="lm")
    canvas.save(OUT / f"site-{lang}.jpg", quality=86, optimize=True, progressive=True)


def product_card(name: str):
    src = Image.open(ROOT / f"public/images/{name}.webp")
    if name in PHOTOS or src.mode != "RGBA":
        canvas = cover(src.convert("RGB"))
    else:
        canvas = Image.new("RGB", (W, H), TILE)
        pic = fit(src.convert("RGBA"), (900, 560))
        canvas.paste(pic, ((W - pic.width) // 2, (H - pic.height) // 2), pic)
    brand_pill(canvas)
    canvas.save(OUT / f"{name}.jpg", quality=84, optimize=True, progressive=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for lang in ("ar", "en"):
        site_card(lang)
    for p in sorted((ROOT / "public/images").glob("prod-*.webp")):
        product_card(p.stem)
    print("wrote", len(list(OUT.glob("*.jpg"))), "images to", OUT)

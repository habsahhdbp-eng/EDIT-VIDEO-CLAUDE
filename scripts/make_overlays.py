"""Generate animated overlay PNG sequences (hook + end card) for the Kopi Ratu ad."""
import math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
BLACK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
XBOLD = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
YELLOW = (255, 214, 0)
RED = (230, 30, 45)
WHITE = (255, 255, 255)
GREEN = (22, 190, 90)


def ease_pop(p):
    """0..1 -> scale with overshoot (back-out)."""
    if p <= 0:
        return 0.0
    if p >= 1:
        return 1.0
    c1, c3 = 2.2, 3.2
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2


def text_img(text, font_path, size, fill, stroke=10, stroke_fill=(0, 0, 0), shadow=True):
    f = ImageFont.truetype(font_path, size)
    l, t, r, b = f.getbbox(text, stroke_width=stroke)
    pad = 30
    im = Image.new("RGBA", (r - l + pad * 2, b - t + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((pad - l + 6, pad - t + 10), text, font=f, fill=(0, 0, 0, 170),
                                stroke_width=stroke, stroke_fill=(0, 0, 0, 170))
        sh = sh.filter(ImageFilter.GaussianBlur(8))
        im.alpha_composite(sh)
    d.text((pad - l, pad - t), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return im


def pill_img(text, font_path, size, bg, fg, padx=34, pady=18, radius=None):
    f = ImageFont.truetype(font_path, size)
    l, t, r, b = f.getbbox(text)
    w, h = r - l + padx * 2, b - t + pady * 2
    radius = radius if radius is not None else h // 2
    im = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((20, 26, 20 + w, 26 + h), radius, fill=(0, 0, 0, 150))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, 20 + w, 20 + h), radius, fill=bg)
    d.text((20 + padx - l, 20 + pady - t), text, font=f, fill=fg)
    return im


def place(canvas, el, cx, cy, scale, alpha=1.0, rot=0.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    e = el
    if abs(scale - 1) > 1e-3:
        e = e.resize((max(1, int(e.width * scale)), max(1, int(e.height * scale))), Image.LANCZOS)
    if rot:
        e = e.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alpha < 1:
        a = e.getchannel("A").point(lambda v: int(v * alpha))
        e = e.copy()
        e.putalpha(a)
    canvas.alpha_composite(e, (int(cx - e.width / 2), int(cy - e.height / 2)))


def anim(t, start, dur=0.32):
    return ease_pop((t - start) / dur)


def hook(cfg):
    out = os.path.join(S, "hook")
    os.makedirs(out, exist_ok=True)
    pill = pill_img(cfg["pill"], XBOLD, 54, RED, WHITE)
    l1 = text_img(cfg["line1"], BLACK, 150, YELLOW, stroke=12)
    l2 = text_img(cfg["line2"], BLACK, 112, WHITE, stroke=11)
    # keep line2 inside the frame width
    if l2.width > W - 40:
        l2 = l2.resize((W - 40, int(l2.height * (W - 40) / l2.width)), Image.LANCZOS)
    dur = cfg["dur"]
    n = int(dur * FPS)
    y0 = cfg["y"]
    for i in range(n):
        t = i / FPS
        c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        # soft dark band behind the text for legibility
        fade_out = 1.0 if t < dur - 0.3 else max(0.0, (dur - t) / 0.3)
        band_a = min(1.0, t / 0.15) * fade_out
        if band_a > 0:
            band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            bd = ImageDraw.Draw(band)
            top, bot = y0 - 90, y0 + 360
            for yy in range(top, bot):
                # vertical gradient, strongest in the middle
                m = 1 - abs((yy - (top + bot) / 2) / ((bot - top) / 2)) ** 2
                bd.line([(0, yy), (W, yy)], fill=(0, 0, 0, int(120 * m * band_a)))
            c.alpha_composite(band)
        wiggle = math.sin(t * 18) * 2.0 * max(0, 1 - t / 1.2)
        place(c, pill, W / 2, y0, anim(t, 0.0) , fade_out, rot=-2)
        place(c, l1, W / 2, y0 + 130, anim(t, 0.12), fade_out, rot=wiggle)
        place(c, l2, W / 2, y0 + 270, anim(t, 0.30), fade_out)
        c.save(os.path.join(out, f"h_{i:03d}.png"))
    return n


def endcard(cfg):
    out = os.path.join(S, "end")
    os.makedirs(out, exist_ok=True)
    pack = Image.open(os.path.join(S, "pack_raw.png")).convert("RGBA").crop((18, 8, 196, 238))
    pack = pack.resize((int(pack.width * 1.8), int(pack.height * 1.8)), Image.LANCZOS)
    m = Image.new("L", pack.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, pack.width, pack.height), 36, fill=255)
    pack.putalpha(m)
    card = Image.new("RGBA", (pack.width + 24, pack.height + 24), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((0, 0, card.width, card.height), 46, fill=WHITE)
    card.alpha_composite(pack, (12, 12))
    sh = Image.new("RGBA", (card.width + 60, card.height + 60), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((30, 40, 30 + card.width, 40 + card.height), 46, fill=(0, 0, 0, 160))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    sh.alpha_composite(card, (30, 30))
    card = sh

    top = text_img(cfg["top"], XBOLD, 62, WHITE, stroke=7)
    big1 = text_img(cfg["big1"], BLACK, 118, YELLOW, stroke=11)
    big2 = text_img(cfg["big2"], BLACK, 118, WHITE, stroke=11)
    btn = pill_img(cfg["btn"], BLACK, 58, GREEN, WHITE, padx=50, pady=30)
    n = int(cfg["dur"] * FPS)
    for i in range(n):
        t = i / FPS
        c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        place(c, top, W / 2, 300, anim(t, 0.0))
        place(c, card, W / 2, 615, anim(t, 0.08), rot=-4 * anim(t, 0.08))
        place(c, big1, W / 2, 935, anim(t, 0.22))
        place(c, big2, W / 2, 1050, anim(t, 0.34))
        pulse = 1 + 0.05 * math.sin(max(0, t - 0.8) * 9) if t > 0.8 else 1
        place(c, btn, W / 2, 1185, anim(t, 0.5) * pulse)
        c.save(os.path.join(out, f"e_{i:03d}.png"))
    return n


if __name__ == "__main__":
    import json
    cfg = json.load(open(os.path.join(S, "config.json")))
    print("hook frames", hook(cfg["hook"]))
    print("end frames", endcard(cfg["end"]))

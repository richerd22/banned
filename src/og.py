"""OG image + touch icon for Banned in Boston: our own broadside, bar and stamp. No agency's seal is copied."""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
H = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("BANNED_OUT", "/home/claude/banned")
S = 2
HW = "holtwood-one-sc-latin-400-normal"
F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
INK, KR, RED, CR = (27, 19, 12), (220, 195, 154), (151, 18, 13), (251, 246, 232)
def stamp(text, size, col, ang, pad=26, w=9):
    f = F(HW, size); b = f.getbbox(text); W, Q = b[2] - b[0] + pad * 4, b[3] - b[1] + pad * 3
    m = Image.new("L", (W, Q), 0); d = ImageDraw.Draw(m); d.rounded_rectangle([4, 4, W - 5, Q - 5], 18, outline=255, width=w); d.rounded_rectangle([4 + w * 2, 4 + w * 2, W - 5 - w * 2, Q - 5 - w * 2], 12, outline=255, width=max(3, w // 2))
    d.text((W / 2, Q / 2), text, font=f, fill=255, anchor="mm")
    n = Image.effect_noise((W, Q), 90).filter(ImageFilter.GaussianBlur(1.3)).point(lambda v: 255 if v > 116 else 70)
    m = ImageChops.multiply(m, n).rotate(ang, expand=True, resample=Image.BICUBIC); return Image.new("RGB", m.size, col), m
im = Image.new("RGB", (1200 * S, 630 * S), KR); d = ImageDraw.Draw(im)
x = 60
for w in (210, 96, 300, 60, 366): d.rectangle([x * S, 34 * S, (x + w) * S, 50 * S], fill=INK); x += w + 12
n_src = sys.argv[1] if len(sys.argv) > 1 else ""; mono = F("ibm-plex-mono-latin-600-normal", 22 * S)
d.text((60 * S, 86 * S), "COLD.FYI DEEP DIVE NO. 35", font=mono, fill=INK)
f = F(HW, 104 * S); d.text((56 * S, 132 * S), "Banned in", font=f, fill=INK)
b = d.textbbox((78 * S, 300 * S), "Boston", font=f); d.rectangle([56 * S, b[1] - 24 * S, b[2] + 24 * S, b[3] + 24 * S], fill=INK); d.text((78 * S, 300 * S), "Boston", font=f, fill=KR)
c, m = stamp("On the books", 50 * S, RED, 9, 26 * S // 2, 9); im.paste(c, (660 * S, 372 * S), m)
d.text((60 * S, 548 * S), "BANNED.COLD.FYI" + (f"  -  {n_src} SOURCES" if n_src else ""), font=mono, fill=INK)
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png")
ic = Image.new("RGB", (720, 720), KR); c, m = stamp("No", 250, RED, 13, 30, 22); ic.paste(c, ((720 - m.size[0]) // 2, (720 - m.size[1]) // 2), m); ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")

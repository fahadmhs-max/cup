#!/usr/bin/env python3
"""Compose professional App Store screenshots.

Each slide = branded background + Urbanist headline (brand accent) + subtext +
the REAL app screenshot inside a device frame. Rendered via Chrome headless at
2x, then downscaled with Pillow to the exact App Store pixel spec.
"""
import base64
import os
import subprocess
import sys
from PIL import Image

WORK = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# App Store display specs
SIZES = {
    "iphone-6.5": (1284, 2778),
    "iphone-6.9": (1320, 2868),
}

BRAND = "#C36B2C"
DARK = "#252B37"
SUB = "#6E6257"


def b64(path):
    with open(os.path.join(WORK, path), "rb") as f:
        return base64.b64encode(f.read()).decode()


def font_face(name, file, weight):
    return f"""@font-face{{font-family:'{name}';src:url(data:font/ttf;base64,{b64(file)}) format('truetype');font-weight:{weight};font-style:normal;}}"""


FONTS = "".join([
    font_face("Urbanist", "Urbanist-Medium.ttf", 500),
    font_face("Urbanist", "Urbanist-SemiBold.ttf", 600),
    font_face("Urbanist", "Urbanist-Bold.ttf", 700),
    font_face("Urbanist", "Urbanist-ExtraBold.ttf", 800),
])

ICON = b64("icon.png")

# glow position varies subtly per slide for cohesion without monotony
SLIDES = [
    {
        "src": "map",
        "headline": 'Discover deals<br><span class="accent">around you</span>',
        "sub": "Live caf&eacute; &amp; restaurant offers on an interactive map.",
        "glow": "50% 60%",
    },
    {
        "src": "list",
        "headline": 'Browse every<br><span class="accent">offer nearby</span>',
        "sub": "Search and filter the best deals by category in seconds.",
        "glow": "50% 58%",
    },
    {
        "src": "details",
        "headline": 'Offers, hours &amp; <span class="accent">directions</span>',
        "sub": "See full details and get directions in a single tap.",
        "glow": "50% 62%",
    },
]


def html_for(slide, shot_b64, W, H):
    # design authored at target CSS px; Chrome renders at 2x device scale.
    phone_w = int(W * 0.70)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{FONTS}
*{{margin:0;padding:0;box-sizing:border-box;}}
html,body{{width:{W}px;height:{H}px;overflow:hidden;}}
body{{
  font-family:'Urbanist',sans-serif;
  background:
    radial-gradient(42% 26% at {slide['glow']}, rgba(195,107,44,.18), rgba(195,107,44,0) 70%),
    linear-gradient(168deg, #FEF6EE 0%, #F5E2D0 52%, #EACFB6 100%);
  display:flex;flex-direction:column;align-items:center;
  padding:{int(H*0.055)}px 0 0;
}}
.brand{{display:flex;align-items:center;gap:18px;margin-bottom:{int(H*0.035)}px;}}
.brand img{{width:70px;height:70px;border-radius:18px;box-shadow:0 8px 20px rgba(120,70,30,.22);}}
.brand .wm{{font-weight:800;font-size:46px;color:{DARK};letter-spacing:2px;}}
.headline{{
  font-weight:800;font-size:{int(W*0.072)}px;line-height:1.05;color:{DARK};
  text-align:center;letter-spacing:-1.5px;max-width:{int(W*0.82)}px;
}}
.accent{{color:{BRAND};}}
.sub{{
  font-weight:500;font-size:{int(W*0.031)}px;color:{SUB};text-align:center;
  margin-top:{int(H*0.014)}px;max-width:{int(W*0.72)}px;line-height:1.32;
}}
.phone-wrap{{flex:1;display:flex;align-items:center;justify-content:center;
  width:100%;margin-top:{int(H*0.02)}px;}}
.phone{{
  width:{phone_w}px;background:#0E0E10;border-radius:{int(phone_w*0.093)}px;
  padding:{int(phone_w*0.022)}px;
  box-shadow:0 40px 90px rgba(74,42,12,.30), 0 8px 24px rgba(74,42,12,.18);
}}
.phone img{{display:block;width:100%;border-radius:{int(phone_w*0.072)}px;}}
</style></head><body>
  <div class="brand"><img src="data:image/png;base64,{ICON}"/><div class="wm">CUP</div></div>
  <div class="headline">{slide['headline']}</div>
  <div class="sub">{slide['sub']}</div>
  <div class="phone-wrap">
    <div class="phone"><img src="data:image/png;base64,{shot_b64}"/></div>
  </div>
</body></html>"""


def render(size_key):
    W, H = SIZES[size_key]
    suffix = "65" if "6.5" in size_key else "69"
    out_dir = os.path.join(WORK, "..", size_key)
    os.makedirs(out_dir, exist_ok=True)
    for i, slide in enumerate(SLIDES, 1):
        shot = b64(f"{slide['src']}_{suffix}.png")
        html = html_for(slide, shot, W, H)
        html_path = os.path.join(WORK, f"_{size_key}_{i}.html")
        with open(html_path, "w") as f:
            f.write(html)
        raw = os.path.join(WORK, f"_{size_key}_{i}@2x.png")
        subprocess.run([
            CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            "--force-device-scale-factor=2", "--default-background-color=00000000",
            f"--screenshot={raw}", f"--window-size={W},{H}",
            f"file://{html_path}",
        ], check=True, capture_output=True)
        img = Image.open(raw).convert("RGB")
        img = img.resize((W, H), Image.LANCZOS)
        name = f"{i:02d}-{slide['src']}.png"
        img.save(os.path.join(out_dir, name), "PNG")
        print(f"OK {size_key}/{name}  {img.size[0]}x{img.size[1]}  (raw {Image.open(raw).size})")


if __name__ == "__main__":
    for key in (sys.argv[1:] or SIZES.keys()):
        render(key)

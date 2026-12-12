#!/data/data/com.termux/files/usr/bin/bash
set -e

python - <<'PY'
from pathlib import Path
import re

index = Path("index.html")
css = Path("css/styles.css")

html = index.read_text()

# Sửa đường dẫn Phaser nếu chưa sửa
html = html.replace(
    "../framework/phaser.min.js",
    "framework/phaser.min.js"
)

# Xóa logo và phần giới thiệu
html = re.sub(
    r'<img[^>]*PH-logo\.png[^>]*>',
    '',
    html,
    flags=re.I
)

html = re.sub(
    r'<h2[^>]*id=["\']devDescription["\'][^>]*>.*?</h2>',
    '',
    html,
    flags=re.I | re.S
)

html = re.sub(
    r'<h2[^>]*>.*?(?:Grapple Studio|Anfernee Lai|Veenna San Felipe|Michael Sim|Andrew Xu).*?</h2>',
    '',
    html,
    flags=re.I | re.S
)

# Thêm viewport cho điện thoại
if 'name="viewport"' not in html:
    html = html.replace(
        '<head>',
        '<head>\n<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">'
    )

# Thêm class mobile cho body
html = html.replace(
    '<body',
    '<body class="mobile-game"'
)

index.write_text(html)

# CSS mobile
mobile_css = """
/* PATCHWORK HARMONY MOBILE */
html, body {
    margin: 0 !important;
    padding: 0 !important;
    width: 100%;
    height: 100%;
    overflow: hidden !important;
    background: #000;
}

body.mobile-game {
    display: flex;
    align-items: center;
    justify-content: center;
}

#myGame {
    width: 100vw !important;
    height: 100dvh !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden;
}

#myGame canvas {
    display: block;
    width: 100% !important;
    height: 100% !important;
    object-fit: contain;
    touch-action: none;
}

img.center,
#devDescription {
    display: none !important;
}

@supports (height: 100svh) {
    #myGame {
        height: 100svh !important;
    }
}
"""

with css.open("a") as f:
    f.write("\n" + mobile_css)

print("Đã áp dụng mobile patch.")
PY

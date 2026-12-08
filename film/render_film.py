#!/usr/bin/env python3
"""
Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
mydesignnexus
Product Film Renderer (Section 13):
Reads film/script.json + measured WAV durations -> film/timeline.json ->
renders 1920x1080 30fps frames with persistent mydesignnexus badge on every frame ->
mixes voiceover + ducked music bed (-12 dB) at -16.5 LUFS ->
outputs 1080p MP4, 720p MP4, 1080p WebM, poster.webp, VTT captions/chapters, transcript, and chapter clips.
"""
import json
import math
import os
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FILM_DIR = ROOT / "film"
AUDIO_DIR = FILM_DIR / "audio"
OUT_DIR = FILM_DIR / "output"
CLIPS_DIR = FILM_DIR / "clips"
OUT_DIR.mkdir(parents=True, exist_ok=True)
CLIPS_DIR.mkdir(parents=True, exist_ok=True)

W, H, FPS = 1920, 1080, 30
GAP_SEC = 0.65

# Woven Nest palette (exact Section 6 tokens)
BG_LIGHT = (250, 249, 246)      # #FAF9F6
BG_SUBTLE = (242, 239, 233)     # #F2EFE9
SURFACE = (255, 255, 255)       # #FFFFFF
INK = (24, 27, 32)              # #181B20
INK_2 = (82, 88, 96)            # #525860
INK_3 = (118, 124, 134)
BORDER = (224, 220, 212)        # #E0DCD4
PRIMARY = (43, 76, 155)         # #2B4C9B
PRIMARY_SOFT = (232, 237, 248)  # #E8EDF8
BADGE_BG = (24, 41, 92)         # #18295C
JUTE_SOFT = (240, 232, 217)
SUCCESS = (29, 111, 66)         # #1D6F42
SUCCESS_SOFT = (230, 244, 236)
WARN = (154, 91, 19)            # #9A5B13
WARN_SOFT = (252, 243, 227)
BG_DARK = (17, 19, 23)          # #111317
BG_DARK_CIRCLE = (27, 31, 41)
LIGHT_INDIGO = (165, 186, 240)

def find_font(candidates, size):
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

SERIF_BOLD = [
    "/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    str(ROOT / "node_modules/@fontsource/noto-serif/files/noto-serif-latin-700-normal.woff2"),
]
SANS_BOLD = [
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
SANS_REG = [
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
MONO_REG = [
    "/usr/share/fonts/truetype/noto/NotoSansMono-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]

FONT_CACHE = {}
def get_font(kind, size):
    key = (kind, size)
    if key not in FONT_CACHE:
        cands = {"serif_b": SERIF_BOLD, "sans_b": SANS_BOLD, "sans": SANS_REG, "mono": MONO_REG}[kind]
        FONT_CACHE[key] = find_font(cands, size)
    return FONT_CACHE[key]

def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]).decode().strip()
    return float(out)

def ease_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3

def draw_nest_tile(draw: ImageDraw.ImageDraw, x: int, y: int, size: int, inverted=False):
    bg = SURFACE if inverted else PRIMARY
    fg = PRIMARY if inverted else SURFACE
    draw.rounded_rectangle([x, y, x + size, y + size], radius=int(size * 0.22), fill=bg)
    cx, cy = x + size // 2, y + size // 2
    r1 = int(size * 0.34)
    r2 = int(size * 0.22)
    r3 = int(size * 0.10)
    w = max(2, size // 18)
    draw.arc([cx - r1, cy - r1, cx + r1, cy + r1], start=20, end=340, fill=fg, width=w)
    draw.arc([cx - r2, cy - r2, cx + r2, cy + r2], start=160, end=120, fill=fg, width=w)
    draw.ellipse([cx - r3, cy - r3, cx + r3, cy + r3], fill=fg)

def draw_badge(draw: ImageDraw.ImageDraw, dark=False):
    bx, by, bw, bh = W - 24 - 192, H - 24 - 52, 192, 52
    outline = (255, 255, 255, 90) if dark else None
    draw.rounded_rectangle([bx, by, bx + bw, by + bh], radius=8, fill=BADGE_BG, outline=(180, 195, 230) if dark else None, width=1 if dark else 0)
    draw.text((bx + 16, by + 6), "mydesignnexus", font=get_font("sans_b", 20), fill=SURFACE)
    draw.text((bx + 16, by + 30), "mydesignnexus.in", font=get_font("sans", 14), fill=LIGHT_INDIGO)

def wrap_text(draw, text, font, max_w):
    lines = []
    for raw_line in text.split("\n"):
        words = raw_line.split(" ")
        cur = ""
        for w in words:
            cand = f"{cur} {w}".strip()
            if draw.textlength(cand, font=font) <= max_w:
                cur = cand
            else:
                if cur:
                    lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
    return lines

def draw_browser_content(draw: ImageDraw.ImageDraw, ch_id: str, x: int, y: int, bw: int, bh: int, local_t: float):
    # Browser chrome
    draw.rounded_rectangle([x, y, x + bw, y + bh], radius=16, fill=SURFACE, outline=BORDER, width=2)
    bar_h = 48
    draw.rounded_rectangle([x, y, x + bw, y + bar_h], radius=16, fill=BG_SUBTLE)
    draw.rectangle([x, y + bar_h - 14, x + bw, y + bar_h], fill=BG_SUBTLE)
    draw.line([x, y + bar_h, x + bw, y + bar_h], fill=BORDER, width=1)
    # Window dots
    for i, col in enumerate([(214, 98, 92), (226, 174, 72), (96, 172, 108)]):
        draw.ellipse([x + 20 + i * 22, y + 18, x + 32 + i * 22, y + 30], fill=col)

    # URL pill
    url_map = {
        "01-intro": "gudu.local/box/hdccb-hq",
        "02-stays-inside": "gudu.local/box/hdccb-hq/admin",
        "03-documents": "gudu.local/box/hdccb-hq/collections",
        "04-search": "gudu.local/box/hdccb-hq/search",
        "05-answers": "gudu.local/box/hdccb-hq",
        "06-access-audit": "gudu.local/box/hdccb-hq/audit",
        "07-fleet-console": "gudu.local/console",
        "08-updates": "gudu.local/console/releases",
    }
    url_txt = url_map.get(ch_id, "gudu.local")
    ux = x + 110
    draw.rounded_rectangle([ux, y + 10, x + bw - 30, y + 38], radius=8, fill=SURFACE, outline=BORDER, width=1)
    draw.text((ux + 14, y + 15), url_txt, font=get_font("mono", 15), fill=INK_2)

    cx, cy, cw, ch = x + 28, y + bar_h + 24, bw - 56, bh - bar_h - 48

    # Top app header bar inside browser
    draw.rounded_rectangle([cx, cy, cx + cw, cy + 48], radius=8, fill=BG_LIGHT, outline=BORDER, width=1)
    is_console = ch_id in ("07-fleet-console", "08-updates")
    header_title = "Gudu Fleet Console · Zero-Content Operations" if is_console else "Hassan District Co-operative Bank · Box hdccb-hq"
    draw.text((cx + 16, cy + 13), header_title, font=get_font("sans_b", 18), fill=INK)
    badge_txt = "NUMBERS ONLY" if is_console else "ON-PREMISES · AIR-GAPPED READY"
    b_col = PRIMARY_SOFT if is_console else SUCCESS_SOFT
    b_txt = PRIMARY if is_console else SUCCESS
    draw.rounded_rectangle([cx + cw - 275, cy + 10, cx + cw - 12, cy + 38], radius=6, fill=b_col)
    draw.text((cx + cw - 263, cy + 15), badge_txt, font=get_font("mono", 13), fill=b_txt)

    by0 = cy + 68

    if ch_id in ("01-intro", "05-answers"):
        # Chat / Cited Answer UI
        draw.rounded_rectangle([cx, by0, cx + cw, by0 + 58], radius=10, fill=BG_SUBTLE, outline=BORDER, width=1)
        q_txt = "Q: What is the KCC crop loan interest rate and prompt repayment subvention?"
        draw.text((cx + 18, by0 + 18), q_txt, font=get_font("sans_b", 18), fill=INK)

        ans_y = by0 + 76
        draw.rounded_rectangle([cx, ans_y, cx + cw, ans_y + 250], radius=10, fill=SURFACE, outline=PRIMARY, width=2)
        draw.text((cx + 20, ans_y + 18), "Grounded Answer  ·  Local Model (Gemma 3 27B)  ·  2 Citations", font=get_font("mono", 14), fill=PRIMARY)
        body_lines = [
            "Short-term crop loans up to Rs. 3,00,000 carry a 7.0% p.a. interest rate [1].",
            "Borrowers repaying within the due date receive an additional 3.0% prompt",
            "repayment incentive (effective rate 4.0% p.a.) under NABARD Circular 2026 [1][2].",
            "",
            "Restricted collections (Board Minutes) were excluded before retrieval."
        ]
        for idx, line in enumerate(body_lines):
            draw.text((cx + 20, ans_y + 54 + idx * 32), line, font=get_font("sans", 19), fill=INK)

        # Citation cards
        cit_y = ans_y + 268
        c1w = (cw - 16) // 2
        draw.rounded_rectangle([cx, cit_y, cx + c1w, cit_y + 92], radius=8, fill=BG_LIGHT, outline=BORDER, width=1)
        draw.text((cx + 14, cit_y + 12), "[1] NABARD Crop Loan Circular 2026.pdf · Page 4", font=get_font("sans_b", 15), fill=PRIMARY)
        draw.text((cx + 14, cit_y + 40), "Section 3.2 · Interest Subvention & Prompt Repayment", font=get_font("sans", 15), fill=INK_2)
        draw.rounded_rectangle([cx + c1w + 16, cit_y, cx + cw, cit_y + 92], radius=8, fill=BG_LIGHT, outline=BORDER, width=1)
        draw.text((cx + c1w + 30, cit_y + 12), "[2] HDCCB Credit Manual (Kannada/EN) · Page 11", font=get_font("sans_b", 15), fill=PRIMARY)
        draw.text((cx + c1w + 30, cit_y + 40), "Verified passage · SHA-256 audit logged", font=get_font("sans", 15), fill=INK_2)

    elif ch_id == "02-stays-inside":
        # Box Health & Air-Gap Status
        cards = [
            ("Inference Engine", "Ollama · Gemma 3 27B", "127.0.0.1:11434 (LAN only)"),
            ("Outbound WAN", "0 bytes / 24h", "Default-deny UFW active"),
            ("Embeddings", "BGE-M3 Multilingual", "Local CPU/GPU · Zero API"),
            ("Audit Chain", "Verified · 100% Intact", "SHA-256 append-only"),
        ]
        card_w = (cw - 20) // 2
        for idx, (k, v, sub) in enumerate(cards):
            rx = cx + (idx % 2) * (card_w + 20)
            ry = by0 + (idx // 2) * 140
            draw.rounded_rectangle([rx, ry, rx + card_w, ry + 122], radius=10, fill=BG_LIGHT, outline=BORDER, width=1)
            draw.text((rx + 18, ry + 16), k.upper(), font=get_font("mono", 14), fill=INK_2)
            draw.text((rx + 18, ry + 44), v, font=get_font("sans_b", 22), fill=PRIMARY if idx < 3 else SUCCESS)
            draw.text((rx + 18, ry + 82), sub, font=get_font("sans", 16), fill=INK_2)
        draw.rounded_rectangle([cx, by0 + 296, cx + cw, by0 + 420], radius=10, fill=SUCCESS_SOFT, outline=SUCCESS, width=1)
        draw.text((cx + 20, by0 + 316), "AIR-GAP & LOCAL FALLBACK VERIFIED", font=get_font("mono", 15), fill=SUCCESS)
        draw.text((cx + 20, by0 + 348), "If the local GPU server is stopped, Gudu automatically switches to Extractive Mode,", font=get_font("sans", 18), fill=INK)
        draw.text((cx + 20, by0 + 378), "returning exact verbatim citations so staff never lose access to documents.", font=get_font("sans", 18), fill=INK)

    elif ch_id == "03-documents":
        # Ingest Queue & OCR
        draw.text((cx, by0), "Document Ingestion & Local OCR Queue", font=get_font("sans_b", 22), fill=INK)
        rows = [
            ("NABARD_Crop_Loan_Circular_2026_KN.pdf", "Kannada + EN · OCR", "14 pages", "INDEXED"),
            ("KYC_AML_Branch_Compliance_v4.docx", "English · Native", "28 pages", "INDEXED"),
            ("Gold_Loan_Appraisal_Rates_Q4.xlsx", "Tables · 4 sheets", "64 chunks", "INDEXED"),
            ("Board_Minutes_Nov_2026_Restricted.pdf", "Restricted · OCR", "9 pages", "INDEXED"),
        ]
        for idx, (fname, lang, meta, st) in enumerate(rows):
            ry = by0 + 44 + idx * 88
            draw.rounded_rectangle([cx, ry, cx + cw, ry + 74], radius=8, fill=BG_LIGHT, outline=BORDER, width=1)
            draw.text((cx + 18, ry + 14), fname, font=get_font("mono", 16), fill=INK)
            draw.text((cx + 18, ry + 42), f"{lang}   ·   {meta}   ·   Heading-aware chunking", font=get_font("sans", 15), fill=INK_2)
            draw.rounded_rectangle([cx + cw - 128, ry + 20, cx + cw - 16, ry + 54], radius=6, fill=SUCCESS_SOFT)
            draw.text((cx + cw - 110, ry + 28), st, font=get_font("mono", 14), fill=SUCCESS)

    elif ch_id == "04-search":
        # Hybrid Search + Side-by-side Preview
        draw.rounded_rectangle([cx, by0, cx + cw, by0 + 50], radius=8, fill=SURFACE, outline=PRIMARY, width=2)
        draw.text((cx + 18, by0 + 14), "Search: crop loan subvention OR interest rebate    [Collection: All Readable] [Lang: All]", font=get_font("sans", 17), fill=INK)
        left_w = int(cw * 0.52)
        ry = by0 + 68
        for idx, (title, score, snip) in enumerate([
            ("NABARD Circular 2026 · p.4", "RRF 0.94", "3.0% prompt repayment subvention for KCC accounts..."),
            ("HDCCB Loan Policy v3 · p.11", "RRF 0.89", "Effective rate 4.0% p.a. on timely principal settlement..."),
            ("Branch Teller Handbook · p.19", "RRF 0.81", "Verify land record RTC and Aadhaar e-KYC before disbursal..."),
        ]):
            cyi = ry + idx * 116
            draw.rounded_rectangle([cx, cyi, cx + left_w, cyi + 102], radius=8, fill=PRIMARY_SOFT if idx == 0 else BG_LIGHT, outline=PRIMARY if idx == 0 else BORDER, width=2 if idx == 0 else 1)
            draw.text((cx + 14, cyi + 12), title, font=get_font("sans_b", 17), fill=PRIMARY)
            draw.text((cx + left_w - 92, cyi + 14), score, font=get_font("mono", 14), fill=INK_2)
            draw.text((cx + 14, cyi + 44), snip, font=get_font("sans", 15), fill=INK)

        px = cx + left_w + 18
        pw = cw - left_w - 18
        draw.rounded_rectangle([px, ry, px + pw, ry + 334], radius=8, fill=SURFACE, outline=BORDER, width=1)
        draw.text((px + 16, ry + 14), "DOCUMENT PREVIEW · PAGE 4", font=get_font("mono", 14), fill=INK_2)
        draw.line([px, ry + 42, px + pw, ry + 42], fill=BORDER, width=1)
        draw.rounded_rectangle([px + 14, ry + 62, px + pw - 14, ry + 180], radius=6, fill=WARN_SOFT)
        draw.text((px + 24, ry + 76), "Section 3.2 · Interest Subvention", font=get_font("sans_b", 16), fill=INK)
        draw.text((px + 24, ry + 106), "Short-term crop loans up to Rs. 3,00,000", font=get_font("sans", 15), fill=INK)
        draw.text((px + 24, ry + 132), "carry 7.0% p.a. with 3.0% prompt rebate.", font=get_font("sans", 15), fill=INK)
        draw.text((px + 16, ry + 206), "Version: v2.0 (Latest) · OCR Verified", font=get_font("mono", 14), fill=SUCCESS)

    elif ch_id == "06-access-audit":
        # Permission Matrix + SHA-256 ChainCheck
        draw.text((cx, by0), "Collection Permission Matrix (Enforced Pre-Retrieval)", font=get_font("sans_b", 20), fill=INK)
        headers = ["Collection", "Branch Clerks", "Credit Officers", "Board / Admin"]
        cols = [cx, cx + 310, cx + 490, cx + 690]
        draw.rounded_rectangle([cx, by0 + 36, cx + cw, by0 + 74], radius=6, fill=BG_SUBTLE)
        for htxt, hx in zip(headers, cols):
            draw.text((hx + 12, by0 + 46), htxt, font=get_font("sans_b", 15), fill=INK_2)
        mat = [
            ("Crop Loan Circulars", "ALLOW", "ALLOW", "ALLOW"),
            ("KYC & Branch SOPs", "ALLOW", "ALLOW", "ALLOW"),
            ("Board Minutes (Restricted)", "DENY", "DENY", "ALLOW"),
        ]
        for r_i, row in enumerate(mat):
            ry = by0 + 82 + r_i * 56
            draw.rounded_rectangle([cx, ry, cx + cw, ry + 48], radius=6, fill=SURFACE, outline=BORDER, width=1)
            draw.text((cols[0] + 12, ry + 14), row[0], font=get_font("sans_b", 16), fill=INK)
            for c_i in range(1, 4):
                val = row[c_i]
                pill_bg = SUCCESS_SOFT if val == "ALLOW" else (252, 232, 230)
                pill_fg = SUCCESS if val == "ALLOW" else (180, 35, 24)
                draw.rounded_rectangle([cols[c_i] + 12, ry + 10, cols[c_i] + 104, ry + 38], radius=6, fill=pill_bg)
                draw.text((cols[c_i] + 28, ry + 16), val, font=get_font("mono", 14), fill=pill_fg)

        ay = by0 + 272
        draw.rounded_rectangle([cx, ay, cx + cw, ay + 150], radius=10, fill=SUCCESS_SOFT, outline=SUCCESS, width=2)
        draw.text((cx + 20, ay + 18), "SHA-256 AUDIT CHAIN VERIFIED  ·  100% INTACT", font=get_font("mono", 16), fill=SUCCESS)
        draw.text((cx + 20, ay + 54), "Head Hash: 9f4c2a8e1b7d...04c9a1  ·  0 Broken Links  ·  Append-Only", font=get_font("mono", 15), fill=INK)
        draw.text((cx + 20, ay + 88), "Every search, answer, upload, login, and permission change is cryptographically chained.", font=get_font("sans", 17), fill=INK_2)

    elif ch_id == "07-fleet-console":
        # Fleet Console Overview + Telemetry Allowlist
        kpis = [("Total Boxes", "6"), ("Healthy", "5"), ("Air-Gapped", "2"), ("Content Seen", "0 bytes")]
        kw = (cw - 36) // 4
        for idx, (lbl, val) in enumerate(kpis):
            kx = cx + idx * (kw + 12)
            draw.rounded_rectangle([kx, by0, kx + kw, by0 + 96], radius=8, fill=BG_LIGHT, outline=BORDER, width=1)
            draw.text((kx + 16, by0 + 14), lbl.upper(), font=get_font("mono", 13), fill=INK_2)
            draw.text((kx + 16, by0 + 42), val, font=get_font("sans_b", 28), fill=PRIMARY if idx < 3 else SUCCESS)

        ty = by0 + 116
        draw.text((cx, ty), "Strict Telemetry Allowlist (Every Heartbeat Inspectable)", font=get_font("sans_b", 19), fill=INK)
        draw.rounded_rectangle([cx, ty + 36, cx + cw, ty + 295], radius=10, fill=BG_DARK)
        json_lines = [
            '{',
            '  "schema_version": 1,   "box_serial": "GUDU-HDCCB-01",',
            '  "software_version": "1.6.2",  "uptime_seconds": 1482900,',
            '  "cpu_pct": 22.4,  "memory_pct": 48.1,  "disk_pct": 37.5,',
            '  "documents_count": 142,  "questions_today": 89,  "error_counts": {}',
            '  // REJECTED WITH HTTP 400: prompts, answers, filenames, user emails',
            '}'
        ]
        for idx, ln in enumerate(json_lines):
            col = (130, 210, 155) if "//" in ln else (232, 236, 244)
            draw.text((cx + 20, ty + 52 + idx * 32), ln, font=get_font("mono", 16), fill=col)

    elif ch_id == "08-updates":
        # Signed Release + USB BundleVerify
        draw.text((cx, by0), "Ed25519 Signed Releases & Offline USB Verification", font=get_font("sans_b", 20), fill=INK)
        rels = [
            ("v1.6.3", "Canary Ring · Approved", "Ed25519 Verified · key-2026-01", SUCCESS),
            ("v1.6.2", "Production Ring · Active", "Ed25519 Verified · key-2026-01", PRIMARY),
            ("v1.6.1", "Archived · Rollback Ready", "Ed25519 Verified · key-2025-02", INK_2),
        ]
        for idx, (ver, ring, sig, col) in enumerate(rels):
            ry = by0 + 42 + idx * 78
            draw.rounded_rectangle([cx, ry, cx + cw, ry + 66], radius=8, fill=BG_LIGHT, outline=BORDER, width=1)
            draw.text((cx + 18, ry + 18), ver, font=get_font("mono", 20), fill=col)
            draw.text((cx + 130, ry + 12), ring, font=get_font("sans_b", 17), fill=INK)
            draw.text((cx + 130, ry + 38), sig, font=get_font("mono", 14), fill=INK_2)

        ly = by0 + 292
        draw.rounded_rectangle([cx, ly, cx + cw, ly + 130], radius=10, fill=PRIMARY_SOFT, outline=PRIMARY, width=2)
        draw.text((cx + 20, ly + 18), "OFFLINE USB LICENCE & ZERO LOCK-OUT GUARANTEE", font=get_font("mono", 15), fill=PRIMARY)
        draw.text((cx + 20, ly + 52), "Tampered manifests fail Ed25519 verification before touching disk.", font=get_font("sans_b", 18), fill=INK)
        draw.text((cx + 20, ly + 82), "An expired licence shows a calm notice — your documents stay 100% readable.", font=get_font("sans", 17), fill=INK_2)


def render_frame(ch: dict, local_t: float, ch_dur: float) -> Image.Image:
    layout = ch["layout"]
    if layout == "outro":
        img = Image.new("RGB", (W, H), BG_DARK)
        draw = ImageDraw.Draw(img)
        # Two soft dark circles
        draw.ellipse([W - 520, -240, W + 260, 540], fill=BG_DARK_CIRCLE)
        draw.ellipse([-260, H - 520, 520, H + 260], fill=BG_DARK_CIRCLE)

        # Centered logo + Gudu
        draw_nest_tile(draw, W // 2 - 140, 145, 76, inverted=True)
        draw.text((W // 2 - 44, 152), "Gudu", font=get_font("sans_b", 60), fill=SURFACE)

        # Tagline
        f_tag = get_font("serif_b", 52)
        t1, t2 = "Your documents.", "Your building. Your AI."
        draw.text((W // 2 - draw.textlength(t1, font=f_tag) / 2, 275), t1, font=f_tag, fill=SURFACE)
        draw.text((W // 2 - draw.textlength(t2, font=f_tag) / 2, 345), t2, font=f_tag, fill=SURFACE)

        # Sector subline
        f_sub = get_font("sans", 26)
        sub = ch["subline"]
        draw.text((W // 2 - draw.textlength(sub, font=f_sub) / 2, 445), sub, font=f_sub, fill=(186, 192, 206))

        # White WhatsApp pill (980 x 78)
        pw, ph = 980, 78
        px, py = (W - pw) // 2, 545
        draw.rounded_rectangle([px, py, px + pw, py + ph], radius=39, fill=SURFACE)
        f_cta = get_font("sans_b", 30)
        cta = ch["cta"]
        draw.text((W // 2 - draw.textlength(cta, font=f_cta) / 2, py + 21), cta, font=f_cta, fill=PRIMARY)

        # Credit line
        f_cr = get_font("sans_b", 24)
        cr = ch["credit"]
        draw.text((W // 2 - draw.textlength(cr, font=f_cr) / 2, 668), cr, font=f_cr, fill=LIGHT_INDIGO)

        draw_badge(draw, dark=True)
        return img

    img = Image.new("RGB", (W, H), BG_LIGHT)
    draw = ImageDraw.Draw(img)

    if layout == "intro":
        # Two soft circles
        draw.ellipse([W - 480, -260, W + 240, 460], fill=PRIMARY_SOFT)
        draw.ellipse([-260, H - 460, 460, H + 260], fill=JUTE_SOFT)

        # Left column x=110
        draw_nest_tile(draw, 110, 96, 60, inverted=False)
        draw.text((186, 102), "Gudu", font=get_font("sans_b", 44), fill=INK)

        # Eyebrow pill
        eyebrow = ch["eyebrow"]
        f_eye = get_font("mono", 18)
        ew = int(draw.textlength(eyebrow, font=f_eye)) + 32
        draw.rounded_rectangle([110, 194, 110 + ew, 232], radius=19, fill=PRIMARY_SOFT)
        draw.text((126, 203), eyebrow, font=f_eye, fill=PRIMARY)

        # Headline 68px Noto Serif bold
        p_head = ease_out_cubic(local_t / 0.45)
        dy_head = int((1.0 - p_head) * 18)
        f_head = get_font("serif_b", 64)
        h_lines = wrap_text(draw, ch["headline"], f_head, 740)
        for i, line in enumerate(h_lines):
            draw.text((110, 260 + dy_head + i * 78), line, font=f_head, fill=INK)

        # Subline 30px
        f_sub = get_font("sans", 27)
        s_lines = wrap_text(draw, ch["subline"], f_sub, 720)
        sy = 260 + len(h_lines) * 78 + 26
        for i, line in enumerate(s_lines):
            draw.text((110, sy + i * 38), line, font=f_sub, fill=INK_2)

        # Outlined chips
        chip_y = sy + len(s_lines) * 38 + 38
        cx = 110
        f_chip = get_font("sans_b", 20)
        for chip in ch["chips"]:
            cw = int(draw.textlength(chip, font=f_chip)) + 32
            if cx + cw > 860:
                cx = 110
                chip_y += 54
            draw.rounded_rectangle([cx, chip_y, cx + cw, chip_y + 42], radius=21, fill=SURFACE, outline=BORDER, width=2)
            draw.text((cx + 16, chip_y + 9), chip, font=f_chip, fill=INK)
            cx += cw + 14

        # Right BrowserFrame (860 x 620)
        bx, by, bw, bh = 970, 180, 860, 620
        draw_browser_content(draw, ch["id"], bx, by, bw, bh, local_t)

        # Callout card pops in at 3.8s
        if local_t >= 3.8:
            p_call = ease_out_cubic((local_t - 3.8) / 0.35)
            cy_off = int((1.0 - p_call) * 20)
            draw.rounded_rectangle([bx - 36, by + bh - 120 + cy_off, bx + 420, by + bh - 8 + cy_off], radius=12, fill=PRIMARY)
            draw.text((bx - 12, by + bh - 98 + cy_off), ch["calloutTitle"], font=get_font("sans_b", 25), fill=SURFACE)
            draw.text((bx - 12, by + bh - 60 + cy_off), ch["calloutSub"], font=get_font("sans", 19), fill=PRIMARY_SOFT)

        draw_badge(draw, dark=False)
        return img

    # Feature chapter (02 to 08)
    draw_nest_tile(draw, 80, 44, 40, inverted=False)
    draw.text((134, 48), "Gudu", font=get_font("sans_b", 28), fill=INK)

    # Counter pill top right
    cnt = ch["counter"]
    f_cnt = get_font("mono", 18)
    draw.rounded_rectangle([W - 80 - 110, 46, W - 80, 82], radius=18, fill=SURFACE, outline=BORDER, width=2)
    draw.text((W - 80 - 90, 54), cnt, font=f_cnt, fill=INK_2)

    # Left column x=80..620
    f_eye = get_font("mono", 16)
    ew = int(draw.textlength(ch["eyebrow"], font=f_eye)) + 26
    draw.rounded_rectangle([80, 140, 80 + ew, 174], radius=17, fill=PRIMARY_SOFT)
    draw.text((93, 148), ch["eyebrow"], font=f_eye, fill=PRIMARY)

    # Headline rises over 0.4s
    p_head = ease_out_cubic(local_t / 0.4)
    dy_head = int((1.0 - p_head) * 14)
    f_head = get_font("serif_b", 46)
    h_lines = wrap_text(draw, ch["headline"], f_head, 540)
    for i, line in enumerate(h_lines):
        draw.text((80, 196 + dy_head + i * 58), line, font=f_head, fill=INK)

    # 3 Bullets appearing sequentially across the chapter
    b_start_y = 196 + len(h_lines) * 58 + 38
    f_bul = get_font("sans", 24)
    for idx, bullet in enumerate(ch["bullets"]):
        t_show = 0.6 + idx * (ch_dur * 0.24)
        if local_t >= t_show:
            p_b = ease_out_cubic((local_t - t_show) / 0.35)
            dx = int((1.0 - p_b) * 12)
            by = b_start_y + idx * 96
            draw.ellipse([80 + dx, by + 4, 108 + dx, by + 32], fill=PRIMARY)
            draw.text((88 + dx, by + 6), "✓", font=get_font("sans_b", 18), fill=SURFACE)
            b_lines = wrap_text(draw, bullet, f_bul, 490)
            for li, bl in enumerate(b_lines[:2]):
                draw.text((124 + dx, by + li * 32), bl, font=f_bul, fill=INK)

    # Highlight card at y=840 (525 x 110) appears with final clause
    t_hl = ch_dur * 0.62
    if local_t >= t_hl:
        p_hl = ease_out_cubic((local_t - t_hl) / 0.35)
        dy_hl = int((1.0 - p_hl) * 14)
        hy = 840 + dy_hl
        draw.rounded_rectangle([80, hy, 80 + 525, hy + 110], radius=10, fill=SURFACE, outline=PRIMARY, width=2)
        draw.rounded_rectangle([82, hy + 2, 90, hy + 108], radius=4, fill=PRIMARY)
        draw.text((108, hy + 20), ch["highlightTitle"], font=get_font("sans_b", 25), fill=PRIMARY)
        draw.text((108, hy + 58), ch["highlightSub"], font=get_font("sans", 18), fill=INK_2)

    # Right BrowserFrame (x=660, y=132 to x=1840, y=940 -> 1180 x 808)
    draw_browser_content(draw, ch["id"], 660, 132, 1180, 808, local_t)

    draw_badge(draw, dark=False)
    return img


def fmt_vtt_time(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"


def main():
    script = json.loads((FILM_DIR / "script.json").read_text())
    chapters = script["chapters"]

    # 1. Measure exact audio durations & build timeline.json
    timeline = []
    cursor = 0.0
    for ch in chapters:
        wav = AUDIO_DIR / f"{ch['id']}.wav"
        if not wav.exists():
            print(f"ERROR: Missing narration WAV {wav}", file=sys.stderr)
            sys.exit(1)
        dur = ffprobe_duration(wav)
        # Add brief breathing tail; outro holds extra 1.5s for fade
        pad = 1.6 if ch["layout"] == "outro" else GAP_SEC
        ch_dur = round(dur + pad, 3)
        timeline.append({
            "id": ch["id"],
            "counter": ch["counter"],
            "eyebrow": ch["eyebrow"],
            "headline": ch["headline"],
            "start": round(cursor, 3),
            "speech_duration": round(dur, 3),
            "duration": ch_dur,
            "end": round(cursor + ch_dur, 3),
            "wav": str(wav),
            "narration": ch["narration"],
        })
        cursor += ch_dur

    total_dur = round(cursor, 3)
    (FILM_DIR / "timeline.json").write_text(json.dumps({
        "fps": FPS,
        "width": W,
        "height": H,
        "total_duration": total_dur,
        "chapters": timeline,
    }, indent=2))
    print(f"Built timeline.json: {len(timeline)} chapters, total duration = {total_dur:.2f}s")

    # 2. Write captions.en.vtt, chapters.vtt, and transcript.md
    cap_lines = ["WEBVTT", ""]
    ch_lines = ["WEBVTT", ""]
    tr_lines = [
        "# Gudu — Product Film Transcript",
        "",
        "> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/  ",
        "> WhatsApp Contact: **+91 8861 241984**  ",
        f"> Voiceover generated with AI (`{script['voice']}`, `{script['language_code']}`) · Total duration: {total_dur:.1f}s",
        "",
    ]
    for item in timeline:
        s_t = fmt_vtt_time(item["start"])
        e_t = fmt_vtt_time(item["start"] + item["speech_duration"])
        cap_lines += [f"{s_t} --> {e_t}", item["narration"], ""]
        label = item["eyebrow"] or "OUTRO"
        ch_lines += [f"{fmt_vtt_time(item['start'])} --> {fmt_vtt_time(item['end'])}", f"{label}: {item['headline'].replace(chr(10), ' ')}", ""]
        tr_lines += [f"## {item['counter'] or 'Outro'} · {item['headline'].replace(chr(10), ' ')} ({item['start']:.1f}s – {item['end']:.1f}s)", "", item["narration"], ""]

    (OUT_DIR / "captions.en.vtt").write_text("\n".join(cap_lines))
    (OUT_DIR / "chapters.vtt").write_text("\n".join(ch_lines))
    (OUT_DIR / "transcript.md").write_text("\n".join(tr_lines))

    # 3. Build continuous mixed audio track (voiceover + ducked music bed at -16.5 LUFS)
    voice_concat = OUT_DIR / "voice_full.wav"
    filter_parts = []
    inputs = []
    for idx, item in enumerate(timeline):
        inputs += ["-i", item["wav"]]
        pad_dur = max(0.0, item["duration"] - item["speech_duration"])
        filter_parts.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,apad=pad_dur={pad_dur:.3f}[v{idx}]")
    v_labels = "".join(f"[v{i}]" for i in range(len(timeline)))
    filter_parts.append(f"{v_labels}concat=n={len(timeline)}:v=0:a=1[voice]")

    music_path = AUDIO_DIR / "music-bed.mp3"
    mixed_audio = OUT_DIR / "mixed_audio.m4a"
    fade_start = max(0.0, total_dur - 1.5)
    if music_path.exists():
        m_idx = len(timeline)
        inputs += ["-stream_loop", "-1", "-i", str(music_path)]
        filter_parts.append(f"[{m_idx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total_dur:.3f},volume=-13dB[bgm]")
        filter_parts.append(f"[voice][bgm]amix=inputs=2:duration=first:dropout_transition=2,afade=t=out:st={fade_start:.3f}:d=1.5,loudnorm=I=-16.5:TP=-1.5:LRA=11[outa]")
    else:
        filter_parts.append(f"[voice]afade=t=out:st={fade_start:.3f}:d=1.5,loudnorm=I=-16.5:TP=-1.5:LRA=11[outa]")

    subprocess.run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[outa]", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
        str(mixed_audio)
    ], check=True)
    print("Mixed master audio ->", mixed_audio)

    # 4. Save poster.webp from Intro at 5.0s (once callout card is visible)
    poster_img = render_frame(chapters[0], 5.0, timeline[0]["duration"])
    poster_img.save(OUT_DIR / "poster.webp", "WEBP", quality=90)
    print("Saved poster.webp")

    # 5. Stream raw 1920x1080 RGB frames at 30fps directly to ffmpeg -> 1080p MP4
    mp4_1080 = OUT_DIR / "gudu-product-film-1080p.mp4"
    meta_args = [
        "-metadata", "title=Gudu — Private AI that never leaves your building",
        "-metadata", "artist=mydesignnexus",
        "-metadata", "comment=Design & developed by mydesignnexus — https://www.mydesignnexus.in/",
    ]
    proc = subprocess.Popen([
        "ffmpeg", "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(mixed_audio),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-profile:v", "high", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-movflags", "+faststart", "-shortest",
        *meta_args,
        str(mp4_1080)
    ], stdin=subprocess.PIPE)

    total_frames = int(round(total_dur * FPS))
    for f_idx in range(total_frames):
        t = f_idx / FPS
        # Find active chapter
        active_idx = len(timeline) - 1
        for i, item in enumerate(timeline):
            if item["start"] <= t < item["end"]:
                active_idx = i
                break
        item = timeline[active_idx]
        ch = chapters[active_idx]
        local_t = max(0.0, t - item["start"])
        frame = render_frame(ch, local_t, item["duration"])
        proc.stdin.write(frame.tobytes())
        if f_idx % 300 == 0:
            print(f"  Rendered frame {f_idx}/{total_frames} ({t:.1f}s / {total_dur:.1f}s)")

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg 1080p encode failed with exit code {rc}")
    print(f"Encoded 1080p MP4 ({mp4_1080.stat().st_size / 1e6:.2f} MB)")

    # 6. Derive 720p MP4 and 1080p WebM from 1080p master
    mp4_720 = OUT_DIR / "gudu-product-film-720p.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-i", str(mp4_1080),
        "-vf", "scale=1280:720",
        "-c:v", "libx264", "-profile:v", "high", "-crf", "21", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-movflags", "+faststart",
        *meta_args, str(mp4_720)
    ], check=True)
    print(f"Encoded 720p MP4 ({mp4_720.stat().st_size / 1e6:.2f} MB)")

    webm_1080 = OUT_DIR / "gudu-product-film-1080p.webm"
    subprocess.run([
        "ffmpeg", "-y", "-i", str(mp4_1080),
        "-c:v", "libvpx-vp9", "-crf", "32", "-b:v", "0", "-deadline", "realtime", "-cpu-used", "6",
        "-c:a", "libopus", "-b:a", "128k",
        *meta_args, str(webm_1080)
    ], check=True)
    print(f"Encoded 1080p WebM ({webm_1080.stat().st_size / 1e6:.2f} MB)")

    # 7. Slice individual chapter clips (02..08) for /guides
    for item in timeline[1:8]:
        clip_path = CLIPS_DIR / f"{item['id']}.mp4"
        subprocess.run([
            "ffmpeg", "-y",
            "-ss", f"{item['start']:.3f}", "-t", f"{item['duration']:.3f}",
            "-i", str(mp4_1080),
            "-c:v", "libx264", "-crf", "21", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
            "-metadata", f"title=Gudu Guide — {item['headline']}",
            "-metadata", "artist=mydesignnexus",
            "-metadata", "comment=Design & developed by mydesignnexus — https://www.mydesignnexus.in/",
            str(clip_path)
        ], check=True)
    print("Sliced 7 individual chapter clips in film/clips/")

if __name__ == "__main__":
    main()

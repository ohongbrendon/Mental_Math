"""Membuat icons/icon-192.png dan icons/icon-512.png (hanya stdlib).

Desain: latar biru tua, empat simbol + − × ÷ berwarna oranye dalam grid 2x2.
"""
import math
import struct
import zlib
from pathlib import Path

BG = (27, 35, 64)
FG = (255, 181, 71)


def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def shapes():
    """Segmen & titik dalam koordinat 0..1."""
    r = 0.09  # setengah panjang simbol
    segs, dots = [], []
    cells = {"plus": (0.33, 0.33), "minus": (0.67, 0.33), "times": (0.33, 0.67), "div": (0.67, 0.67)}
    cx, cy = cells["plus"]
    segs += [(cx - r, cy, cx + r, cy), (cx, cy - r, cx, cy + r)]
    cx, cy = cells["minus"]
    segs += [(cx - r, cy, cx + r, cy)]
    cx, cy = cells["times"]
    d = r * 0.8
    segs += [(cx - d, cy - d, cx + d, cy + d), (cx - d, cy + d, cx + d, cy - d)]
    cx, cy = cells["div"]
    segs += [(cx - r, cy, cx + r, cy)]
    dots += [(cx, cy - 0.06), (cx, cy + 0.06)]
    return segs, dots


def render(size):
    segs, dots = shapes()
    stroke, dot_r = 0.032, 0.03
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            px, py = (x + 0.5) / size, (y + 0.5) / size
            dmin = min(seg_dist(px, py, *s) - stroke for s in segs)
            dmin = min([dmin] + [math.hypot(px - a, py - b) - dot_r for a, b in dots])
            a = max(0.0, min(1.0, 0.5 - dmin * size))  # anti-alias
            row += bytes(round(BG[i] + (FG[i] - BG[i]) * a) for i in range(3))
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "icons"
    out.mkdir(exist_ok=True)
    for s in (192, 512):
        (out / f"icon-{s}.png").write_bytes(render(s))
        print("ditulis", out / f"icon-{s}.png")

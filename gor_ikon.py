#!/usr/bin/env python3
"""Ikoner för Vattenverket: en vattendroppe med ett sandlager, i appens blå.
Kör: python3 gor_ikon.py"""
import os
from PIL import Image, ImageDraw

INK = (43, 106, 143)
DARK = (27, 70, 94)
PAPER = (247, 242, 230)
SAND = (230, 207, 155)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), INK)
    d = ImageDraw.Draw(im)
    m = int(S * 0.20) if maskable else int(S * 0.14)
    w = S - 2 * m
    cx = S // 2
    r = int(w * 0.27)
    cy = m + int(w * 0.62)
    # droppe som mask
    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    md.polygon([(cx, m + int(w * 0.03)), (cx - int(r * 0.78), cy - int(r * 0.55)),
                (cx + int(r * 0.78), cy - int(r * 0.55))], fill=255)
    drop = Image.new("RGB", (S, S), PAPER)
    dd = ImageDraw.Draw(drop)
    # sandlager nere i droppen
    y0 = cy + int(r * 0.18)
    dd.rectangle([0, y0, S, S], fill=SAND)
    dd.rectangle([0, y0 + int(r * 0.30), S, S], fill=(217, 189, 130))
    im.paste(drop, (0, 0), mask)
    if not maskable:
        g = int(S * 0.075)
        d.ellipse([S - m - 2 * g, m, S - m, m + 2 * g], fill=DARK)
    return im.resize((size, size), Image.LANCZOS)


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(512, maskable=True).save(os.path.join(PUB, "icon-maskable-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    print("ikoner klara")


main()

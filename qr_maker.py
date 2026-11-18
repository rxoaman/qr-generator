#!/usr/bin/env python3
"""
Create a customizable QR code with an optional centered logo.

Install dependencies:
    python -m pip install "qrcode[pil]" pillow

Examples:
    python qr_maker.py
    python qr_maker.py --url "https://example.com" --fill "#172554" --bg "#F8FAFC" --logo logo.png
    python qr_maker.py --url "https://example.com" --fill navy --bg ivory --logo logo.png --logo-scale 0.18 --padding 12 --output my_qr.png
"""

import argparse
import re
import sys
from pathlib import Path

import qrcode
from PIL import Image, ImageColor, ImageDraw


def parse_color(value: str):
    """Convert a CSS color name or HEX value into an RGB tuple."""
    try:
        return ImageColor.getrgb(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(
            f"Invalid color '{value}'. Use a color name (e.g. navy) or HEX (e.g. #112233)."
        ) from exc


def make_qr(url, fill, background, output, logo_path=None,
            logo_scale=0.18, padding=12, box_size=16, border=4):
    if not url.strip():
        raise ValueError("The URL cannot be empty.")
    if not 0.08 <= logo_scale <= 0.30:
        raise ValueError("Logo scale must be between 0.08 and 0.30 (8%–30%).")
    if padding < 0:
        raise ValueError("Padding cannot be negative.")

    # High error correction helps the QR remain readable when its center is reserved.
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=box_size,
        border=border,
    )
    qr.add_data(url.strip())
    qr.make(fit=True)

    image = qr.make_image(fill_color=fill, back_color=background).convert("RGB")

    if logo_path:
        logo_file = Path(logo_path).expanduser()
        if not logo_file.is_file():
            raise FileNotFoundError(f"Logo file not found: {logo_file}")

        with Image.open(logo_file) as source:
            logo = source.convert("RGBA")

        # Keep the logo's aspect ratio and fit it within the requested width.
        target_width = max(1, int(image.width * logo_scale))
        target_height = max(1, round(logo.height * target_width / logo.width))
        if target_height > target_width:
            target_height = max(1, int(image.width * logo_scale))
            target_width = max(1, round(logo.width * target_height / logo.height))
        logo.thumbnail((target_width, target_height), Image.Resampling.LANCZOS)

        # Clear a background-colored area behind the logo. This removes QR modules
        # instead of laying the logo over them, creating a deliberate central gap.
        gap_w = logo.width + 2 * padding
        gap_h = logo.height + 2 * padding
        center_x, center_y = image.width // 2, image.height // 2
        left = center_x - gap_w // 2
        top = center_y - gap_h // 2
        right = left + gap_w
        bottom = top + gap_h

        draw = ImageDraw.Draw(image)
        corner_radius = max(0, min(18, padding))
        draw.rounded_rectangle(
            (left, top, right, bottom),
            radius=corner_radius,
            fill=background,
        )

        # Composite transparent logos correctly onto the QR image.
        logo_left = center_x - logo.width // 2
        logo_top = center_y - logo.height // 2
        image_rgba = image.convert("RGBA")
        image_rgba.alpha_composite(logo, (logo_left, logo_top))
        image = image_rgba.convert("RGB")

    output_path = Path(output).expanduser()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    image.save(output_path, format="PNG")
    return output_path


def main():
    parser = argparse.ArgumentParser(
        description="Generate a customizable QR code, optionally with a logo in a reserved center area."
    )
    parser.add_argument("--url", help="Link or text to encode. If omitted, you'll be prompted.")
    parser.add_argument("--fill", default="#000000", help="QR module color: color name or HEX (default: #000000).")
    parser.add_argument("--bg", default="#FFFFFF", help="Background color: color name or HEX (default: #FFFFFF).")
    parser.add_argument("--logo", help="Optional logo image path (PNG recommended; transparency is supported).")
    parser.add_argument("--logo-scale", type=float, default=0.18,
                        help="Logo width as a fraction of the QR image (0.08–0.30; default: 0.18).")
    parser.add_argument("--padding", type=int, default=12,
                        help="Extra blank space around the logo, in pixels (default: 12).")
    parser.add_argument("--box-size", type=int, default=16,
                        help="Pixels per QR module (default: 16).")
    parser.add_argument("--border", type=int, default=4,
                        help="Quiet-zone border width in modules (default: 4).")
    parser.add_argument("--output", default="qr_code.png", help="Output PNG path (default: qr_code.png).")
    args = parser.parse_args()

    url = args.url or input("Enter the link or text for the QR code: ").strip()
    try:
        fill = parse_color(args.fill)
        background = parse_color(args.bg)
        path = make_qr(
            url=url,
            fill=fill,
            background=background,
            output=args.output,
            logo_path=args.logo,
            logo_scale=args.logo_scale,
            padding=args.padding,
            box_size=args.box_size,
            border=args.border,
        )
    except (ValueError, OSError, qrcode.exceptions.DataOverflowError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        raise SystemExit(1)

    print(f"QR code saved to: {path.resolve()}")
    if args.logo:
        print("Tip: test-scan the saved QR code with more than one phone before sharing or printing it.")


if __name__ == "__main__":
    main()

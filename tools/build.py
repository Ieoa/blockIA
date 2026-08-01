#!/usr/bin/env python3
"""Valida, gera as regras e empacota a extensão Sem IA."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import struct
import sys
import tempfile
import zipfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
DOMAIN_RE = re.compile(r"^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,62}(?:/[^\s]*)?$", re.I)


def load_json(path: Path):
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def generate_rules(domains: list[str]) -> list[dict]:
    rules = []
    for index, value in enumerate(domains, 1):
        domain, separator, path = value.partition("/")
        if not DOMAIN_RE.fullmatch(value):
            raise ValueError(f"Domínio inválido: {value}")
        url_filter = f"||{domain}/{path}" if separator else f"||{domain}^"
        rules.append({
            "id": index,
            "priority": 10,
            "action": {"type": "block"},
            "condition": {
                "urlFilter": url_filter,
                "resourceTypes": ["main_frame", "sub_frame", "xmlhttprequest", "websocket"],
            },
        })
    return rules


def png_chunk(kind: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def generate_icon(size: int, path: Path) -> None:
    """Gera um ícone PNG simples sem dependências externas."""
    rows = []
    center = (size - 1) / 2
    radius = size * 0.46
    line_width = max(2, size // 10)
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            inside = (x - center) ** 2 + (y - center) ** 2 <= radius ** 2
            slash = abs((x + y) - (size - 1)) <= line_width
            if not inside:
                rgba = (0, 0, 0, 0)
            elif slash:
                rgba = (255, 255, 255, 255)
            else:
                rgba = (8, 120, 90, 255)
            row.extend(rgba)
        rows.append(bytes(row))
    raw = b"".join(rows)
    png = b"\x89PNG\r\n\x1a\n"
    png += png_chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += png_chunk(b"IDAT", zlib.compress(raw, 9))
    png += png_chunk(b"IEND", b"")
    path.write_bytes(png)


def generate_icons() -> None:
    assets = ROOT / "assets"
    assets.mkdir(exist_ok=True)
    for size in (16, 32, 48, 128):
        generate_icon(size, assets / f"icon-{size}.png")


def firefox_manifest(manifest: dict) -> dict:
    result = json.loads(json.dumps(manifest))
    result["background"] = {"scripts": ["src/shared.js", "src/background.js"]}
    return result


def copy_project(target: Path, browser: str, rules: list[dict]) -> None:
    target.mkdir(parents=True)
    for name in ("src", "assets"):
        shutil.copytree(ROOT / name, target / name)
    (target / "rules").mkdir()
    (target / "rules" / "ai-sites.json").write_text(
        json.dumps(rules, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    manifest = load_json(ROOT / "manifest.json")
    if browser == "firefox":
        manifest = firefox_manifest(manifest)
    (target / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def pack(browser: str, rules: list[dict]) -> Path:
    DIST.mkdir(exist_ok=True)
    output = DIST / f"sem-ia-{browser}.zip"
    with tempfile.TemporaryDirectory() as temp:
        stage = Path(temp) / "extension"
        copy_project(stage, browser, rules)
        with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
            for path in sorted(stage.rglob("*")):
                if path.is_file():
                    archive.write(path, path.relative_to(stage).as_posix())
    return output


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="apenas valida os arquivos")
    args = parser.parse_args()
    domains = load_json(ROOT / "config" / "ai-domains.json")
    rules = generate_rules(domains)
    manifest = load_json(ROOT / "manifest.json")
    if manifest.get("manifest_version") != 3:
        raise ValueError("O manifest precisa usar Manifest V3")
    if args.check:
        print(f"OK: {len(rules)} domínios e manifest válidos")
        return 0
    generate_icons()
    (ROOT / "rules" / "ai-sites.json").write_text(
        json.dumps(rules, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    for browser in ("chromium", "firefox"):
        print(f"Criado: {pack(browser, rules).relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError, json.JSONDecodeError) as error:
        print(f"Erro: {error}", file=sys.stderr)
        raise SystemExit(1)

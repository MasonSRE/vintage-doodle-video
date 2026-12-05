#!/usr/bin/env python3
"""
check_env.py — 1-second environment preflight for vintage-doodle-video Skill.
Verifies Python 3.9+, edge-tts, ffmpeg/ffprobe, and Chrome/Edge/Chromium.
"""
import importlib.util
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import render_doodle_video as rdv


def main():
    ok = True
    print("=== vintage-doodle-video Environment Check ===")
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    if sys.version_info >= (3, 9):
        print(f"[OK] Python {py_ver}")
    else:
        print(f"[FAIL] Python {py_ver} (need 3.9+)")
        ok = False

    if importlib.util.find_spec("edge_tts"):
        print("[OK] edge-tts installed (zero-API-key neural TTS ready)")
    else:
        print("[WARN] edge-tts missing -> install with: pip install edge-tts")
        ok = False

    for tool in ("ffmpeg", "ffprobe"):
        p = shutil.which(tool)
        if p:
            print(f"[OK] {tool}: {p}")
        else:
            print(f"[FAIL] {tool} not found -> macOS: brew install ffmpeg | Windows: winget install Gyan.FFmpeg")
            ok = False

    try:
        browser = rdv.find_browser_binary()
        print(f"[OK] Browser: {browser}")
    except RuntimeError as exc:
        print(f"[FAIL] {exc}")
        ok = False

    if ok:
        print("\nALL CHECKS PASSED! Ready to render.")
    else:
        print("\nSome dependencies need installation (see above).")
        sys.exit(1)


if __name__ == "__main__":
    main()

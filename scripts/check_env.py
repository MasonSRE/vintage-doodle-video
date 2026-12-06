#!/usr/bin/env python3
"""
check_env.py — 1-second environment preflight for vintage-doodle-video Skill.
Verifies Python 3.9+, edge-tts, ffmpeg/ffprobe, and Chrome/Edge/Chromium.
"""
from __future__ import annotations

import importlib.util
import os
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import render_doodle_video as rdv

rdv.ensure_common_paths()


def main():
    ok = True
    print("=== vintage-doodle-video Environment Check ===")
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    if sys.version_info >= (3, 9):
        print(f"[OK] Python {py_ver}")
    else:
        print(f"[FAIL] Python {py_ver} (need 3.9+)")
        ok = False

    cached_py = rdv.cached_venv_python()
    if importlib.util.find_spec("edge_tts"):
        print("[OK] edge-tts installed in current Python")
    elif cached_py and cached_py.exists():
        print(f"[OK] edge-tts cached in isolated venv: {cached_py}")
    else:
        print("[INFO] edge-tts not yet installed (render_doodle_video.py will auto-bootstrap it in ~5s)")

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

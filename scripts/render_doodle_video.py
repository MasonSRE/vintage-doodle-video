#!/usr/bin/env python3
"""
render_doodle_video.py — Zero-Fail All-in-One Open-Source Vintage Hand-Drawn Animation Renderer
Zero Node.js, zero Playwright, zero paid API keys, low-intelligence-model proof!

Usage:
  python3 scripts/render_doodle_video.py --script examples/01_psychology_subjectivity.json --output out.mp4
  python3 scripts/render_doodle_video.py --from-text my_article.md --output out.mp4 --voice yunxi_comic --ratio 16:9
"""
from __future__ import annotations

import argparse
import base64
import concurrent.futures
import hashlib
import http.server
import importlib.util
import json
import math
import os
import platform
import re
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
SKILL_ROOT = SCRIPT_DIR.parent


def ensure_common_paths():
    """Ensure GUI apps (which omit Homebrew/local bins from PATH on macOS) find ffmpeg/ffprobe instantly."""
    extra = []
    if platform.system() == "Darwin":
        extra = ["/opt/homebrew/bin", "/usr/local/bin", str(Path.home() / ".local/bin"), "/opt/local/bin"]
    elif platform.system() == "Linux":
        extra = ["/usr/local/bin", str(Path.home() / ".local/bin"), "/snap/bin"]
    elif platform.system() == "Windows":
        local = os.environ.get("LOCALAPPDATA", "")
        extra = [
            r"C:\ffmpeg\bin",
            r"C:\ProgramData\chocolatey\bin",
            rf"{local}\Microsoft\WinGet\Links",
            str(Path.home() / "scoop/shims"),
        ]
    cur = os.environ.get("PATH", "")
    parts = [p for p in cur.split(os.pathsep) if p]
    for d in reversed(extra):
        if d and Path(d).is_dir() and d not in parts:
            parts.insert(0, d)
    os.environ["PATH"] = os.pathsep.join(parts)


def cached_venv_python() -> Path:
    base = Path.home() / ".cache" / "vintage-doodle-video" / "venv"
    return base / ("Scripts/python.exe" if platform.system() == "Windows" else "bin/python")


def ensure_edge_tts_runtime():
    """
    Zero-turn self-bootstrap: if current Python lacks edge_tts (common inside desktop AI sandboxes),
    transparently re-exec inside a lightweight isolated venv (~/.cache/vintage-doodle-video/venv)
    installed via fast PyPI mirror, avoiding PEP 668 errors and saving agent turns/quota!
    """
    if os.environ.get("VINTAGE_DOODLE_NO_BOOTSTRAP") == "1":
        return
    if importlib.util.find_spec("edge_tts") is not None:
        return
    if "--validate-only" in sys.argv or "-h" in sys.argv or "--help" in sys.argv:
        return

    venv_py = cached_venv_python()
    if not venv_py.exists():
        print("[setup] First run: bootstrapping isolated edge-tts runtime (~5s, zero API key)...", flush=True)
        venv_dir = venv_py.parent.parent
        venv_dir.parent.mkdir(parents=True, exist_ok=True)
        # Prefer Python >=3.9 (Homebrew Python if available, else current sys.executable)
        base_py = sys.executable
        if sys.version_info < (3, 10):
            for cand in ("/opt/homebrew/bin/python3", "/usr/local/bin/python3"):
                if Path(cand).exists():
                    base_py = cand
                    break
        subprocess.run([base_py, "-m", "venv", str(venv_dir)], check=True)

    # Install edge-tts into isolated venv if missing (try fast Tsinghua mirror first, then PyPI)
    chk = subprocess.run([str(venv_py), "-c", "import edge_tts"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if chk.returncode != 0:
        clean_env = dict(os.environ)
        for pk in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "all_proxy"):
            if "127.0.0.1:7890" in clean_env.get(pk, ""):
                clean_env.pop(pk, None)
        installed = False
        for pip_args in (
            [str(venv_py), "-m", "pip", "install", "-q", "--disable-pip-version-check", "-i", "https://pypi.tuna.tsinghua.edu.cn/simple", "edge-tts"],
            [str(venv_py), "-m", "pip", "install", "-q", "--disable-pip-version-check", "edge-tts"],
        ):
            r = subprocess.run(pip_args, env=clean_env)
            if r.returncode == 0:
                installed = True
                break
        if not installed:
            print("[warn] Could not auto-install edge-tts; falling back to offline system TTS.", flush=True)
            return

    if Path(sys.executable).resolve() != venv_py.resolve():
        env = dict(os.environ)
        env["VINTAGE_DOODLE_NO_BOOTSTRAP"] = "1"
        os.execve(str(venv_py), [str(venv_py), str(Path(__file__).resolve()), *sys.argv[1:]], env)


ensure_common_paths()
sys.path.insert(0, str(SCRIPT_DIR))

import audio_synth  # noqa: E402

# =========================================================================
# 1. LOW-INTELLIGENCE-MODEL-PROOF SCHEMA NORMALIZER & BILINGUAL AUTO-REPAIR
# =========================================================================
VALID_SCENES = ["vessels", "balance", "gravity", "radar", "gears", "museum", "domino", "airflow"]
VALID_CHARACTERS = ["boing", "mochi", "professor", "spark"]
VALID_PALETTES = ["vintage_red", "mustard_gold", "teal_night", "parchment"]
VALID_MOODS = ["explain", "sweat", "dizzy", "aha", "focus", "joy", "pour", "sweep"]

SCENE_ALIASES = {
    "vessels": "vessels", "连通器": "vessels", "倒水": "vessels", "烧瓶": "vessels", "容器": "vessels", "水壶": "vessels", "flask": "vessels", "pour": "vessels",
    "balance": "balance", "天平": "balance", "杠杆": "balance", "平衡": "balance", "砝码": "balance", "对比": "balance", "scale": "balance",
    "gravity": "gravity", "引力": "gravity", "轨道": "gravity", "星球": "gravity", "焦虑": "gravity", "混乱": "gravity", "orbit": "gravity",
    "radar": "radar", "雷达": "radar", "聚焦": "radar", "扫描": "radar", "杂音": "radar", "信号": "radar", "focus": "radar",
    "gears": "gears", "齿轮": "gears", "系统": "gears", "流程": "gears", "卡顿": "gears", "效率": "gears", "机器": "gears", "gear": "gears",
    "museum": "museum", "博物馆": "museum", "展板": "museum", "清理": "museum", "扫除": "museum", "扫帚": "museum", "归档": "museum", "plaque": "museum",
    "domino": "domino", "多米诺": "domino", "连锁": "domino", "破局": "domino", "骨牌": "domino", "步骤": "domino", "chain": "domino",
    "airflow": "airflow", "气流": "airflow", "机翼": "airflow", "起飞": "airflow", "伯努利": "airflow", "风洞": "airflow", "飞": "airflow", "wing": "airflow",
}

CHARACTER_ALIASES = {
    "boing": "boing", "阿球": "boing", "球": "boing", "主角": "boing", "帽子": "boing", "boy": "boing",
    "professor": "professor", "博士鸮": "professor", "博士": "professor", "猫头鹰": "professor", "咕咕": "professor", "老师": "professor", "owl": "professor",
    "mochi": "mochi", "团子兔": "mochi", "团子": "mochi", "糯米": "mochi", "兔子": "mochi", "兔": "mochi", "bunny": "mochi", "rabbit": "mochi",
    "spark": "spark", "发条豆": "spark", "发条": "spark", "机灵": "spark", "机器人": "spark", "ai": "spark", "robot": "spark", "bot": "spark",
}

PALETTE_ALIASES = {
    "vintage_red": "vintage_red", "酒红": "vintage_red", "红": "vintage_red", "red": "vintage_red",
    "mustard_gold": "mustard_gold", "芥末黄": "mustard_gold", "黄": "mustard_gold", "金": "mustard_gold", "gold": "mustard_gold", "yellow": "mustard_gold",
    "teal_night": "teal_night", "深青": "teal_night", "青": "teal_night", "蓝": "teal_night", "teal": "teal_night", "blue": "teal_night",
    "parchment": "parchment", "羊皮纸": "parchment", "米白": "parchment", "白": "parchment", "cream": "parchment", "paper": "parchment",
}

MOOD_ALIASES = {
    "explain": "explain", "讲解": "explain", "介绍": "explain", "平静": "explain",
    "sweat": "sweat", "焦虑": "sweat", "紧张": "sweat", "内耗": "sweat", "汗": "sweat", "panic": "sweat",
    "dizzy": "dizzy", "晕": "dizzy", "迷茫": "dizzy", "困惑": "dizzy",
    "aha": "aha", "顿悟": "aha", "灵感": "aha", "灯泡": "aha", "明白": "aha",
    "focus": "focus", "专注": "focus", "认真": "focus", "聚焦": "focus", "分析": "focus",
    "joy": "joy", "开心": "joy", "高兴": "joy", "庆祝": "joy", "起飞": "joy", "happy": "joy",
    "pour": "pour", "倒水": "pour", "倾倒": "pour",
    "sweep": "sweep", "扫": "sweep", "清理": "sweep",
}

DEFAULT_MOOD_FOR_SCENE = {
    "vessels": "pour", "balance": "sweat", "gravity": "sweat", "radar": "focus",
    "gears": "sweat", "museum": "sweep", "domino": "explain", "airflow": "joy",
}

DEFAULT_SFX_FOR_SCENE = {
    "vessels": "pop", "balance": "ding_mid", "gravity": "ding_mid", "radar": "ping",
    "gears": "ding_early", "museum": "sweep", "domino": "ding_mid", "airflow": "ding_start",
}


def _map_enum(raw, alias_map: dict, valid_list: list, fallback: str) -> str:
    if not raw:
        return fallback
    s = str(raw).strip().lower()
    if s in valid_list:
        return s
    for k, v in alias_map.items():
        if k in s:
            return v
    return fallback


def _load_lenient_json(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8").strip()
    # Strip markdown ```json ... ``` fences if a weak LLM accidentally included them!
    raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.IGNORECASE)
    raw = re.sub(r"\s*```$", "", raw)
    # Remove trailing commas before } or ]
    raw = re.sub(r",\s*([}\]])", r"\1", raw)
    return json.loads(raw)


def _auto_extract_callout(voiceover: str, scene: str) -> dict:
    clean = re.sub(r"[，。！？、；：“”\"'（）()【】\[\]]+", " ", voiceover).strip()
    parts = [p for p in clean.split() if p]
    if not parts:
        return {"style": "stack", "lines": ["核心拆解", "一看就懂"]}
    if scene == "museum":
        p1 = parts[0][:5]
        p2 = (parts[1] if len(parts) > 1 else parts[0][5:10])[:5] or "留白聚焦"
        return {"style": "plaque", "lines": [p1, p2]}
    if scene == "airflow":
        p1 = parts[0][:5]
        p2 = (parts[-1] if len(parts) > 1 else "轻松起飞")[:5]
        return {"style": "banner", "lines": [p1, p2]}
    if len(parts) >= 2:
        return {"style": "stack", "lines": [parts[0][:6], parts[-1][:6]]}
    t = parts[0]
    mid = min(5, max(3, len(t) // 2))
    return {"style": "stack", "lines": [t[:mid], t[mid:mid + 6] or "直击核心"]}


def _normalize_callout(raw_co, voiceover: str, scene: str) -> dict:
    if not raw_co:
        return _auto_extract_callout(voiceover, scene)
    if isinstance(raw_co, str):
        s = raw_co.strip()
        if "->" in s or "→" in s or "➔" in s:
            parts = re.split(r"->|→|➔", s, maxsplit=1)
            return {"style": "compare", "left": parts[0].strip()[:6], "right": parts[1].strip()[:6]}
        parts = [p.strip() for p in re.split(r"[，。/|\n·]+", s) if p.strip()]
        style = "plaque" if scene == "museum" else ("banner" if scene == "airflow" else "stack")
        return {"style": style, "lines": [p[:8] for p in parts[:2]] or [s[:8]]}
    if isinstance(raw_co, list):
        style = "plaque" if scene == "museum" else ("banner" if scene == "airflow" else "stack")
        return {"style": style, "lines": [str(x).strip()[:8] for x in raw_co[:2] if str(x).strip()]}
    if isinstance(raw_co, dict):
        style = str(raw_co.get("style", "")).strip().lower()
        if style == "compare" or ("left" in raw_co and "right" in raw_co):
            return {
                "style": "compare",
                "left": str(raw_co.get("left", "旧做法")).strip()[:7],
                "right": str(raw_co.get("right", "新做法")).strip()[:7],
            }
        lines = raw_co.get("lines") or []
        if isinstance(lines, str):
            lines = [p.strip() for p in re.split(r"[，。/|\n]+", lines) if p.strip()]
        lines = [str(x).strip()[:9] for x in lines[:2] if str(x).strip()]
        if not lines:
            return _auto_extract_callout(voiceover, scene)
        if style not in ("stack", "banner", "plaque"):
            style = "plaque" if scene == "museum" else ("banner" if scene == "airflow" else "stack")
        return {"style": style, "lines": lines}
    return _auto_extract_callout(voiceover, scene)


def _split_long_voiceover(vo: str, max_chars: int = 56) -> list[str]:
    vo = vo.strip()
    if len(vo) <= max_chars:
        return [vo]
    sents = re.findall(r"[^。！？!?]+[。！？!?]?", vo)
    chunks, cur = [], ""
    for s in sents:
        s = s.strip()
        if not s:
            continue
        if len(cur) + len(s) <= max_chars or not cur:
            cur += s
        else:
            chunks.append(cur)
            cur = s
    if cur:
        chunks.append(cur)
    return chunks or [vo]


def build_spec_from_text(text_path: Path, title_override: str = "") -> dict:
    """Deterministic fallback: turn any plain article / Markdown file straight into a 4-6 scene storyboard."""
    raw = text_path.read_text(encoding="utf-8")
    lines = [re.sub(r"^[#>*\-\d.\s]+", "", ln).strip() for ln in raw.splitlines()]
    lines = [ln for ln in lines if len(ln) >= 6]
    title = title_override or (lines[0][:20] if lines else text_path.stem)
    body_text = "。".join(lines[1:] if len(lines) > 2 else lines)
    sents = [s.strip() for s in re.split(r"[。！？!?]+", body_text) if len(s.strip()) >= 5]
    if not sents:
        sents = [title]

    # Group into 4-6 punchy ~25-42 char scenes
    grouped, cur = [], ""
    for s in sents:
        if len(cur) + len(s) <= 38:
            cur = f"{cur}，{s}" if cur else s
        else:
            if cur:
                grouped.append(cur + "！")
            cur = s
        if len(grouped) >= 6:
            break
    if cur and len(grouped) < 6:
        grouped.append(cur + "！")

    scene_cycle = ["vessels", "balance", "radar", "gears", "museum", "airflow"]
    char_cycle = ["boing", "mochi", "professor", "spark", "mochi", "boing"]
    pal_cycle = ["vintage_red", "mustard_gold", "parchment", "teal_night", "vintage_red", "mustard_gold"]
    scenes = []
    for i, vo in enumerate(grouped):
        sc = scene_cycle[i % len(scene_cycle)]
        scenes.append({
            "id": f"s{i + 1}",
            "scene": sc,
            "character": char_cycle[i % len(char_cycle)],
            "palette": pal_cycle[i % len(pal_cycle)],
            "mood": DEFAULT_MOOD_FOR_SCENE[sc],
            "voiceover": vo,
        })
    return {"title": title, "scenes": scenes}


def normalize_storyboard(raw_spec: dict, ratio: str = "16:9", voice_override: str = "", fps: int = 24) -> dict:
    """Guarantee valid, balanced, visually diverse storyboard regardless of LLM quality."""
    width, height = (1080, 1920) if ratio == "9:16" else (1920, 1080)
    raw_scenes = raw_spec.get("scenes") or []
    if not raw_scenes:
        raise ValueError("Storyboard JSON has empty 'scenes' list.")

    # Auto-split overly long monologues so pacing stays snappy (< 5s per scene)
    expanded = []
    for item in raw_scenes:
        vo = str(item.get("voiceover") or item.get("text") or item.get("narration") or "").strip()
        if not vo:
            continue
        parts = _split_long_voiceover(vo, max_chars=56)
        for p_idx, part in enumerate(parts):
            clone = dict(item)
            clone["voiceover"] = part
            if p_idx > 0:
                clone.pop("scene", None)
                clone.pop("palette", None)
                clone.pop("callout", None)
            expanded.append(clone)

    if not expanded:
        raise ValueError("No valid voiceover lines found in 'scenes'.")

    normalized_scenes = []
    prev_palette = ""
    prev_scene = ""
    for idx, item in enumerate(expanded):
        default_sc = VALID_SCENES[idx % len(VALID_SCENES)]
        sc = _map_enum(item.get("scene"), SCENE_ALIASES, VALID_SCENES, default_sc)
        if sc == prev_scene and len(expanded) > 1:
            sc = VALID_SCENES[(VALID_SCENES.index(sc) + 1) % len(VALID_SCENES)]

        default_pal = VALID_PALETTES[idx % len(VALID_PALETTES)]
        pal = _map_enum(item.get("palette"), PALETTE_ALIASES, VALID_PALETTES, default_pal)
        if pal == prev_palette:
            pal = VALID_PALETTES[(VALID_PALETTES.index(pal) + 1) % len(VALID_PALETTES)]

        default_char = VALID_CHARACTERS[idx % len(VALID_CHARACTERS)]
        ch = _map_enum(item.get("character"), CHARACTER_ALIASES, VALID_CHARACTERS, default_char)

        default_mood = DEFAULT_MOOD_FOR_SCENE.get(sc, "explain")
        mood = _map_enum(item.get("mood"), MOOD_ALIASES, VALID_MOODS, default_mood)

        mode = str(item.get("mode") or ("orbit" if sc == "gravity" else "")).strip()
        sfx_cue = str(item.get("sfx_cue") or DEFAULT_SFX_FOR_SCENE.get(sc, "pop")).strip()
        callout = _normalize_callout(item.get("callout"), item["voiceover"], sc)

        normalized_scenes.append({
            "id": f"s{idx + 1}",
            "scene": sc,
            "character": ch,
            "palette": pal,
            "mood": mood,
            "mode": mode,
            "sfx_cue": sfx_cue,
            "callout": callout,
            "voiceover": item["voiceover"],
        })
        prev_palette = pal
        prev_scene = sc

    voice_preset = audio_synth.resolve_voice_preset(voice_override or raw_spec.get("voice_preset") or "yunxi_comic")
    return {
        "title": str(raw_spec.get("title") or "复古手绘动画解说").strip(),
        "voice_preset": voice_preset,
        "fps": int(fps or raw_spec.get("fps") or 24),
        "width": width,
        "height": height,
        "scenes": normalized_scenes,
    }


# =========================================================================
# 2. ZERO-DEPENDENCY PURE-PYTHON CHROME CDP RENDERER (STDLIB ONLY!)
# =========================================================================
def find_browser_binary() -> str:
    env_p = os.environ.get("CHROME_PATH") or os.environ.get("BROWSER_PATH")
    if env_p and Path(env_p).exists():
        return env_p

    sys_name = platform.system()
    candidates = []
    if sys_name == "Darwin":
        candidates = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
            "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
        ]
    elif sys_name == "Windows":
        pf = os.environ.get("PROGRAMFILES", r"C:\Program Files")
        pf86 = os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")
        local = os.environ.get("LOCALAPPDATA", "")
        candidates = [
            rf"{pf}\Google\Chrome\Application\chrome.exe",
            rf"{pf86}\Google\Chrome\Application\chrome.exe",
            rf"{local}\Google\Chrome\Application\chrome.exe",
            rf"{pf86}\Microsoft\Edge\Application\msedge.exe",
            rf"{pf}\Microsoft\Edge\Application\msedge.exe",
        ]
    else:
        for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"):
            found = shutil.which(name)
            if found:
                candidates.append(found)

    for c in candidates:
        if Path(c).exists():
            return c
    raise RuntimeError("No Chrome / Edge / Chromium browser found. Set CHROME_PATH or install Chrome/Edge.")


def _find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class MinimalCDPClient:
    """Rock-solid stdlib-only RFC-6455 WebSocket client for Chrome DevTools Protocol."""

    def __init__(self, ws_url: str):
        m = re.match(r"ws://([^:/]+):(\d+)(/.*)", ws_url)
        if not m:
            raise ValueError(f"Unsupported ws_url: {ws_url}")
        host, port, path = m.group(1), int(m.group(2)), m.group(3)
        self.sock = socket.create_connection((host, port), timeout=60)
        self.sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        req = (
            f"GET {path} HTTP/1.1\r\n"
            f"Host: {host}:{port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode("ascii"))
        resp = b""
        while b"\r\n\r\n" not in resp:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError("WebSocket handshake closed unexpectedly")
            resp += chunk
        if b"101 " not in resp.split(b"\r\n", 1)[0]:
            raise RuntimeError(f"WebSocket handshake failed: {resp[:120]!r}")
        self._buf = resp.split(b"\r\n\r\n", 1)[1]
        self._msg_id = 0

    def _read_exact(self, n: int) -> bytes:
        while len(self._buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise RuntimeError("WebSocket connection closed while reading")
            self._buf += chunk
        out = self._buf[:n]
        self._buf = self._buf[n:]
        return out

    def _send_frame(self, payload: bytes, opcode: int = 0x1):
        mask = os.urandom(4)
        length = len(payload)
        header = bytearray([0x80 | opcode])
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        masked = bytes(b ^ mask[i & 3] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def _recv_message(self) -> str:
        fragments = []
        while True:
            b1, b2 = self._read_exact(2)
            fin = (b1 >> 7) & 1
            opcode = b1 & 0x0F
            masked = (b2 >> 7) & 1
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._read_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._read_exact(8))[0]
            mask = self._read_exact(4) if masked else b""
            data = self._read_exact(length)
            if masked:
                data = bytes(b ^ mask[i & 3] for i, b in enumerate(data))
            if opcode == 0x9:  # Ping -> Pong
                self._send_frame(data, opcode=0xA)
                continue
            if opcode == 0x8:  # Close
                raise RuntimeError("WebSocket closed by browser")
            fragments.append(data)
            if fin:
                return b"".join(fragments).decode("utf-8", errors="replace")

    def call(self, method: str, params: dict | None = None) -> dict:
        self._msg_id += 1
        req_id = self._msg_id
        body = json.dumps({"id": req_id, "method": method, "params": params or {}}).encode("utf-8")
        self._send_frame(body, opcode=0x1)
        while True:
            msg = json.loads(self._recv_message())
            if msg.get("id") == req_id:
                if "error" in msg:
                    raise RuntimeError(f"CDP {method} error: {msg['error']}")
                return msg.get("result", {})

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def _start_quiet_http_server(root_dir: Path) -> tuple[http.server.ThreadingHTTPServer, int]:
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root_dir), **kwargs)

        def log_message(self, format, *args):
            pass

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port


# Dedicated localhost HTTP opener that ALWAYS bypasses system/env proxies (Clash/Surge/VPN safe!)
_LOCAL_OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def _render_worker_chunk(
    cdp_port: int,
    stage_url: str,
    width: int,
    height: int,
    frame_indices: list[int],
    fps: int,
    frame_dir: Path,
):
    # Open a dedicated headless tab for this worker
    req = urllib.request.Request(f"http://127.0.0.1:{cdp_port}/json/new?{stage_url}", method="PUT")
    try:
        with _LOCAL_OPENER.open(req, timeout=15) as r:
            tab = json.loads(r.read().decode("utf-8"))
    except Exception:
        with _LOCAL_OPENER.open(f"http://127.0.0.1:{cdp_port}/json/new?{stage_url}", timeout=15) as r:
            tab = json.loads(r.read().decode("utf-8"))

    ws_url = tab["webSocketDebuggerUrl"]
    target_id = tab["id"]
    cdp = MinimalCDPClient(ws_url)
    try:
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": width, "height": height, "deviceScaleFactor": 1, "mobile": False,
        })
        # Wait for fonts + p5 paper caches to finish baking
        for _ in range(150):
            res = cdp.call("Runtime.evaluate", {"expression": "Boolean(window.__doodleReady)", "returnByValue": True})
            if res.get("result", {}).get("value") is True:
                break
            time.sleep(0.05)
        else:
            raise RuntimeError("Stage failed to become ready within 7.5s")

        for fidx in frame_indices:
            t_sec = fidx / float(fps)
            cdp.call("Runtime.evaluate", {
                "expression": f"window.__renderAtTime({t_sec:.5f}); true;",
                "returnByValue": True,
            })
            shot = cdp.call("Page.captureScreenshot", {"format": "jpeg", "quality": 95})
            img_bytes = base64.b64decode(shot["data"])
            (frame_dir / f"f_{fidx:06d}.jpg").write_bytes(img_bytes)
    finally:
        cdp.close()
        try:
            _LOCAL_OPENER.open(f"http://127.0.0.1:{cdp_port}/json/close/{target_id}", timeout=5)
        except Exception:
            pass


def render_via_cdp(work_dir: Path, audio_wav: Path, output_mp4: Path, storyboard: dict, workers: int = 4):
    width = storyboard["width"]
    height = storyboard["height"]
    fps = storyboard["fps"]
    duration = storyboard["duration"]
    total_frames = int(math.ceil(duration * fps))

    browser = find_browser_binary()
    srv, http_port = _start_quiet_http_server(work_dir)
    cdp_port = _find_free_port()
    profile_dir = work_dir / "_chrome_profile"
    profile_dir.mkdir(parents=True, exist_ok=True)
    frame_dir = work_dir / "_frames"
    frame_dir.mkdir(parents=True, exist_ok=True)
    chrome_log = work_dir / "_chrome.log"

    stage_url = f"http://127.0.0.1:{http_port}/stage.html"
    chrome_cmd = [
        browser,
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--hide-scrollbars",
        "--no-proxy-server",
        "--disable-background-timer-throttling",
        "--disable-renderer-backgrounding",
        f"--window-size={width},{height}",
        "--remote-debugging-address=127.0.0.1",
        f"--remote-debugging-port={cdp_port}",
        f"--user-data-dir={profile_dir}",
        "about:blank",
    ]
    chrome_env = dict(os.environ)
    chrome_env.setdefault("USER", Path.home().name)
    chrome_env.setdefault("TMPDIR", tempfile.gettempdir())
    log_fh = open(chrome_log, "wb")
    proc = subprocess.Popen(chrome_cmd, stdout=subprocess.DEVNULL, stderr=log_fh, env=chrome_env)
    try:
        # Wait for CDP HTTP endpoint
        for _ in range(100):
            if proc.poll() is not None:
                log_fh.close()
                err_txt = chrome_log.read_text(encoding="utf-8", errors="replace")[-600:]
                raise RuntimeError(f"Headless Chrome exited early (code {proc.returncode}): {err_txt}")
            try:
                with _LOCAL_OPENER.open(f"http://127.0.0.1:{cdp_port}/json/version", timeout=1) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.1)
        else:
            log_fh.close()
            err_txt = chrome_log.read_text(encoding="utf-8", errors="replace")[-600:]
            raise RuntimeError(f"Headless Chrome CDP endpoint did not start: {err_txt}")

        actual_workers = max(1, min(workers, total_frames))
        buckets = [[] for _ in range(actual_workers)]
        for f in range(total_frames):
            buckets[f % actual_workers].append(f)

        t0 = time.time()
        print(f"Rendering {total_frames} frames ({duration:.2f}s @ {fps}fps, {width}x{height}) across {actual_workers} browser tabs...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=actual_workers) as ex:
            futs = [
                ex.submit(_render_worker_chunk, cdp_port, stage_url, width, height, b, fps, frame_dir)
                for b in buckets if b
            ]
            for fut in concurrent.futures.as_completed(futs):
                fut.result()
        cap_s = time.time() - t0
        print(f"Captured {total_frames} frames in {cap_s:.1f}s ({total_frames / max(0.1, cap_s):.1f} fps). Encoding MP4...")

        output_mp4.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([
            "ffmpeg", "-y",
            "-framerate", str(fps),
            "-i", str(frame_dir / "f_%06d.jpg"),
            "-i", str(audio_wav),
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-preset", "medium",
            "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
            "-shortest", "-movflags", "+faststart",
            str(output_mp4),
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        try:
            log_fh.close()
        except Exception:
            pass
        srv.shutdown()


def verify_and_export_previews(output_mp4: Path, storyboard: dict, save_previews: bool = True) -> dict:
    probe = subprocess.run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration,size",
        "-of", "json", str(output_mp4),
    ], capture_output=True, text=True, check=True)
    meta = json.loads(probe.stdout).get("format", {})
    dur = float(meta.get("duration", 0.0))
    size_mb = round(int(meta.get("size", 0)) / (1024 * 1024), 2)

    vd = subprocess.run(
        ["ffmpeg", "-i", str(output_mp4), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    max_vol, mean_vol = "", ""
    for ln in vd.stderr.splitlines():
        if "max_volume:" in ln:
            max_vol = ln.split("max_volume:", 1)[1].strip()
        elif "mean_volume:" in ln:
            mean_vol = ln.split("mean_volume:", 1)[1].strip()

    previews = []
    if save_previews and dur > 0.5:
        pdir = output_mp4.parent / f"{output_mp4.stem}_previews"
        pdir.mkdir(parents=True, exist_ok=True)
        scenes = storyboard.get("scenes", [])
        picks = [0, len(scenes) // 2, len(scenes) - 1] if len(scenes) >= 3 else list(range(len(scenes)))
        for k, sidx in enumerate(dict.fromkeys(picks)):
            sc = scenes[sidx]
            ts = sc["start"] + (sc["end"] - sc["start"]) * 0.58
            p_path = pdir / f"preview_{k + 1}_{sc['scene']}_{sc['character']}.jpg"
            subprocess.run([
                "ffmpeg", "-y", "-ss", f"{ts:.2f}", "-i", str(output_mp4),
                "-frames:v", "1", "-q:v", "2", str(p_path),
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            previews.append(str(p_path))

    return {
        "output": str(output_mp4.resolve()),
        "duration_s": round(dur, 2),
        "size_mb": size_mb,
        "resolution": f"{storyboard['width']}x{storyboard['height']}",
        "fps": storyboard["fps"],
        "scenes": len(storyboard["scenes"]),
        "voice_preset": storyboard["voicePreset"],
        "audio_mean_volume": mean_vol,
        "audio_max_volume": max_vol,
        "previews": previews,
    }


def main():
    ensure_common_paths()
    ensure_edge_tts_runtime()
    ap = argparse.ArgumentParser(description="Render a vintage hand-drawn p5.js animated explainer video.")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--script", type=Path, help="Path to storyboard JSON file.")
    src.add_argument("--from-text", type=Path, help="Auto-convert plain text / Markdown article to storyboard.")
    ap.add_argument("--output", "-o", type=Path, default=Path("doodle_output.mp4"), help="Output MP4 path.")
    ap.add_argument("--ratio", choices=["16:9", "9:16"], default="16:9", help="Video aspect ratio (default: 16:9).")
    ap.add_argument("--voice", default="", help="Override voice preset: yunxi_comic | xiaoxiao_story | xiaoyi_anime | yunjian_passion")
    ap.add_argument("--title", default="", help="Optional title override (used with --from-text or 9:16 header).")
    ap.add_argument("--fps", type=int, default=24, help="Frame rate (default: 24).")
    ap.add_argument("--workers", type=int, default=4, help="Parallel headless Chrome tabs (default: 4).")
    ap.add_argument("--no-bgm", action="store_true", help="Disable background music.")
    ap.add_argument("--no-sfx", action="store_true", help="Disable comic sound effects.")
    ap.add_argument("--no-previews", action="store_true", help="Skip exporting QA preview JPGs.")
    ap.add_argument("--validate-only", action="store_true", help="Validate & print normalized JSON without rendering.")
    args = ap.parse_args()

    t_start = time.time()
    if args.script:
        raw_spec = _load_lenient_json(args.script)
    else:
        raw_spec = build_spec_from_text(args.from_text, title_override=args.title)
    if args.title:
        raw_spec["title"] = args.title

    spec = normalize_storyboard(raw_spec, ratio=args.ratio, voice_override=args.voice, fps=args.fps)

    if args.validate_only:
        print(json.dumps(spec, ensure_ascii=False, indent=2))
        return

    with tempfile.TemporaryDirectory(prefix="vintage_doodle_") as tmp:
        work_dir = Path(tmp)
        # Symlink or copy bundled static assets into isolated temp render root
        shutil.copytree(SKILL_ROOT / "assets", work_dir / "assets")
        shutil.copy2(SKILL_ROOT / "assets/template/stage.html", work_dir / "stage.html")

        print(f"Synthesizing zero-buzz narration ({spec['voice_preset']}) + BGM + SFX for {len(spec['scenes'])} scenes...")
        audio_wav, storyboard = audio_synth.build_audio_and_timeline(
            spec, work_dir, enable_bgm=not args.no_bgm, enable_sfx=not args.no_sfx
        )
        (work_dir / "storyboard.js").write_text(
            "window.STORYBOARD = " + json.dumps(storyboard, ensure_ascii=False) + ";\n",
            encoding="utf-8",
        )

        render_via_cdp(work_dir, audio_wav, args.output, storyboard, workers=args.workers)

    report = verify_and_export_previews(args.output, storyboard, save_previews=not args.no_previews)
    report["elapsed_s"] = round(time.time() - t_start, 1)
    print("\n=== RENDER COMPLETE ===")
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

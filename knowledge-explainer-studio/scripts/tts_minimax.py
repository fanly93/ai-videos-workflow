#!/usr/bin/env python3
"""
MiniMax T2A v2 sentence-by-sentence TTS + exact silence stitching + studio voice EQ
+ Remotion 60fps timeline.json generator.

Usage:
  python3 scripts/tts_minimax.py --project projects/<slug>
  python3 scripts/tts_minimax.py --project projects/<slug> --sample 2
  python3 scripts/tts_minimax.py --project projects/<slug> --dry-run
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_dotenv(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


def apply_pronunciations(text: str, rules: list[dict]) -> str:
    out = text
    for r in rules:
        src = r.get("match")
        dst = r.get("replace")
        if src and dst is not None:
            out = re.sub(re.escape(src), dst, out, flags=re.IGNORECASE if r.get("ignoreCase") else 0)
    return out


def ffprobe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(res.stdout.strip())


def call_minimax_tts(
    text: str,
    api_key: str,
    api_url: str,
    group_id: str,
    model: str,
    voice_id: str,
    speed: float,
    out_mp3: Path,
) -> None:
    url = api_url
    if group_id and "GroupId=" not in url:
        sep = "&" if "?" in url else "?"
        url = f"{url}{sep}GroupId={group_id}"

    payload = {
        "model": model,
        "text": text,
        "stream": False,
        "voice_setting": {
            "voice_id": voice_id,
            "speed": speed,
            "vol": 1.0,
            "pitch": 0,
        },
        "audio_setting": {
            "sample_rate": 32000,
            "bitrate": 128000,
            "format": "mp3",
            "channel": 1,
        },
        "output_format": "hex",
    }

    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    last_err: Exception | None = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            base_resp = body.get("base_resp") or {}
            status_code = base_resp.get("status_code", 0)
            if status_code not in (0, None):
                raise RuntimeError(
                    f"MiniMax API error {status_code}: {base_resp.get('status_msg', body)}"
                )
            audio_hex = (body.get("data") or {}).get("audio")
            if not audio_hex:
                raise RuntimeError(f"MiniMax returned no audio data: {body}")
            out_mp3.write_bytes(bytes.fromhex(audio_hex))
            return
        except (urllib.error.URLError, RuntimeError, TimeoutError) as exc:
            last_err = exc
            if attempt < 2:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"MiniMax TTS failed after 3 attempts: {last_err}")


def normalize_segment_to_wav(src_mp3: Path, dst_wav: Path) -> None:
    # Trim leading/trailing dead silence gently while keeping natural breath onset
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            str(src_mp3),
            "-af",
            "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-48dB,areverse",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(dst_wav),
        ],
        check=True,
    )


def make_silence_wav(duration_sec: float, dst_wav: Path) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=48000:cl=stereo",
            "-t",
            f"{duration_sec:.4f}",
            "-c:a",
            "pcm_s16le",
            str(dst_wav),
        ],
        check=True,
    )


def apply_studio_voice_post(pre_wav: Path, out_wav: Path, bgm_path: Path | None = None) -> None:
    # Studio vocal warmth & clarity chain (highpass + chest warmth + de-box + presence + comp + loudnorm)
    voice_chain = (
        "highpass=f=70,"
        "equalizer=f=140:t=o:w=1:g=3.0,"
        "equalizer=f=420:t=o:w=1:g=-2.0,"
        "equalizer=f=3200:t=o:w=1:g=2.5,"
        "acompressor=threshold=-22dB:ratio=3.2:attack=5:release=90:makeup=2,"
        "loudnorm=I=-14:TP=-1.5:LRA=9"
    )
    if bgm_path and bgm_path.exists():
        dur = ffprobe_duration(pre_wav)
        fade_start = max(0.0, dur - 2.0)
        fc = (
            f"[0:a]{voice_chain}[v];"
            f"[1:a]aloop=loop=-1:size=2e+09,atrim=0:{dur:.3f},volume=-24dB,"
            f"afade=t=in:st=0:d=0.6,afade=t=out:st={fade_start:.3f}:d=1.8[b];"
            f"[v][b]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[out]"
        )
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-i",
                str(pre_wav),
                "-i",
                str(bgm_path),
                "-filter_complex",
                fc,
                "-map",
                "[out]",
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(out_wav),
            ],
            check=True,
        )
    else:
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-i",
                str(pre_wav),
                "-af",
                voice_chain,
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(out_wav),
            ],
            check=True,
        )


def format_mmss(sec: float) -> str:
    total = int(round(sec))
    return f"{total // 60:02d}:{total % 60:02d}"


def main() -> None:
    load_dotenv(ROOT / ".env")

    ap = argparse.ArgumentParser(description="Synthesize MiniMax TTS and build 60fps timeline.json")
    ap.add_argument("--project", required=True, help="Path to project directory (e.g. projects/what-is-mcp)")
    ap.add_argument("--sample", type=int, default=0, help="Only synthesize first N lines for voice audition")
    ap.add_argument("--bgm", default="", help="Optional path to BGM audio file")
    ap.add_argument("--dry-run", action="store_true", help="Print resolved spoken text without calling API")
    args = ap.parse_args()

    proj = Path(args.project).resolve()
    script_path = proj / "script.json"
    if not script_path.exists():
        sys.exit(f"Missing {script_path}")

    script = json.loads(script_path.read_text(encoding="utf-8"))
    pron_path = proj / "pronunciations.json"
    pron_rules = []
    if pron_path.exists():
        pron_rules = json.loads(pron_path.read_text(encoding="utf-8")).get("rules", [])

    api_key = os.environ.get("MINIMAX_API_KEY", "").strip()
    api_url = os.environ.get("MINIMAX_API_URL", "https://api.minimaxi.com/v1/t2a_v2").strip()
    group_id = os.environ.get("MINIMAX_GROUP_ID", "").strip()
    model = os.environ.get("MINIMAX_MODEL", "speech-2.6-hd").strip()
    voice_id = os.environ.get("MINIMAX_VOICE_ID", "male-qn-jingying").strip()
    speed = float(os.environ.get("MINIMAX_SPEED", "1.05"))

    lines = script["lines"]
    if args.sample > 0:
        lines = lines[: args.sample]

    if args.dry_run:
        print(f"[DRY RUN] model={model} voice={voice_id} speed={speed} lines={len(lines)}")
        for line in lines:
            spoken = apply_pronunciations(line.get("spokenText") or line["text"], pron_rules)
            print(f"  {line['id']} ({line['chapterId']}): {line['text']}  -->  {spoken}")
        return

    if not api_key:
        sys.exit(
            "ERROR: MINIMAX_API_KEY is not set. Copy .env.example to .env and fill MINIMAX_API_KEY first."
        )

    seg_dir = proj / "audio" / "segments"
    build_dir = proj / "build"
    seg_dir.mkdir(parents=True, exist_ok=True)
    build_dir.mkdir(parents=True, exist_ok=True)

    fps = int(script.get("fps", 60))
    lead_sec = float(script.get("leadInSec", 0.35))
    tail_sec = float(script.get("tailOutSec", 1.2))

    concat_parts: list[Path] = []
    lead_wav = build_dir / "sil_lead.wav"
    make_silence_wav(lead_sec, lead_wav)
    concat_parts.append(lead_wav)

    cursor = lead_sec
    timeline_lines = []

    for idx, line in enumerate(lines):
        display_text = line["text"]
        raw_spoken = line.get("spokenText") or display_text
        spoken = apply_pronunciations(raw_spoken, pron_rules)
        cache_key = hashlib.sha256(
            f"{model}|{voice_id}|{speed}|{spoken}".encode("utf-8")
        ).hexdigest()[:12]
        mp3_path = seg_dir / f"{line['id']}_{cache_key}.mp3"
        wav_path = seg_dir / f"{line['id']}_{cache_key}.wav"

        if not mp3_path.exists():
            print(f"  [TTS] {idx+1}/{len(lines)} {line['id']}: {display_text}")
            call_minimax_tts(
                text=spoken,
                api_key=api_key,
                api_url=api_url,
                group_id=group_id,
                model=model,
                voice_id=voice_id,
                speed=speed,
                out_mp3=mp3_path,
            )
        else:
            print(f"  [CACHE] {idx+1}/{len(lines)} {line['id']}: {display_text}")

        if not wav_path.exists():
            normalize_segment_to_wav(mp3_path, wav_path)

        dur = ffprobe_duration(wav_path)
        start_sec = cursor
        end_sec = cursor + dur
        concat_parts.append(wav_path)

        # Determine pause after this line
        next_line = lines[idx + 1] if idx + 1 < len(lines) else None
        default_pause = 1150 if (next_line and next_line["chapterId"] != line["chapterId"]) else 340
        pause_ms = int(line.get("pauseAfterMs", default_pause))
        if next_line is not None and pause_ms > 0:
            sil_path = build_dir / f"sil_{line['id']}_{pause_ms}ms.wav"
            make_silence_wav(pause_ms / 1000.0, sil_path)
            concat_parts.append(sil_path)
            cursor = end_sec + pause_ms / 1000.0
        else:
            cursor = end_sec

        timeline_lines.append(
            {
                "id": line["id"],
                "chapterId": line["chapterId"],
                "text": display_text,
                "spokenText": spoken,
                "startSec": round(start_sec, 4),
                "endSec": round(end_sec, 4),
                "startFrame": int(round(start_sec * fps)),
                "endFrame": int(round(end_sec * fps)),
                "durationSec": round(dur, 4),
                "pauseAfterMs": pause_ms,
                "sceneKey": line.get("sceneKey"),
                "mascotMood": line.get("mascotMood", "happy"),
            }
        )

    tail_wav = build_dir / "sil_tail.wav"
    make_silence_wav(tail_sec, tail_wav)
    concat_parts.append(tail_wav)
    total_sec = cursor + tail_sec

    concat_list = build_dir / "concat.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in concat_parts) + "\n",
        encoding="utf-8",
    )

    pre_wav = build_dir / "narration.pre.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c:a",
            "pcm_s16le",
            str(pre_wav),
        ],
        check=True,
    )

    final_wav = build_dir / ("sample_audition.wav" if args.sample > 0 else "narration.wav")
    bgm_file = Path(args.bgm).resolve() if args.bgm else None
    apply_studio_voice_post(pre_wav, final_wav, bgm_path=bgm_file)

    actual_dur = ffprobe_duration(final_wav)
    total_frames = int(round(actual_dur * fps))

    if args.sample > 0:
        print(f"\n✓ 试听样片已生成: {final_wav} ({actual_dur:.2f}s)")
        return

    # Copy to Remotion studio/public/projects/<slug>/narration.wav
    slug = script["slug"]
    pub_audio = ROOT / "studio" / "public" / "projects" / slug / "narration.wav"
    pub_audio.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(final_wav, pub_audio)

    # Compute chapter frame ranges
    chapter_defs = []
    chapters_meta = script["chapters"]
    for i, ch in enumerate(chapters_meta):
        ch_lines = [l for l in timeline_lines if l["chapterId"] == ch["id"]]
        if not ch_lines:
            continue
        ch_start = 0 if i == 0 else ch_lines[0]["startFrame"] - int(0.25 * fps)
        ch_start = max(0, ch_start)
        chapter_defs.append(
            {
                "id": ch["id"],
                "label": ch["label"],
                "startFrame": ch_start,
                "endFrame": total_frames,
                "paperTone": ch.get("paperTone", i),
            }
        )
    for i in range(len(chapter_defs) - 1):
        chapter_defs[i]["endFrame"] = chapter_defs[i + 1]["startFrame"]

    manifest = {
        "slug": slug,
        "title": script["title"],
        "theme": script.get("theme", "paper-collage"),
        "fps": fps,
        "width": int(script.get("width", 1920)),
        "height": int(script.get("height", 1080)),
        "totalFrames": total_frames,
        "totalDurationSec": round(actual_dur, 3),
        "audioFile": f"projects/{slug}/narration.wav",
        "sourceNote": script.get("sourceNote", ""),
        "chapters": chapter_defs,
        "lines": timeline_lines,
    }

    timeline_path = proj / "timeline.json"
    timeline_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Mirror timeline.json into studio/src/projects/<slug>/timeline.json for direct TS import
    ts_proj_dir = ROOT / "studio" / "src" / "projects" / slug
    ts_proj_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(timeline_path, ts_proj_dir / "timeline.json")

    # Generate Bilibili chapter timestamps
    ts_lines = [f"{format_mmss(ch['startFrame'] / fps)} {ch['label']}" for ch in chapter_defs]
    (proj / "build" / "chapters_bilibili.txt").write_text("\n".join(ts_lines) + "\n", encoding="utf-8")

    print(f"\n✓ 完整配音与时间轴已锁定:")
    print(f"  Audio:    {final_wav} ({actual_dur:.2f}s / {total_frames} frames @ {fps}fps)")
    print(f"  Timeline: {timeline_path}")
    print(f"  Chapters: {len(chapter_defs)}")
    for t in ts_lines:
        print(f"    - {t}")


if __name__ == "__main__":
    main()

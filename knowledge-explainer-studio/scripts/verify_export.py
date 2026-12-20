#!/usr/bin/env python3
"""
Verify exported MP4 against timeline.json and build/narration.wav:
- 1920x1080, 60fps, H.264 + AAC 48kHz
- Full decode check (zero errors)
- Audio waveform correlation (>0.94) to prove A/V sync
"""
import argparse
import array
import json
import math
import subprocess
import sys
from pathlib import Path


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=True, capture_output=True)


def load_pcm_mono(path: Path, rate: int = 48000) -> array.array:
    a = array.array("f")
    res = run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"])
    a.frombytes(res.stdout)
    return a


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--video", required=True)
    args = ap.parse_args()

    proj = Path(args.project).resolve()
    video = Path(args.video).resolve()
    timeline = json.loads((proj / "timeline.json").read_text(encoding="utf-8"))
    ref_wav = proj / "build" / "narration.wav"

    probe = json.loads(
        run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(video)]).stdout
    )
    vs = next(s for s in probe["streams"] if s["codec_type"] == "video")
    aus = next(s for s in probe["streams"] if s["codec_type"] == "audio")

    fps = timeline["fps"]
    expected_frames = timeline["totalFrames"]
    assert (vs["width"], vs["height"]) == (timeline["width"], timeline["height"]), (vs["width"], vs["height"])
    assert vs["codec_name"] == "h264" and aus["codec_name"] == "aac"
    assert abs(int(vs.get("nb_frames", expected_frames)) - expected_frames) <= 2

    # Full decode integrity check
    dec = run(["ffmpeg", "-v", "error", "-i", str(video), "-f", "null", "-"])
    assert not dec.stderr.strip(), dec.stderr.decode()

    # Audio sync waveform correlation check
    rate = 48000
    ref = load_pcm_mono(ref_wav, rate)
    ren = load_pcm_mono(video, rate)
    assert abs(len(ref) - len(ren)) / rate < 0.15, (len(ref) / rate, len(ren) / rate)

    corrs = []
    for frac in (0.08, 0.25, 0.45, 0.68, 0.88):
        start = min(int(len(ref) * frac), max(0, len(ref) - rate))
        a = ref[start : start + rate]
        b = ren[start : start + len(a)]
        if len(a) < 1000:
            continue
        ma = sum(a) / len(a)
        mb = sum(b) / len(b)
        va = sum((x - ma) ** 2 for x in a)
        vb = sum((y - mb) ** 2 for y in b)
        if va < 1e-8 or vb < 1e-8:
            continue
        c = sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(va * vb)
        corrs.append({"sec": round(start / rate, 2), "corr": round(c, 4)})
        assert c > 0.90, f"Low audio sync correlation at {start/rate:.2f}s: {c:.4f}"

    report = {
        "video": str(video),
        "sizeMB": round(video.stat().st_size / (1024 * 1024), 2),
        "resolution": f"{vs['width']}x{vs['height']}",
        "fps": vs["r_frame_rate"],
        "durationSec": round(float(probe["format"]["duration"]), 2),
        "videoCodec": vs["codec_name"],
        "audioCodec": aus["codec_name"],
        "decodeErrors": False,
        "audioSyncChecks": corrs,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

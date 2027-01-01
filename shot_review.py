"""Build a frame-accurate review sheet from a constant-frame-rate render."""
import argparse
import json
import subprocess
from pathlib import Path
from fractions import Fraction

p = argparse.ArgumentParser(description=__doc__)
p.add_argument("video", type=Path)
p.add_argument("output", type=Path)
p.add_argument("frames", nargs="+", type=int, help="Zero-based frame numbers")
p.add_argument("--radius", type=int, default=0, help="Include adjacent frames")
a = p.parse_args()
meta = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams",
    "-of", "json", str(a.video)]))["streams"][0]
fps = Fraction(meta["avg_frame_rate"])
if fps != Fraction(meta["r_frame_rate"]):
    p.error("Use a constant-rate video with a known frame count.")
count = int(meta.get("nb_frames") or subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(a.video)]))
if a.radius < 0 or min(a.frames) < 0 or max(a.frames) >= count:
    p.error(f"Use frames 0 through {count-1} and a nonnegative radius.")
frames = sorted({n for f in a.frames for n in
                 range(max(0, f-a.radius), min(count, f+a.radius+1))})
if len(frames) > 48 or a.output.suffix.lower() not in (".png", ".jpg"):
    p.error("Choose a PNG or JPG and up to 48 frames per sheet.")
cols = min(4, len(frames))
rows = (len(frames)+cols-1)//cols
width = 288 if meta["height"] > meta["width"] else 448
select = "+".join(f"eq(n,{n})" for n in frames)
filters = (f"setpts=N/({float(fps):.10f}*TB),select='{select}',scale={width}:-2,pad=iw:ih+30:0:0:black,"
           "drawtext=font=Arial:text='Frame %{eif\\:round(t*"
           f"{float(fps):.10f}"+")\\:d}':x=10:y=h-24:fontsize=18:fontcolor=white,"
           f"tile={cols}x{rows}:nb_frames={len(frames)}:padding=3")
subprocess.run(["ffmpeg", "-n", "-v", "error", "-i", str(a.video),
                "-vf", filters, "-frames:v", "1", "-q:v", "2", str(a.output)], check=True)
if not a.output.is_file():
    raise RuntimeError("No sheet was written")
print(f"{fps} fps | {len(frames)} frames | {a.output}")


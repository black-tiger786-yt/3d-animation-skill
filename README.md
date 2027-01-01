# Signal Short
 

https://github.com/user-attachments/assets/020b10b2-ab0f-4e29-8204-6b81ebcf465b


A railway worker pulls a jammed lever. The semaphore lifts, an express passes, and the worker finally smiles. This complete 15-second example uses procedural Three.js geometry, Remotion frame timing and original synthesized sound effects.

**Output** · 1080 × 1920 · 30 fps · 450 frames · H.264 + AAC

## Run the sample

Install a current Node.js LTS with npm, Python 3.10+ as `python`, FFmpeg with drawtext, and ffprobe on PATH. Use a machine with WebGL 2. Run these commands from this folder.

```sh
npm ci
npm run render
npm run finish
npm run review
```

Open **Signal.mp4** and **frames.jpg**. The first render may download a browser. To use installed Chrome, append `-- --browser-executable="/path/to/chrome"` to the render command. If ANGLE is unavailable, try `npx remotion render index.jsx Signal silent.mp4 --gl=swangle --concurrency=1`. For interactive scrubbing use `npm run studio`. Rename previous outputs before repeating. If your Python command is python3, replace python in the package scripts.

## Use with an agent

Open the entire folder in Codex, Claude Code or Antigravity. Paste this prompt to load the guide explicitly in any of the three.

> Read AGENTS.md and SKILL.md. Run the Signal sample. Inspect frames 72, 207, 233 and 266. Then use the templates to plan an original short about a baker opening a stubborn flour sack. Keep the feet planted, tie the hands to the prop and reveal the consequence in one camera move. Preserve the sample.

No global skill installation is required. The project is self-contained after dependency and browser setup. The language model or editing client you choose has its own terms.

## Change the performance

| Frames | Visible action | Code to explore |
|---|---|---|
| 0–71 | Glance, lean and reach | glance, grab |
| 72–183 | Two failed attempts | pull, close |
| 184–233 | Brace and break free | brace, snap, recoil |
| 234–301 | Signal rises | blade.rotation.z, wide |
| 302–390 | Release and train crossing | train.position.x, relax |
| 391–449 | Smile and settle | end, smile.visible |

The sample uses a stylized two-segment pose solver. Segment lengths can change during reaches. Boots stay at fixed world coordinates. This is a stationary pull, not a walk-cycle test.

Inspect the grip and the signal change with

```sh
python shot_review.py Signal.mp4 contacts.jpg 72 233 258 --radius 1
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration -of json Signal.mp4
```

## License

The original example, agent guide and templates are MIT licensed. Dependencies and external tools retain their own terms. Review the [Remotion license](https://www.remotion.dev/license) for your use. No third-party skill packs, reference videos or logos are bundled.

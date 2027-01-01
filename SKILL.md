---
name: signal-short
description: Direct and render original stylized 3D Shorts with Three.js and Remotion. Use for expressive acting, fixed foot contacts, mechanical interactions, camera staging and frame review.
---

# Signal Short

Start in the repository root. Read AGENTS.md and the example in index.jsx. Work from a copy for a new film. Keep changes deterministic, with the same image at a frame regardless of playback order.

## Plan
1. Identify what the audience expects and what changes. Write the visible consequence first. Design original characters and props.
2. Use templates/brief.md and templates/shots.csv. Mark anticipation, contact, effort, release and reaction. For a voice track, align the actual words before locking the frames.
3. Pick a foreground object, a midground performance and a background consequence. Select a light direction that separates the silhouette from the set.

## Animate
1. Establish a world-space floor. Fix the soles during stance, lower the pelvis and articulate the knees. Shift weight before force. Check the extreme poses for plausible reach.
2. Lead with the eyes. Follow with the head, torso, then hands. On contact, compute both gloves from the handle's local coordinates transformed to world space. Keep the grip through recoil.
3. Use a single clock. Derive all motion from useCurrentFrame(). Seed static variation. Never accumulate transforms from a previous render frame.
4. Hold the framing during contact. Push for effort, pull back for the consequence and leave a readable end hold. Aim at the action, including the furthest recoil pose.
5. Keep critical edges away from the crop. Give each shot one focal event. Use restrained lettering only for true source text or synchronized captions.

## Validate
Render the hardest beat first. Use shot_review.py with --radius 1 around contact. Inspect the result at full size and on a small screen. Watch muted for causality, then with effects or voice. Log defects in templates/review.md and compare the same frames after revising. Verify encoded duration, fps and sound. Report what was actually checked.

# Instructions for coding agents

Read SKILL.md before changing scenes. Run commands from this directory. Use the pinned dependencies in package-lock.json. No account, API key or hosted generation service is part of the example.

- Keep the original Signal composition runnable. For a new film copy index.jsx and register a distinct composition ID in the copy. Point the CLI at that file and ID.
- Treat the scene function as a pure function of frame and a seeded set. Keep resource creation in railway() and dispose on unmount.
- Keep sound.py frame events aligned when timing changes. Its baseline is 30 fps and 15 seconds.
- Preserve user changes and source footage. Use new filenames for successive exports.
- Check npm run render, npm run finish and npm run review for the baseline. Inspect actual frames before describing the result.
- Only include original or appropriately licensed assets in a release. Exclude generated media, secrets, dependency folders and personal machine paths.

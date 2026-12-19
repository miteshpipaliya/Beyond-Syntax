# Package D — verification and performance

The production build, lint, type checking and unit tests pass. The browser suite covers the lesson handoff, map, and a headed hardware-GPU movement and jump test. See the final verification record below.

The 1080p High headed Chrome benchmark used Intel UHD graphics. It measured 16.6 FPS average and 10.0 FPS 1% low during a 12-second sprint. The sampled frame had 301 draw calls and 685,194 triangles. Estimated material texture memory was 214.5 MiB, excluding environment and render targets. Transfer was 28.6 MB and initial load was 10.8 seconds. The RTX 4050 was not selected by Chrome, so the RTX 60 FPS target remains unverified.

Quality presets, automatic downgrade, night mode, a controls guide and a loading indicator are available. Context loss offers a retry and lesson/list fallback. Further work includes streaming and LOD refinement, foot IK, fuller city life, audio and the visual details documented in packages A–C. The full ten-minute roaming acceptance run has not been completed.

Final verification passed npm run lint, npm run typecheck, npm test (15 tests), npm run build, and npm run e2e (24 tests).

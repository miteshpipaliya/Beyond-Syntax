# Rustport

Rustport is the interactive 3D district on the Rust overview at /learn/rust. It retains the six existing lesson IDs, prerequisites and grading. Five optional practice stops are available through the map.

## Run

Install dependencies with npm ci, then run npm run dev. Open http://localhost:3000/learn/rust. Use NEXT_PUBLIC_RUSTPORT=off to restore the Factory view.

## Controls

- WASD or arrows move, Shift runs, Space jumps and C crouches.
- Drag the scene to look. E interacts with the selected nearby stop or enters and exits the car.
- M opens the 3D map and Escape closes it.
- In the car, WASD drives, Space brakes and R resets the vehicle.
- Touch devices have a movement stick, jump and run buttons. The list view provides a keyboard-accessible alternative.

## Rendering and assets

The world uses WebGL, a deterministic two-bank layout, instanced Blender building meshes, a procedural sky and water, Poly Haven textures, and a Quaternius-derived skinned player. The physics step is 60 Hz with interpolation. Harbor settings expose quality and night mode. The full map pauses the world render loop.

The district and character are stylized approximations. See docs/rustport-package-a.md, docs/rustport-package-b.md and docs/rustport-package-c.md for acceptance gaps. The world has a road-graph auto-run rather than a baked Recast navmesh. Foot IK, full animation coverage, high-density traffic, audio and several landmark details remain incomplete.

## Verification

Run npm run lint, npm run typecheck, npm test and npm run build. Run npm run e2e against a running server, with CHROME_PATH set to an installed Chrome if needed. The headed GPU benchmark is node scripts/perf/gpu-bench.mjs. BENCH_URL can point it at a production server. It rejects software rendering. Screenshots are in docs/screenshots. Measurements and their limitations are in docs/perf-report.md.

## Rebuilding assets

Poly Haven downloads can be restored with node scripts/fetch-assets.mjs. The Blender building generator is scripts/blender/build_building_kit.py and the character generator is scripts/blender/prepare_character.py. The latter expects the licensed Quaternius source files described in CREDITS.md. See the scripts for arguments. Blender and the glTF Transform CLI are required for regeneration. The optimized runtime assets are checked in.

# Rustport

Rustport appears on the Rust overview. The six existing lessons retain their IDs, grading and prerequisites. Five optional practice stops save namespaced completion flags in the existing learner record and never award XP.

Use the route map or M to inspect stops. Escape closes the map. Drag the scene to look around. List view provides a keyboard-accessible alternative. A new accepted pass triggers a tab-local handoff to the next lesson. Skip run and reduced motion shorten the handoff. Full run is available in the map.

Set `NEXT_PUBLIC_RUSTPORT=off` before building or starting development to restore Factory.

The harbor, road, map and runner are generated locally from original geometry. No reference screenshots, external models or map tiles are shipped. The editable source is `scripts/generate-runners.mjs`. Run it with Node to regenerate the two skinned GLBs and motion manifest. The runner uses rigid vertex weights and six named clips. The desktop and mobile files are approximately 4.87 MB and 0.69 MB respectively before HTTP compression. Both load through Three.js GLTFLoader.

The character is a stylized approximation. The asset lacks blended skin weights, detailed facial anatomy and baked foot contacts. Runtime foot-contact IK, measured stance drift and a full glTF validator report remain outstanding.

The route and timeline tests run with `npm test`. Browser tests use `npm run e2e` against a production server. Set `CHROME_PATH` to use an installed Chrome. WebGL failures offer retry and a direct lesson link.

## Verification

The feature was developed from `34d0f61483f4428303b9d8d1ab8e269f0159b19e`. Node 24.22.3, Next 16.5.2, React 19.3.1, Three 0.183.2 and Fiber 9.8.2 were used. The matching Three types are 0.183.0.

`npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run start` succeeded. The unit suite passed 13 tests. The production Chrome Playwright suite passed 23 tests. Both GLBs were parsed and played with GLTFLoader and AnimationMixer in the unit suite. A browser run exercised the Rust 1 to Rust 2 handoff with no page errors.

### Rendering measurements

Headless Chrome with SwiftShader on an Intel Core i7-13620H was sampled at idle for approximately five seconds per viewport. These software-rendering measurements do not establish hardware GPU performance.

| Viewport | Frames / seconds | FPS | Draw calls | Triangles |
| --- | --- | --- | --- | --- |
| 1672 × 941 | 9 / 5.24 | 1.72 | 43 | 99,936 |
| 390 × 844 | 22 / 5.00 | 4.40 | 16 | 78,264 |

Both samples missed the requested frame-rate targets. The machine also has an RTX 4050 Laptop GPU, which was not used for these samples. Hardware-accelerated profiling, foot-contact measurements, full glTF validation, exhaustive multi-tab and context-loss tests, and a preview reel remain outstanding. The harbor and character are stylized approximations of the references.

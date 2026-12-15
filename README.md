# Kerry's Room

The 3D room behind kerryobai.vercel.app. Plain ES modules on top of three.js
(r184 from jsDelivr), no build step.

Kerry runs on his own: `src/brain.js` keeps four needs (energy, fun, the urge
to build, the urge to move), scores every activity against them and Nairobi
time, and picks one. Activities are generator coroutines (fetch the controller,
walk to the bean bag, sit, play, react to goals, put it back).

| File | What it does |
| --- | --- |
| `src/room.js` | Walls, window, furniture, props, colliders, activity anchors |
| `src/character.js` | Loads Kerry, retargets clips, rig-agnostic IK (seat, legs, arms, head) |
| `src/brain.js` | Needs, utility choice, navigation, every activity |
| `src/physics.js` | Basketball: spin, rim, board, net, furniture, Kerry's capsule |
| `src/screens.js` | TV match, DECK/OS + Jarvis on the Field Deck, Soko Stock globe, rack OLED, whiteboard |
| `src/spotify.js` | Kerry's Spotify liked songs, on repeat on the TV through Spotify's embed player |
| `src/audio.js` | Karplus-Strong guitar, SFX, crickets |
| `src/sky.js` | Window view driven by Nairobi time |
| `src/ui.js` | HUD, panels, tour, camera, ball throwing, live screens (SokoResult monitor, Spotify TV) |
| `src/main.js` | Renderer, lights, post-processing, adaptive quality, loop |

## After Hours review branch

Run from the checkout root with Python 3. If the original assets and Three.js are already present, setup only checks integrity. Otherwise it requires internet access and npm.

    python setup_room.py
    python pack.py
    python -m http.server 8000 --bind 127.0.0.1

Open http://127.0.0.1:8000/ and select Enter room. The static entry is preassembled in index.html from review/template.html, career.fragment, career.css and src/room.css. Use ?lq for the lower-cost rendering path. Hosted pages use pinned Three.js from jsDelivr. See art/manifest.md for provenance.

## Verification

Use Python Playwright with Chromium and its ffmpeg installed. Set CHROME to override the executable. From the root run python review/check.py desktop and python review/check.py mobile for controlled screenshots. Use python review/run.py desktop and python review/run.py mobile separately for real-time recordings. These commands overwrite matching review outputs. The links test navigates to external sites.

Blender 4.3.2 can regenerate editable files and exports via blender -b -t 2 -P art/interior.py and blender -b -t 2 -P art/entry.py. Back up manual changes first. See art/handoff.md for the missing Unreal stage.

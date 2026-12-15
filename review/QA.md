# After Hours • review checkpoint

## What shipped for review

The first frame is the portfolio. There is no intro movie. Select Enter room to request the 3D resources. The standalone Projects, About and Contact routes remain usable without WebGL. Contact links to the existing GitHub account only.

The baseline came from room/after-hours at local 6e5a000 with five outstanding files. The remote branch was at 5c63373. The working branch room/first-release preserved the outstanding work in 7cb48fa. Local stages d236439, cca3e65, 4e7e029 and 5bb91f7 cover the handoff, assets, integration and review fixes. The remote review commit consolidates these changes. No production promotion.

The static build is python pack.py. Run the commands in README.md for local testing. The Vercel review deployment is dpl_FFejjMRQMHoatQDFBTMiiRaMkHvv. Its hosted index, JS files, vercel.json and interior GLB matched the local SHA-1 checksums. Vercel authentication applies. Interactions were verified against localhost.

## Evidence

| Check | Desktop | Mobile viewport |
| --- | --- | --- |
| Real-time Chromium capture | 720 × 450 | 360 × 720 |
| Enter to ready | 9.68 s | 9.93 s |
| Mean animation callbacks per second during capture | 2.01 | 12.75 |
| Controlled screenshot viewport | 960 × 600 | 390 × 800 |

Software WebGL with concurrent capture on a shared CPU and the low-quality flag. The phone reader suspends 3D draws. The callback averages include idle and reader time and are not game FPS or device benchmarks. Performance is unresolved. The first local HTML and module total 31,441 bytes. The top page reported 14,228,922 bytes of resource bodies through Night, including local Three.js and excluding the HTML and iframe subresources. Hosted transfer sizes will differ.

Both recordings use keyboard entry and scripted controls through the live Edge Finder, TV steering, music play and pause, Night, Projects and a reduced-motion reload. Captures are silent. The separate screenshot runs use pointer clicks, intentionally block HTTPS, show the independent Open link, start one basketball shot, change to Away, enter and exit the tour and parse the GLB. No uncaught page errors were logged. This does not verify every shot, every animation or physical speaker output. Three project URLs returned HTTP 200. The keyboard, no-WebGL and isolated skip handler test passed. A real film skip and end transition remain untested.

## Screenshot guide

- baseline.jpg shows the original room. Compare desktop-room.jpg with desktop-night.jpg at the window, bedside lamp and desk. The same pair is included for portrait.
- desktop-live.jpg shows the external project on the monitor. mobile-live.jpg shows its expanded reader. The desk images intentionally show blocked content with an Open action.
- The TV images show the existing driving game running on the screen. The hoop images show the aim view before release.

## Art checks and remaining gaps

Blender 4.3.2 saved and reopened a small test and exported it in background mode (proof.log). The interior export log identifies Workstation in art/interior.blend. It ships inside assets/interior.glb, loaded by GLTFLoader in src/main.js as AfterHoursInterior. The browser found six children including Workstation. Both GLBs were verified with review/asset.py. The 8-second entry camera ends at the desktop HOME pose within 0.001 metre and 0.001 radian. This is a numerical comparison only.

The independent reviewer flagged toe drift around 5 cm in one planted phase, turning risk and the portrait camera difference. The room still uses the existing character motion. The film gate is restricted to near 16:9. The review also led to a dedicated portrait reader, corrected Stock selection and music cleanup. The updated Blender blockout crosses the threshold and closes the door. There is no character performance in this blockout. Unreal Editor and a GPU device were unavailable. Foot contact, grip, latch, sound, lighting continuity and matching rendered frames all need a real cinematic pass. See art/handoff.md. The existing asset rights still need review.

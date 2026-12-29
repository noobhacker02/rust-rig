# Other people's code: what makes theirs better than ours (research notes)

## STATE (kept up to date after every topic)
- **State:** done, report handed in
- **Asked:** look at real code on GitHub/npm for 9 topics (characters, night picture, vehicle physics, guns, enemy minds, worlds, fire/smoke, sound, whole games), compare with ours, end with the TWELVE best things to take over + three NOT to do. Report goes back through SubagentHandback (max 1000 words). READ ONLY for the game folder.
- **New from the owner (29 Dec, through the lead):** free models, recorded movements and sounds by others may go in (licence must allow SELLING), the game may be bigger than one 4 MB file, PC or laptop WITH a graphics card. What bugs them: how it looks, how it feels, not fun or scary enough. Extra weight: skinned characters with recorded movements (loading, retargeting, blending, 24 characters x 4 views), night light and post effects, how games make shooting and driving feel strong.
- **Done:** topics 1, 2, 4, 8 opened in code; 3, 5, 6, 7, 9 skipped on the lead's word (list at the end)
- **Next:** nothing for this job; if it is taken up again: open the skipped list, topic 3 first
- **Not sure:** times on a graphics card are estimates, nothing was measured on one; whether raiders and players can be culled per view without harm
- **Tools:** `scratchpad/tools/get.sh owner/repo ...` (shallow clone, never runs anything), `tools/npmget.sh pkg ...`, `tools/npms.sh "words" ...` (npm search). github.com web pages and api.github.com answer 403 here; git clone, raw.githubusercontent.com, codeload and registry.npmjs.org work.

## 0. What we have today (read in our code, so nothing is suggested twice)
| Topic | Ours | File |
|---|---|---|
| Bodies | V.SkinnedMesh per body, 16 bones + 2 hands x 17 finger bones, own geometry per kind (surface nets), DetachedBindMode, `frustumCulled=false`, every bone matrix written by hand | `src/body.js` makeBody 3557, pose 3192 |
| Movement | ALL by formula: gait() 3363, two-bone ik 3393, feet on the ground, flinch spring, arm springs, `flow()` 4908 = inertialisation (critically damped offset, per limb), blendPose 3538. No recorded clip anywhere | `src/body.js` |
| Ragdoll | 17 points position based, joint distances, self collision, wakes, getting up blends out | `src/body.js` ragStep, rig 3250 |
| Picture | forward renderer, MSAA 0/2/4, half-size SSAO 7/14 taps + one bilateral blur, bloom from 1/8 and 1/32 size only, own film curve, grading per region, FXAA, own FSR-1-like upscale, grain, lens drops, heat shimmer | `src/look.js` |
| Light | 1 moon + hemi + 4 point lamps + 1 flash + up to 7 spots, analytic low-beam headlight, analytic torch, cone meshes for beams (fresnel only, no depth, no shadow) | `src/stage.js`, `src/look.js` beam() |
| Exposure | fixed number per region (`ex` 1.3-1.6), one for all players, NO eye adaptation | `src/look.js` PL, mood() |
| Tyres | slip curve + friction circle, 7 surfaces, relaxation-free, implicit wheel speed | `src/drive.js` tyre() |
| Truck | own rigid body, 4 rays, springs 62 kN/m, load sensitivity, steering limit, yaw help `steady()` | `src/truck.js` sub() 838 |
| Guns | ONE number `p.kick` that falls 3.2/s, squared -> camera pitch (T.kick 0.13) + gun back/up. No spring, no sideways, no per-gun pattern. Sway from `p.sx`, bob sin/cos | `src/players.js` 2963, 4994, 5226-5260 |
| Hit feedback | flinch, blood, sound, rumble. NO hit marker, NO hit-stop | `src/players.js` hit1 1354 |
| Ways | route0 corners of houses, then grid A* 128x128 at 0.42 m on demand, one call per 7 | `src/world.js` 386-620 |
| Enemy minds | hand-written states + memory, cover points, calls, dodge | `src/raiders.js`, `src/monsters.js` |
| World | InstancedMesh in 50 m strips, no LOD chain except far version, tN noise 256 | `src/world.js` inst() 755 |
| Smoke/fire | 1500 quads sorted on the CPU, 8-frame atlas with 2 light directions, lit by 12 lamps, no soft fade against geometry (only ground height) | `src/fx.js` |
| Sound | everything made live: noise + oscillators, engine = saw + square + lowpass, echo = two delays, no walls, no reverb by place, NO music at all | `src/sound.js` |

## 1. Characters

### 1a. Mesh2Motion: 250 recorded/keyed human clips, CC0 (THE find of topic 1) — VERIFIED, opened, measured
- https://github.com/scottpetrovic/mesh2motion-app — last change 2026-11-29. `LICENSE-CC0.MD`: "All 3d models, blend files, rigs, animations: CC0 1.0"; `LICENSE-MIT.MD`: the code. Source .blend files: https://github.com/Mesh2Motion/mesh2motion-assets (LICENSE = CC0 1.0 legal code, 493 MB, last 2026-11-24). Most clips come from Quaternius (his `License.txt` in there: CC0).
- Clips: `static/assets/human/animations/*.glb` (250 files, 16 MB, meshopt packed), list with loop flag / fps / tags in `static/assets/manifest.json`. One skeleton of 66 bones (pelvis, spine_01-03, neck_01, head, clavicle/upperarm/lowerarm/hand + 4 per finger, thigh/calf/foot/ball), faces +z, left = +x, hip 0.92 m, leg 0.84 m.
- Useful for us: idle x12, walk x10 (injured, cautious, stealth, carry, drunk), jog, sprint, strafe, crouch, crawl, turn 90/180 (motion capture), rifle idle/walk/run/fire/reload, pistol the same + prone, hit-chest/head/knockback, death a-d, dodge x3, roll, kicks (kick-breach = door), punches, two-handed swings, grenade-throw, pick-up, open-door, push, climb-ladder, climb 1 m, fixing-kneeling, driving, sitting, help-one-arm (revive), zombie idle x2 / walk x3 / run / scratch / rise / yell. Also fox (= dog) 21 clips, horse, bird, spider.
- **MEASURED with my own converter (`scratchpad/tools/clips.mjs`, `clipsize.mjs`):** sampled at 20 per second into hip position + 15 bone turns (what our pose needs) as whole numbers: 82 chosen clips = 152 s = **111 KB gzip (149 KB as base64 in the html)**; all 250 = 481 s = 334 KB gzip. The same 82 as GLB would be about 5.4 MB. GLTFLoader + mixer are not needed at run time.
- **MEASURED speed the clip was made for** (foot on the ground), needed so that feet do not slide: walk 0.79 m/s, relaxed 0.90, cautious 0.41, stealth 1.0, injured 0.60, backwards 0.90, jog 4.7, sprint 7.1, rifle-walk 1.08, rifle-run 3.3, zombie-walk 0.95 / 0.48 / 0.57, zombie-run 4.4, crouch 0.58, strafe 0.7. Gaps: nothing between 1.1 and 3.3 m/s, strafes only slow, no rifle strafe or backwards.
- Drawn as stick figures with OUR 17 points (`tools/out/sticks.png`): walk, run, reload, zombie walk/rise, deaths, kick all read correctly. zombie-rise and hit-knockback go below the ground by up to 0.3 m in the middle: needs a floor clamp (our feet and ragdoll code has one).
- **How it fits our body.js:** `takePose()` 3503 / `blendPose()` 3538 already keep a pose as hip place + 2 trunk turns + 11 limb DIRECTIONS + 4 hinges, with the bone lengths apart. Directions from the clip + lengths of our own body = retargeting is done, for thin, small and huge bodies alike. `flow()` 4908 (inertial blending), hand IK on the gun, flinch springs and ragdoll go on working on top. So: clip gives the base pose instead of gait(), everything after stays.
- What is better than ours: weight shift, hip drop, shoulders against hips, arms that lag, uneven zombie steps, real reload hand paths; ours are sines with one table row per kind (`MV` 3343).
- Work: converter + sampler + blend by speed 2-3 days, then tuning per kind. Cost: 0.15 MB, per body per tick about 15 slerps x 2-3 clips = a few microseconds.

### 1b. Blending, feet, many bodies — opened
- **animouse** https://github.com/jango-git/animouse (MIT, 2026-11-24): `src/SyncGroup.ts` 38-99 = one shared cycle phase for clips of different length (phase += dt * sum(w*timeScale)/sum(w*duration)); `LinearBlendTree.ts` = weights between the two neighbours by speed. IDEA to copy (about 40 lines): walk 0.8 / rifle-walk 1.1 / run 3.3 / jog 4.7 / sprint 7.1 share ONE phase, ours is already there (`a.ph`). Library itself needs AnimationMixer, we do not.
- **three-player-controller** https://github.com/hh-hang/three-player-controller (MIT, 2026-10-30): `src/plugins/foot-ik/internal/footPhase.ts` samples every clip offline and stores when each foot is on the ground. IDEA: our converter writes 2 contact bits per frame, sound and dust of steps come from them. Our own planted-foot rule (`perF/perR`, body.js 4034) stays.
- **@hackbuild/retarget** 0.3.2 (MIT): sound idea (rotations against a T pose, hips in hip heights, `packMotion`), but 160 KB wasm. Not needed, our pose is made of directions.
- **three.js** `examples/jsm/utils/SkeletonUtils.js` retargetClip (MIT): works bone by bone with names, target must be a normal skeleton. Not needed.
- **24 bodies x 4 views:** three 0.170 `WebGLRenderer.js` 1212 counts a picture per render() call, `WebGLObjects.js` 44-54 then rebuilds and uploads the bones: once PER VIEW (up to 96 uploads). **instanced-mesh** https://github.com/agargaro/instanced-mesh (MIT, 2026-10-06) `src/core/feature/Skeleton.ts` + `src/shaders/chunks/instanced_skinning_pars_vertex.glsl`: ONE bone texture for all, filled once. Copy the idea, not the library. Infected are culled per view (monsters.js 45), raiders and players are not (body.js 3584).
- **Ragdoll:** ours (`ragStart` 5160, `ragStep` 5196) is limp from the first moment. **box2d** https://github.com/erincatto/box2d (MIT, 2026-12-28) `shared/human.c` 13-54, 120, 604: joints keep friction and a spring that can be turned down. IDEA: pull the 17 points towards the death/hit clip, strength falling to 0 in 0.4-0.8 s.

## 2. Night picture — opened
- **Where the time goes:** our post chain runs ONCE over the one picture that holds all views (`look.js` 461-520): costs by pixels (High: at most 3.8 million), not by number of views. Four views multiply only draw calls and bone uploads.
- **Eye adaptation:** pmndrs/postprocessing (zlib, 2026-11-01) `src/materials/glsl/adaptive-luminance.frag`: `l0 + (l1-l0)*(1-exp(-dt*tau))`, floor `minLuminance`. Ours: fixed `ex` per region (560-605, 831), one for all. OUR WAY for 4 views: 4x1 half-float target, one pixel per view = average of log brightness of its part of the 1/32 bloom picture, blended over the old one with alpha = 1-exp(-dt*tau) (no read back, no second buffer), read in mOut by view number. Dark->bright fast (0.3 s), bright->dark slow (2-3 s), at most about 1 stop each way.
- **Bloom:** same repo `convolution.downsampling.frag` (13 taps) + `convolution.upsampling.frag` (3x3 tent, mixed into the next larger level). Ours takes 1/8 and 1/32 with plain stretching: blocky, no wide soft halo.
- **AO:** N8AO https://github.com/N8python/n8ao (CC0, 2026-12-17) `src/EffectShader.js` 192-309 (blue noise, range check), `EffectCompositer.js` depth-aware upscaling. README: Medium 0.70 ms at 1080p on an Apple M5 Max, half size 2-4x faster. Made for one camera over the whole picture: port, do not import. Ours already spares bright places (line 260).
- **Beams with shadows in them:** three-good-godrays https://github.com/Ameobea/three-good-godrays (zlib text, 2026-11-05) `src/godrays.frag` 240-276: marches the shadow map with interleaved gradient noise (default 60 steps), `1-exp(-illum)`, bilateral blur. Spot lights work (perspective divide in projectToShadowMap). Ours: `beam()` 155 is an empty cone, no depth, no shadow. Our spots all have shadow maps (look.js 95).
- **Colour:** ours: `film()` look.js 248 bends every colour channel alone. three.js `tonemapping_pars_fragment.glsl.js` 113 AgX (MIT): very bright colours go to white instead of turning yellow.

## 4. Guns — opened
- https://github.com/Jeh3no/Godot-Simple-FPS-Weapon-System-Asset (MIT, 2026-11-02) `addons/JehenoSimpleFPSWeaponSystem/Weapons/Scripts/Camera/camera_recoil_holder_script.gd`: two-stage recoil (target falls to 0, view chases target), up fixed, sideways and roll random, own numbers per gun (0.08-0.20 up, 0.016-0.05 sideways).
- https://github.com/KenneyNL/Starter-Kit-FPS (MIT, 2026-03-12) `objects/player.gd` 219-226: gun jumps back 0.25, part of the climb stays in the aim, the body is pushed back.
- Hit feedback: none of the opened kits has a hit marker or hit stop worth copying; own small work.

## 8. Sound — opened
- **Engine:** https://github.com/markeasting/engine-audio (MIT, 2026-10-19) `src/Engine.ts` 141-160, `src/AudioManager.ts` 70-80: 4 loops (gas on/off x low/high revs), equal-power crossfade, pitch by revs. Its WAV files carry NO source or licence: do not use them.
- **Reverb:** https://github.com/khoin/DattorroReverbNode (public domain by its LICENSE) one AudioWorklet. Or the browser's own ConvolverNode with impulse responses made by us. NOT @audio/reverb-*: package.json says MIT, but the repository's LICENSE is another text.
- **Music by tension:** sfxbrew-music 0.1.0 (MIT, licence read in https://github.com/2365836149-sketch/sfxbrew, 14 KB) `sfxbrew-music.js` 36-49 layer volume by intensity and changes on the bar, 173-181 setIntensity, 216-229 stinger with ducking.

## SKIPPED on the lead's word (29 Dec): topics 3, 5, 6, 7, 9
Downloaded to ext-code but NOT opened: 3 vehicles (ArcadeCarPhysics, Godot-Advanced-Vehicle, Godot-Easy-Vehicle-Physics, JoltPhysics, Starter-Kit-Racing, pmndrs racing-game, game-vehicles); 5 minds (navcat, recast-navigation-js, yuka, three-pathfinding, game-crowd); 6 worlds (ez-tree, octahedral-impostor, batched-mesh-extensions, roamwright); 7 fire (three.quarks, game-vfx); 9 games (Sketchbook, folio-2025, tiny-fps, threenative). Known from our own code only: truck has no anti-roll bar and no tyre lag (drive.js, truck.js 838).

Second download list (date, size, licence head):
sergioabreu-g/active-ragdolls | last 2021-02-02 | 5.6M | licence file: LICENSE |  Apache License Version 2.0, January 2004 http://www.apache.org/licenses/ TERMS AND CONDITIONS FOR USE, REPROD
ashleve/ActiveRagdoll | last 2023-03-05 | 69M | licence file: LICENSE | MIT License Copyright (c) 2020 Lucas Z. Permission is hereby granted, free of charge, to any person obtaining 
jrouwe/JoltPhysics | last 2026-12-28 | 42M | licence file: LICENSE | Copyright 2021 Jorrit Rouwe Permission is hereby granted, free of charge, to any person obtaining a copy of th
erincatto/box2d | last 2026-12-28 | 6.6M | licence file: LICENSE | MIT License Copyright (c) 2022 Erin Catto Permission is hereby granted, free of charge, to any person obtainin
orangeduck/Motion-Matching | last 2025-02-05 | 80M | licence file: LICENSE | MIT License Copyright (c) 2021 Daniel Holden Permission is hereby granted, free of charge, to any person obtai
guillaumeblanc/ozz-animation | last 2026-08-01 | 126M | licence file: LICENSE.md | ozz-animation is hosted at http://github.com/guillaumeblanc/ozz-animation and distributed under the MIT Licens
luis-herasme/instanced-skinned-mesh | last 2024-01-04 | 24M | licence file: NONE | 
SergeyMakeev/ArcadeCarPhysics | last 2020-03-09 | 90M | licence file: LICENSE | MIT License Copyright (c) 2018 Sergey Makeev Permission is hereby granted, free of charge, to any person obtai
Dechode/Godot-Advanced-Vehicle | last 2026-12-17 | 3.3M | licence file: LICENSE | MIT License Copyright (c) 2021 Dechode Permission is hereby granted, free of charge, to any person obtaining a
DAShoe1/Godot-Easy-Vehicle-Physics | last 2025-08-17 | 2.5M | licence file: LICENSE | MIT License Copyright (c) 2024 David Shoemaker Copyright (c) 2021 Dechode Copyright (c) 2024 Baron Wittman Per
mohsenheydari/three-fps | last 2022-05-22 | 55M | licence file: LICENSE | The MIT License (MIT) Copyright (c) 2021 Mohsen Heydari Permission is hereby granted, free of charge, to any p
KenneyNL/Starter-Kit-FPS | last 2026-03-12 | 5.1M | licence file: LICENSE.md | MIT License Copyright (c) 2025 Kenney Permission is hereby granted, free of charge, to any person obtaining a 
KenneyNL/Starter-Kit-Racing | last 2026-08-21 | 3.1M | licence file: LICENSE | MIT License Copyright (c) 2023 Kenney Permission is hereby granted, free of charge, to any person obtaining a 
Jeh3no/Godot-Simple-FPS-Weapon-System-Asset | last 2026-11-02 | 13M | licence file: LICENSE | MIT License Copyright (c) 2024 Jeh3no Permission is hereby granted, free of charge, to any person obtainin

[exited with code 0]

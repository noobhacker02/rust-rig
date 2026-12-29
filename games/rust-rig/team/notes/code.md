# Other people's code: what makes theirs better than ours (research notes)

## STATE (kept up to date after every topic)
- **State:** working
- **Asked:** look at real code on GitHub/npm for 9 topics (characters, night picture, vehicle physics, guns, enemy minds, worlds, fire/smoke, sound, whole games), compare with ours, end with the TWELVE best things to take over + three NOT to do. Report goes back through SubagentHandback (max 1000 words). READ ONLY for the game folder.
- **New from the owner (29 Dec, through the lead):** free models, recorded movements and sounds by others may go in (licence must allow SELLING), the game may be bigger than one 4 MB file, PC or laptop WITH a graphics card. What bugs them: how it looks, how it feels, not fun or scary enough. Extra weight: skinned characters with recorded movements (loading, retargeting, blending, 24 characters x 4 views), night light and post effects, how games make shooting and driving feel strong.
- **Done:** read our own code (section 0); 43 repositories/packages in ext-code; topic 1 part a (Mesh2Motion clips: opened, converted, measured)
- **Next:** topic 1 rest: animouse SyncGroup + trees, instanced-mesh skinning (24 x 4 views), three-player-controller FootIK, @hackbuild/retarget, game-crowd-three, active ragdoll; then topic 2 night picture
- **Not sure:** whether the CC0 zombie bodies in static/assets/human/variations fit the look (another agent looks at models: notes/resources.md)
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


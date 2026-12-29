# Free resources for Rust Rig (movements, sounds, models, surfaces)

<!-- STATE BLOCK: keep up to date after every pack -->
- **State:** done (29 Dec 2026)
- **Asked:** find free packs that we can get from here (github.com, raw, codeload, npm), that may be SOLD in a game; check licence texts and open samples. The owner said YES to movements, sounds AND models (29 Dec), so models count as much as movements: one author or one pack family with one look is better than ten different ones. For blocked sites: name the exact pack and the exact download host.
- **Done:** movements M1-M3, models D1-D4, sounds S1-S7, surfaces F1-F4: downloaded, licence read, opened. Warning list, blocked hosts and skipped things are at the end. All files are in ext-res/ (1.2 GB), my scripts in notes/res-tools/ (peek.sh, lfsget.py, mirrorget.py, glbinfo.py, snd.py)
- **Next:** (1) play M1 clips on D3 Male_Ranger in three.js and look at them moving, (2) somebody listens to S1, S4, S6, (3) copy this file into the repository, /tmp can be wiped
- **Not sure:** how the clips look in motion and how the sounds sound (nobody has seen or heard them); which licence each Mesh2Motion character variation has

## How to get things (tested 29 Dec 2026)
- `git clone --depth 1 --filter=blob:none --no-checkout https://github.com/OWNER/REPO.git` works for every public repository. Then `git ls-tree -r HEAD --name-only` lists everything without downloading, and `git checkout HEAD -- path` gets only what is wanted. My helper: `notes/res-tools/peek.sh OWNER/REPO`
- raw.githubusercontent.com and codeload.github.com answer 200. GitHub pages of organisations and lists of repositories (`/orgs/...`, github.com/NAME) answer 403 by policy: the repository name has to be known. Not worked around
- npm: `https://registry.npmjs.org/-/v1/search?text=...` works, tarballs work. Never `npm install`, only unpack the tarball

## What the game has today (so that we know what a pack has to beat)
- People: own mesh, 17 points (pelvis, chest, head, jaw, 3 per arm, 3 per leg) that animation and ragdoll share, all movement from code (`src/body.js`)
- Pictures of surfaces: CC0 from Poly Haven and ambientCG, through npm (`assets/CREDITS.md`)
- Sounds: all calculated (`src/sound.js`)
- Look: half realistic, chunky, worn. Flat one-colour low-poly models would clash as they are and need our own surfaces and shading

# Packs, one by one

## MOVEMENTS

### M1. Mesh2Motion human animations  *** best single find ***
- **Author:** Scott Petrovic and helpers (project Mesh2Motion); about a third of the clips are Quaternius' Universal Animation Library 1 and 2 (names match), the rest is made or motion-captured by the project
- **Link:** https://github.com/Mesh2Motion/mesh2motion-app (ready GLB, folder `static/assets/human/animations`), sources as .blend and raw .bvh: https://github.com/Mesh2Motion/mesh2motion-assets
- **Licence, read in `LICENSE-CC0.MD`:** "All 3d models, blend files, rigs, animations / CC0 1.0 Universal". `README.md`: "The art assets (3d models, rigs, animations) are all licensed under CC0". The `LICENSE` of mesh2motion-assets is the full CC0 1.0 text. Code is MIT
- **Sell in a game:** yes. **Raw files in a public repository:** yes
- **BUT not everything beside it:** in mesh2motion-app `static/assets/human/variations` and in mesh2motion-assets `3d-models/CC-SA` are characters with other licences (CC-BY-SA among them). Take only `animations`
- **What is in it (opened, all 250 files):** 250 clips, one per file, 481 s in total, 16 MB (EXT_meshopt_compression, needs three's MeshoptDecoder, or unpack once with gltf-transform). One skeleton for all: 66 bones with Unreal/Quaternius names (root pelvis spine_01-03 clavicle_l upperarm_l lowerarm_l hand_l, all fingers, thigh_l calf_l foot_l ball_l, neck_01 head)
  - walk 1.62s, walk-backwards, walk-injured, walk-carry, walk-stealth, walk-cautious, drunk-walk, jog 1.17s, sprint 0.79s, run-stealth, strafe-left/right, turn-left/right-90/180, crouch-idle, crouch-walk 2.46s, crawl 1.67s
  - rifle-idle/walk/run/fire/reload (2.71s), pistol-idle/walk/fire/shoot/reload/reload-2/prone, aim up/neutral/down, grenade-throw, knife-throw
  - climb-ladder, climb-wall, climb-pipe, climbup-1m-rm 0.62s, ledge-hang, ledge-climb-up 3.46s, slide start/loop/exit, roll, dodge x4 (with and without root motion), jump start/air/land/running
  - hit-chest, hit-head, hit-knockback, death-a..d, death-spin, laytoidle (get up 1.54s), dizzy, idle-hurt, tired-hunched/kneeling
  - melee: sword-regular a/b/c, one-hand-slash-combo, two-handed-overhead-slam, two-handed-horizontal-swing, dagger-stab, kick-front/side/breach, punch-jab/cross, melee-hook, weapon-block, weapon-draw
  - truck and work: driving 2s, sitting-enter/idle/talking/exit, fixing-kneeling 6.46s, hammering, open-door 4.54s, pick-up, pickup-table, push, rope-pull, help-one-arm, help-two-arms, shovel-dig, knock, interact
  - zombies: zombie-idle, idle-2, walk 1.33s, walk-2 2.88s, walk-3 2.04s, run 0.75s, scratch 1.75s, rise 3.75s, yell 3.67s
- **Also there, CC0:** fox (21 clips, 2.3 MB: run, trot, walk, bark, bite, sniff-like, howl, shake-off, death: usable for the dog), spider 11, horse 14, bird 9, 48 props
- **Missing:** vault over a barrier, being hit from the left/right/back, bite/grab in two, falling off a roof onto the back
- **Downloaded:** `ext-res/Mesh2Motion__mesh2motion-app`

### M2. Universal Animation Library 1 and 2, Standard (Quaternius)
- **Link:** https://github.com/series-ai/jam-ready-assets folders `quaternius-universal-animation-library` and `quaternius-universal-animation-library-2` (mirror; the author's own page is quaternius.com, blocked)
- **Licence, read in both `License.txt`:** "CC0 1.0 Universal (CC0 1.0) Public Domain Dedication ... Models by @Quaternius". **Sell:** yes. **Public repository:** yes
- **Opened:** UAL1 43 clips, UAL2 43 clips (one of them the T-pose), 30 keys a second, 65 bones, mannequin of 13,744 triangles, 7.4 and 7.9 MB per GLB, each also as `_RM` with root motion. `Mannequin_F.glb` 14,612 triangles, same bones. Not compressed: loads without a decoder
- Same skeleton as M1, compared by name: M1 writes `head` where UAL and D3 write `Head`, and has one bone more, `head_leaf`. Rename that one bone, then both can be mixed. Cleaner originals of the M1 clips: Walk_Loop, Jog_Fwd_Loop, Sprint_Loop, Crouch_*, Driving_Loop, Fixing_Kneeling, Pistol_*, Zombie_Walk_Fwd_Loop, Zombie_Scratch, ClimbUp_1m, Walk_Carry_Loop, LayToIdle, Slide_*, Melee_Hook
- **Not in the free version:** the Pro version has 120+ and 130+ clips (rifle, more zombies, climbing). Needs money and itch.io

### M3. KayKit Character Animations (Kay Lousberg)
- **Link:** same mirror, folder `kaykit-character-animations`; the author's own GitHub has the older set inside https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
- **Licence, read in `License.txt`:** "License: (Creative Commons Zero, CC0) ... This content is free to use in personal, educational and commercial projects." **Sell:** yes. **Public repository:** yes
- **Opened (14 GLB):** 173 clips with the T-poses, about 150 real ones. Rig_Medium (23 bones, chunky man, 6,916 triangles) and Rig_Large (23 bones, 9,148 triangles, good for a brute): Ranged_1H/2H aiming, shoot, shooting, reload; Running_HoldingRifle; Crawling, Crouching, Sneaking; Lie_Down/StandUp; Skeletons_Awaken_Floor; Hit_A/B, Death_A/B; tools (Saw, Hammer, Pickaxe, Lockpick, Work_A-C); melee 1H/2H
- **How good:** made for toy figures with short legs and a big head, very exaggerated. Good timing to learn from, but the proportions do not fit our people. Use for the brute and for tools, or as reference

## MODELS

### D1. Zombie Apocalypse Kit (Quaternius)
- **Link:** same mirror, folder `quaternius-zombie-apocalypse`. **Licence, read in `License.txt`:** CC0 1.0 (the author's text inside names his "Ultimate Platformer Pack": he copied his own file, the licence line is the same). **Sell:** yes. **Public repository:** yes
- **Opened, 64 glTF:** 4 people (43 bones, 20 clips each, 9,000-28,000 triangles, the big number holds every weapon at once), 4 zombies (Basic, Arm, Chubby 50 bones; Ribcage, half a body, 12 bones; 9-16 clips: Crawl, Run_Arms, Run_Attack, Idle_Attack ...), German Shepherd and pug (50 and 36 bones, 11 clips: Attack, Run_Jump, HitReact_Left/Right, Eating), 6 vehicles (pickup, sports, truck, each normal and armored, 5,800-16,100 triangles, no separate wheels checked yet), 10 weapons, 34 street props (barrel, container, barriers, water tower, tyre stack, pallets)
- One colour atlas, no worn surfaces: flat look

### D2. Ultimate Gun Pack (Quaternius)
- Same mirror, folder `quaternius-ultimate-guns`. CC0 1.0 read in `License.txt`. 40 guns (668-2,782 triangles) and 15 attachments, GLB, one-colour materials. Parts are not separate (no moving bolt or magazine checked yet)
- Checked later: vehicles in D1 have separate wheels (`FrontWheel_L`, `FrontWheel_R`, `BackWheels`, body). Guns in D2 are ONE piece each (no moving bolt or magazine), materials are plain colours (Black, DarkMetal, Metal, DarkWood)

### D3. Modular Character Outfits - Fantasy, Standard (Quaternius)  *** people with cloth and faces ***
- **Link:** https://github.com/Mesh2Motion/mesh2motion-assets folder `CC0-packs/Quaternius/Modular Character Outfits - Fantasy[Standard]/Exports/glTF (Godot-Unreal)`
- **Licence, read in `License_Standard.txt`:** "This is the standard FREE version ... License: CC0 1.0 Universal". **Sell:** yes. **Public repository:** yes
- **Opened:** Male_Ranger 26,982, Female_Ranger 26,966, Male_Peasant 12,894, Female_Peasant 13,568 triangles, 65 bones = the UAL skeleton, bone names compared with UAL1: all 65 the same, so the clips of M2 and M1 should play on them directly (not yet played, rest pose not compared). Also 20 separate parts, textures with colour, normal and ORM, own skin textures
- **Look (preview seen, `notes/res-pics/quaternius-outfits.jpg`):** chunky, hand built, real faces, cloth with thickness. Closest to our style of all people found. The preview also shows paid outfits (knight, noble): free are only ranger and peasant. Fantasy clothes: jackets, goggles, straps have to come from us (`layers.js`)

### D4. Poly Haven models, 1K and 2K glTF  *** the world ***
- **Link:** mirror https://github.com/zuujis-cc0 , repositories `polyhaven-models-*` (nature, nature-3, nature-5, vehicles-and-transport, industrial-and-infrastructure, architecture, containers-and-storage, tools-and-equipment, weapons, leisure, apparel-and-personal-items). List with pictures: https://github.com/zuujis-cc0/cc0-catalog
- **Licence, read in the mirror's README:** "dedicated to the public domain under CC0 ... Use them in any game, free or paid". Every file has SHA-256 and its original address (`dl.polyhaven.org`) in MANIFEST.tsv. The game already uses Poly Haven pictures. **Sell:** yes. **Public repository:** yes
- **Downloaded and opened 23 (1K, 88 MB, all checksums right), triangles:** crowbar_01 2,300; baseball_bat 2,672; Barrel_01 2,682; old_tyre 2,880; can_rusted 3,520; covered_car 12,592; rusted_wheel_rim_01 16,440; dry_branches_medium_01 16,803; dead_quiver_trunk 17,978; old_gas_mask 18,900; bolt_action_rifle_7_62 19,985; metal_jerrycan 20,022; wooden_military_crate 22,986; portable_generator 26,419; service_pistol 27,548; namaqualand_boulders_01 40,850; concrete_road_barrier 60,928; namaqualand_boulder_03 64,826; dead_tree_trunk_02 83,128; modular_chainlink_fence 89,232; quiver_tree_01 150,124; shrub_01 156,012; root_cluster_01 225,261. Each with colour, normal (GL) and ARM picture
- **Must be thinned out** (meshoptimizer / gltf-transform) before use, above all everything over 20,000
- **More there, not downloaded:** machete, hatchet, sledgehammer_01, pipe_wrench, bolt_cutters_01, stick_grenade, ammo_box, old_military_crate, medical_box, plastic_jerrycan, propane_tank, barrel_03, barrel_stove, trashbag, cardboard_box_01, vintage_radio_transceiver, modular_electricity_poles, modular_industrial_pipes_01, rollershutter_door, power_box_01, water_manhole_cover, fire_hydrant, dead_tree_trunk, dead_quiver_branch_01/02, tree_stump_01/02, pine_tree_01, fir_tree_01, namaqualand_boulder_02-06, namaqualand_cliff_01/02, rock_07, rock_09, street_rat. NO usable cars besides covered_car

## SOUNDS (mirror zuujis-cc0/opengameart-sound-effect*, 1,525 files, 726 MB, all checksums right. Measured, NOBODY HAS LISTENED)
Licence: every folder is an OpenGameArt entry marked CC0; the mirror's README says "dedicated to the public domain under CC0". Where a licence file lies inside, I read it. **Sell:** yes. **Public repository:** yes.

### S1. The Free Firearm Sound Library (Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney)
- `opengameart-sound-effect-11/the-free-firearm-sound-library`. OpenGameArt text (from the search result, page itself blocked): "Our team holds CC0 NO RIGHTS RESERVED for this library"
- 56 WAV + a master sheet, 344 MB, 96 kHz 24 bit stereo, the measured ones 9 to 16 s each, peak 0 dB, long tails. 22 guns: 1911, 1917, AK-47, AR-15, Arisaka, Bersa, CD, Carl Gustav M45, Marlin 336, Model 12 and Mossberg and Nova (shotguns), Model 1894, Mosin Nagant, PPSh, Ruger Mark III, Ruger Single Six, SKS, Savage .300 Blackout, S&W 642, Tikka, Walther PPQ. Cut out one shot plus tail, 48 kHz mono, compress
### S2. rubberduck packs: 100-cc0-metal-and-wood-sfx (100), 75-cc0-breaking-falling-hit-sfx (75), 80-cc0-creature-sfx + 80-cc0-creture-sfx-2 (160), 25-cc0-bang-firework-sfx (25), 100-cc0-sfx + 2 (200), 30-cc0-sfx-loops, 25-cc0-mud-sfx. OGG 48 kHz stereo, small (about 2 MB each)
### S3. Kenney Impact Sounds: series-ai/jam-ready-assets `kenney-impact-sounds`, licence read: "Creative Commons Zero, CC0 ... personal, educational and commercial projects". 130 OGG, 5 variants each: footstep_carpet/concrete/grass/snow/wood, impactMetal, Wood, Plank, Glass, Punch, Soft, Tin, Plate, Mining (light/medium/heavy)
### S4. Infected: zombies-sound-pack (artisticdude, 24 WAV), monster-sound-pack-volume-1 (Ogrebane, 18), zombie-pain (Vinrax), cc0-deep-monster-roar 7.2 s (trazzz123), dog-snarl-grunt-grumble (qubodup), bear-growls (U.S. Fish & Wildlife Service)
### S5. Steps: 42-snow-and-gravel-footsteps, 41-snow-shoe-steps (Corsica_S; readme: "Permission was given to extract the sounds and release them under cc0"; quiet, peak -13 to -20 dB, turn up), fantozzis-footsteps-grasssand-stone (24, sand!), different-steps (8)
### S6. Engines: racing-car-engine-sound-loops (domasx2: 6 loops of 0.6-0.9 s, rising revs), engine-sounds2 (pauliuw, 20.7 s), car-1-1 (14.9 s), car-acceleration 4.3 s, two starters, cardoorsfx. WEAK: no heavy diesel with idle and load
### S7. Weather, fire, blows, workshop: windy_ambiance 170 s, storm-arwen-2022 171 s, rain-on-window-loop 10.9 s, rain with thunder 44 s, fireplace 29 s (very quiet), muffled-distant-explosion 5.1 s, chunky-explosion 5.6 s, glass-break, crash-collision 0.6 s; 37-hitspunches, 10 wet and 10 deep bone breaks, 35-wooden-cracks; 68-workshop-sounds (85 MB WAV), chain-winch-sounds (9: for the winch!); shotgun reloads (6), gun-reload-sounds (3); 150-combat-sound-effects (LICENSES.txt read: CC0); superpowers-assets-sound-effects (189, LICENSE.txt read: CC0)

## SURFACES, DECALS, SKIES (same mirror, 1K and 2K)
### F1. ambientCG decals and wear: `ambientcg-decals`, `ambientcg-decals-2`, `ambientcg-materials-more-6/-7`. CC0. Leaking001-019 (45 rust and dirt runs), RoadLines001-035, AsphaltDamage001, TireTracks001, ManholeCover001-011, Smear, Scratches, Footsteps, Chip. Opened: Leaking003 1024x512, Leaking010A and AsphaltDamage001 1024x1024, with colour, opacity, normal GL, roughness, height. NO blood decals and no bullet holes
### F2. Surfaces: ambientCG Rust001-010, PaintedMetal001-018, CorrugatedSteel, Snow001-015, Gravel; Poly Haven rusty_painted_metal, rusty_metal_*, cracked_red_ground, mud_cracked_dry_03, dry_ground_01, sand_01-03, snow_01-05. Opened: Rust004, PaintedMetal006, rusty_painted_metal, cracked_red_ground
### F3. Night skies: Poly Haven .hdr 1K (1.4-1.9 MB): dikhololo_night, satara_night_no_lamps, moonless_golf, qwantani_night_puresky (downloaded), rogland_clear_night, kloppenheim_*; ambientCG NightSkyHDRI001-016 (.exr)
### F4. Smoke and fire: `kenney-smoke-particles` (CC0 read): 77 PNG: Black smoke 25, White puff 25, Explosion 9, Flash 9, Gas 9, about 362x336 to 918x515. Soft cartoon look. `kenney-particle-pack` same licence, not opened

# MUST NOT USE
- **Mixamo (Adobe)**, also hidden inside "CC0" packs. PROVEN: OpenGameArt "Male City Zombie" is marked CC0 but all 11 animation files hold Mixamo bones (65 each)
- **LaFAN1 (Ubisoft):** CC BY-NC-ND 4.0, read. So also everything made from it (lafan1-resolved, zeroeggs-retarget)
- **Bandai Namco motion dataset:** CC BY-NC 4.0, read (dataset 1)
- **RUN License packs in series-ai/jam-ready-assets** (every `run-*` folder not marked CC0, for example Wasteland Wheels, 23 wasteland cars, very tempting): read: no use outside the RUN platform before 1 January 2028
- **gunshot-sounds** in the mirror: marked CC0, the text inside says "Copyright (c) 2009 Vincent Sevedge ... Attribution 3.0". Leave out
- **100STYLE:** movements CC-BY 4.0 (fine with credit), but the figure "Geno" is "free for non-commercial research use" (README read)
- **Mesh2Motion** `static/assets/human/variations` and `3d-models/CC-SA`: other licences, not checked one by one
- **Giant Mutant** (OpenGameArt, 78,624 triangles, nameless material): looks machine-made, origin unclear (guess)
- From memory, not checked: Sonniss GDC bundles, Zapsplat, Pixabay, Mixkit: fine inside a game, but raw files may not lie in a public repository. BBC sounds: not commercial
- **Rule:** open every folder and look for a licence text and for "mixamo" in the file (`grep -a -i mixamo`) before it goes into the game

# BLOCKED SITES: exact pack, exact host
| Pack | Host | Needed? |
|---|---|---|
| Universal Animation Library 1 and 2, Pro or Source (rifle set, more zombies), paid | quaternius.itch.io (files come from an itch.io storage host, name not checked) | Good, but needs money and an account: the owner downloads it in the browser and hands it over, opening a host does not help |
| 100STYLE, all movements, CC-BY 4.0 (from memory: with zombie, drag-leg and limp walks) | zenodo.org | Nice for the infected |
| A heavy diesel truck: idle, load, brake air, CC0 | freesound.org (originals need a login; previews on cdn.freesound.org) | Biggest hole in the sounds. The owner has to fetch it |
| Poly Haven 4K and new things | dl.polyhaven.org, api.polyhaven.com | No, 1K and 2K are on GitHub |
| ambientCG 4K | ambientcg.com | No |
| OpenGameArt | opengameart.org | No, mirrored |
| Kenney, KayKit | kenney.nl, kaylousberg.itch.io | No, mirrored |
Hosts of Poly Haven, ambientCG and OpenGameArt are taken from the mirror's manifests; itch.io, zenodo and freesound from memory.

# ALSO GOOD, less important
- **CMU motion capture, BVH:** https://github.com/una-dinosauria/cmu-mocap, 2,548 files. Read in READMEFIRST.txt: "This data is free for use in research and commercial projects worldwide", credit line wanted ("The data used in this project was obtained from mocap.cs.cmu.edu ..."). Real people: 20_08/21_08 zombie march, 13_33 climb ladder, 40_06-09 climb and jump over a stool (near to a vault), 22_12 stumble. Not downloaded; raw, needs cleaning

# SKIPPED (time)
- No clip was watched moving, no sound was heard, no model was drawn by us. Only names, bones, seconds, triangles, loudness and previews
- Not opened: npm `game-sound-effects` (997), `@netforge/asset-library-files`, `@nice2dev/assets-3d-games`; GitHub Touhid-HZ/shooter-asset-library (3,309 GLB), Tiddybub/3d-assets (28,823 files), LibreQuake, Freedoom; Unity's free smoke and fire flipbooks; MakeHuman (makehumancommunity/makehuman-assets not found under that name; npm `dramatis` holds only code, no bodies); Mesh2Motion fox for the dog only by name
- general-household-sound-effects (1.7 GB) left out because of its size

# HOW TO USE IT (idea)
- Bake about 40 clips once into a table for our 17 points: 40 x 1.9 s x 30 pictures x 17 points x 3 numbers x 2 bytes = about 235 KB
- Everything has to fit into one html file (plan: under 9 MB, today 4.2 MB): guns and models must be cut, thinned and compressed first
- Every pack that goes in: a line in `games/rust-rig/assets/CREDITS.md`

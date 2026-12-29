# Free resources for Rust Rig (movements, sounds, models, surfaces)

<!-- STATE BLOCK: keep up to date after every pack -->
- **State:** working
- **Asked:** find free packs that we can get from here (github.com, raw, codeload, npm), that may be SOLD in a game; check licence texts and open samples. The owner said YES to movements, sounds AND models (29 Dec), so models count as much as movements: one author or one pack family with one look is better than ten different ones. For blocked sites: name the exact pack and the exact download host.
- **Done:** what is reachable; M1 Mesh2Motion, M2 UAL 1+2, M3 KayKit animations, D1 Zombie Apocalypse Kit, D2 gun pack: all downloaded, licence read, opened
- **Next:** pictures of M1 to D2 in a browser without a screen (contact sheets in `notes/res-pics/`), then the big mirror zuujis-cc0 (Poly Haven, ambientCG, OpenGameArt): topics/sounds*.md, decals.md, sky-night.md, vehicles.md in ext-res/zuujis-cc0__cc0-catalog
- **Not sure:** nothing yet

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
- Same skeleton as M1 (M1 has one bone more, `head_leaf`), so both can be mixed. Cleaner originals of the M1 clips: Walk_Loop, Jog_Fwd_Loop, Sprint_Loop, Crouch_*, Driving_Loop, Fixing_Kneeling, Pistol_*, Zombie_Walk_Fwd_Loop, Zombie_Scratch, ClimbUp_1m, Walk_Carry_Loop, LayToIdle, Slide_*, Melee_Hook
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

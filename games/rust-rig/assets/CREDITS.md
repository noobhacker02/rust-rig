# Picture sources

All pictures here are CC0 1.0 (public domain). They were scaled to 1024 or 512 pixels and saved as WebP.

| File | Original | Author and page |
|---|---|---|
| sand | Sand 01 | Rob Tuytel, polyhaven.com/a/sand_01 |
| gravel | Grass Path 3 | Rob Tuytel, polyhaven.com/a/grass_path_3 |
| moss | Forest Ground 01 | Rob Tuytel, polyhaven.com/a/forrest_ground_01 |
| planks | Weathered Brown Planks | Dimitrios Savva, Rico Cilliers, polyhaven.com/a/weathered_brown_planks |
| siding | Brown Planks 04 | Rob Tuytel, polyhaven.com/a/brown_planks_04 |
| wood | Fine Grained Wood | Rob Tuytel, polyhaven.com/a/fine_grained_wood |
| stain | Concrete Wall 003 | Dimitrios Savva, Rico Cilliers, polyhaven.com/a/concrete_wall_003 |
| brick | Brick 4 | Rob Tuytel, polyhaven.com/a/brick_4 |
| brick2 | Red Bricks 04 | Rob Tuytel, polyhaven.com/a/red_bricks_04 |
| tiles | Floor Tiles 06 | Rob Tuytel, polyhaven.com/a/floor_tiles_06 |
| green | Green Metal Rust | Rob Tuytel, polyhaven.com/a/green_metal_rust |
| plate | Blue Metal Plate | Rob Tuytel, polyhaven.com/a/blue_metal_plate |
| leather | Brown Leather | Rob Tuytel, polyhaven.com/a/brown_leather |
| rock | Rock 05 | polyhaven.com/a/rock_05 (was Texture Haven) |
| cracks | Sandstone Cracks | polyhaven.com/a/sandstone_cracks (was Texture Haven) |
| bark | Bark Brown 02 | polyhaven.com/a/bark_brown_02 (was Texture Haven) |
| concrete | Concrete034 | Lennart Demes, ambientcg.com/view?id=Concrete034 |
| snow | Snow003 | Lennart Demes, ambientcg.com/view?id=Snow003 (was cc0textures.com) (smoothed, grain added) |
| corr | Corrugated Steel 009 | Lennart Demes, ambientcg.com/view?id=CorrugatedSteel009 |
| stone | Stone Brick Wall 001 | Dimitrios Savva, Rico Cilliers, polyhaven.com/a/stone_brick_wall_001 |
| smoke | made for this game | our own noise volumes, no outside source |

Fetched on 2026-12-26 from two npm packages: `@nice2dev/assets-2d` 1.2.0 (its THIRD_PARTY_NOTICES.md lists every picture with author, page and CC0 1.0) and `aframe-enviropacks` 0.10.0 (rock, cracks, bark, snow; its Readme.md says "Textures from Texture Haven and CC0 Textures licensed CC0"). No code from either package is used.

# Movement sources

| Used as | What | Author, source, licence |
|---|---|---|
| `assets/moves.bin` (13 movements of the infected: four walks, two runs, four ways to stand, clawing, screaming, getting up) | Mesh2Motion, animations for the human figure, files in `static/assets/human/animations` | Scott Petrovic and helpers, github.com/scottpetrovic/mesh2motion-app, state 342da14 of 29 Nov 2026. CC0 1.0, see `LICENSE-CC0.MD` there. Read on 29 Dec 2026: may be sold, no name needed. We name them anyway |

Only the movements were taken, no figures. `tools/moves.mjs` turns them into our own format and says how to do it again.

# Hand source

| Used as | What | Author, source, licence |
|---|---|---|
| `assets/hands.bin` (the shape of one hand, 1441 points: own hands, friends and raiders) | "Modular Character Outfits - Fantasy" (Standard), the right hand of `Male_Ranger.gltf` | Quaternius, taken from github.com/Mesh2Motion/mesh2motion-assets, folder `CC0-packs/Quaternius` (state 5f5b234), `License_Standard.txt` there: CC0 1.0 |

Only the shape of one hand was taken, none of the pictures and no code. `tools/hands.mjs` fits it to our own bones and says how to do it again. Glove, skin and sleeve are painted by the game itself (`src/handskin.js`).

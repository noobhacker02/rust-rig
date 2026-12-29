# Every wish of the owner, and what is really there (helper "The owner's eye", 29 Dec)

- **State:** done (cut short on purpose, the usage limit is close)
- **Asked:** check the game against EVERYTHING the owner asked for, find the function for each wish, judge the looks, one line per wish, then a report (max 700 words)
- **Done:** all papers, all 41 pictures in pictures/, 13 fresh ones by the helper "player" (P: = notes/player/), code for looks, feel, fun and fear
- **Next:** nothing. Whoever goes on: check the lines with "(nd)" in the code, and play the ones where it says "not judged"
- **Not sure / skipped:** no browser, no test was run by me. How it drives, sounds and moves: not judged by me (numbers in feel.md are that helper's). (nd) = not checked in depth, only that the function is there or what the papers say
- P:04, 08, 13, 21 to 27, 30, 31, 33 I looked at myself. P:01, 02, 03, 05, 06, 10, 11, 14 are the marks of the helper "player", not mine
- Marks: [LOOKS] [FEELS] [FUN] = belongs to the three things that bug the owner most

Nr | Wish | Date | State | Proof (src/ if nothing else is said) | What is missing

## Playing together
1 | One screen, 1 to 4 people | 26 | GOOD | look.js:461, join.js:17 | -
2 | Controllers | 26 | WEAK | input.js:100-196 | never tried with a real one, buttons cannot be changed [FEELS]
3 | Easy aim | 26 | GOOD | players.js:3852, settings.js:120 | -
4 | Aiming down the guns | 26 eve | WEAK | players.js:2921, 2026-12-28-newguns.jpg | the stock fills the middle of the picture [LOOKS] [FEELS]
5 | Throw, drop, pick up on a controller | 26 eve | GOOD | players.js:3733-3766 (nd) | -
6 | PC first, web version for tests | 26 | GOOD | index.html (nd) | -
7 | Everybody can read their part of the screen | 26, 27 | WEAK | P:26, P:27 | text lies on the gauges, views nearly black or all brown [LOOKS]

## The start
8 | Menu: "so sad, make it nice" | 27 | WEAK | shell.html:78-95, P:01 | dark road, the truck is not lit [LOOKS]
9 | Menu fits small screens | 27 | GOOD | 2026-12-27-menu-phone.jpg (nd) | -
10 | Picture not blurry | 27 | GOOD | settings.js Picture (nd) | -
11 | Settings for everything | 27 | HALF | settings.js:34-86 | keys and buttons, page of sounds, motion blur, difficulty
12 | Start on foot where nothing happens | 27 | GOOD | monsters.js:214, yard.js | -
13 | "At some random place" | 27 | MISSING | places.js:7124, 7281 | there is one yard, always the same [FUN]
14 | Put your truck together | 27 | GOOD | yard.js:43-54, 118-131 | -
15 | Put your car or pickup together | 27 | HALF | yard.js:76-87 | they stand ready, nothing to fit
16 | Parts and things to add | 27 | GOOD | gear.js PAGES (nd) | -
17 | Choose the guns there | 27 | WEAK | yard.js:64, P:10, P:11 | an empty wooden barn with small guns on a counter [LOOKS]
18 | Clothes and gear there | 27 | WEAK | yard.js:158, P:13 | coats hang like padded bags [LOOKS]
19 | Gate, then the goal on the screen | 27 | GOOD | yard.js:276-323, story.js objective | -
20 | Film before the name | 27 | WEAK | intro.js:40-177, P:02 to 06 | no voice, infected stand like dolls [LOOKS] [FUN]

## Truck and cars
21 | Real driving physics | 26 | GOOD | drive.js, truck.js sub | -
22 | Driving must feel nice | 26 eve | WEAK | feel.md (not mine): 0-50 km/h 6.2 s, top 74 km/h, the back never steps out | needs work and the owner's word [FEELS]
23 | Truck breaks piece by piece | 26 | GOOD | players.js:2340-2433 | -
24 | Winch | 26 | GOOD | truck.js:1391-1500 | -
25 | Repairs and tyres | 26 | GOOD | players.js:2350-2433 | -
26 | Cars can be fixed | 26 | GOOD | gear.js:1460-1496 | -
27 | Doors open and close when getting in and out | 27 | GOOD | doors.js, cars.js | -
28 | A door breaks off while driving | 27 | GOOD | doors.js | -
29 | Lock the doors, or raiders open them | 27 | GOOD | doors.js, raiders.js:2065 | -
30 | More than one truck, choose the first | 26 eve | GOOD | shell.html, truck.js:2133 | -
31 | Change the truck on the road | 26 eve | GOOD | players.js:2137-2155, story.js:103-110 | -
32 | Change the engine | 26 eve | GOOD | players.js:2100-2120 | -
33 | Stripes and paint | 26 eve | GOOD | gear.js PAINTS | -
34 | Useful customising | 26 eve | GOOD | gear.js:451-473 | -
35 | Upgrade the cars too | 26 eve | WEAK | gear.js:600-605 | five things, no lamps, stripes, harpoon
36 | More kinds of front parts, chosen and fitted | 27 | HALF | gear.js FRONTS, CUPS | truck 5, every car only one plough
37 | Spikes and side parts | 27 | GOOD | gear.js spikes, hub (nd) | -
38 | Guns on the vehicles | 27 | GOOD | gear.js:640-650 | -
39 | Drive raiders' cars and use their guns | 26 | GOOD | gear.js:130, players.js:2728 | -
40 | Take and loot their cars | 26 | GOOD | gear.js:1506-1530 | -
41 | More body types | 27 | GOOD | cars.js:27-322, 12 kinds | -
42 | Realistic car bodies | 26, 27 | WEAK | bodies.js:19 SPEC (10 kinds) | better, still simple next to the truck [LOOKS]
43 | Buggy and tanker made again | 27 | DROPPED | PLAN3.md 4b "were looked at and stay as they are", not in CHANGES.md | tell the owner or make them [LOOKS]
44 | Every vehicle its own tank, shown | 27 | GOOD | cars.js:26-295 | -
45 | Bigger roads, several lanes | 27 | HALF | world.js:25-27 | full width only s 16 to 108: 92 of 2080 m [LOOKS] [FUN]
46 | Full of cars left behind | 27 | GOOD | places.js motorway, avenue, stranded | only there
47 | Written reference from the films and series | 27 | MISSING | REFERENCES.md names none | -
48 | All cars and things made so far made again | 27 | MISSING | PLAN3.md 4b open | [LOOKS]

## The list for a driving game (28 Dec)
49 | Round wheel arches | 28 | GOOD | bodies.js arch | -
50 | Asphalt | 28 | GOOD | mats.js:444-476 | -
51 | Forest drawn in one go | 28 | GOOD | world.js:773 | -
52 | Clouds with real depth | 28 | MISSING | look.js:32-40, flat noise | [LOOKS]
53 | Gloss of the paint | 28 | GOOD | coach.js:865-976 | -
54 | Tail lights | 28 | GOOD | carbody.js:102, cars.js:1400 | -
55 | Light gets weaker with distance | 28 | GOOD | look.js:100-103 | -
56 | Tyre smoke | 28 | GOOD | fx.js:709 | -
57 | Skid marks | 28 | GOOD | tracks.js | -
58 | Steering wheel follows the wheels | 28 | GOOD | truck.js:2462, cars.js:1396 | not seen moving
59 | Motion blur with a switch | 28 | MISSING | not in look.js, not in settings.js | [FEELS] [LOOKS]

## How everything moves
60 | Jump, slide, vault, climb, kick like Dying Light | 26 | GOOD | players.js:3265-3350, 3471-3526 | feel not judged [FEELS]
61 | Throw things | 26 | GOOD | players.js:3733 | -
62 | In, out, change seats, dragged out | 26 | GOOD | players.js:2618, 2831, 1936 | -
63 | Picking up, fixing, grabbing fluid | 27 | GOOD | hands.js | the owner has not looked yet [FEELS]
64 | Infected running fluid, with weight | 27 | WEAK | 2026-12-27-running.jpg, all by formula in body.js | look like wooden puppets [LOOKS] [FUN]
65 | Everything else fluid | 27 | HALF | PLAN3.md 1j | runner's hand jumps 51 cm, caller's arm in walls [FEELS]
66 | The bat not like a door | 28 | GOOD | blow.js, 2026-12-28-bat.jpg | -
67 | Every other hit and action too | 28 | HALF | gear.js:1036-1052: a bomb appears 0.5 m before the camera, no arm. monsters.js: a hit is only `m.reach = 1` | bombs, push, hits of raiders and infected [FEELS]
68 | Hands never go through guns | 28 | GOOD | fingers.js, grips.js, 2026-12-28-hands.jpg | -
69 | Hands and arms that look real | 26, 28 | WEAK | P:24, P:31, 2026-12-28-gates.jpg | red felt sausages, grey lumps with pale tips [LOOKS]
70 | Doors of houses: a hand, weight | 28 | GOOD | leaves.js, 2026-12-28-doors-throw.jpg | arm through the door still open

## Physics
71 | Real physics | 26 | GOOD | objects.js, truck.js | -
72 | Things never overlap | 26, 28 | WEAK | body.js:5190: limp bodies do not know each other. bodies.js:715 + cargo.js:18: painted can and real can in the same place | [LOOKS]
73 | Arms and legs never through things or each other | 26, 28 | HALF | PLAN3.md 4e 0b, 1j | crouching, sitting, walking not looked at, no test [LOOKS]
74 | Things move when pushed, hit, thrown | 26 | GOOD | objects.js:422 | -
75 | Limp bodies, the jerk | 26 | GOOD | body.js:5190, chase.js:14 | -
76 | Things break | 26 | GOOD | breaks.js | -
77 | Physics proper everywhere | 27 | HALF | see 72, 73 | -
78 | Loose things stay where you leave them | 26 eve | GOOD | (nd) | -
79 | Cans really in the truck | 26 eve | GOOD | cargo.js:94-131 | -
80 | No fake cans, no fake loot | 26 eve | HALF | bodies.js:715 paints a can into every pickup and crew cab; shelves places.js:3504, 4777 | -
81 | No petrol without room in a jug | 26 eve | GOOD | gear.js:1399-1427, 1533 | -
82 | Big, good explosions | 26 | GOOD | breaks.js:411-560 | no picture exists, not seen by me [LOOKS]

## Enemies
83 | Several kinds of monsters | 26 | GOOD | monsters.js:22-33 | -
84 | Monsters that are truly scary | 26 (2x) | WEAK | P:04, running.jpg; only grab.jpg is good | stand like dolls [FUN] [LOOKS]
85 | Fallout looked at and written down | 26 | GOOD | MONSTERS.md | -
86 | Scares with a button to escape | 26 | GOOD | players.js:1775-1930 | -
87 | Scares that scare | 26, 29 | WEAK | lies.js:19-42 | who sits in the truck and is not bitten gets none from scare(), and that is most of the trip [FUN]
88 | Runners from the sides and behind | 26 | GOOD | chase.js:153-193 | -
89 | Ram them, with a proper hit | 26 | GOOD | chase.js:29-83 | -
90 | Huge ones block the road | 26 | GOOD | chase.js:194-214 | first one only after 640 to 730 m [FUN]
91 | They catch up when you slow down | 26 | GOOD | chase.js:101 | -
92 | Roadblocks, chases, they raid you | 26 | WEAK | story.js raidT: first chase after 150 to 200 s of driving, none in the forest. The desert is 765 m, 46 s at 60 km/h (calculated, not played) | chases come too late or never [FUN]
93 | Raiders climb on, steal petrol | 26 | GOOD | raiders.js:2346, 2845 | -
94 | Raiders look like Mad Max | 26 | WEAK | body.js:2725 (red-brown top, cream trousers), 2868; raiders.jpg, bomb.jpg | the desert gang still looks like lifeguards [LOOKS]
95 | Their cars look like Mad Max | 26 | GOOD | P:23 (nd) | -
96 | Raiders act like people | 26 eve, 28 | HALF | raiders.js:470-510; PLAN_AI.md 3 half, 4 open; test/camp.cjs red | [FUN]
97 | Infected act like animals | 28 | MISSING | no smell, no pack for runners in monsters.js; PLAN_AI.md 5, 6 open | [FUN]
98 | Enemies see less in haze and dark | 26 | GOOD | monsters.js:1552, raiders.js:686 | -
99 | Nothing bites through walls | 28 | HALF | monsters.js:1935 and popLantern do not ask los | -

## Lies
100 | Only after a bite | 26 | GOOD | lies.js:19-42 | -
101 | Antidotes | 26 | GOOD | gear.js:1009 | -
102 | The meter never lies | 26 | GOOD | lies.js:1-3 | -

## World
103 | Desert | 26 | WEAK | P:33, 2026-12-28-desert.jpg | bare, one carpet of noise [LOOKS]
104 | Forest | 26 | GOOD | P:21 | too dark, see 115
105 | Snow | 26 | GOOD | P:22 | -
106 | City | 26 | WEAK | P:23, P:27 | brown on brown [LOOKS]
107 | Pumps, buildings, garages | 26 | GOOD | places.js | -
108 | Places arranged sensibly | 26 | WEAK | P:31 | big empty hall, one shelf, one counter [LOOKS]
109 | Bad weather of every kind | 26 | GOOD | look.js:613-629 | -
110 | Realistic rain and darkness | 26 | GOOD | look.js (nd) | -
111 | Realistic snow | 26 | HALF | PLAN3.md 4d | does not build up
112 | Better buildings | 26 | HALF | 2026-12-28-shops.jpg, P:30, PLAN3.md 4d | bolder houses open [LOOKS]
113 | Open world, your own order, places to find | 28 | MISSING | world.js:345-346: everybody is held within 74 m of the road; road 2080 m | not begun [FUN]
114 | A point to reach | 28 | GOOD | story.js CHECK | -

## Light
115 | See the road, torch and lamps that light | 26 (2x) | WEAK | P:21, P:22, P:27 | small patch of light, nothing on snow, city is fog [LOOKS] [FEELS]
116 | No rings, clean beams | 26 | GOOD | look.js:155-178 | -
117 | Not inside a head after sliding | 26 | GOOD | (nd) | -

## Looks
118 | A style of its own, One Piece's spirit | 26 | WEAK | only the truck has it (P:14) | [LOOKS]
119 | Real parts, not boxes | 26 | HALF | truck, cars, guns yes; houses and shops are boxes (P:10, P:30) | [LOOKS]
120 | Graphics "100x better" | 26 eve | WEAK | all pictures | [LOOKS]
121 | Better materials, Fab | 26 | HALF | assets/CREDITS.md: 20 free photos, nothing from Fab | [LOOKS]
122 | People you can read at a glance | 28 | WEAK | 2026-12-28-clear.jpg; good only from behind in the cab (P:25) | [LOOKS]
123 | Nothing on a body cuts through another | 28 | HALF | PLAN3.md 4e 0b | hair, satchel, raiders' kit [LOOKS]
124 | Players with more depth | 28 | WEAK | 2026-12-28-clothes.jpg | before and after hardly differ [LOOKS]
125 | Raiders with more depth | 28 | WEAK | 2026-12-28-raiders.jpg | legs like tubes, white hands [LOOKS]
126 | Infected with more depth | 28 | DROPPED | PLAN3.md 4e 1 "stay as they are since this morning", not in CHANGES.md | [LOOKS]
127 | Guns pass the nine lines | 28 | HALF | PLAN3.md 4e 2; P:30, P:31 | big smooth blocks in your own hand, toy shells [LOOKS]
128 | Guns with many more parts | 26 | WEAK | 2026-12-28-guns.jpg | before and after nearly the same [LOOKS]
129 | Grounded people, no flesh parts | 26 | GOOD | - (nd) | -

## The game
130 | Scanner or gun, one button | 26 | GOOD | players.js:3810 | -
131 | Several guns and swapping | 26, 28 | GOOD | racks.js, 2026-12-28-swap.jpg | -
132 | More guns | 26, 26 eve, 28 | GOOD | gear.js:22-125, 13 to carry, 3 for vehicles, 3 tools | third new one undecided
133 | Loot, health, upgrades, keeping things | 26 | GOOD | gear.js (nd) | -
134 | Crafting | 26 | GOOD | gear.js:436-450, 11 things | -
135 | Petrol from one to the other | 26 | GOOD | gear.js:1395-1440 | -
136 | A bag you see, room runs out | 28 | GOOD | bag.js:42 | bigger bag, PLAN_BAG.md 5
137 | Nice inventory, give, put in the truck | 28 | GOOD | inv.js, 2026-12-28-inventory.jpg | -
138 | No boring small games | 26 | GOOD | (nd) | -
139 | Fun first, silly with friends | 26, 29 | WEAK | events.js is empty (6 lines), TEAM.md C5 to C8 not begun | things that happen on the road [FUN]
140 | Clear, simple words | 26, 26 eve | GOOD | (nd), see 7 | -
141 | Good sounds | 28 | WEAK | sound.js:1002 list is not in the settings | nobody has ever listened [FUN] [FEELS]
142 | It must not lag | 27 | HALF | bench.js | no number from the owner's computer [FEELS]

## Learning and working (not checked in depth)
143 | Mad Max looked at and written down | 26 | GOOD | RAIDERS_AND_CARS.md | -
144 | Go through lots of code on GitHub | 26, 29 | WEAK | REFERENCES.md: three npm packages, no game | runs today
145 | The ten Godot projects | 28 | MISSING | REFERENCES.md names none | -
146 | Study the owner's assets | 27 | MISSING | no ASSETS.md | waits for the owner's files
147 | Work like the owner's repositories | 29 | GOOD | HOW_WE_WORK.md "The owner's way", since this morning | -
148 | Link and pictures up to date | 27 | GOOD | index.html of 28 Dec 12:14 | -
149 | Look at every picture as a player | 26, 27 (2x) | WEAK | 2026-12-28-railway.jpg shows no bridge and no train | -
150 | Codex and Claude together | 27 | HALF | TEAM.md: 2 of 9 jobs done | nothing new from Codex
151 | Write everything down | 26 to 29 | WEAK | WISHES.md table is still of 27 Dec and wrong in places | bring it up to date
152 | Everything on GitHub, new home | 26, 27 | GOOD | git | -
153 | Go on by itself after every limit | 26 to 29 | HALF | no hook in .claude/ | -

Not counted: real app and selling (the owner said later). "Everybody has something to do" (WISHES.md table) has no quote by the owner, it is our idea 4.

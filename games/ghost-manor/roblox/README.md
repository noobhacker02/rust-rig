# Ghost Manor for Roblox: what is ready, what has to be tried

`GhostManor.rbxlx` is a place file. Open it in Roblox Studio with **File > Open from File**. It is plain text and is made by `node roblox/make.mjs` from the same lists as the browser game. Nothing has been posted yet. The owner said yes to posting on 31 Dec 2026; the last click is theirs.

**Nobody has opened it in Studio yet.** We only read it back and drew it (`node test/roblox.cjs`): the house and all things stand where they stand in the game.

| In the file | What |
|---|---|
| `Workspace/GhostManor/House` | walls, floors, stairs, shelves, fixed furniture |
| `Props` | 147 things that can be knocked over, each a model with its noise, how loud, how heavy, breaks or not |
| `Doors`, `Lamps`, `Levers`, `Spawns` | 3 doors, 11 lamps with shadows, 5 places for jobs, places to start |
| `ReplicatedStorage/Configs/GameConfig` | every number of the game: speeds, noise, guns, rounds |
| `ServerScriptService/Setup` | welds the things together and lets them go, hangs the doors |
| `ServerScriptService/ShadowTest` | the first test, see below |

## Test and post, step by step (the owner)
1. Open Roblox Studio, **File > Open from File**, take `GhostManor.rbxlx`. Press **Play**. Alone is enough in Studio.
2. Look at: do I stand on the floor, is it dark and warm, do the shadows lie at the feet, does a light switch work (E), does a job work (hold E), does the shop open (B). In Studio everything in the shop can be tried for free. Send pictures of what is wrong.
3. **File > Publish to Roblox**, new game. It stays private until you make it public.
4. Play it once from the Roblox website with a friend (two players are needed there).
5. In the Creator Dashboard: answer the questions about the content (toy guns, no blood), then make it public.

### Earning Robux
Make one **Pass** in the Creator Dashboard for each item, set its price there, and write its number behind `id` in `Shop.luau` (or send us the numbers). While a number is 0 the shop says "Soon". Only looks, never an advantage.

## Try first, in this order
1. **Press Play and go to the lounge.** Three figures stand before the fire. Does number 2 (invisible) throw a shadow on the wall? Take a picture. If not: does number 3 (nearly invisible)?
2. Do the things lie still? Do they fall when you walk into them? Do the doors swing and shut?
3. Is it dark and warm like in the browser? Lamps in Roblox reach 60 studs at most and count brightness in another way, so we expect to tune this.
4. Does it run smoothly on the laptop, and on a phone?

If 1 is no: we draw the shadow ourselves, a dark flat shape on the wall, placed by a ray from the lamp through the hider.

## The game, to look at in Studio
`Show.luau` has the times and the poses, `Stage.luau` draws the show, `Player.client.luau` is what one player sees and presses, `Game.server.luau` decides. Test > Start with 2 or more players shows all of it.

Done as scripts, tried only with made-up players (`node test/luau.mjs`, which knows no real physics and no pictures): 3-2-1 and START while all walk about, the light and the change in the room, who-is-who picture, hiders as an outline, pushing (F, or the button), falling and getting up, bumping into each other, levers, shots, finale, victory stage with the losers at the sides.

1. **Outline:** is a hider with Transparency 0.985 still given a thin line by the Highlight? If not, make `THIN` in `Player.client.luau` smaller. How much does a robot see?
2. **Falling:** does a pushed body fall loosely and stand up again, with old and new joints? Do the limbs shake, or stay in the floor? Can the player walk at once after it?
3. **Bumping:** do two running players really fall? The server only knows their speed a moment late. `FallSpeed` in the config.
4. The change: do arms and legs move while the body floats, do the robot parts sit well, does whoever changes see it from the front and then through the own eyes?
5. Does the view turn softly to whoever was chosen, without fighting the mouse?
6. **Sounds:** only the few files that Roblox still ships are used, as a stopgap. Are they heard, and are they bearable?
7. Texts and buttons on a small phone and on a tablet. Does Run hold while the finger moves? Doors: does the spring feel right?

A changed computer can still walk faster or show hidden hiders.

## Still to do before it can be posted
- [ ] The tests above
- [x] A review of the new scripts (31 Dec: 12 faults, repaired)
- [ ] A review of the older pushing, falling and new show scripts by somebody who did not write them
- [x] Moving, noise, guns, levers, pushing, rounds as Luau, with the server deciding hits, levers, falls and sides
- [ ] Hunters' computers are not told where a hidden hider is, as far as Roblox lets us
- [ ] Controls for phones: buttons are there, nobody has tried them
- [ ] Wallpaper, rugs, paintings and sounds uploaded with the owner's account
- [ ] Only our own name and looks: check that nobody on Roblox uses "Ghost Manor" already
- [ ] Roblox's questions about the content (toy guns, no blood) answered by the owner
- [ ] A round with real friends on a private server

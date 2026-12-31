# Ghost Manor for Roblox: what is ready, what has to be tried

`GhostManor.rbxlx` is a place file. Open it in Roblox Studio with **File > Open from File**. It is plain text and is made by `node roblox/make.mjs` from the same lists as the browser game. Nothing has been posted to Roblox. That happens only when the owner says so.

**Nobody has opened it in Studio yet.** We only read it back and drew it (`node test/roblox.cjs`): the house and all things stand where they stand in the game.

| In the file | What |
|---|---|
| `Workspace/GhostManor/House` | walls, floors, stairs, shelves, fixed furniture |
| `Props` | 147 things that can be knocked over, each a model with its noise, how loud, how heavy, breaks or not |
| `Doors`, `Lamps`, `Levers`, `Spawns` | 3 doors, 11 lamps with shadows, 5 levers, places to start |
| `ReplicatedStorage/Configs/GameConfig` | every number of the game: speeds, noise, guns, rounds |
| `ServerScriptService/Setup` | welds the things together and lets them go, hangs the doors |
| `ServerScriptService/ShadowTest` | the first test, see below |

## Try first, in this order
1. **Press Play and go to the lounge.** Three figures stand before the fire. Does number 2 (invisible) throw a shadow on the wall? Take a picture. If not: does number 3 (nearly invisible)?
2. Do the things lie still? Do they fall when you walk into them? Do the doors swing and shut?
3. Is it dark and warm like in the browser? Lamps in Roblox reach 60 studs at most and count brightness in another way, so we expect to tune this.
4. Does it run smoothly on the laptop, and on a phone?

If 1 is no: we draw the shadow ourselves, a dark flat shape on the wall, placed by a ray from the lamp through the hider.

## The show, to look at in Studio
`Show.luau` has the times and the poses, `Stage.luau` draws them, `Game.server.luau` decides. Test > Start with 2 or more players shows all of it.
1. Lobby: is everybody plain green, with a face? (The face is Roblox's own, or two eyes when there is none.)
2. The change: do the arms and legs move while the body floats? Do the robot parts sit well on the body? Is the cone of light seen in the dark?
3. After it: does the robot look through the own eyes, do the hiders see their own see-through body from behind, does the mouse work again?
4. After somebody was caught: does the body fall loosely, also with Roblox's new joints?
5. End: are the texts well placed on a small phone, are the phone buttons back in the next lobby?

## Still to do before it can be posted
- [ ] The four tests above
- [ ] Moving, noise, guns, levers, rounds as Luau, with the server deciding hits, levers and sides
- [ ] Hunters' computers are not told where a hidden hider is, as far as Roblox lets us
- [ ] Controls for phones (most Roblox players have one)
- [ ] Wallpaper, rugs, paintings and sounds uploaded with the owner's account
- [ ] Only our own name and looks: check that nobody on Roblox uses "Ghost Manor" already
- [ ] Roblox's questions about the content (toy guns, no blood) answered by the owner
- [ ] A round with real friends on a private server

# People and animals that think (PLAN3 4f, 6)

The owner, 28 Dec: "make AI more realistic", one by one. This is the list first. Every point is one step: build, a test that measures it, a picture or a few frames, review by somebody else.

## What they can do today (read in the code, 28 Dec)
**Raiders** (`raiders.js`): see less in the dark, in storm, behind walls and when you crouch; hear shots; run to cover, lean out, shoot in bursts, change cover; one keeps shooting, one goes round, one comes close; look for you where they lost you, each in another corner; give up or run away when hurt; pull you out of a slow truck; sneak in for fuel; do not shoot through each other.
**Infected** (`monsters.js`): come to sounds and light, circle you when there are several, look round the last place twice, go for doors, fight raiders, one plays dead, strays are scared by bangs.

## What is not real yet
1. **They shout things that are not true.** "Reload! Cover me!" comes at random. Nobody reacts to it
2. **Everybody knows only what they see themselves**, but when a fight starts all of a camp know where the truck is, also those who saw nothing
3. **Ammunition never ends**
4. **Jobs are given late.** If the one who keeps shooting dies, it takes 7 to 11 seconds until somebody takes over
5. **Nobody cares about a friend who falls.** Courage only depends on the own wounds
6. **A thrown bomb or a can on fire next to them does not move them.** To check first: what they do with a truck coming at them
7. **Infected find you by eye and ear only**: no smell, blood does nothing, a dead body does not interest them
8. **Infected lose you in two seconds round a corner**, or walk straight to the place where you were, all to the same point

Step 3 has to change what is there (fewer than three left lowers courage, a camp breaks when one is left), not add a second system. The critic would do 5 and 6 before 4: helping the wounded is the most work and is noticed least.

## The steps, in this order
- [x] 1. (built 28 Dec after the critic's review, `test/camp.cjs`; the review of the build by somebody else is still to do) **They talk, and it is true** (points 1, 2, 4). `call()` in `raiders.js`: Contact, Reloading, He's down, Going round, Where did they go. Each has its own sound, reaches 25 m, and does something to those who hear it. Camps that talk, wait or have been paid do not react, nor does anybody in a car, on the truck, creeping or giving up. The words on the screen come at most once in four seconds, the sound does the work. Also fixed: raiders back on their post did nothing in a fight that was still going on, and a camp no longer knows where the truck is unless somebody talked to it
  - Left for later: "Last one!" goes with step 3, "Grenade!" with step 2 (a shout without a movement is a lie again)
- [ ] 2. **They look after their skin** (6). Out of the way of a bomb, fire and a truck. What the critic found:
  - Nobody avoids anything today, and raiders do not hear the ticking or the bang (`gear.js` calls only the infected's `noise`)
  - A pipe bomb kills a normal raider up to 4.8 m, walls do not stop it: run straight away. The fuse is always 2.6 s from the throw
  - Ordinary fire does not hurt raiders yet. First let it (16 every half second, like burning oil), then let them avoid it
  - A separate short movement (`r.dodge`) that does not touch `r.s` and never starts a fight, else a truck that leaves after a deal breaks the deal. Not for a truck under 4 m/s, not while reloading, pulling somebody out or knocked down
  - Ramming stays fun: they react only when the truck is less than 1.2 s away
  - Test, ten times each: bomb at 2 m with 1.6 s left, at least 7 of 10 more than 4.8 m away and alive; with 0.8 s left, at least 8 of 10 hit; truck at 12 m/s through a group, 4 to 6 of 10 hit; at 6 m/s at most 3
- [ ] 3. **Ammunition and courage** (3, 5). Three to five magazines each, then: take a gun that lies near, go in with a knife, or leave. Friends who fall lower the courage of those who see it, the boss who falls most of all; more of them raise it. Running away is falling back to the camp first, only then away. What is left in the gun is what you find on it
  - Test: a raider that fires all the time stops after its magazines; four in a camp, three die in sight of the last: gives up or runs in most cases, and hardly ever when they are eight
- [ ] 4. **They help each other** (5). One who is hurt badly but not dead sits and holds the wound; a friend pulls them behind cover if nobody shoots at them, and stands them up again after some seconds. You can use that or let them go
  - Test: arms of the helper really at the other's shoulders (`limbs`, 9 cm), no body in body
- [ ] 5. **Infected smell** (7, 8). Somebody who bleeds leaves drops; runners and strays follow them from drop to drop, also round corners and into houses, slowly and with the head low. A bandage ends it. Dead raiders and dead infected draw them: they feed, with the back to you, until you come near or a bang. So a body is something to use
  - Test: a bleeding player goes round two corners: found in under 30 seconds; with a bandage: not. A feeding runner is passed at a walk crouched at 4 m, not running
- [ ] 6. **A pack, not a queue** (8). They do not all run to one point: some come round the other side, one waits where you will come out. Strays really hunt as a pack: one shows itself, two come from behind, and they leave when half of them are gone
  - Test: five runners and a player against a wall: they come from at least two sides more than 60 degrees apart

## Rules for all of them
- No cheating: who does not see, hear or smell something does not know it
- Fair: everything dangerous has a sign before it, seen or heard
- Same speed: at most 0.3 ms a picture more with twenty of them, measured. Thinking now and then, not every picture
- Four players: calls are heard from where they come from, the text on the screen at most once every four seconds
- The radio meter never lies, as always

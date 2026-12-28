# People and animals that think (PLAN3 4f, 6)

The owner, 28 Dec: "make AI more realistic", one by one. This is the list first. Every point is one step: build, a test that measures it, a picture or a few frames, review by somebody else.

## What they can do today (read in the code, 28 Dec)
**Raiders** (`raiders.js`): see less in the dark, in storm, behind walls and when you crouch; hear shots; run to cover, lean out, shoot in bursts, change cover; one keeps shooting, one goes round, one comes close; look for you where they lost you, each in another corner; give up or run away when hurt; pull you out of a slow truck; sneak in for fuel; do not shoot through each other.
**Infected** (`monsters.js`): come to sounds and light, circle you when there are several, look round the last place twice, go for doors, fight raiders, one plays dead, strays are scared by bangs.

## What is not real yet
1. **They shout things that are not true.** "Reload! Cover me!" comes at random. Nobody reacts to it
2. **Everybody knows only what they see themselves**, but when a fight starts all of a camp know where the truck is, also those who saw nothing
3. **Ammunition never ends**
4. **Jobs are given once.** If the one who keeps shooting dies, nobody takes over
5. **Nobody cares about a friend who falls.** Courage only depends on the own wounds
6. **A thrown bomb or a can on fire next to them does not move them.** To check first: what they do with a truck coming at them
7. **Infected find you by eye and ear only**: no smell, blood does nothing, a dead body does not interest them
8. **Infected lose you in two seconds round a corner**, or walk straight to the place where you were, all to the same point

## The steps, in this order
- [ ] 1. **They talk, and it is true** (points 1, 2, 4). One list of calls, each belongs to something that happens: "Contact!", "Reloading!", "He's down!", "Going round!", "Lost them!", "Grenade!", "Last one!". A call is a sound: friends within 25 m who are not deaf from a bang get what it says. Who sees you tells where you are; the others know that place, not your place now. While one reloads, the next shoots more. When a job is free, the nearest takes it. **For players: what they shout tells you what they will do**, so listening pays
  - Test: one raider sees a player, two behind a wall do not: they know the place only after the call, and when the player moves on they go to the old place. No call without its cause in 60 seconds of fighting. After the one who keeps shooting dies, somebody else has the job within 3 seconds
- [ ] 2. **They look after their skin** (6). Out of the way of a bomb, fire and a truck, away from it and behind something if they can. Not at once: 0.35 to 0.7 seconds, the brave ones later. Those who are not quick enough are hit
  - Test: a bomb at 2 m: at least 7 of 10 are more than 4 m away when it goes off, nobody inside a wall. Bombs still hit when thrown late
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

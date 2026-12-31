// Every number that decides how the game feels. Units are Roblox units: studs, studs a second, seconds, Parts of density like wood.
// The panel in the game turns them, "Copy for Roblox" gives the same table as Luau.
export const CFG = {
 Gravity: 196.2,
 Big: 1.15, // people and robots are this much bigger than the drawings
 CreepSpeed: 10.5,
 WalkSpeed: 19,
 SprintSpeed: 27,
 HunterSpeed: 18,
 HunterSprint: 23,
 JumpSpeed: 46,
 StaminaSeconds: 4.5,
 PushForce: 1500, // how hard a body pushes furniture
 WalkNoise: 26, // how far a step on wood can be heard
 SprintNoise: 60,
 RugQuiet: 0.45, // steps on a rug: this much of the distance
 PropNoiseSpeed: 9, // a thing that is stopped this suddenly makes a noise
 ShotPush: 16, // what one pellet gives to a thing
 JerkForce: 1, // how wild a body flies when it is hit for the last time
 ShimmerSpeed: 11, // faster than this a hider shimmers a little for hunters who are near
 ShimmerRange: 0, // 0: never. The owner wants only shadows and steps to give a hider away
 BotRings: 0.6, // how surely a robot bot notices the rings on the floor, twice a second
 BotShove: 0.08, // how often a bot that is cornered pushes the robot over
 FallSpeed: 24, // two who meet faster than this both fall over
 HiderSeen: 0, // how well hunters see a hider who is near, 0 is not at all, 1 is like everybody else
 HiderSeenFar: 60, // from here on it is nothing
 HideTime: 10,
 LeverHold: 2.2,
 ClockHold: 3.5, // the clock is wound up bit by bit: what is done stays
 FuseHold: 1.2,
 RobotDown: 4, // a robot pushed from behind lies for this long
 GiggleAfter: 15, // a hider who stays in one spot this long has to giggle
 TurncoatHealth: 50, // one rifle hit. The first hunters have 100 and take two
 HealAfter: 10, // a hider nobody has hit for this long is well again
 HitBigger: 0.55, // a shot that misses a body by less than this many studs still hits
 HitCap: 30, // no single shot takes more from a hider than this: four hits, never one. A gun can have its own
 HitGlow: 0.8, // so long a hider who was hit is green for everybody
 HitRush: 2.5, // and so long they run faster, with full breath: being seen is not the end
 HitRushSpeed: 1.25,
 HitShield: 0.35 // after a hit nothing else counts for this long
};
/** what each number is called in the panel: [name, least, most, step, group] */
export const PANEL = {
 CreepSpeed: ['Creep speed', 3, 14, 0.5, 'Moving'],
 WalkSpeed: ['Walk speed', 8, 24, 0.5, 'Moving'],
 SprintSpeed: ['Sprint speed', 12, 36, 0.5, 'Moving'],
 HunterSpeed: ['Hunter walk', 8, 24, 0.5, 'Moving'],
 JumpSpeed: ['Jump', 20, 80, 1, 'Moving'],
 Gravity: ['Gravity', 60, 300, 1, 'Things'],
 PushForce: ['Push furniture', 200, 6000, 50, 'Things'],
 ShotPush: ['Shot push', 2, 60, 1, 'Things'],
 JerkForce: ['Jerk when hit', 0.2, 2, 0.1, 'Things'],
 PropNoiseSpeed: ['Bump needed for noise', 3, 30, 1, 'Things'],
 HitBigger: ['Shots forgive', 0, 2, 0.05, 'Things'],
 WalkNoise: ['Walk heard from', 5, 80, 1, 'Giveaways'],
 SprintNoise: ['Sprint heard from', 10, 120, 1, 'Giveaways'],
 FallSpeed: ['Fall when bumped at', 6, 50, 1, 'Moving'],
 HiderSeen: ['Hiders seen by hunters', 0, 0.6, 0.02, 'Giveaways'],
 ShimmerSpeed: ['Shimmer above speed', 4, 30, 1, 'Giveaways'],
 ShimmerRange: ['Shimmer seen from', 0, 60, 1, 'Giveaways']
};
/** levers: how many of the five in the house are needed. recharge: seconds until the next lever has power. back: seconds until a hider who was hit comes back as a hunter. finale: how long it lasts */
export const MODES = {
 test: {name: 'Physics room', players: 4, hunters: 0, levers: 5, time: 0, recharge: 0, back: 6, finale: 60},
 quick: {name: 'Quick round', players: 4, hunters: 1, levers: 4, time: 150, recharge: 4, back: 6, finale: 60},
 full: {name: 'Full round', players: 8, hunters: 2, levers: 5, time: 300, recharge: 3, back: 24, finale: 35}
};
export const GUNS = {
 shotgun: {name: 'Shotgun', mag: 4, pellets: 8, spread: 0.05, damage: 18, wait: 0.95, reload: 0.62, each: true, kick: 1, range: 160, noise: 200},
 revolver: {name: 'Revolver', mag: 6, pellets: 1, spread: 0.008, damage: 50, wait: 0.42, reload: 1.9, kick: 0.55, range: 220, noise: 160, push: 3},
 tommy: {name: 'Tommy gun', mag: 24, pellets: 1, spread: 0.035, damage: 20, wait: 0.095, reload: 2.4, kick: 0.22, range: 140, noise: 170},
 blunder: {name: 'Blunderbuss', mag: 1, pellets: 16, spread: 0.13, damage: 12, cap: 45, wait: 0.5, reload: 2.1, kick: 1.7, range: 70, noise: 220},
 rifle: {name: 'Rifle', mag: 4, pellets: 1, spread: 0.003, damage: 55, wait: 1.1, reload: 1.7, kick: 0.9, range: 300, noise: 200, push: 5}
};
export const luau = () =>
 '-- ReplicatedStorage/Configs/GameConfig\nlocal GameConfig = {\n' +
 Object.entries(CFG).map(([k, v]) => `\t${k} = ${v},`).join('\n') +
 '\n\tGuns = {\n' +
 Object.entries(GUNS).map(([k, g]) => `\t\t${k} = { ${Object.entries(g).map(([a, b]) => `${a} = ${typeof b === 'string' ? `"${b}"` : b}`).join(', ')} },`).join('\n') +
 '\n\t},\n\tModes = {\n' +
 Object.entries(MODES).map(([k, g]) => `\t\t${k} = { ${Object.entries(g).map(([a, b]) => `${a} = ${typeof b === 'string' ? `"${b}"` : b}`).join(', ')} },`).join('\n') +
 '\n\t},\n}\n\nreturn GameConfig\n';
/** keys 1, 2, 3...: the guns somebody has, in this order */
export const SLOTS = ['shotgun', 'rifle', 'revolver', 'tommy', 'blunder'];
/** the colours of the robots. The last one: a hider who changed sides */
export const PAINTS = [0xf0a818, 0x1fa3a8, 0xd8452e, 0xece2cc, 0x39b54a];

--!strict
-- The show in numbers: how long each part is, when what happens, how a body stands or dances. The server and every player use the same.
-- Poses are turns of the joints. No animation has to be uploaded: Stage.luau writes them into the joints in every picture.
local C = require(script.Parent:WaitForChild("Configs"):WaitForChild("GameConfig")) :: any
local Show = {}
local sin, abs, min, max, A = math.sin, math.abs, math.min, math.max, CFrame.Angles

-- seconds of each part
Show.LONG = { lobby = 6.5, pick = 3, change = 5.6, hide = C.HideTime, over = 14 } :: { [string]: number }
Show.ON, Show.DOWN, Show.GUN, Show.STAGE = 3.3, 3.8, 4.5, 1.5 -- robot look on, back on the floor, gets the gun. STAGE: from the end of the round to the stage
Show.TOLD, Show.WHO, Show.SHOVE, Show.RISE = 2.1, 2.4, 0.42, 0.6 -- the light stops. WHO: how long the picture of both sides stays. A push, getting up

function Show.soft(x: number): number
	x = math.clamp(x, 0, 1)
	return x * x * (3 - 2 * x)
end
-- when the light reaches the i-th of n places: quick first, then slower
function Show.hop(i: number, n: number): number
	return Show.TOLD * (i / n) ^ 1.7
end
-- how high whoever changes floats, and how far around they are
function Show.rise(t: number): number
	local on, down = Show.ON + 0.2, Show.DOWN
	return if t < on then Show.soft((t - 0.2) / 0.9) * 2.6 + sin(t * 5) * 0.12 * Show.soft(t - 0.4) else 2.6 * max(0, 1 - ((t - on) / (down - on)) ^ 2)
end
function Show.spin(t: number): number
	return math.pi * 6 * Show.soft((t - 0.8) / 2.6)
end
-- how far the others are on the way from green to see-through
function Show.fade(t: number): number
	return Show.soft((t - 4.1) / 1.1)
end

export type Pose = { [string]: CFrame }
local function mix(a: number, b: number, k: number): number
	return a + (b - a) * k
end
-- one pose. t: a clock that is the same for everybody, i: a number of the player, T: seconds of this part of the show. r6: body with six parts, no knees
function Show.pose(act: string, t: number, i: number, T: number, r6: boolean): Pose
	if act == "gun" then -- only the arms, the legs go on walking
		return { armR = A(1.4, 0, -0.1), foreR = A(0.12, 0, 0), armL = A(1.25, 0, 0.45), foreL = A(0.4, 0, 0) }
	end
	if act == "shove" then -- both hands forward and back again. T: how far, 0 to 1
		local f = sin(math.clamp(T, 0, 1) * math.pi)
		return { armR = A(1.55 * f, 0, 0.12), armL = A(1.55 * f, 0, -0.12), foreR = A(0.2 * (1 - f), 0, 0), foreL = A(0.2 * (1 - f), 0, 0) }
	end
	local up, hips, chest, head = 0, CFrame.identity, CFrame.identity, CFrame.identity
	local armR, armL, foreR, foreL = A(0.05, 0, 0.12), A(0.05, 0, -0.12), 0.2, 0.2
	local legR, legL, shinR, shinL = CFrame.identity, CFrame.identity, 0, 0
	if act == "back" or act == "belly" then -- gets up: from lying on the back or on the belly to standing. T: 0 to 1
		local k = 1 - Show.soft(T)
		up = (if r6 then -2.4 else -2) * k
		hips = A((if act == "back" then 1 else -1) * 1.5 * k, 0, 0)
		local bend = sin(math.clamp(T, 0, 1) * math.pi)
		armR, armL, chest = A(0.9 * bend, 0, 0.12 + 0.4 * k), A(0.9 * bend, 0, -0.12 - 0.4 * k), A(-0.3 * bend, 0, 0)
		legR, legL, shinR, shinL = A(0.9 * bend, 0, 0), A(0.5 * bend, 0, 0), -1.1 * bend, -0.8 * bend
	elseif act == "gulp" then
		local s = sin(t * 36 + i) * 0.035
		armR, armL, foreR, foreL, head = A(2.5, 0, -0.3 + s), A(2.5, 0, 0.3 + s), 1.5, 1.5, A(0, s * 3, 0)
	elseif act == "change" then
		local fly = math.clamp(T / 0.7, 0, 1) * (1 - math.clamp((T - 3.5) / 0.25, 0, 1))
		local j = sin(t * 47) * 0.07 * fly * min(1, T / 2)
		local k = if T > 3.75 then 1 - math.clamp((T - 4.25) / 0.35, 0, 1) else 0 -- on one knee, a fist on the floor
		up = Show.rise(T) - (if r6 then 0.92 else 0.9) * k
		hips = A(0, Show.spin(T), 0)
		chest = A(mix(0.22 * fly, -0.55, k), 0, 0)
		head = A(0.45 * fly + 0.35 * k, if T < 4.7 or T > 5.3 then 0 elseif T < 5 then 0.6 else -0.6, 0)
		armR = A(mix(0.05, 0.7, k), 0, mix(0.12, 1.45 + j, fly))
		armL = A(mix(0.05, -0.7, k), 0, mix(mix(-0.12, -1.45 + j, fly), -0.5, k))
		foreR, foreL = mix(0.2, 0.1, max(k, fly)), 0.25
		if r6 then
			legR, legL = A(0.25 * fly + k, 0, 0), A(-0.2 * fly - k, 0, 0)
		else
			legR, legL, shinR, shinL = A(0.25 * fly + 1.45 * k, 0, 0), A(-0.2 * fly + 0.15 * k, 0, 0), -0.6 * fly - 1.5 * k, -0.35 * fly - 1.45 * k
		end
		if T >= Show.GUN then
			local g = Show.soft((T - Show.GUN) / 0.3)
			armR, foreR = A(mix(0.7 * k, 1.4, g), 0, mix(0.12, -0.1, g)), 0.12
			armL, foreL = A(mix(-0.7 * k, 1.25, g), 0, mix(-0.12, 0.45, g)), 0.4
		end
	elseif act == "party" then
		local q, kind = t * 7.4 + i * 0.9, i % 3
		local w = sin(q)
		local hop, u = abs(w), sin(q * 0.5)
		up = hop * (if kind == 1 then 0.35 else 0.9)
		hips, chest, head = A(0, if kind == 1 then u * 0.7 elseif kind == 2 then sin(q * 0.25) * 1.2 else 0, w * 0.16), A(0, 0, -w * 0.14), A(0.1, 0, w * 0.22)
		if kind == 0 then -- waves with both arms
			armR, armL = A(0, 0, 2.7 + w * 0.3), A(0, 0, -2.7 + w * 0.3)
		elseif kind == 1 then
			armR, armL, foreR, foreL = A(1.3 + u, 0, 0.5), A(1.3 - u, 0, -0.5), 1.5, 1.5
		else
			armR, armL, foreR, foreL = A(2.8, 0, 0.2 + w * 0.4), A(0.3, 0, -0.9), 0.3, 1.9
		end
		legR, legL, shinR = A(hop * 0.5, 0, hop * 0.22), A(0, 0, -hop * 0.22), -hop * 0.9
	elseif act == "robo" then
		local beat = t * 2.6 + i * 0.5
		local n = math.floor(beat)
		local f, steps = min(1, (beat - n) * 4), { 1, -1, 0.3, -0.6 }
		local function s(k: number): number
			return mix(steps[(n - 1 + k) % 4 + 1], steps[(n + k) % 4 + 1], f)
		end
		armR, armL, foreR, foreL = A(1.5 * max(0, s(0)), 0, 0.35), A(1.5 * max(0, -s(0)), 0, -0.35), 1.57 + 0.5 * s(2), 1.57 - 0.5 * s(2)
		hips, chest, head, legR, legL = A(0, 0, s(3) * 0.08), A(0, s(1) * 0.45, 0), A(0.05, -s(1) * 0.9, 0), A(0, 0, 0.1), A(0, 0, -0.1)
		if n % 8 > 5 then -- a bow, as a butler should
			chest, head, armR, armL, foreR, foreL = A(-0.75, 0, 0), A(-0.2, 0, 0), A(0.9, 0, -0.35), A(-0.5, 0, -0.3), 1.7, 0.2
		end
	elseif act == "sad" then
		local s = sin(t * 1.6 + i)
		chest, head, armR, armL, foreR, foreL = A(-0.28, 0, 0), A(-0.7, s * 0.25, 0), A(0.35 + s * 0.05, 0, 0.08), A(0.35 - s * 0.05, 0, -0.08), 0.1, 0.1
	end
	hips = CFrame.new(0, up, 0) * hips
	if r6 then -- the trunk is one piece: it bends as a whole and the legs turn back. Arms have no elbow: half of its bend goes to the shoulder
		local back = chest:Inverse()
		return { hips = hips * chest, head = head, armR = armR * A(foreR * 0.5, 0, 0), armL = armL * A(foreL * 0.5, 0, 0), legR = back * legR, legL = back * legL }
	end
	return {
		hips = hips, chest = chest, head = head, armR = armR, armL = armL, foreR = A(foreR, 0, 0), foreL = A(foreL, 0, 0), legR = legR, legL = legL,
		shinR = A(shinR, 0, 0), shinL = A(shinL, 0, 0), handR = CFrame.identity, handL = CFrame.identity, footR = CFrame.identity, footL = CFrame.identity,
	}
end

-- ---- joints: old bodies have Motor6D, new ones AnimationConstraint. Both have Transform. We look which part a joint moves, not how it is called
local MOVES = {
	Torso = "hips", LowerTorso = "hips", UpperTorso = "chest", Head = "head", ["Right Arm"] = "armR", ["Left Arm"] = "armL", ["Right Leg"] = "legR", ["Left Leg"] = "legL",
	RightUpperArm = "armR", LeftUpperArm = "armL", RightLowerArm = "foreR", LeftLowerArm = "foreL", RightHand = "handR", LeftHand = "handL",
	RightUpperLeg = "legR", LeftUpperLeg = "legL", RightLowerLeg = "shinR", LeftLowerLeg = "shinL", RightFoot = "footR", LeftFoot = "footL",
}
type Joint = { it: any, turn: CFrame }
local known: { [Model]: { t: number, l: { [string]: Joint } } } = setmetatable({}, { __mode = "k" }) :: any
local function joints(char: Model): { [string]: Joint }
	local c = known[char]
	if c and os.clock() - c.t < 1 then
		return c.l
	end
	local l: { [string]: Joint } = {}
	for _, d in char:GetDescendants() do
		local moved: Instance?, from = nil, CFrame.identity
		if d:IsA("Motor6D") then
			moved, from = d.Part1, d.C0
		elseif d:IsA("AnimationConstraint") and d.Attachment0 and d.Attachment1 then
			moved, from = d.Attachment1.Parent, d.Attachment0.CFrame
		end
		local name = moved and MOVES[moved.Name]
		if name then
			l[name] = { it = d, turn = from.Rotation }
		end
	end
	known[char] = { t = os.clock(), l = l }
	return l
end
-- a pose is told in the directions of the body (x right, y up, -z front), a joint may lie turned. nil: let go of the joints
function Show.apply(char: Model, pose: Pose?)
	for name, j in joints(char) do
		local r = pose and pose[name]
		if r then
			j.it.Transform = j.turn:Inverse() * r * j.turn
		elseif not pose then
			j.it.Transform = CFrame.identity
		end
	end
end

return Show

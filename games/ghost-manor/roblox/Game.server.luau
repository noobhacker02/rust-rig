--!strict
-- The whole game on the server: which house, the green lobby, who becomes the robot, levers, shots, the last hit, turncoats, who wins, the stage at the end.
-- Players' computers only ask ("I shoot there"), the server decides. Numbers come from ReplicatedStorage/Configs/GameConfig.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Storage = game:GetService("ServerStorage")
local C = require(RS.Configs.GameConfig) :: any
local House = require(script.Parent.House) :: any
local Show = require(RS.Show) :: any
local STUDIO = game:GetService("RunService"):IsStudio()

local net = Instance.new("Folder")
net.Name = "Net"
local function remote(name: string): RemoteEvent
	local r = Instance.new("RemoteEvent")
	r.Name, r.Parent = name, net
	return r
end
local Shoot, Reload, Say, Fx = remote("Shoot"), remote("Reload"), remote("Say"), remote("Fx")
net.Parent = RS

-- what everybody may know: phase, time, levers. As attributes they reach late players too
local state = Instance.new("Configuration")
state.Name = "State"
state.Parent = RS

type Man = { team: string, hp: number, ammo: { [string]: number }, wait: number, shield: number, down: boolean, turn: boolean, back: number, guns: { string }, load: number, hit: number, color: Color3 }
local men: { [Player]: Man } = {}
local score: { [Player]: { caught: number, pulls: number, bumps: number } } = {} -- of this round, for the end
local phase, root, shut = "wait", nil :: Instance?, nil :: (() -> ())?
local pulled, charge = 0, 0
local rng = Random.new()
Players.CharacterAutoLoads = false

local function set(p: string, seconds: number?)
	phase = p
	state:SetAttribute("Phase", p)
	state:SetAttribute("Ends", if seconds then workspace:GetServerTimeNow() + seconds else 0)
end

local function alive(team: string): number
	local n = 0
	for _, m in men do
		if m.team == team and not m.down then
			n += 1
		end
	end
	return n
end

local function coming(): boolean
	for _, m in men do
		if m.turn then
			return true
		end
	end
	return false
end

-- ---- looks
local PAINT = { Color3.fromRGB(240, 168, 24), Color3.fromRGB(31, 163, 168), Color3.fromRGB(216, 69, 46), Color3.fromRGB(236, 226, 204), Color3.fromRGB(57, 181, 74) }
local function stick(char: Model, on: BasePart, size: Vector3, at: CFrame, color: Color3, mat: Enum.Material, shape: Enum.PartType?)
	local p = Instance.new("Part")
	p.Size, p.Color, p.Material, p.Shape = size, color, mat, shape or Enum.PartType.Block
	p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, true
	p.CFrame = on.CFrame * at
	-- a weld that says where: the body may be in the middle of a movement
	local w = Instance.new("Weld")
	w.Part0, w.Part1, w.C0, w.Parent = on, p, at, p
	p.Parent = char
end

-- in the lobby everybody is the same plain green body. Fair too: nobody is smaller than the others
local GREEN = Color3.fromRGB(47, 210, 74)
local plain = Instance.new("HumanoidDescription")
plain.HeadColor, plain.TorsoColor, plain.LeftArmColor, plain.RightArmColor, plain.LeftLegColor, plain.RightLegColor = GREEN, GREEN, GREEN, GREEN, GREEN, GREEN
local function clothes(d: Instance): boolean
	return d:IsA("Accessory") or d:IsA("Clothing") or d:IsA("ShirtGraphic") or d:IsA("BodyColors")
end
local function dressGreen(char: Model)
	for _, d in char:GetDescendants() do
		if clothes(d) then
			d:Destroy()
		elseif d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" then
			d.Color, d.Material = GREEN, Enum.Material.SmoothPlastic
		end
	end
	char.DescendantAdded:Connect(function(d) -- clothes can come late
		if clothes(d) then
			task.defer(d.Destroy, d)
		end
	end)
	-- a head without a face gets two eyes
	local head = char:FindFirstChild("Head")
	if head and head:IsA("BasePart") and not head:FindFirstChildOfClass("Decal") and not (head:IsA("MeshPart") and head.TextureID ~= "") then
		for _, s in { -1, 1 } do
			stick(char, head, Vector3.new(0.14, 0.3, 0.1), CFrame.new(s * 0.2, 0.1, -head.Size.Z / 2), Color3.fromRGB(20, 20, 24), Enum.Material.SmoothPlastic)
		end
	end
end

local function dressRobot(char: Model, color: Color3)
	for _, d in char:GetDescendants() do
		if clothes(d) or d:IsA("Decal") then
			d:Destroy()
		elseif d:IsA("MeshPart") and d.Name == "Head" then -- the green face is under the metal
			d.TextureID, d.Color, d.Material = "", color, Enum.Material.Metal
		elseif d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" then
			d.Color, d.Material = color, Enum.Material.Metal
		end
	end
	local head, chest = char:FindFirstChild("Head"), char:FindFirstChild("UpperTorso") or char:FindFirstChild("Torso")
	if head and head:IsA("BasePart") then
		local f = -head.Size.Z / 2
		stick(char, head, Vector3.new(0.2, 0.75, 0.75), CFrame.new(0, 0.05, f) * CFrame.Angles(0, math.rad(90), 0), Color3.fromRGB(30, 30, 34), Enum.Material.Metal, Enum.PartType.Cylinder)
		stick(char, head, Vector3.new(0.35, 0.35, 0.35), CFrame.new(0, 0.05, f - 0.1), Color3.fromRGB(255, 60, 30), Enum.Material.Neon, Enum.PartType.Ball)
		stick(char, head, Vector3.new(0.05, 0.6, 0.05), CFrame.new(0.25, 0.75, 0), Color3.fromRGB(120, 130, 140), Enum.Material.Metal)
		stick(char, head, Vector3.new(0.16, 0.16, 0.16), CFrame.new(0.25, 1.1, 0), Color3.fromRGB(255, 60, 30), Enum.Material.Neon, Enum.PartType.Ball)
	end
	if chest and chest:IsA("BasePart") then
		local f = -chest.Size.Z / 2
		stick(char, chest, chest.Size * Vector3.new(1.06, 0.8, 1.06), CFrame.new(0, -0.15, 0), Color3.fromRGB(26, 27, 34), Enum.Material.Fabric)
		stick(char, chest, Vector3.new(0.5, 1, 0.1), CFrame.new(0, 0.1, f - 0.05), Color3.fromRGB(234, 228, 214), Enum.Material.Fabric)
		for _, s in { -1, 1 } do
			stick(char, chest, Vector3.new(0.35, 0.3, 0.14), CFrame.new(s * 0.2, chest.Size.Y / 2 - 0.1, f - 0.12) * CFrame.Angles(0, 0, s * 0.25), Color3.fromRGB(179, 22, 28), Enum.Material.Fabric)
		end
	end
end

local function holdGun(char: Model, gun: string)
	local old = char:FindFirstChild("Gun")
	if old then
		old:Destroy()
	end
	local model, hand = RS.Guns:FindFirstChild(gun), char:FindFirstChild("RightHand") or char:FindFirstChild("Right Arm")
	if not model or not hand or not hand:IsA("BasePart") then
		return
	end
	local g = model:Clone() :: Model
	g.Name = "Gun"
	g.PrimaryPart = g:FindFirstChild("Hand") :: BasePart? -- the hand is the middle of a gun
	-- a body with six parts has no hand: it is the end of the arm
	local at = CFrame.new(0, if hand.Name == "Right Arm" then 0.1 - hand.Size.Y / 2 else -0.15, -0.1) * CFrame.Angles(math.rad(-90), 0, 0)
	g:PivotTo(hand.CFrame * at)
	local mid = g:GetPivot():Inverse()
	for _, p in g:GetDescendants() do
		if p:IsA("BasePart") then
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, false, true
			local w = Instance.new("Weld")
			w.Part0, w.Part1, w.C0, w.Parent = hand, p, at * mid * p.CFrame, p
		end
	end
	g.Parent = char
end

-- ---- the hall: where the show is
local mid, front, behind = Vector3.zero, 1, 6 -- middle of the floor, the side where the camera stands (z), free room on the other side
local function measure()
	local l, sum = (root :: any).Spawns.Hunter:GetChildren(), Vector3.zero
	for _, s in l do
		sum += s.Position
	end
	mid = sum / #l - Vector3.new(0, 3, 0) -- the marks are 3 above the floor
	local walls = RaycastParams.new()
	walls.FilterType, walls.FilterDescendantsInstances = Enum.RaycastFilterType.Include, { (root :: any).House }
	local function room(z: number): number
		local r = workspace:Raycast(mid + Vector3.new(0, 5, 0), Vector3.new(0, 0, z * 40), walls)
		return if r then (r.Position - mid).Z * z else 40
	end
	front = if room(1) > room(-1) then 1 else -1
	behind = room(-front)
	state:SetAttribute("Stage", mid)
	state:SetAttribute("Front", front)
end
-- a body on its feet at a place on the floor, looking at the camera, held or free
local function put(p: Player, at: Vector3, hold: boolean)
	local char = p.Character
	local hum, main = char and char:FindFirstChildOfClass("Humanoid"), char and char.PrimaryPart
	if char and hum and main then
		local up = if hum.RigType == Enum.HumanoidRigType.R6 then 3 else hum.HipHeight + main.Size.Y / 2
		char:PivotTo(CFrame.lookAt(at + Vector3.new(0, up, 0), at + Vector3.new(0, up, front)))
		if not main.Anchored then
			main.AssemblyLinearVelocity = Vector3.zero
		end
		main.Anchored = hold
	end
end
-- people in rows of up to eight, dz in front of the middle, more rows go behind
local function row(l: { Player }, dz: number, wide: number)
	for i, p in l do
		local r = (i - 1) // 8
		local n = math.min(8, #l - r * 8)
		local z = math.max(dz - r * 2.4, 1.5 - behind)
		put(p, mid + Vector3.new(((i - 1) % 8 - (n - 1) / 2) * math.min(wide, 19.5 / math.max(1, n - 1)), 0, front * z), true)
	end
end

-- ---- a new life in a team
local function become(p: Player, team: string, turncoat: boolean): Man
	local m: Man = {
		team = team, hp = if turncoat then C.TurncoatHealth else 100, ammo = {}, wait = 0, load = 0, hit = 0,
		shield = os.clock() + (if turncoat then 2 else 0), down = false, turn = false, back = 0, color = if turncoat then PAINT[5] else GREEN,
		guns = if team == "Hunter" then (if turncoat then { "revolver" } else { "shotgun", "revolver" }) else {},
	}
	for name, g in C.Guns do
		m.ammo[name] = g.mag
	end
	men[p] = m
	p:SetAttribute("Side", team)
	p:SetAttribute("Down", false)
	p:SetAttribute("Hit", 0)
	for name, n in m.ammo do
		p:SetAttribute("Ammo_" .. name, n)
	end
	return m
end
-- the guns on the player's screen and the way they look at the world. The show has its own camera, so this comes after it
local function ready(p: Player, m: Man)
	local hunter = m.team == "Hunter" and phase ~= "over"
	p:SetAttribute("Guns", table.concat(m.guns, ","))
	p.CameraMode = if hunter then Enum.CameraMode.LockFirstPerson else Enum.CameraMode.Classic
	if hunter then -- the smaller one first: least may never be more than most
		p.CameraMinZoomDistance, p.CameraMaxZoomDistance = 0.5, 0.5
	else
		p.CameraMaxZoomDistance, p.CameraMinZoomDistance = 12, 8
	end
end
-- a new body, green or a robot. False if the player has gone or got another life while it was loading
local loading: { [Player]: Man } = {}
local function body(p: Player, m: Man): boolean
	loading[p] = m
	if not pcall(p.LoadCharacterWithHumanoidDescriptionAsync, p, plain) then
		pcall(p.LoadCharacterAsync, p)
	end
	if loading[p] == m then
		loading[p] = nil
	end
	local char = p.Character
	if men[p] ~= m or not char or not char.Parent then
		return false
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum then
		hum.BreakJointsOnDeath, hum.DisplayDistanceType = false, Enum.HumanoidDisplayDistanceType.None -- no name over an invisible head
		hum.HealthDisplayType, hum.WalkSpeed, hum.UseJumpPower, hum.JumpPower = Enum.HumanoidHealthDisplayType.AlwaysOff, C.WalkSpeed, true, C.JumpSpeed
	end
	dressGreen(char)
	if m.team == "Hunter" then
		dressRobot(char, m.color)
	end
	return true
end
-- a hider who was caught comes back as a robot, where nobody stands near
local function turncoat(p: Player)
	local m = become(p, "Hunter", true)
	ready(p, m)
	if not body(p, m) or phase == "over" or not root or not p.Character then
		return
	end
	local best: BasePart?, far = nil, -1
	for _, s in (root :: any).Spawns.Hunter:GetChildren() do
		local near = 99
		for q in men do
			local h = q ~= p and q.Character and q.Character.PrimaryPart
			if h then
				near = math.min(near, (h.Position - s.Position).Magnitude)
			end
		end
		near += rng:NextNumber()
		if near > far then
			best, far = s, near
		end
	end
	if best then
		put(p, best.Position - Vector3.new(0, 3, 0), false)
	end
	holdGun(p.Character, m.guns[1])
end

-- ---- the last hit: joints become loose, a push, no blood
local function limp(char: Model, dir: Vector3)
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum then
		hum.PlatformStand = true
		hum:ChangeState(Enum.HumanoidStateType.Physics)
	end
	for _, j in char:GetDescendants() do
		if j:IsA("Motor6D") and j.Part0 and j.Part1 and j.Part0.Name ~= "HumanoidRootPart" then
			local a, b, s = Instance.new("Attachment"), Instance.new("Attachment"), Instance.new("BallSocketConstraint")
			a.CFrame, b.CFrame, a.Parent, b.Parent = j.C0, j.C1, j.Part0, j.Part1
			s.Attachment0, s.Attachment1, s.LimitsEnabled, s.UpperAngle, s.Parent = a, b, true, 70, j.Part0
			j.Enabled = false
			j.Part1.CanCollide = true
		end
	end
	-- the new bodies have ball joints under the ones that move them: let go of those that move
	for _, j in char:GetDescendants() do
		if j:IsA("AnimationConstraint") and j.Attachment0 and j.Attachment1 and j.Attachment0.Parent and j.Attachment0.Parent.Name ~= "HumanoidRootPart" then
			j.Enabled = false
			local p = j.Attachment1.Parent
			if p and p:IsA("BasePart") then
				p.CanCollide = true
			end
		end
	end
	local main = char.PrimaryPart
	if main then
		main:SetNetworkOwner(nil)
		main.AssemblyLinearVelocity += dir * 34 * C.JerkForce + Vector3.new(0, 30 * C.JerkForce, 0)
		main.AssemblyAngularVelocity = Vector3.new(rng:NextNumber(-9, 9), rng:NextNumber(-9, 9), rng:NextNumber(-9, 9))
	end
end

local function hurt(p: Player, by: Player?, damage: number, dir: Vector3)
	local m = men[p]
	if not m or m.down or os.clock() < m.shield or phase == "over" or (by and men[by] and men[by].team == m.team) then
		return
	end
	m.hp -= if m.team == "Hider" then math.min(60, damage) else damage -- never one hit for a hider
	m.shield, m.hit = os.clock() + C.HitShield, os.clock()
	p:SetAttribute("Hit", workspace:GetServerTimeNow())
	if by then
		Fx:FireClient(by, "hit")
	end
	if m.hp > 0 or not p.Character then
		return
	end
	m.down = true
	if by and score[by] then
		score[by].caught += 1
	end
	p:SetAttribute("Down", true)
	limp(p.Character, dir)
	m.turn = m.team == "Hider" and phase ~= "final"
	m.back = os.clock() + math.max(3, C.Modes[state:GetAttribute("Mode")].back)
	Say:FireAllClients(p.DisplayName .. (if m.turn then " is a turncoat now" else " is out"))
	local char = p.Character
	task.delay(2.6, function()
		if char.Parent then
			Fx:FireAllClients("confetti", char:GetPivot().Position)
			char:Destroy()
		end
	end)
end

-- ---- shots
local function has(m: Man, gun: string): boolean
	return table.find(m.guns, gun) ~= nil
end

Shoot.OnServerEvent:Connect(function(p: Player, gun: any, from: any, dir: any)
	local m, char = men[p], p.Character
	if type(gun) ~= "string" or typeof(from) ~= "Vector3" or typeof(dir) ~= "Vector3" or not m or not char or m.down or not has(m, gun) or (phase ~= "hunt" and phase ~= "final") then
		return
	end
	-- a number that is no number, or a place far from the body, is somebody who cheats
	local head, g, now = char:FindFirstChild("Head"), C.Guns[gun], os.clock()
	if not head or not head:IsA("BasePart") or from ~= from or dir ~= dir or dir.Magnitude < 0.5 or (from - head.Position).Magnitude > 14 or now < m.wait or m.ammo[gun] < 1 then
		return
	end
	-- the shot must not start behind a wall
	local wall = RaycastParams.new()
	wall.FilterDescendantsInstances = { char }
	if (from - head.Position).Magnitude > 0.1 and workspace:Raycast(head.Position, from - head.Position, wall) then
		from = head.Position
	end
	m.wait, m.load = now + g.wait * 0.95, 0
	m.ammo[gun] -= 1
	p:SetAttribute("Ammo_" .. gun, m.ammo[gun])
	local look = CFrame.lookAt(Vector3.zero, dir.Unit)
	local params = RaycastParams.new()
	params.FilterDescendantsInstances = { char }
	local ends, hits = {}, {} :: { [Player]: number }
	for i = 1, g.pellets do
		local a, s = rng:NextNumber(0, math.pi * 2), math.sqrt(rng:NextNumber()) * g.spread
		local d = (look * CFrame.Angles(math.sin(a) * s, math.cos(a) * s, 0)).LookVector
		local r = workspace:Raycast(from, d * g.range, params)
		ends[i] = if r then r.Position else from + d * g.range
		if r then
			local model = r.Instance:FindFirstAncestorOfClass("Model")
			local who = model and Players:GetPlayerFromCharacter(model)
			if who then
				hits[who] = (hits[who] or 0) + 1
			elseif not r.Instance.Anchored then
				r.Instance:ApplyImpulseAtPosition(d * C.ShotPush * (g.push or 1) * 6, r.Position)
				local b = model and model:FindFirstChild("Breaks")
				if model and b and b:IsA("NumberValue") and b.Value > 0 then
					House.smash(model)
				end
			end
		end
	end
	Fx:FireAllClients("shot", p, gun, ends)
	for who, n in hits do
		hurt(who, p, n * g.damage, dir.Unit)
	end
end)

Reload.OnServerEvent:Connect(function(p: Player, gun: any, hold: any)
	local m = men[p]
	if type(gun) ~= "string" or not m or m.down or not has(m, gun) then
		return
	end
	if hold == true then
		if p.Character then
			holdGun(p.Character, gun)
		end
		m.load, m.wait = 0, math.max(m.wait, os.clock() + 0.35)
		return
	end
	local g = C.Guns[gun]
	if m.load > 0 or m.ammo[gun] >= g.mag then
		return
	end
	local mine = os.clock()
	m.load = mine
	task.spawn(function()
		while true do
			task.wait(g.reload)
			if men[p] ~= m or m.load ~= mine or m.down then
				return
			end
			m.ammo[gun] = if g.each then m.ammo[gun] + 1 else g.mag
			p:SetAttribute("Ammo_" .. gun, m.ammo[gun])
			if m.ammo[gun] >= g.mag then
				m.load = 0
				return
			end
		end
	end)
end)

-- ---- levers
local function finale()
	set("final", C.Modes[state:GetAttribute("Mode")].finale)
	for p, m in men do
		if m.team == "Hider" and not m.down then
			m.hp, m.guns = 100, { "rifle" }
			p:SetAttribute("Guns", "rifle")
			if p.Character then
				holdGun(p.Character, "rifle")
			end
		end
	end
	Say:FireAllClients("The hiders have rifles! Hunt the robots!")
end

local function wire(lever: Instance)
	local plate = lever:FindFirstChild("Plate")
	if not plate or not plate:IsA("BasePart") then
		return
	end
	local bulb = Instance.new("Part")
	bulb.Name, bulb.Shape, bulb.Size, bulb.Anchored, bulb.CanCollide = "Bulb", Enum.PartType.Ball, Vector3.new(0.5, 0.5, 0.5), true, false
	bulb.Color, bulb.Material, bulb.CFrame, bulb.Parent = Color3.fromRGB(255, 32, 16), Enum.Material.Neon, plate.CFrame * CFrame.new(1, 1, 0.35), lever
	local ask = Instance.new("ProximityPrompt")
	ask.Name, ask.ActionText, ask.ObjectText = "Pull", "Pull", lever.Name .. " lever"
	ask.HoldDuration, ask.MaxActivationDistance, ask.RequiresLineOfSight, ask.Parent = C.LeverHold, 6, false, plate
	ask.Triggered:Connect(function(p: Player)
		local m = men[p]
		if phase ~= "hunt" or not m or m.team ~= "Hider" or m.down or os.clock() < charge then
			return
		end
		ask.Enabled = false
		bulb.Color = Color3.fromRGB(48, 255, 96)
		local handle = lever:FindFirstChild("Handle")
		if handle and handle:IsA("BasePart") then
			handle.CFrame = plate.CFrame * CFrame.new(0, -1, 0.7) * CFrame.Angles(0, 0, math.rad(90))
		end
		pulled += 1
		if score[p] then
			score[p].pulls += 1
		end
		state:SetAttribute("Pulled", pulled)
		local mode = C.Modes[state:GetAttribute("Mode")]
		charge = os.clock() + mode.recharge
		state:SetAttribute("Charge", workspace:GetServerTimeNow() + mode.recharge)
		House.noise(plate.Position, "metal", 1.5)
		Say:FireAllClients(lever.Name .. " lever is on")
		if pulled >= mode.levers then
			finale()
		end
	end)
end

-- ---- rounds
local houses = Storage:WaitForChild("Houses")
do -- the house that stands in the world while one works in Studio goes to the others
	local first = workspace:FindFirstChild("GhostManor")
	if first then
		first.Parent = houses
	end
end

local function build()
	if shut then
		shut()
	end
	if root then
		root:Destroy()
	end
	local l = houses:GetChildren()
	local h = l[rng:NextInteger(1, #l)]:Clone()
	h.Name = "House"
	h.Parent = workspace
	root, shut = h, House.open(h)
	state:SetAttribute("House", (h :: any).Title.Value)
	for _, l2 in (h :: any).Levers:GetChildren() do
		wire(l2)
	end
end

House.onBump = function(at: Vector3)
	local who: Player?, near = nil, 6
	for p, m in men do
		local main = p.Character and p.Character.PrimaryPart
		if main and not m.down and (main.Position - at).Magnitude < near then
			who, near = p, (main.Position - at).Magnitude
		end
	end
	if who and score[who] then
		score[who].bumps += 1
	end
end

local function finish(who: string, why: string)
	set("over", Show.LONG.over)
	state:SetAttribute("Winner", who)
	state:SetAttribute("Why", why)
	for i, k in { "caught", "pulls", "bumps" } do
		local most, name = 0, ""
		for p, s in score do
			local n = (s :: any)[k]
			if n > most then
				most, name = n, p.DisplayName
			end
		end
		local what = if k == "caught" then `caught or beat {most}` elseif k == "pulls" then `pulled {most} ` .. (if most == 1 then "lever" else "levers") else "bumped into things " .. (if most == 1 then "once" else most .. " times")
		state:SetAttribute("Best" .. i, if most > 0 then name .. "\n" .. what else "")
	end
end

-- ---- before the round: green lobby, the light picks, the change
local function count(): number
	local n = 0
	for _ in men do
		n += 1
	end
	return n
end
-- too few to play. Alone is enough in Studio
local function few(): boolean
	return count() < (if STUDIO then 1 else 2)
end
-- one hunter for every four players
local function need(): number
	return math.max(1, math.floor(count() / 4 + 0.5))
end
local function robots(): number
	local n = 0
	for _, m in men do
		n += if m.team == "Hunter" then 1 else 0
	end
	return n
end
-- who becomes a robot now. Whoever was hunter last time is asked last, among equals it is chance
local function ask(): { Player }
	local l, luck = {}, {}
	for p, m in men do
		if m.team == "Hider" and p.Character and p.Character.PrimaryPart then
			table.insert(l, p)
			luck[p] = rng:NextNumber()
		end
	end
	table.sort(l, function(a, b)
		local x, y = a:GetAttribute("WasHunter") or 0, b:GetAttribute("WasHunter") or 0
		return if x == y then luck[a] < luck[b] else x < y
	end)
	local new = {}
	for i = 1, math.min(#l, need() - robots()) do
		new[i] = l[i]
	end
	return new
end
-- the light and the change for those who were asked. False if one of them left or the number is not right any more: then it starts over
local function show(new: { Player }): boolean
	local all: { Player } = {}
	for p in men do
		table.insert(all, p)
	end
	table.sort(all, function(a, b)
		return a.UserId < b.UserId
	end)
	local jumps = {}
	for k, p in new do -- the way of the light: by chance, never twice the same one after the other
		local n, l, last = 13 + (k - 1) * 2, {}, p
		l[n] = tostring(p.UserId)
		for i = n - 1, 1, -1 do
			local others = {}
			for _, q in all do
				if q ~= last then
					table.insert(others, q)
				end
			end
			last = if #others > 0 then others[rng:NextInteger(1, #others)] else p
			l[i] = tostring(last.UserId)
		end
		jumps[k] = table.concat(l, ",")
	end
	for _, p in all do
		p:SetAttribute("Pick", if table.find(new, p) then true else nil)
	end
	row(all, 0, if #all > 5 then 2.75 else 3.6)
	state:SetAttribute("Hops", table.concat(jumps, ";"))
	local function wrong(): boolean
		for _, p in new do
			if not men[p] then
				return true
			end
		end
		return few() or need() ~= robots() + #new
	end
	local t = os.clock()
	set("pick", Show.LONG.pick)
	while os.clock() - t < Show.LONG.pick do
		task.wait(0.1)
		if wrong() then
			return false
		end
	end
	local rest = {}
	for _, p in all do
		if men[p] and not table.find(new, p) then
			table.insert(rest, p)
		end
	end
	for i, p in new do
		p:SetAttribute("Paint", PAINT[(robots() + i - 1) % 4 + 1])
	end
	row(rest, -2.6, 2.9)
	row(new, 3.2, 4.6)
	t = os.clock()
	set("change", Show.LONG.change)
	while os.clock() - t < Show.ON do
		task.wait(0.05)
		if wrong() then
			return false
		end
	end
	for _, p in new do
		local m = become(p, "Hunter", false)
		m.color = p:GetAttribute("Paint") :: Color3
		p:SetAttribute("WasHunter", os.clock())
		if p.Character then
			dressRobot(p.Character, m.color)
		end
	end
	task.wait(Show.GUN - Show.ON)
	for _, p in new do
		if men[p] and p.Character then
			holdGun(p.Character, men[p].guns[1])
		end
	end
	while os.clock() - t < Show.LONG.change do
		task.wait(0.05)
	end
	return true
end

-- things that were knocked over go back, so that nothing lies on the stage
local homes: { [Model]: CFrame } = {}
local function tidy()
	for m, at in homes do
		local main = m.PrimaryPart
		if m.Parent and main and (m:GetPivot().Position - at.Position).Magnitude > 1 then
			m:PivotTo(at)
			main.AssemblyLinearVelocity, main.AssemblyAngularVelocity = Vector3.zero, Vector3.zero
		end
	end
end
-- the winners in front, the others behind them. Whoever has no whole body gets a new one
local function stage()
	local winners, others = {}, {}
	for p, m in men do
		m.guns, m.load = {}, 0
		ready(p, m)
		local gun = p.Character and p.Character:FindFirstChild("Gun")
		if gun then
			gun:Destroy()
		end
		table.insert(if m.team == state:GetAttribute("Winner") then winners else others, p)
		local hum = p.Character and p.Character:FindFirstChildOfClass("Humanoid")
		if (m.down or not hum or hum.Health <= 0) and not loading[p] then
			task.spawn(function()
				if body(p, m) then
					m.down = false
					p:SetAttribute("Down", false)
				end
			end)
		end
	end
	local t = os.clock()
	while next(loading) and os.clock() - t < 2.5 do
		task.wait(0.1)
	end
	tidy()
	row(winners, 2.2, 2.95)
	row(others, -2.8, 3.1)
	state:SetAttribute("OnStage", true)
end

local function round()
	local all = Players:GetPlayers()
	local mode = if #all >= 6 then "full" else "quick"
	local M = C.Modes[mode]
	state:SetAttribute("Mode", mode)
	state:SetAttribute("Need", M.levers)
	state:SetAttribute("Pulled", 0)
	state:SetAttribute("Charge", 0)
	state:SetAttribute("OnStage", false)
	state:SetAttribute("Hops", "")
	state:SetAttribute("HideTime", C.HideTime)
	pulled, charge = 0, 0
	table.clear(men)
	table.clear(score)
	table.clear(homes)
	build()
	measure()
	for _, m in (root :: any).Props:GetChildren() do
		if m:IsA("Model") and m.PrimaryPart then
			homes[m] = m:GetPivot()
		end
	end

	-- the lobby: everybody is green and walks about
	set("lobby", Show.LONG.lobby)
	local marks = (root :: any).Spawns.Hunter:GetChildren()
	for i, p in all do
		score[p] = { caught = 0, pulls = 0, bumps = 0 }
		p:SetAttribute("Pick", nil)
		local m = become(p, "Hider", false)
		ready(p, m)
		task.spawn(function()
			if body(p, m) then
				put(p, marks[(i - 1) % #marks + 1].Position + Vector3.new(0, -3, (i - 1) // #marks * 2.5), phase ~= "lobby")
			end
		end)
	end
	local t = os.clock()
	while os.clock() - t < Show.LONG.lobby or (next(loading) and os.clock() - t < Show.LONG.lobby + 6) do
		task.wait(0.1)
		if few() then
			return
		end
	end
	while true do
		local new = ask()
		if #new > 0 then
			show(new)
		elseif robots() > 0 then
			break
		end
		if few() then
			return
		end
		task.wait()
	end

	-- the round
	set("hide", C.HideTime)
	for p, m in men do
		p:SetAttribute("Pick", nil)
		ready(p, m)
		local main = p.Character and p.Character.PrimaryPart
		if main then
			main.Anchored = m.team == "Hunter"
		end
	end
	local ends = os.clock() + C.HideTime
	local still: { [Player]: { at: Vector3, t: number } } = {}
	while phase ~= "over" do
		task.wait(0.2)
		local now = os.clock()
		if phase == "hide" and now > ends then
			set("hunt", M.time)
			ends = now + M.time
			Say:FireAllClients("The robots are coming")
		elseif phase == "final" and (state:GetAttribute("Ends") :: number) < workspace:GetServerTimeNow() then
			finish("Hider", "They held out to the end")
		elseif (phase == "hide" or phase == "hunt") and alive("Hunter") == 0 and not coming() then
			finish("Hider", "The robot has left the house")
		elseif phase == "hunt" then
			if alive("Hider") == 0 then
				finish("Hunter", "Every hider was found")
			elseif now > ends then
				finish("Hunter", "Time ran out before the levers were pulled")
			end
		end
		if phase == "final" then
			if alive("Hunter") == 0 and not coming() then
				finish("Hider", "All robots are down")
			elseif alive("Hider") == 0 then
				finish("Hunter", "No hider made it")
			end
		end
		for p, m in men do
			local at = p.Character and p.Character.PrimaryPart
			-- hunters wait until the bell
			if at and m.team == "Hunter" and not m.down then
				at.Anchored = phase == "hide"
			end
			if m.down and m.turn and now > m.back and phase ~= "over" then
				task.spawn(turncoat, p)
			end
			if m.team == "Hider" and not m.down and at then
				if m.hp < 100 and now - m.hit > C.HealAfter then
					m.hp = 100
				end
				-- who stays in one spot has to giggle
				local s = still[p]
				if not s or (at.Position - s.at).Magnitude > 3 or phase ~= "hunt" then
					still[p] = { at = at.Position, t = now }
				elseif now - s.t > C.GiggleAfter then
					s.t = now - C.GiggleAfter + 7
					Fx:FireAllClients("giggle", at.Position)
				end
			end
		end
	end
	task.wait(Show.STAGE)
	stage()
	while (state:GetAttribute("Ends") :: number) > workspace:GetServerTimeNow() do
		task.wait(0.1)
	end
end

Players.PlayerRemoving:Connect(function(p)
	men[p], score[p], loading[p] = nil, nil, nil
end)

-- whoever comes in the middle of a round watches until the next one
task.spawn(function()
	while true do
		if #Players:GetPlayers() < 2 and not STUDIO then
			set("wait")
			task.wait(1)
		elseif #Players:GetPlayers() < 1 then
			task.wait(0.5)
		else
			local fine, why = pcall(round)
			if not fine then
				warn("Ghost Manor: the round broke: " .. tostring(why))
				task.wait(3)
			end
		end
	end
end)

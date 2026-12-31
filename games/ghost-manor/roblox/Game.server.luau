--!strict
-- The whole game on the server: which house, who is on which side, levers, shots, the last hit, turncoats, who wins.
-- Players' computers only ask ("I shoot there"), the server decides. Numbers come from ReplicatedStorage/Configs/GameConfig.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Storage = game:GetService("ServerStorage")
local C = require(RS.Configs.GameConfig) :: any
local House = require(script.Parent.House) :: any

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

type Man = { team: string, hp: number, ammo: { [string]: number }, wait: number, shield: number, down: boolean, turn: boolean, back: number, guns: { string }, load: number, hit: number }
local men: { [Player]: Man } = {}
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
	local w = Instance.new("WeldConstraint")
	w.Part0, w.Part1, w.Parent = on, p, p
	p.Parent = char
end

local function dressRobot(char: Model, color: Color3)
	for _, d in char:GetDescendants() do
		if d:IsA("Accessory") or d:IsA("Clothing") or d:IsA("ShirtGraphic") or d:IsA("Decal") then
			d:Destroy()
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
	g:PivotTo(hand.CFrame * CFrame.new(0, -0.15, -0.1) * CFrame.Angles(math.rad(-90), 0, 0))
	for _, p in g:GetDescendants() do
		if p:IsA("BasePart") then
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, false, true
			local w = Instance.new("WeldConstraint")
			w.Part0, w.Part1, w.Parent = hand, p, p
		end
	end
	g.Parent = char
end

-- ---- a new life in a team
local function spawn(p: Player, team: string, turncoat: boolean)
	local m: Man = {
		team = team, hp = if turncoat then C.TurncoatHealth else 100, ammo = {}, wait = 0, load = 0, hit = 0,
		shield = os.clock() + (if turncoat then 2 else 0), down = false, turn = false, back = 0,
		guns = if team == "Hunter" then (if turncoat then { "revolver" } else { "shotgun", "revolver" }) else {},
	}
	for name, g in C.Guns do
		m.ammo[name] = g.mag
	end
	men[p] = m
	p:SetAttribute("Side", team)
	p:SetAttribute("Down", false)
	p:SetAttribute("Guns", table.concat(m.guns, ","))
	p:SetAttribute("Hit", 0)
	for name, n in m.ammo do
		p:SetAttribute("Ammo_" .. name, n)
	end
	p.CameraMode = if team == "Hunter" then Enum.CameraMode.LockFirstPerson else Enum.CameraMode.Classic
	p.CameraMinZoomDistance, p.CameraMaxZoomDistance = if team == "Hunter" then 0.5 else 8, if team == "Hunter" then 0.5 else 12
	p:LoadCharacter()
	local char = p.Character
	if not char or not root then
		return
	end
	-- a turncoat comes back where nobody stands near
	local best: BasePart?, far = nil, -1
	for _, s in (root :: any).Spawns[team]:GetChildren() do
		local near = 99
		for q in men do
			local h = q ~= p and q.Character and q.Character.PrimaryPart
			if h then
				near = math.min(near, (h.Position - s.Position).Magnitude)
			end
		end
		near = (if turncoat then near else math.min(near, 5)) + rng:NextNumber()
		if near > far then
			best, far = s, near
		end
	end
	if best then
		char:PivotTo(CFrame.new(best.Position + Vector3.new(0, 1, 0)))
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum then
		hum.BreakJointsOnDeath, hum.DisplayDistanceType = false, Enum.HumanoidDisplayDistanceType.None -- no name over an invisible head
		hum.HealthDisplayType, hum.WalkSpeed, hum.UseJumpPower, hum.JumpPower = Enum.HumanoidHealthDisplayType.AlwaysOff, C.WalkSpeed, true, C.JumpSpeed
	end
	if team == "Hunter" then
		dressRobot(char, if turncoat then PAINT[5] else PAINT[rng:NextInteger(1, 4)])
		holdGun(char, m.guns[1])
	end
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

local function finish(who: string, why: string)
	set("over", 9)
	state:SetAttribute("Winner", who)
	state:SetAttribute("Why", why)
end

local function round()
	local all = Players:GetPlayers()
	local mode = if #all >= 6 then "full" else "quick"
	local M = C.Modes[mode]
	state:SetAttribute("Mode", mode)
	state:SetAttribute("Need", M.levers)
	state:SetAttribute("Pulled", 0)
	state:SetAttribute("Charge", 0)
	pulled, charge = 0, 0
	table.clear(men)
	build()
	-- one hunter for every four players. Whoever was hunter last time is asked last
	table.sort(all, function(a, b)
		local x, y = a:GetAttribute("WasHunter") or 0, b:GetAttribute("WasHunter") or 0
		return if x == y then a.UserId < b.UserId else x < y
	end)
	local n = math.max(1, math.floor(#all / 4 + 0.5))
	set("hide", C.HideTime)
	for i, p in all do
		local hunter = i <= n
		if hunter then
			p:SetAttribute("WasHunter", os.clock())
		end
		task.spawn(spawn, p, if hunter then "Hunter" else "Hider", false)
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
				task.spawn(spawn, p, "Hunter", true)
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
	task.wait(9)
end

Players.PlayerRemoving:Connect(function(p)
	men[p] = nil
end)

-- whoever comes in the middle of a round watches until the next one
task.spawn(function()
	while true do
		if #Players:GetPlayers() < 2 and not game:GetService("RunService"):IsStudio() then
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

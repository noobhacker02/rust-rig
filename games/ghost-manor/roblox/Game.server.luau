--!strict
-- The whole game on the server: which house, the green lobby, who becomes the robot, levers, shots, pushes and falls, the last hit, turncoats, who wins, the stage at the end.
-- Players' computers only ask ("I shoot there"), the server decides. Numbers come from ReplicatedStorage/Configs/GameConfig.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Storage = game:GetService("ServerStorage")
local C = require(RS.Configs.GameConfig) :: any
local House = require(script.Parent.House) :: any
local Show = require(RS.Show) :: any
local Shop = require(RS.Shop) :: any
local BIG = C.Big
local STUDIO = game:GetService("RunService"):IsStudio()

local net = Instance.new("Folder")
net.Name = "Net"
local function remote(name: string): RemoteEvent
	local r = Instance.new("RemoteEvent")
	r.Name, r.Parent = name, net
	return r
end
local Shoot, Reload, Push, Say, Fx = remote("Shoot"), remote("Reload"), remote("Push"), remote("Say"), remote("Fx")
local Wear = remote("Wear")
net.Parent = RS
do -- a bubble over the head would show where an invisible hider stands
	local b = game:GetService("TextChatService"):FindFirstChildOfClass("BubbleChatConfiguration")
	if b then
		b.Enabled = false
	end
end

-- what everybody may know: phase, time, levers. As attributes they reach late players too
local state = Instance.new("Configuration")
state.Name = "State"
state.Parent = RS

type Man = { team: string, hp: number, ammo: { [string]: number }, wait: number, shield: number, down: boolean, turn: boolean, back: number, guns: { string }, load: number, hit: number, color: Color3, swap: number, push: number, held: boolean, fall: number?, fix: (() -> ())?, up: number, steady: number, bump: number, look: Vector3 }
-- held: may not walk (chosen, or waits for the bell). fall: lies on the floor until then, fix: makes the joints whole again. up: stands again. steady: does not fall before that
local men: { [Player]: Man } = {}
local score: { [Player]: { caught: number, pulls: number, bumps: number, shoves: number } } = {} -- of this round, for the end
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
	p:SetAttribute("Extra", true)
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

-- what somebody wears from the shop: an item, or nothing
local function worn(p: Player, slot: string): any
	local i = Shop.find(p:GetAttribute("Wear_" .. slot))
	return if i and i.slot == slot and p:GetAttribute("Own_" .. i.key) then i else nil
end
local function dressShop(p: Player, char: Model, team: string)
	local hat, skin, head = worn(p, "Hat"), worn(p, "Skin"), char:FindFirstChild("Head")
	if skin and team == "Hider" then
		for _, d in char:GetDescendants() do
			if d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" and d.Color == GREEN then
				d.Color = skin.color
			end
		end
	end
	if hat and head and head:IsA("BasePart") then
		for _, h in Shop.Hats[hat.key] do
			stick(char, head, h[1], h[2] + Vector3.new(0, head.Size.Y / 2 - 0.55, 0), h[3], Enum.Material.SmoothPlastic, h[4])
		end
	end
end

local function dressRobot(char: Model, color: Color3)
	for _, d in char:GetDescendants() do
		if clothes(d) or d:IsA("Decal") then
			d:Destroy()
		elseif d:IsA("MeshPart") and d.Name == "Head" then -- the green face is under the metal
			d.TextureID, d.Color, d.Material = "", color, Enum.Material.Metal
		elseif d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" and not d:GetAttribute("Extra") then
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
	local owner = Players:GetPlayerFromCharacter(char)
	local paint = owner and worn(owner, "Gun")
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
			if paint and p.Material == Enum.Material.Metal then
				p.Color = paint.color
			end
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
-- a body on its feet at a place on the floor, looking at the camera or where look says, held or free
local function put(p: Player, at: Vector3, hold: boolean, look: Vector3?)
	local char = p.Character
	local hum, main = char and char:FindFirstChildOfClass("Humanoid"), char and char.PrimaryPart
	if char and hum and main then
		local up = if hum.RigType == Enum.HumanoidRigType.R6 then 3 * BIG else hum.HipHeight + main.Size.Y / 2
		char:PivotTo(CFrame.lookAt(at + Vector3.new(0, up, 0), at + Vector3.new(0, up, 0) + (look or Vector3.new(0, 0, front))))
		if not main.Anchored then
			main.AssemblyLinearVelocity, main.AssemblyAngularVelocity = Vector3.zero, Vector3.zero
		end
		main.Anchored = hold
	end
end
-- the winners in rows of up to eight, dz in front of the middle, more rows go behind
local function row(l: { Player }, dz: number, wide: number)
	for i, p in l do
		local r = (i - 1) // 8
		local n = math.min(8, #l - r * 8)
		local z = math.max(dz - r * 2.4, 1.5 - behind)
		put(p, mid + Vector3.new(((i - 1) % 8 - (n - 1) / 2) * math.min(wide, 19.5 / math.max(1, n - 1)), 0, front * z), true)
	end
end
-- the losers stand at both sides, half behind the winners
local function sides(l: { Player }, won: number)
	for i, p in l do
		local k = (i - 1) // 2
		local x = math.min(9.6, math.min(8, won) * 1.3 + 1.4 + k * 1.7)
		put(p, mid + Vector3.new(if i % 2 == 0 then -x else x, 0, front * math.max(-0.8 - k * 1.9, 1.5 - behind)), true)
	end
end

-- ---- a new life in a team
local function become(p: Player, team: string, turncoat: boolean): Man
	local m: Man = {
		team = team, hp = if turncoat then C.TurncoatHealth else 100, ammo = {}, wait = 0, load = 0, hit = 0,
		shield = os.clock() + (if turncoat then 2 else 0), down = false, turn = false, back = 0, color = if turncoat then PAINT[5] else GREEN,
		swap = 0, push = 0, held = false, up = 0, steady = os.clock() + 1, bump = 0, look = Vector3.zero,
		guns = if team == "Hunter" then (if turncoat then { "revolver", "tommy" } else { "shotgun", "revolver", "tommy", "blunder" }) else {},
	}
	for name, g in C.Guns do
		m.ammo[name] = g.mag
	end
	men[p] = m
	p:SetAttribute("Side", team)
	p:SetAttribute("Down", false)
	p:SetAttribute("Hit", 0)
	p:SetAttribute("Work", nil)
	p:SetAttribute("Fall", nil)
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
		local paint = worn(p, "Robot")
		dressRobot(char, if paint then paint.color else m.color)
	end
	dressShop(p, char, m.team)
	local was = if hum then hum.HipHeight else 0
	char:ScaleTo(BIG)
	if hum and hum.RigType == Enum.HumanoidRigType.R15 and math.abs(hum.HipHeight - was) < 0.01 then
		hum.HipHeight = was * BIG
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

-- ---- falling: joints become loose. Gives back a function that makes them whole again
local function loosen(char: Model): () -> ()
	local off, new, hard = {} :: { any }, {} :: { Instance }, {} :: { BasePart }
	for _, j in char:GetDescendants() do
		local part: Instance?
		if j:IsA("Motor6D") and j.Enabled and j.Part0 and j.Part1 and j.Part0.Name ~= "HumanoidRootPart" then
			local a, b, s = Instance.new("Attachment"), Instance.new("Attachment"), Instance.new("BallSocketConstraint")
			a.CFrame, b.CFrame, a.Parent, b.Parent = j.C0, j.C1, j.Part0, j.Part1
			s.Attachment0, s.Attachment1, s.LimitsEnabled, s.UpperAngle, s.Parent = a, b, true, 70, j.Part0
			table.insert(new, a)
			table.insert(new, b)
			table.insert(new, s)
			-- they overlap at the joint: without this they push each other apart and shake
			local no = Instance.new("NoCollisionConstraint")
			no.Part0, no.Part1, no.Parent = j.Part0, j.Part1, j.Part0
			table.insert(new, no)
			part = j.Part1
		elseif j:IsA("AnimationConstraint") and j.Enabled and j.Attachment0 and j.Attachment1 and j.Attachment0.Parent and j.Attachment0.Parent.Name ~= "HumanoidRootPart" then
			part = j.Attachment1.Parent -- the new bodies have ball joints under the ones that move them
		end
		if part and part:IsA("BasePart") then
			(j :: any).Enabled = false
			table.insert(off, j)
			if not part.CanCollide then
				part.CanCollide = true
				table.insert(hard, part)
			end
		end
	end
	-- the root sits inside the chest
	local main = char.PrimaryPart
	local was = main and main.CanCollide
	if main then
		main.CanCollide = false
	end
	return function()
		if main then
			main.CanCollide = was :: boolean
		end
		for _, j in off do
			j.Enabled = true
		end
		for _, q in new do
			q:Destroy()
		end
		for _, q in hard do
			q.CanCollide = false
		end
	end
end
-- the body flies: all of it with go, the chest a little more, so that it turns over. The server moves it, so nobody can refuse to fall
local function throw(char: Model, go: Vector3, chest: Vector3)
	local hum, main = char:FindFirstChildOfClass("Humanoid"), char.PrimaryPart
	if hum then
		hum.PlatformStand = true
	end
	if not main or main.Anchored then
		return
	end
	main:SetNetworkOwner(nil)
	if hum then
		hum:ChangeState(Enum.HumanoidStateType.Physics)
	end
	local v = main.AssemblyLinearVelocity + go
	for _, b in char:GetChildren() do
		if b:IsA("BasePart") then
			b.AssemblyLinearVelocity = if b.Name == "UpperTorso" or b.Name == "Torso" or b.Name == "Head" then v + chest else v
		end
	end
end

-- falls over like a sack and gets up again after a moment. False when it stands too firm
local function stumble(p: Player, m: Man, dir: Vector3, power: number): boolean
	local now, char = os.clock(), p.Character
	local main = char and char.PrimaryPart
	if m.down or m.fall or m.held or now < m.steady or now < m.up or phase == "over" or loading[p] or not char or not main or main.Anchored then
		return false
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if not hum or hum.Health <= 0 then
		return false
	end
	hum.RequiresNeck = false -- else a loose neck is the end
	m.fall, m.load = now + (if m.team == "Hunter" then 1.5 else 1.1), 0
	m.look = main.CFrame.LookVector
	m.fix = loosen(char)
	p:SetAttribute("Fall", true)
	throw(char, dir * 11 * power + Vector3.new(0, 10 * power, 0), dir * 12 * power)
	House.noise(main.Position, "fall", 0.5)
	return true
end
-- a free place on the floor near a point, for somebody who stands
local NEAR = { { 0, 0 }, { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 }, { 1.6, 1.6 }, { -1.6, 1.6 }, { 1.6, -1.6 }, { -1.6, -1.6 } }
local function floorAt(at: Vector3): Vector3?
	local walls, room = RaycastParams.new(), OverlapParams.new()
	walls.FilterType, walls.FilterDescendantsInstances, walls.RespectCanCollide = Enum.RaycastFilterType.Include, { (root :: any).House }, true
	room.FilterType, room.FilterDescendantsInstances, room.RespectCanCollide = Enum.RaycastFilterType.Include, { (root :: any).House }, true
	for _, q in NEAR do
		local from = at + Vector3.new(q[1], 1, q[2])
		local r = workspace:Raycast(from, Vector3.new(0, -10, 0), walls)
		if r and #workspace:GetPartBoundsInBox(CFrame.new(r.Position + Vector3.new(0, 3.1, 0)), Vector3.new(2, 5.2, 1.6), room) == 0 then
			return r.Position
		end
	end
	return nil
end
local safe: { [Player]: Vector3 } = {} -- where somebody stood on the floor last
local function getUp(p: Player, m: Man)
	local fix, char = m.fix, p.Character
	m.fall, m.fix = nil, nil
	p:SetAttribute("Fall", nil)
	local hum, main = char and char:FindFirstChildOfClass("Humanoid"), char and char.PrimaryPart
	if not fix or not char or not hum or not main or not main:IsDescendantOf(workspace) then
		return
	end
	local now, turn = os.clock(), main.CFrame
	fix()
	-- whoever lies on the back has the head behind, on the belly in front
	local flat, back = turn.UpVector * Vector3.new(1, 0, 1), turn.LookVector.Y > 0
	local look = if flat.Magnitude > 0.3 then flat.Unit * (if back then -1 else 1) else m.look
	look = Vector3.new(look.X, 0, look.Z)
	put(p, floorAt(main.Position) or safe[p] or mid, false, if look.Magnitude > 0.1 then look.Unit else nil)
	hum.PlatformStand = false
	hum:ChangeState(Enum.HumanoidStateType.GettingUp)
	if not main.Anchored then
		main:SetNetworkOwner(p)
	end
	m.up, m.steady = now + 0.6, now + (if m.team == "Hunter" then 7 else 2.6)
	p:SetAttribute("Back", back)
	p:SetAttribute("Rise", workspace:GetServerTimeNow())
end
-- stands still and cannot fall, or may walk again
local function hold(p: Player, m: Man, on: boolean)
	if on and m.fall then
		getUp(p, m)
	end
	m.held = on
	local main = p.Character and p.Character.PrimaryPart
	if main then
		main.Anchored = on
	end
end

local function hurt(p: Player, by: Player?, damage: number, dir: Vector3, cap: number?)
	local m = men[p]
	if not m or m.down or m.fall or os.clock() < m.shield or phase == "over" or (by and men[by] and men[by].team == m.team) then
		return
	end
	m.hp -= if m.team == "Hider" then math.min(cap or C.HitCap, damage) else damage -- four hits for a hider, never one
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
	p:SetAttribute("Work", nil)
	local hum = p.Character:FindFirstChildOfClass("Humanoid")
	if hum then
		hum.RequiresNeck = false -- else Roblox plays its own sound of dying
	end
	loosen(p.Character)
	throw(p.Character, dir * 17 * C.JerkForce + Vector3.new(0, 24 * C.JerkForce, 0), dir * 24 * C.JerkForce)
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

-- a body that fell out of the world or died by itself counts as caught
local function lost(p: Player, m: Man)
	m.down, m.fall, m.fix = true, nil, nil
	p:SetAttribute("Fall", nil)
	p:SetAttribute("Down", true)
	m.turn = m.team == "Hider" and phase ~= "final"
	m.back = os.clock() + math.max(3, C.Modes[state:GetAttribute("Mode")].back)
	Say:FireAllClients(p.DisplayName .. (if m.turn then " is a turncoat now" else " is out"))
	if p.Character then
		p.Character:Destroy()
	end
end
local function whole(p: Player): boolean
	local char = p.Character
	local main, hum = char and char.PrimaryPart, char and char:FindFirstChildOfClass("Humanoid")
	return main ~= nil and main:IsDescendantOf(workspace) and hum ~= nil and hum.Health > 0
end

-- ---- shots
local function flat(v: Vector3): Vector3
	return v * Vector3.new(1, 0, 1)
end
local function has(m: Man, gun: string): boolean
	return table.find(m.guns, gun) ~= nil
end

Shoot.OnServerEvent:Connect(function(p: Player, gun: any, from: any, dir: any)
	local m, char = men[p], p.Character
	if type(gun) ~= "string" or typeof(from) ~= "Vector3" or typeof(dir) ~= "Vector3" or not m or not char or m.down or m.fall or os.clock() < m.up or not has(m, gun) or (phase ~= "hunt" and phase ~= "final") then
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
	m.wait, m.load = now + g.wait * 0.8, 0
	m.ammo[gun] -= 1
	p:SetAttribute("Ammo_" .. gun, m.ammo[gun])
	local look = CFrame.lookAt(Vector3.zero, dir.Unit)
	local params = RaycastParams.new()
	params.FilterDescendantsInstances = { char }
	local ends, hits = {}, {} :: { [Player]: number }
	local solid = RaycastParams.new()
	solid.FilterType, solid.FilterDescendantsInstances = Enum.RaycastFilterType.Include, { (root :: any).House, (root :: any).Doors }
	for i = 1, g.pellets do
		local a, s = rng:NextNumber(0, math.pi * 2), math.sqrt(rng:NextNumber()) * g.spread
		local d = (look * CFrame.Angles(math.sin(a) * s, math.cos(a) * s, 0)).LookVector
		local r = workspace:Raycast(from, d * g.range, params)
		ends[i] = if r then r.Position else from + d * g.range
		-- near is hit too: a body is a pillar, a little thicker than it looks
		local near, first = nil :: Player?, (ends[i] - from).Magnitude
		for q, o in men do
			local b = q ~= p and o.team ~= m.team and not o.down and not o.fall and q.Character and q.Character.PrimaryPart
			if b then
				local s = math.clamp(flat(b.Position - from):Dot(flat(d)) / math.max(1e-4, flat(d).Magnitude ^ 2), 0, first)
				local y = math.clamp(from.Y + d.Y * s, b.Position.Y - 2.4 * BIG, b.Position.Y + 1.9 * BIG)
				local heart = Vector3.new(b.Position.X, y, b.Position.Z)
				s = math.clamp((heart - from):Dot(d), 0, first)
				if s < first and (from + d * s - heart).Magnitude < 0.95 * BIG + C.HitBigger and not workspace:Raycast(from + d * s, heart - from - d * s, solid) then
					near, first = q, s
				end
			end
		end
		if near then
			ends[i] = from + d * first
			hits[near] = (hits[near] or 0) + 1
		elseif r then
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
		hurt(who, p, n * g.damage, dir.Unit, g.cap)
	end
end)

Reload.OnServerEvent:Connect(function(p: Player, gun: any, take: any)
	local m = men[p]
	if type(gun) ~= "string" or not m or m.down or not has(m, gun) then
		return
	end
	if take == true then
		if os.clock() < m.swap then -- each time a gun is built: not a thousand times a second
			return
		end
		m.swap = os.clock() + 0.1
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
			if men[p] ~= m or m.load ~= mine or m.down or m.fall then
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

-- ---- pushing: both hands forward. Whoever stands there falls over, robots too, and furniture flies
local EARLY = { wait = true, lobby = true, pick = true, change = true }
Push.OnServerEvent:Connect(function(p: Player, dir: any)
	local m, now = men[p], os.clock()
	local main = p.Character and p.Character.PrimaryPart
	if typeof(dir) ~= "Vector3" or dir ~= dir or not m or not main or m.down or m.fall or m.held or now < m.up or now < m.push or phase == "over" then
		return
	end
	local d, size = flat(dir), flat(dir).Magnitude
	if size < 0.1 or size > 1.5 then
		return
	end
	d /= size
	m.push = now + 1.1
	p:SetAttribute("Shove", workspace:GetServerTimeNow())
	local function near(at: Vector3, far: number): boolean
		local way = flat(at - main.Position)
		return way.Magnitude < far and way:Dot(d) > 0.55 * way.Magnitude
	end
	local hit, walls = false, RaycastParams.new()
	walls.FilterType, walls.FilterDescendantsInstances, walls.RespectCanCollide = Enum.RaycastFilterType.Include, { (root :: any).House, (root :: any).Doors }, true
	local eye = main.Position + Vector3.new(0, 1.5, 0)
	for q, o in men do
		local body = q ~= p and not o.down and not o.fall and q.Character and q.Character.PrimaryPart
		if body and math.abs(body.Position.Y - main.Position.Y) < 3 and near(body.Position, 4.4) and not workspace:Raycast(eye, body.Position + Vector3.new(0, 1.5, 0) - eye, walls) then
			hit = true
			if o.team == "Hider" then
				q:SetAttribute("Bump", workspace:GetServerTimeNow())
			end
			-- a robot falls only when it is pushed from behind, and then it lies for a while
			local back = o.team ~= "Hunter" or flat(body.CFrame.LookVector).Unit:Dot(d) > 0.35
			if not back then
				Say:FireClient(p, "Robots only fall from behind")
			elseif stumble(q, o, d, 1.5) then
				if o.team == "Hunter" then
					o.fall = now + C.RobotDown
				end
				if score[p] then
					score[p].shoves += 1
				end
				for w in men do
					if w == q then
						Say:FireClient(w, p.DisplayName .. " pushed you!")
					elseif w == p then
						Say:FireClient(w, "You pushed " .. q.DisplayName .. " over!")
					elseif EARLY[phase] then
						Say:FireClient(w, p.DisplayName .. " pushed " .. q.DisplayName .. " over!")
					end
				end
			elseif not o.held then -- stands firm: only a step back. The own computer moves the body
				Fx:FireClient(q, "nudge", d * 16)
			end
		end
	end
	for _, t in (root :: any).Props:GetChildren() do
		local b = t:IsA("Model") and t.PrimaryPart
		if b and not b.Anchored and math.abs(b.Position.Y - main.Position.Y) < 4 and near(b.Position, 4.2) then
			hit = true
			b:ApplyImpulse((d * 26 + Vector3.new(0, 9, 0)) * b.AssemblyMass)
		end
	end
	House.noise(main.Position, "soft", if hit then 0.6 else 0.2)
end)

-- who runs into whom. Two who meet faster than FallSpeed both fall, a robot is heavy and only wobbles
local function meet()
	local now, l = os.clock(), {} :: { { p: Player, m: Man, at: Vector3, v: Vector3 } }
	for p, m in men do
		local main = p.Character and p.Character.PrimaryPart
		if main and not m.down and not m.fall and not loading[p] then
			table.insert(l, { p = p, m = m, at = main.Position, v = if main.Anchored then Vector3.zero else flat(main.AssemblyLinearVelocity) })
		end
	end
	for i, a in l do
		for j = i + 1, #l do
			local b = l[j]
			local way, v = flat(b.at - a.at), a.v - b.v
			if math.abs(b.at.Y - a.at.Y) > 4 or way.Magnitude > 7 or way.Magnitude < 0.05 then
				continue
			end
			local n, fast = way.Unit, v:Dot(way.Unit)
			-- where they are nearest within the next moment: at the wall of the other body the speed is gone already
			local t = if v.Magnitude > 1 then math.clamp(way:Dot(v) / v:Dot(v), 0, 0.08) else 0
			local gap = (way - v * t).Magnitude
			if gap < 2.2 and fast > C.FallSpeed then
				for _, q in { { w = a, s = -1 }, { w = b, s = 1 } } do
					if q.w.m.team == "Hunter" then
						Fx:FireClient(q.w.p, "wobble")
					elseif stumble(q.w.p, q.w.m, n * q.s, 0.9) then
						Say:FireClient(q.w.p, "Ouch! Watch where you run")
					end
				end
			end
			if a.m.team ~= b.m.team and gap < 2.4 and not EARLY[phase] and phase ~= "over" then
				local h, u = if a.m.team == "Hider" then a else b, if a.m.team == "Hider" then b else a
				if now > h.m.bump then
					h.p:SetAttribute("Bump", workspace:GetServerTimeNow())
					House.noise(h.at, "soft", 0.4)
					Say:FireClient(u.p, "You bumped into someone!")
				end
				h.m.bump = now + 0.7
			end
		end
	end
end

-- ---- levers
local function finale()
	set("final", C.Modes[state:GetAttribute("Mode")].finale)
	for p, m in men do
		if m.team == "Hider" and not m.down then
			m.hp, m.guns = 100, { "rifle", "revolver" }
			p:SetAttribute("Guns", "rifle,revolver")
			if p.Character then
				holdGun(p.Character, "rifle")
			end
		end
	end
	Say:FireAllClients("The hiders have rifles! Hunt the robots!")
end

-- the fuse: lies somewhere, whoever walks into it carries it, who falls or is caught drops it
local fuse: { part: Part, by: Player?, wait: number, box: Vector3 }? = nil
local function dropFuse()
	local f = fuse
	if f and f.by then
		f.by, f.wait = nil, os.clock() + 1
		f.part:SetAttribute("By", nil)
		local w = f.part:FindFirstChildOfClass("Weld")
		if w then
			w:Destroy()
		end
		f.part.Anchored = true
		local down = floorAt(f.part.Position)
		f.part.CFrame = CFrame.new((down or f.part.Position - Vector3.new(0, 1, 0)) + Vector3.new(0, 1.3, 0))
	end
end
local function layFuse(box: Vector3)
	local best, far = nil :: Vector3?, -1
	local l = (root :: any).Spawns.Hider:GetChildren()
	for _, s in (root :: any).Props:GetChildren() do -- beside furniture there is always a bit of floor
		if s:IsA("Model") and s.PrimaryPart and rng:NextNumber() < 0.15 then
			table.insert(l, s.PrimaryPart)
		end
	end
	for _, s in l do
		local d = (s.Position - box).Magnitude * rng:NextNumber(0.6, 1)
		local at = if d > far and d < 80 then floorAt(s.Position) else nil
		if at then
			best, far = at, d
		end
	end
	local p = Instance.new("Part")
	p.Name, p.Shape, p.Size, p.Color, p.Material = "Fuse", Enum.PartType.Cylinder, Vector3.new(1.1, 0.5, 0.5), Color3.fromRGB(255, 200, 60), Enum.Material.Neon
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = true, false, false, false, true
	p.CFrame, p.Parent = CFrame.new((best or box) + Vector3.new(0, 1.3, 0)), root
	fuse = { part = p, by = nil, wait = 0, box = box }
end
local function carry()
	local f = fuse
	if not f then
		return
	end
	if not f.part.Parent then -- fell out of the world with whoever carried it
		if phase == "hide" or phase == "hunt" then
			layFuse(f.box)
		end
		return
	end
	if f.by then
		local m, main = men[f.by], f.by.Character and f.by.Character.PrimaryPart
		if not m or m.down or m.fall or m.team ~= "Hider" or not main then
			dropFuse()
		end
	elseif (phase == "hunt" or phase == "hide") and os.clock() > f.wait then
		for p, m in men do
			local main = p.Character and p.Character.PrimaryPart
			if main and m.team == "Hider" and not m.down and not m.fall and (main.Position - f.part.Position).Magnitude < 4 then
				f.by, f.part.Anchored = p, false
				f.part:SetAttribute("By", p.UserId)
				local w = Instance.new("Weld")
				w.Part0, w.Part1, w.C0, w.Parent = main, f.part, CFrame.new(0, 0, -1.3), f.part
				Say:FireClient(p, "You have the fuse! Bring it to the fuse box (map: M)")
				break
			end
		end
	end
end

-- ---- jobs: a lever, a clock to wind up, the fuse box. What is done stays, so somebody can go on later
local JOBS = {
	lever = { text = "Pull", name = "Lever", time = C.LeverHold, color = Color3.fromRGB(255, 32, 16) },
	clock = { text = "Wind up", name = "Clock", time = C.ClockHold, color = Color3.fromRGB(58, 128, 255) },
	fuse = { text = "Fix the fuse", name = "Fuse box", time = C.FuseHold, color = Color3.fromRGB(255, 190, 0) },
} :: { [string]: { text: string, name: string, time: number, color: Color3 } }
local relight: { () -> () } = {} -- puts every lamp on again
-- light switches: everybody may, hiders and robots. No light, no shadow. The fire goes on burning
local function lightSwitch(house: any, sw: any)
	local key, on, wait = sw.Room.Value, true, 0
	local ask = Instance.new("ProximityPrompt")
	ask.Name, ask.ActionText, ask.ObjectText = "Flip", "Light off", "Light switch"
	ask.MaxActivationDistance, ask.RequiresLineOfSight, ask.Parent = 6, false, sw.Plate -- each computer opens it when it may be used
	local home = sw.Nub.CFrame
	local function show()
		sw.Nub.CFrame = home * CFrame.Angles(math.rad(if on then -25 else 25), 0, 0)
		sw.Nub.Material = if on then Enum.Material.SmoothPlastic else Enum.Material.Neon -- to be found in the dark
		ask.ActionText = if on then "Light off" else "Light on"
		house:SetAttribute("Dark_" .. key, not on)
		for _, l in house.Lamps:GetDescendants() do
			local up = l.Parent
			local room = up and up:FindFirstChild("Room")
			if room and room.Value == key then
				if l:IsA("SpotLight") then
					l.Enabled = on
				elseif l:IsA("BasePart") and l.Name == "Bulb" then
					l.Material = if on then Enum.Material.Neon else Enum.Material.SmoothPlastic
				end
			end
		end
		for _, b in house.House:GetChildren() do
			local room = b:FindFirstChild("Room")
			if room and room.Value == key then
				b.Material = if on then Enum.Material.Neon else Enum.Material.SmoothPlastic
			end
		end
	end
	show()
	table.insert(relight, function()
		on = true
		show()
	end)
	ask.Triggered:Connect(function(p: Player)
		local m, main = men[p], p.Character and p.Character.PrimaryPart
		if not m or m.down or m.fall or m.held or not main or os.clock() < wait or not (phase == "hide" or phase == "hunt" or phase == "final") or (main.Position - sw.Plate.Position).Magnitude > 12 then
			return
		end
		wait, on = os.clock() + 0.6, not on
		show()
		House.noise(sw.Plate.Position, "metal", 0.25)
	end)
end
local function wire(lever: Instance, kind: string)
	local plate = lever:FindFirstChild("Plate")
	if not plate or not plate:IsA("BasePart") then
		return
	end
	local bulb = Instance.new("Part")
	bulb.Name, bulb.Shape, bulb.Size, bulb.Anchored, bulb.CanCollide = "Bulb", Enum.PartType.Ball, Vector3.new(0.5, 0.5, 0.5), true, false
	local job = JOBS[kind]
	lever:SetAttribute("Job", kind)
	bulb.Color, bulb.Material, bulb.CFrame, bulb.Parent = job.color, Enum.Material.Neon, plate.CFrame * CFrame.new(1, 1, 0.35), lever
	-- it glows, so that it can be found
	local shine = Instance.new("PointLight")
	shine.Color, shine.Range, shine.Brightness, shine.Parent = job.color, 14, 1.6, bulb
	local ask = Instance.new("ProximityPrompt")
	ask.Name, ask.ActionText, ask.ObjectText = "Pull", job.text, job.name .. ": " .. lever.Name
	ask.HoldDuration, ask.MaxActivationDistance, ask.RequiresLineOfSight, ask.Parent = job.time, 6, false, plate
	local done, since = 0, {} :: { [Player]: number } -- since: who works, and from when. The time is taken here, a changed computer cannot be believed
	local function may(p: Player): boolean
		local m, main = men[p], p.Character and p.Character.PrimaryPart
		return phase == "hunt" and m ~= nil and m.team == "Hider" and not m.down and not m.fall and os.clock() >= charge and main ~= nil and (main.Position - plate.Position).Magnitude <= 12 and (kind ~= "fuse" or (fuse ~= nil and fuse.by == p))
	end
	-- whoever works can be seen by everybody
	ask.PromptButtonHoldBegan:Connect(function(p: Player)
		if not may(p) then
			return
		end
		since[p] = os.clock()
		p:SetAttribute("WorkFrom", done)
		p:SetAttribute("WorkLen", job.time)
		p:SetAttribute("WorkT", workspace:GetServerTimeNow())
		p:SetAttribute("Work", kind)
		if kind == "clock" then
			House.noise(plate.Position, "metal", 0.4)
		end
	end)
	ask.PromptButtonHoldEnded:Connect(function(p: Player)
		local t = since[p]
		if t then
			since[p] = nil
			done = math.min(0.95, done + (os.clock() - t) / job.time)
			ask.HoldDuration = job.time * (1 - done)
			p:SetAttribute("Work", nil)
		end
	end)
	ask.Triggered:Connect(function(p: Player)
		local t = since[p]
		if not may(p) or done + (if t then (os.clock() - t) / job.time else 0) < 0.85 then -- a changed computer can press from anywhere, or without working
			return
		end
		for q in since do
			q:SetAttribute("Work", nil)
		end
		table.clear(since)
		ask.Enabled = false
		lever:SetAttribute("Done", true)
		p:SetAttribute("Work", nil)
		if kind == "fuse" and fuse then
			fuse.part:Destroy()
			fuse = nil
		end
		shine.Color = Color3.fromRGB(48, 255, 96)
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
		Say:FireAllClients(job.name .. " done: " .. lever.Name)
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
	table.clear(relight)
	for _, s in (h :: any).Switches:GetChildren() do
		lightSwitch(h, s)
	end
	local jobs = { "lever", "clock", "fuse", "lever", "clock" }
	fuse = nil
	for i, l2 in (h :: any).Levers:GetChildren() do
		local kind = table.remove(jobs, rng:NextInteger(1, #jobs)) or "lever"
		wire(l2, kind)
		if kind == "fuse" then
			layFuse(l2.Plate.Position)
		end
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
	for i, k in { "caught", "pulls", "bumps", "shoves" } do
		local most, name = 0, ""
		for p, s in score do
			local n = (s :: any)[k]
			if n > most then
				most, name = n, p.DisplayName
			end
		end
		local what = if k == "caught" then `caught or beat {most}` elseif k == "pulls" then `did {most} ` .. (if most == 1 then "job" else "jobs") elseif k == "bumps" then "bumped into things " .. (if most == 1 then "once" else most .. " times") else `pushed over {most}`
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
-- the light and the change for those who were asked. Everybody else goes on walking, only they stand still. False if one of them left or the number is not right any more: then it starts over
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
		local n, l, last = 11 + (k - 1) * 2, {}, p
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
		if men[p].team == "Hider" then
			hold(p, men[p], false)
		end
	end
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
	local told = false
	while os.clock() - t < Show.LONG.pick do
		task.wait(0.05)
		if wrong() then
			return false
		end
		if not told and os.clock() - t >= Show.TOLD then
			told = true
			for _, p in new do
				hold(p, men[p], true)
				local main = p.Character and p.Character.PrimaryPart
				local at = main and floorAt(main.Position)
				if main and at then -- perhaps the light came in the middle of a jump
					put(p, at, true, flat(main.CFrame.LookVector))
				end
			end
		end
	end
	for i, p in new do
		local bought = worn(p, "Robot")
		p:SetAttribute("Paint", if bought then bought.color else PAINT[(robots() + i - 1) % 4 + 1])
	end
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
		m.held = true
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
	for _, f in relight do -- nobody wins in the dark
		f()
	end
	local winners, others = {}, {}
	for p, m in men do
		m.guns, m.load, m.held = {}, 0, true
		if m.fall then
			getUp(p, m)
		end
		ready(p, m)
		local gun = p.Character and p.Character:FindFirstChild("Gun")
		if gun then
			gun:Destroy()
		end
		table.insert(if m.team == state:GetAttribute("Winner") then winners else others, p)
		if (m.down or not whole(p)) and not loading[p] then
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
	row(winners, 1.5, 2.6)
	sides(others, #winners)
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
		score[p] = { caught = 0, pulls = 0, bumps = 0, shoves = 0 }
		p:SetAttribute("Pick", nil)
		local m = become(p, "Hider", false)
		ready(p, m)
		task.spawn(function()
			if body(p, m) then
				put(p, marks[(i - 1) % #marks + 1].Position + Vector3.new(0, -3, (i - 1) // #marks * 2.5), m.held)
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
		hold(p, m, m.team == "Hunter")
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
				finish("Hunter", "Time ran out before the jobs were done")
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
			if not m.down and not loading[p] and not whole(p) then
				lost(p, m)
			end
			-- hunters wait until the bell
			if at and m.team == "Hunter" and not m.down and phase ~= "over" and m.held ~= (phase == "hide") then
				hold(p, m, phase == "hide")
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

-- ---- the shop: Roblox says who owns what, the server puts it on. What somebody wears is kept for the next visit
local Market = game:GetService("MarketplaceService")
local looks: DataStore? = nil
pcall(function() -- in Studio without access there is none
	looks = game:GetService("DataStoreService"):GetDataStore("Looks")
end)
local function owns(p: Player)
	for _, i in Shop.Items do
		if i.id == 0 then
			if STUDIO then
				p:SetAttribute("Own_" .. i.key, true) -- to try it on
			end
		else
			local fine, yes = pcall(Market.UserOwnsGamePassAsync, Market, p.UserId, i.id)
			if fine and yes then
				p:SetAttribute("Own_" .. i.key, true)
			end
		end
	end
	local store = looks
	if store then
		local fine, was = pcall(store.GetAsync, store, tostring(p.UserId))
		if fine and type(was) == "table" then
			for _, slot in Shop.Slots do
				if Shop.find(was[slot]) and p:GetAttribute("Wear_" .. slot) == nil then
					p:SetAttribute("Wear_" .. slot, was[slot])
				end
			end
		end
	end
end
Players.PlayerAdded:Connect(owns)
for _, p in Players:GetPlayers() do
	task.spawn(owns, p)
end
Market.PromptGamePassPurchaseFinished:Connect(function(p: Player, id: number, bought: boolean)
	-- a changed computer can say "bought": Roblox is asked, it may need a moment to know
	local yes = false
	for _ = 1, 5 do
		local fine, r = pcall(Market.UserOwnsGamePassAsync, Market, p.UserId, id)
		if not bought or (fine and r) then
			yes = bought
			break
		end
		task.wait(2)
	end
	for _, i in Shop.Items do
		if yes and i.id == id and id ~= 0 then
			p:SetAttribute("Own_" .. i.key, true)
			p:SetAttribute("Wear_" .. i.slot, i.key)
			Say:FireClient(p, i.name .. ": you wear it from the next round on")
		end
	end
end)
Wear.OnServerEvent:Connect(function(p: Player, key: any)
	local i = Shop.find(key)
	if i and p:GetAttribute("Own_" .. i.key) then
		p:SetAttribute("Wear_" .. i.slot, if p:GetAttribute("Wear_" .. i.slot) == i.key then "" else i.key)
		Say:FireClient(p, "Changed from the next round on")
	end
end)
local saving = 0
local function keep(p: Player)
	local store, now = looks, {} :: { [string]: any }
	for _, slot in Shop.Slots do
		now[slot] = p:GetAttribute("Wear_" .. slot)
	end
	if store and next(now) then
		saving += 1
		pcall(store.SetAsync, store, tostring(p.UserId), now)
		saving -= 1
	end
end
game:BindToClose(function()
	for _, p in Players:GetPlayers() do
		task.spawn(keep, p)
	end
	while saving > 0 do
		task.wait()
	end
end)

Players.PlayerRemoving:Connect(function(p)
	task.spawn(keep, p)
	men[p], score[p], loading[p], safe[p] = nil, nil, nil, nil
end)

-- twenty times a second: who fell gets up, who runs into somebody falls, who has no body before the round gets a new one
local function bodies()
	local now = os.clock()
	for p, m in men do
		if m.fall and now > m.fall then
			getUp(p, m)
		elseif not m.fall and not m.down and now > m.up then
			local main = p.Character and p.Character.PrimaryPart
			-- not FloorMaterial: only the own computer knows that one
			local hum = main and (p.Character :: Model):FindFirstChildOfClass("Humanoid")
			if main and hum and math.abs(main.AssemblyLinearVelocity.Y) < 1 then
				safe[p] = main.Position - Vector3.new(0, if hum.RigType == Enum.HumanoidRigType.R6 then 3 * BIG else hum.HipHeight + main.Size.Y / 2, 0)
			end
		end
		if EARLY[phase] and phase ~= "wait" and root and not m.down and not loading[p] and now > m.back and not whole(p) then
			m.back, m.fall, m.fix = now + 2, nil, nil
			p:SetAttribute("Fall", nil) -- or the new body could not walk
			task.spawn(function()
				if body(p, m) then
					put(p, mid, m.held)
				end
			end)
		end
	end
	carry()
	if phase ~= "over" then
		meet()
	end
end
task.spawn(function()
	while true do
		task.wait(0.05)
		local fine, why = pcall(bodies)
		if not fine then
			warn("Ghost Manor: falling broke: " .. tostring(why))
			task.wait(1)
		end
	end
end)

-- whoever comes in the middle of a round watches until the next one
task.spawn(function()
	while true do
		if #Players:GetPlayers() < 2 and not STUDIO then
			if state:GetAttribute("Phase") ~= "wait" then
				set("wait")
			end
			for p, m in men do -- whoever was held for the show may walk again
				if m.held then
					hold(p, m, false)
				end
			end
			if not root then -- the first player looks into the hall, not into the dark
				build()
				measure()
			end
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

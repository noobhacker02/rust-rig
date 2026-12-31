--!strict
-- What one player sees and presses: who is how invisible, pushing, the gun in front of the eyes, speed, buttons for phones, the texts.
-- The show (light, change into a robot, stage at the end) is in Stage.luau, its times and poses in Show.luau.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Run = game:GetService("RunService")
local Input = game:GetService("UserInputService")
local Action = game:GetService("ContextActionService")
local C = require(RS:WaitForChild("Configs"):WaitForChild("GameConfig")) :: any
local Show, Stage = require(RS:WaitForChild("Show")) :: any, require(script.Parent:WaitForChild("Stage")) :: any
local Extras = require(script.Parent:WaitForChild("Extras")) :: any
local net, state, guns = RS:WaitForChild("Net") :: any, RS:WaitForChild("State"), RS:WaitForChild("Guns")
local Shoot, Reload, Push, Say, Fx = net:WaitForChild("Shoot"), net:WaitForChild("Reload"), net:WaitForChild("Push"), net:WaitForChild("Say"), net:WaitForChild("Fx")
local me = Players.LocalPlayer
local cam = workspace.CurrentCamera

-- THE number of the shadow test: how clear a hidden hider is for hunters. 1 is gone. If only 0.95 throws a shadow in Studio, write 0.95 here
local HIDDEN = 1

-- ---- texts
local gui = Instance.new("ScreenGui")
gui.ResetOnSpawn, gui.IgnoreGuiInset = false, true
local function label(size: UDim2, at: UDim2, px: number): TextLabel
	local t = Instance.new("TextLabel")
	t.BackgroundTransparency, t.Size, t.Position, t.AnchorPoint = 1, size, at, Vector2.new(0.5, 0)
	t.Font, t.TextSize, t.TextColor3, t.TextStrokeTransparency, t.Text, t.TextWrapped, t.Parent = Enum.Font.GothamBold, px, Color3.fromRGB(255, 238, 214), 0.4, "", true, gui
	return t
end
local top = label(UDim2.fromScale(0.9, 0.06), UDim2.fromScale(0.5, 0.06), 20)
local say = label(UDim2.fromScale(0.8, 0.1), UDim2.fromScale(0.5, 0.16), 26)
local ammo = label(UDim2.fromScale(0.3, 0.08), UDim2.fromScale(0.84, 0.86), 30)
local dot = label(UDim2.fromOffset(30, 30), UDim2.new(0.5, 0, 0.5, -15), 22)
gui.Parent = me:WaitForChild("PlayerGui")
local sayEnds = 0
local function tell(t: string)
	say.Text, sayEnds = t, os.clock() + 4
end
Say.OnClientEvent:Connect(tell)

local function side(): string
	return (me:GetAttribute("Side") :: string?) or ""
end

-- ---- guns
local gun, wait, view, kick = "", 0, nil :: Model?, 0
local function list(): { string }
	local s = (me:GetAttribute("Guns") :: string?) or ""
	return if s == "" then {} else string.split(s, ",")
end
local function take(k: string)
	if gun == k and k ~= "" then -- "" always goes on: the gun of the last round has to leave the screen
		return
	end
	gun = k
	if view then
		view:Destroy()
		view = nil
	end
	if k == "" then
		return
	end
	Reload:FireServer(k, true)
	wait = os.clock() + 0.35
	local m = guns:FindFirstChild(k)
	if m and side() == "Hunter" then
		local v = m:Clone() :: Model
		v.PrimaryPart = v:FindFirstChild("Hand") :: BasePart? -- the hand is the middle of a gun
		for _, p in v:GetDescendants() do
			if p:IsA("BasePart") then
				p.Anchored, p.CanCollide, p.CanQuery, p.CastShadow = true, false, false, false
			end
		end
		v.Parent = cam
		view = v
	end
end
me:GetAttributeChangedSignal("Guns"):Connect(function()
	gun = ""
	Input.MouseBehavior = Enum.MouseBehavior.Default
	take(list()[1] or "")
end)

-- on the floor or just getting up
local function lies(): boolean
	return me:GetAttribute("Fall") == true or workspace:GetServerTimeNow() - ((me:GetAttribute("Rise") :: number?) or 0) < Show.RISE * 0.7
end
local function left(): number
	return (me:GetAttribute("Ammo_" .. gun) :: number?) or 0
end
local function fire()
	local char = me.Character
	local head = char and char:FindFirstChild("Head")
	if gun == "" or os.clock() < wait or me:GetAttribute("Down") or lies() or not head or not head:IsA("BasePart") then
		return
	end
	if left() < 1 then
		wait = os.clock() + 0.3
		Reload:FireServer(gun)
		return
	end
	wait = os.clock() + C.Guns[gun].wait
	kick = 1
	-- the shot goes from the head to what the middle of the screen looks at
	local ray = cam:ViewportPointToRay(cam.ViewportSize.X / 2, cam.ViewportSize.Y / 2)
	local params = RaycastParams.new()
	params.FilterDescendantsInstances = { char :: Instance, cam }
	local r = workspace:Raycast(ray.Origin, ray.Direction * 300, params)
	local aim = if r then r.Position else ray.Origin + ray.Direction * 300
	Shoot:FireServer(gun, head.Position, (aim - head.Position).Unit)
end

-- both hands forward, where the player looks. The server decides who falls
local pushed = 0
local function push()
	local main = me.Character and me.Character.PrimaryPart
	local d = cam.CFrame.LookVector * Vector3.new(1, 0, 1)
	if not main or main.Anchored or Stage.on or lies() or me:GetAttribute("Down") or os.clock() < pushed or d.Magnitude < 0.05 then
		return
	end
	pushed = os.clock() + 1.1
	main.CFrame = CFrame.lookAt(main.Position, main.Position + d)
	main.AssemblyLinearVelocity += d.Unit * 9
	Push:FireServer(d.Unit)
end

-- ---- keys, and buttons on phones
local down: { [string]: boolean } = {}
local function on(name: string, phone: boolean, f: ((boolean) -> ())?, ...: any)
	Action:BindAction(name, function(_, s: Enum.UserInputState)
		if s == Enum.UserInputState.Change then -- a finger that moves on the button still holds it
			return Enum.ContextActionResult.Pass
		end
		down[name] = s == Enum.UserInputState.Begin
		if f then
			f(s == Enum.UserInputState.Begin)
		end
		return Enum.ContextActionResult.Pass
	end, phone, ...)
	if phone then
		Action:SetTitle(name, name)
	end
end
on("Run", true, nil, Enum.KeyCode.LeftShift, Enum.KeyCode.ButtonL3)
on("Creep", true, nil, Enum.KeyCode.C, Enum.KeyCode.ButtonB)
on("Shoot", true, function(b)
	if b then
		fire()
	end
end, Enum.UserInputType.MouseButton1, Enum.KeyCode.ButtonR2)
on("Push", true, function(b)
	if b then
		push()
	end
end, Enum.KeyCode.F, Enum.KeyCode.ButtonR1)
on("Map", false, function(b)
	if b then
		Extras.map()
	end
end, Enum.KeyCode.M)
on("Shop", false, function(b)
	if b then
		Extras.shop()
	end
end, Enum.KeyCode.B)
on("View", false, function(b)
	if b then
		Extras.view()
	end
end, Enum.KeyCode.V)
on("Reload", true, function(b)
	if b and gun ~= "" then
		Reload:FireServer(gun)
	end
end, Enum.KeyCode.R, Enum.KeyCode.ButtonX)
on("Gun", true, function(b)
	local l = list()
	if b and #l > 1 then
		take(l[(table.find(l, gun) or 0) % #l + 1])
	end
end, Enum.KeyCode.Q, Enum.KeyCode.ButtonY)
for i, k in { Enum.KeyCode.One, Enum.KeyCode.Two, Enum.KeyCode.Three, Enum.KeyCode.Four } do
	on("Gun" .. i, false, function(b)
		if b and list()[i] then
			take(list()[i])
		end
	end, k)
end
-- the jump button of Roblox is bigger on tablets: there ours stand round it
local function place()
	local v = workspace.CurrentCamera.ViewportSize
	local big = math.min(v.X, v.Y) > 500
	for name, q in {
		Shoot = if big then { -230, -160 } else { -110, -190 },
		Push = if big then { -110, -80 } else { -110, -138 },
		Creep = if big then { -230, -95 } else { -180, -80 },
		Run = if big then { -230, -225 } else { -180, -150 },
		Reload = if big then { -105, -265 } else { -50, -210 },
		Gun = if big then { -165, -265 } else { -50, -270 },
	} do
		Action:SetPosition(name, UDim2.new(1, q[1], 1, q[2]))
	end
end
place()
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(place)

-- ---- what others show. How clear a body is (1 is gone) and how clear its thin outline. Every computer decides that for itself:
-- the own body is a faint shade, other hiders are only an outline, so one can run into them, a robot sees nearly nothing
local THIN = 0.985 -- a body that is quite gone has perhaps no outline either
local function clearness(p: Player, char: Model): (number, number)
	if p:GetAttribute("Side") ~= "Hider" then
		return 0, 1
	end
	local phase, t = Stage.clock()
	local now = workspace:GetServerTimeNow()
	if p:GetAttribute("Down") or now - ((p:GetAttribute("Hit") :: number?) or 0) < C.HitGlow or p:GetAttribute("Work") or phase == "wait" or phase == "lobby" or phase == "pick" or phase == "over" then
		return 0, 1
	end
	-- everybody sees the others fade. Whoever becomes the robot stays as they are
	local on = if phase ~= "change" then 1 elseif p:GetAttribute("Pick") then 0 else Show.fade(t)
	local main, body, line = char.PrimaryPart, 0.86, 0.3
	local d = if main then (main.Position - cam.CFrame.Position).Magnitude else 99
	if p ~= me and side() ~= "Hunter" then
		body, line = THIN, 1 - (if p:GetAttribute("Fall") then 0.75 else 0.42) * math.max(0.25, 1 - d / 60)
	elseif p ~= me then
		-- robots see nothing of a hider: only the shadow and the rings where they step. The two numbers in the config are 0
		local v = if main then (main.AssemblyLinearVelocity * Vector3.new(1, 0, 1)).Magnitude else 0
		local seen = C.HiderSeen * math.clamp(1 - d / C.HiderSeenFar, 0, 1)
		local s = math.clamp((v - C.ShimmerSpeed) / 12, 0, 1) * math.clamp(1 - d / C.ShimmerRange, 0, 1)
		body, line = HIDDEN - math.max(seen * 0.25, s * 0.3), 1 - math.max(seen * 0.8, s * 0.4)
	end
	return body * on, 1 - (1 - line) * on
end
local function paint(p: Player, char: Model, clear: number, line: number)
	local green, lying = p:GetAttribute("Side") == "Hider", p:GetAttribute("Fall") == true
	for _, d in char:GetDescendants() do
		if d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" then
			d.Transparency = if d:FindFirstAncestor("Gun") then (if lying or d.Name == "Hand" then 1 else 0) else clear
		elseif d:IsA("Decal") then
			d.Transparency = clear
		end
	end
	-- one Highlight for each hider, never more than there are players. Who shows nothing has none
	local h = char:FindFirstChild("Glow") :: Highlight?
	local want = green and (clear < 0.6 or line < 0.96)
	if want and not h then
		h = Instance.new("Highlight")
		local n = h :: Highlight
		n.Name, n.FillColor, n.OutlineColor, n.DepthMode, n.Parent = "Glow", (if char:FindFirstChild("Head") then (char :: any).Head.Color else Color3.fromRGB(47, 210, 74)), Color3.fromRGB(110, 255, 140), Enum.HighlightDepthMode.Occluded, char
	elseif not want and h then
		h:Destroy()
		h = nil
	end
	if h then
		-- caught in the middle of a round: bright. In the show less, so that the face can be seen
		local phase = state:GetAttribute("Phase")
		h.FillTransparency = if clear > 0.8 then 1 else math.min(1, (if phase == "hunt" or phase == "final" then 0.3 else 0.65) + clear * 0.4)
		h.OutlineTransparency = line
	end
end
-- a body is painted again when something changed, and four times a second for parts that came later
local painted: { [Model]: { v: number, line: number, side: any, t: number } } = setmetatable({}, { __mode = "k" }) :: any

-- ---- pictures of shots, confetti, giggles
local function bit(at: Vector3, color: Color3, v: Vector3, size: number, life: number)
	local p = Instance.new("Part")
	p.Size, p.Color, p.Material, p.CanCollide, p.CanQuery, p.CastShadow = Vector3.new(size, size * 0.4, size), color, Enum.Material.SmoothPlastic, false, false, false
	p.CFrame, p.AssemblyLinearVelocity, p.Parent = CFrame.new(at) * CFrame.Angles(math.random() * 6, math.random() * 6, 0), v, workspace
	task.delay(life, p.Destroy, p)
end
local PARTY = { Color3.fromRGB(255, 59, 107), Color3.fromRGB(34, 199, 255), Color3.fromRGB(255, 210, 59), Color3.fromRGB(123, 255, 74), Color3.fromRGB(180, 91, 255) }
local function sound(id: string, at: Vector3?, volume: number, far: number, speed: number?)
	local s = Instance.new("Sound")
	s.SoundId, s.Volume, s.RollOffMaxDistance, s.PlayOnRemove, s.PlaybackSpeed = id, volume, far, false, speed or 1
	local spot: Instance = workspace
	if at then
		local a = Instance.new("Attachment")
		a.WorldPosition, a.Parent = at, workspace.Terrain
		spot = a
	end
	s.Parent = spot
	s:Play()
	task.delay(3, function()
		s:Destroy()
		if spot ~= workspace then
			spot:Destroy()
		end
	end)
end
-- where a hider steps the floor answers like water: rings that grow and fade, a few drops, a tap. Every computer makes them for itself
local rings: { { a: CylinderHandleAdornment, t: number, k: number } } = {}
local function splash(at: Vector3, k: number, far: number)
	for i = 0, if k > 0.3 then 1 else 0 do
		local a = Instance.new("CylinderHandleAdornment")
		a.Name, a.Adornee, a.CFrame, a.Color3, a.Height, a.Radius, a.InnerRadius, a.Transparency = "Ring", workspace.Terrain, CFrame.new(at) * CFrame.Angles(math.pi / 2, 0, 0), Color3.fromRGB(150, 210, 255), 0.03, 0.1, 0.05, 1
		a.Parent = workspace.Terrain
		table.insert(rings, { a = a, t = -i * 0.13, k = k * (1 - i * 0.4) })
	end
	for _ = 1, math.floor(k * 5) do
		bit(at + Vector3.new(0, 0.2, 0), Color3.fromRGB(159, 208, 255), Vector3.new(math.random(-6, 6), math.random(9, 18), math.random(-6, 6)), 0.1, 0.5)
	end
	if far > 0 then
		sound("rbxasset://sounds/impact_water.mp3", at, 0.15 + k * 0.35, far, 1.9 + math.random() * 0.5)
	end
end
local function growRings(dt: number)
	for i = #rings, 1, -1 do
		local q = rings[i]
		q.t += dt
		local f = q.t / (0.8 + q.k * 0.7)
		if f >= 1 then
			q.a:Destroy()
			table.remove(rings, i)
		elseif f > 0 then
			local r = (0.8 + q.k * 1.7) * (0.15 + 0.85 * (1 - (1 - f) ^ 2))
			q.a.Radius, q.a.InnerRadius = r, math.max(0, r - 0.05 - 0.12 * (1 - f))
			q.a.Transparency = 1 - math.min(0.8, 0.25 + q.k) * (1 - f)
		end
	end
end
local walked: { [Model]: { way: number, foot: number } } = setmetatable({}, { __mode = "k" }) :: any
local function steps(p: Player, char: Model, main: BasePart, speed: number, dt: number)
	local phase = state:GetAttribute("Phase")
	if p:GetAttribute("Down") or p:GetAttribute("Fall") or speed < 1 or math.abs(main.AssemblyLinearVelocity.Y) > 4 or not (phase == "change" or phase == "hide" or phase == "hunt" or phase == "final") then
		return
	end
	local w = walked[char] or { way = 0, foot = 1 }
	walked[char] = w
	w.way += speed * dt
	if w.way < (2.6 + speed * 0.36 + 5.6 * math.clamp((speed - 9) / 5, 0, 1)) / 2 then
		return
	end
	w.way, w.foot = 0, -w.foot
	local hum = char:FindFirstChildOfClass("Humanoid")
	local high = if hum and hum.RigType ~= Enum.HumanoidRigType.R6 then hum.HipHeight + main.Size.Y / 2 else 3 * C.Big
	local v = main.AssemblyLinearVelocity
	local side2 = Vector3.new(-v.Z, 0, v.X) / speed * 0.33 * w.foot
	local fast = speed > (C.WalkSpeed + C.SprintSpeed) / 2
	local creep = speed < C.CreepSpeed + 2
	splash(main.Position - Vector3.new(0, high - 0.08, 0) + side2, if creep then 0.12 elseif fast then 1 else 0.55, if creep then 0 elseif fast then C.SprintNoise else C.WalkNoise)
end
Fx.OnClientEvent:Connect(function(what: string, a: any, b: any, c: any)
	if what == "shot" then
		local char = (a :: Player).Character
		local head = char and char:FindFirstChild("Head")
		if not head or not head:IsA("BasePart") then
			return
		end
		local tip = head.Position + head.CFrame.LookVector * 3 + head.CFrame.RightVector * 0.6 - Vector3.new(0, 0.5, 0)
		local l = Instance.new("PointLight")
		local s = Instance.new("Attachment")
		s.WorldPosition, s.Parent = tip, workspace.Terrain
		l.Color, l.Brightness, l.Range, l.Shadows, l.Parent = Color3.fromRGB(255, 180, 100), 8, 40, true, s
		task.delay(0.08, s.Destroy, s)
		sound("rbxasset://sounds/impact_explosion_03.mp3", tip, if a == me then 0.5 else 0.8, C.Guns[b].noise)
		for _, e in c do
			local d = (e - tip).Magnitude
			local t = Instance.new("Part")
			t.Anchored, t.CanCollide, t.CanQuery, t.CastShadow, t.Material, t.Color = true, false, false, false, Enum.Material.Neon, Color3.fromRGB(255, 214, 140)
			t.Size, t.CFrame, t.Parent = Vector3.new(0.05, 0.05, d), CFrame.lookAt(tip, e) * CFrame.new(0, 0, -d / 2), workspace
			task.delay(0.05, t.Destroy, t)
			for _ = 1, 2 do
				bit(e, Color3.fromRGB(107, 69, 44), Vector3.new(math.random(-9, 9), math.random(6, 18), math.random(-9, 9)), 0.15, 0.6)
			end
		end
	elseif what == "confetti" then
		for i = 1, 40 do
			bit(a, PARTY[i % 5 + 1], Vector3.new(math.random(-18, 18), math.random(12, 40), math.random(-18, 18)), 0.3, 1.8)
		end
		sound("rbxasset://sounds/impact_water.mp3", a, 1, 80)
	elseif what == "giggle" then
		sound("rbxasset://sounds/volume_slider.ogg", a + Vector3.new(0, 4, 0), 0.7, 46)
	elseif what == "nudge" then -- pushed, but stands firm: a step back
		local main = me.Character and me.Character.PrimaryPart
		if main and not main.Anchored then
			main.AssemblyLinearVelocity += a
		end
		Stage.shake(0.6)
	elseif what == "wobble" then
		Stage.shake(1)
	elseif what == "hit" then
		dot.TextColor3 = Color3.fromRGB(80, 255, 110)
		task.delay(0.15, function()
			dot.TextColor3 = Color3.fromRGB(255, 238, 214)
		end)
	end
end)

-- the server lets go of a body that gets up. Its own computer has to know that it may stand
me:GetAttributeChangedSignal("Fall"):Connect(function()
	local hum = me.Character and me.Character:FindFirstChildOfClass("Humanoid")
	if not hum or me:GetAttribute("Down") then
		return
	end
	if me:GetAttribute("Fall") then
		hum:ChangeState(Enum.HumanoidStateType.Physics)
		return
	end
	hum:ChangeState(Enum.HumanoidStateType.GettingUp)
	-- perhaps the body was not ours again yet: once more
	task.delay(0.3, function()
		if hum.Parent and not me:GetAttribute("Fall") and not me:GetAttribute("Down") and hum:GetState() == Enum.HumanoidStateType.Physics then
			hum:ChangeState(Enum.HumanoidStateType.GettingUp)
		end
	end)
end)

-- ---- every picture
local stamina, tired = 1, false
Run.RenderStepped:Connect(function(dt: number)
	cam = workspace.CurrentCamera
	local char, team = me.Character, side()
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if hum then
		local going = hum.MoveDirection.Magnitude > 0.1
		local run = down.Run and not down.Creep and going and not tired
		stamina = math.clamp(stamina + (if run then -dt / C.StaminaSeconds else dt / (C.StaminaSeconds * 1.4)), 0, 1)
		local rush = team == "Hider" and workspace:GetServerTimeNow() - ((me:GetAttribute("Hit") :: number?) or 0) < C.HitRush -- being seen is not the end: run!
		if rush then
			stamina = 1
		end
		tired = if stamina <= 0 then true elseif stamina > 0.35 then false else tired
		local hunter = team == "Hunter"
		hum.WalkSpeed = if lies() then 0 elseif down.Creep then C.CreepSpeed elseif run then (if hunter then C.HunterSprint else C.SprintSpeed) elseif hunter then C.HunterSpeed else C.WalkSpeed
		if rush then
			hum.WalkSpeed *= C.HitRushSpeed
		end
	end
	for _, p in Players:GetPlayers() do
		local c = p.Character
		if c and c.Parent then
			local v, line = clearness(p, c)
			local old, team2 = painted[c], p:GetAttribute("Side")
			if not old or old.side ~= team2 or math.abs(old.v - v) > 0.02 or math.abs(old.line - line) > 0.04 or os.clock() - old.t > 0.25 then
				paint(p, c, v, line)
				painted[c] = { v = v, line = line, side = team2, t = os.clock() }
			end
			-- steps: who creeps cannot be heard, who runs can be heard far
			local main = c.PrimaryPart
			local s = main and main:FindFirstChild("Running")
			if main and s and s:IsA("Sound") then
				local f = (main.AssemblyLinearVelocity * Vector3.new(1, 0, 1)).Magnitude
				if team2 == "Hider" then
					steps(p, c, main, f, dt)
				end
				-- Roblox's own steps are for the robots, hiders tap as on water
				s.Volume = if f < C.CreepSpeed + 2 or (team2 == "Hider" and state:GetAttribute("Phase") ~= "lobby") then 0 elseif f > (C.WalkSpeed + C.SprintSpeed) / 2 then 1 else 0.45
				s.RollOffMode, s.RollOffMaxDistance = Enum.RollOffMode.InverseTapered, if f > (C.WalkSpeed + C.SprintSpeed) / 2 then C.SprintNoise else C.WalkNoise
			end
		end
	end
	-- only hiders are asked to pull, and only when the levers have power
	local open = team == "Hider" and not me:GetAttribute("Down") and not lies() and state:GetAttribute("Phase") == "hunt" and ((state:GetAttribute("Charge") :: number?) or 0) <= workspace:GetServerTimeNow()
	local h = workspace:FindFirstChild("House")
	local flips, now = h and h:FindFirstChild("Switches"), state:GetAttribute("Phase")
	if flips then
		local may = team ~= nil and not me:GetAttribute("Down") and not lies() and (now == "hunt" or now == "final" or (now == "hide" and team == "Hider"))
		for _, f in flips:GetDescendants() do
			if f:IsA("ProximityPrompt") then
				f.MaxActivationDistance = if may then 6 else 0
			end
		end
	end
	local levers = h and h:FindFirstChild("Levers")
	if levers then
		for _, l in levers:GetChildren() do
			local ask = l:FindFirstChild("Pull", true)
			if ask and ask:IsA("ProximityPrompt") then
				local f = h and h:FindFirstChild("Fuse")
				ask.MaxActivationDistance = if open and (l:GetAttribute("Job") ~= "fuse" or (f and f:GetAttribute("By") == me.UserId)) then 6 else 0
			end
		end
	end
	-- in the finale hiders aim over the shoulder: the mouse stays in the middle, as in the browser game
	if team == "Hider" and gun ~= "" and Input.MouseEnabled and not Stage.on and not Extras.busy() then
		Input.MouseBehavior = Enum.MouseBehavior.LockCenter
		if hum then
			hum.CameraOffset = Vector3.new(1.8, 0.6, 0)
		end
	end
	growRings(dt)
	Extras.step(dt, Stage.on)
	-- the tommy gun goes on as long as the button is held
	if down.Shoot and gun ~= "" and C.Guns[gun].wait < 0.2 then
		fire()
	end
	kick *= math.exp(-dt * 11)
	if view and not Stage.on then
		local go = if hum and hum.MoveDirection.Magnitude > 0.1 then math.sin(os.clock() * 9) * 0.04 else 0
		view:PivotTo(cam.CFrame * CFrame.new(0, if me:GetAttribute("Fall") then -30 else 0, 0) * CFrame.new(0.8 + go, -1.05 - math.abs(go), -2 + kick * 0.5) * CFrame.Angles(kick * 0.3, 0.05, 0))
	end
	local phase, ends, now = (state:GetAttribute("Phase") :: string?) or "wait", (state:GetAttribute("Ends") :: number?) or 0, workspace:GetServerTimeNow()
	local t = math.max(0, math.ceil(ends - now))
	local clock = string.format("%d:%02d", t // 60, t % 60)
	if phase == "wait" then
		top.Text = "Waiting for one more player"
	elseif team == "" then
		top.Text = "A round is on. You play in the next one"
	elseif phase == "lobby" then
		top.Text = "Everybody is green. Soon one of you turns into a robot"
	elseif Stage.on then
		top.Text = ""
	elseif phase == "hide" then
		top.Text = (if team == "Hunter" then "The hiders hide. " else "Hide! ") .. clock
	elseif phase == "hunt" then
		local charge = math.ceil(((state:GetAttribute("Charge") :: number?) or 0) - now)
		top.Text = `{clock}   Jobs {state:GetAttribute("Pulled")} of {state:GetAttribute("Need")}` .. (if charge > 0 and team == "Hider" then `   next one in {charge}` else "")
	elseif phase == "final" then
		top.Text = "FINALE " .. clock
	else
		top.Text = tostring(state:GetAttribute("House") or "")
	end
	if os.clock() > sayEnds or Stage.on then
		say.Text = ""
	end
	local work = Extras.work()
	if work ~= "" then
		say.Text, sayEnds = work, os.clock() + 0.2
	end
	ammo.Text = if gun ~= "" and not me:GetAttribute("Down") then `{left()}  {C.Guns[gun].name}` else ""
	dot.Text = if gun ~= "" then "+" else ""
end)
Stage.open(bit, sound)
-- nobody leaves the round with the reset button. Roblox needs a moment until it listens
task.spawn(function()
	for _ = 1, 20 do
		if pcall(function()
			game:GetService("StarterGui"):SetCore("ResetButtonCallback", false)
		end) then
			return
		end
		task.wait(0.5)
	end
end)
Input.MouseIconEnabled = true

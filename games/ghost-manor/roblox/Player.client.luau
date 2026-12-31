--!strict
-- What one player sees and presses: who is invisible, the gun in front of the eyes, speed, buttons for phones, the texts.
-- The show (light, change into a robot, stage at the end) is in Stage.luau, its times and poses in Show.luau.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Run = game:GetService("RunService")
local Input = game:GetService("UserInputService")
local Action = game:GetService("ContextActionService")
local C = require(RS:WaitForChild("Configs"):WaitForChild("GameConfig")) :: any
local Show, Stage = require(RS:WaitForChild("Show")) :: any, require(script.Parent:WaitForChild("Stage")) :: any
local net, state, guns = RS:WaitForChild("Net") :: any, RS:WaitForChild("State"), RS:WaitForChild("Guns")
local Shoot, Reload, Say, Fx = net:WaitForChild("Shoot"), net:WaitForChild("Reload"), net:WaitForChild("Say"), net:WaitForChild("Fx")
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
	if gun == k then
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

local function left(): number
	return (me:GetAttribute("Ammo_" .. gun) :: number?) or 0
end
local function fire()
	local char = me.Character
	local head = char and char:FindFirstChild("Head")
	if gun == "" or os.clock() < wait or me:GetAttribute("Down") or not head or not head:IsA("BasePart") then
		return
	end
	if left() < 1 then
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

-- ---- keys, and buttons on phones
local down: { [string]: boolean } = {}
local function on(name: string, phone: boolean, f: ((boolean) -> ())?, ...: any)
	Action:BindAction(name, function(_, s: Enum.UserInputState)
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
on("Reload", true, function(b)
	if b and gun ~= "" then
		Reload:FireServer(gun)
	end
end, Enum.KeyCode.R, Enum.KeyCode.ButtonX)
on("Gun", true, function(b)
	local l = list()
	if b and #l > 1 then
		take(if gun == l[1] then l[2] else l[1])
	end
end, Enum.KeyCode.Q, Enum.KeyCode.ButtonY)
for i, k in { Enum.KeyCode.One, Enum.KeyCode.Two } do
	on("Gun" .. i, false, function(b)
		if b and list()[i] then
			take(list()[i])
		end
	end, k)
end
Action:SetPosition("Shoot", UDim2.new(1, -110, 1, -190))
Action:SetPosition("Creep", UDim2.new(1, -180, 1, -80))
Action:SetPosition("Run", UDim2.new(1, -180, 1, -150))
Action:SetPosition("Reload", UDim2.new(1, -50, 1, -210))
Action:SetPosition("Gun", UDim2.new(1, -50, 1, -270))

-- ---- what others show: hot = seen for a moment because hit, shot or fast
local function clearness(p: Player, char: Model): number
	if p:GetAttribute("Side") ~= "Hider" then
		return 0
	end
	local mine = side() ~= "Hunter" or p == me
	local phase, t = Stage.clock()
	if p:GetAttribute("Down") or workspace:GetServerTimeNow() - ((p:GetAttribute("Hit") :: number?) or 0) < 1.4 or phase == "lobby" or phase == "pick" or phase == "over" then
		return 0
	end
	-- in the show everybody sees the others fade. Whoever becomes the robot stays as they are
	local on = if phase ~= "change" then 1 elseif p:GetAttribute("Pick") then 0 else Show.fade(t)
	if mine then
		return 0.65 * on
	end
	local main = char.PrimaryPart
	if not main then
		return HIDDEN * on
	end
	-- near: a little of them can be seen, far away nothing. Fast and near: a shimmer
	local v, d = main.AssemblyLinearVelocity * Vector3.new(1, 0, 1), (main.Position - cam.CFrame.Position).Magnitude
	local seen = 1 - C.HiderSeen
	local clear = seen + (HIDDEN - seen) * math.clamp(d / C.HiderSeenFar, 0, 1)
	local s = math.clamp((v.Magnitude - C.ShimmerSpeed) / 12, 0, 1) * math.clamp(1 - d / C.ShimmerRange, 0, 1)
	return math.min(clear, HIDDEN - s * 0.3) * on
end
local function paint(char: Model, clear: number, green: boolean, gunToo: boolean)
	for _, d in char:GetDescendants() do
		if d:IsA("BasePart") and d.Name ~= "HumanoidRootPart" then
			local g = d:FindFirstAncestor("Gun") ~= nil
			d.Transparency = if g and not gunToo then 0 else clear
		elseif d:IsA("Decal") then
			d.Transparency = clear
		end
	end
	local h = char:FindFirstChild("Glow")
	if green and not h then
		local n = Instance.new("Highlight")
		n.Name, n.FillColor, n.FillTransparency, n.OutlineTransparency, n.DepthMode, n.Parent = "Glow", Color3.fromRGB(47, 210, 74), 0.3, 1, Enum.HighlightDepthMode.Occluded, char
	elseif not green and h then
		h:Destroy()
	elseif h and h:IsA("Highlight") then
		-- caught in the middle of a round: bright. In the show less, so that the face can be seen
		local phase = state:GetAttribute("Phase")
		h.FillTransparency = math.min(1, (if phase == "hunt" or phase == "final" then 0.3 else 0.65) + clear)
	end
end
-- a body is painted again when something changed, and four times a second for parts that came later
local painted: { [Model]: { v: number, green: boolean, t: number } } = setmetatable({}, { __mode = "k" }) :: any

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
		sound("rbxasset://sounds/Rocket shot.wav", tip, if a == me then 0.5 else 0.8, C.Guns[b].noise)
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
		sound("rbxasset://sounds/snap.mp3", a, 1, 80)
	elseif what == "giggle" then
		sound("rbxasset://sounds/electronicpingshort.wav", a + Vector3.new(0, 4, 0), 0.7, 46)
	elseif what == "hit" then
		dot.TextColor3 = Color3.fromRGB(80, 255, 110)
		task.delay(0.15, function()
			dot.TextColor3 = Color3.fromRGB(255, 238, 214)
		end)
	end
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
		tired = if stamina <= 0 then true elseif stamina > 0.35 then false else tired
		local hunter = team == "Hunter"
		hum.WalkSpeed = if down.Creep then C.CreepSpeed elseif run then (if hunter then C.HunterSprint else C.SprintSpeed) elseif hunter then C.HunterSpeed else C.WalkSpeed
	end
	for _, p in Players:GetPlayers() do
		local c = p.Character
		if c and c.Parent then
			local v, old = clearness(p, c), painted[c]
			local green = p:GetAttribute("Side") == "Hider" and v < 0.5
			if not old or old.green ~= green or math.abs(old.v - v) > 0.004 or os.clock() - old.t > 0.25 then
				paint(c, v, green, false)
				painted[c] = { v = v, green = green, t = os.clock() }
			end
			-- steps: who creeps cannot be heard, who runs can be heard far
			local main = c.PrimaryPart
			local s = main and main:FindFirstChild("Running")
			if main and s and s:IsA("Sound") then
				local f = (main.AssemblyLinearVelocity * Vector3.new(1, 0, 1)).Magnitude
				s.Volume = if f < C.CreepSpeed + 2 then 0 elseif f > (C.WalkSpeed + C.SprintSpeed) / 2 then 1 else 0.45
				s.RollOffMode, s.RollOffMaxDistance = Enum.RollOffMode.InverseTapered, if f > (C.WalkSpeed + C.SprintSpeed) / 2 then C.SprintNoise else C.WalkNoise
			end
		end
	end
	-- only hiders are asked to pull
	local h = workspace:FindFirstChild("House")
	local levers = h and h:FindFirstChild("Levers")
	if levers then
		for _, l in levers:GetChildren() do
			local ask = l:FindFirstChild("Pull", true)
			if ask and ask:IsA("ProximityPrompt") then
				ask.MaxActivationDistance = if team == "Hider" then 6 else 0
			end
		end
	end
	-- in the finale hiders aim over the shoulder: the mouse stays in the middle, as in the browser game
	if team == "Hider" and gun ~= "" and Input.MouseEnabled and not Stage.on then
		Input.MouseBehavior = Enum.MouseBehavior.LockCenter
		if hum then
			hum.CameraOffset = Vector3.new(1.8, 0.6, 0)
		end
	end
	kick *= math.exp(-dt * 11)
	if view and not Stage.on then
		local go = if hum and hum.MoveDirection.Magnitude > 0.1 then math.sin(os.clock() * 9) * 0.04 else 0
		view:PivotTo(cam.CFrame * CFrame.new(0.8 + go, -1.05 - math.abs(go), -2 + kick * 0.5) * CFrame.Angles(kick * 0.3, 0.05, 0))
	end
	local phase, ends, now = (state:GetAttribute("Phase") :: string?) or "wait", (state:GetAttribute("Ends") :: number?) or 0, workspace:GetServerTimeNow()
	local t = math.max(0, math.ceil(ends - now))
	local clock = string.format("%d:%02d", t // 60, t % 60)
	if phase == "wait" then
		top.Text = "Waiting for one more player"
	elseif team == "" then
		top.Text = "A round is on. You play in the next one"
	elseif phase == "lobby" then
		top.Text = "Everybody is green. Soon one of you turns into a robot   " .. clock
	elseif Stage.on then
		top.Text = ""
	elseif phase == "hide" then
		top.Text = (if team == "Hunter" then "The hiders hide. " else "Hide! ") .. clock
	elseif phase == "hunt" then
		local charge = math.ceil(((state:GetAttribute("Charge") :: number?) or 0) - now)
		top.Text = `{clock}   Levers {state:GetAttribute("Pulled")} of {state:GetAttribute("Need")}` .. (if charge > 0 and team == "Hider" then `   next one in {charge}` else "")
	elseif phase == "final" then
		top.Text = "FINALE " .. clock
	else
		top.Text = tostring(state:GetAttribute("House") or "")
	end
	if os.clock() > sayEnds or Stage.on then
		say.Text = ""
	end
	ammo.Text = if gun ~= "" and not me:GetAttribute("Down") then `{left()}  {C.Guns[gun].name}` else ""
	dot.Text = if gun ~= "" then "+" else ""
end)
state:GetAttributeChangedSignal("Phase"):Connect(function()
	if state:GetAttribute("Phase") == "hide" then
		task.wait(0.5)
		tell(if side() == "Hunter" then "You are a robot. Wait for the bell, then listen for steps and watch the shadows" else "Now you are hard to see, but they can hear you. Run and hide, then pull the levers!")
	end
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

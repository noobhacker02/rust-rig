--!strict
-- The show on one player's screen: the light that picks, the change into a robot, the stage at the end, the camera for all of it.
-- The server has decided everything already (State and the attributes of the players), here it is only drawn.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Run = game:GetService("RunService")
local Input = game:GetService("UserInputService")
local Gui = game:GetService("GuiService")
local Show = require(RS:WaitForChild("Show")) :: any
local state = RS:WaitForChild("State")
local me = Players.LocalPlayer
local Stage = { on = false }
local FIRE = { Color3.fromRGB(255, 194, 59), Color3.fromRGB(255, 120, 42) }
local PARTY = { Color3.fromRGB(255, 59, 107), Color3.fromRGB(34, 199, 255), Color3.fromRGB(255, 210, 59), Color3.fromRGB(123, 255, 74), Color3.fromRGB(180, 91, 255) }

-- which part of the round, and how many seconds of it are over
function Stage.clock(): (string, number)
	local p = (state:GetAttribute("Phase") :: string?) or "wait"
	return p, (Show.LONG[p] or 0) - (((state:GetAttribute("Ends") :: number?) or 0) - workspace:GetServerTimeNow())
end
local function done(): boolean
	return state:GetAttribute("Phase") == "over" and state:GetAttribute("OnStage") == true
end
local function hops(): { { string } }
	local l = {}
	for _, one in string.split((state:GetAttribute("Hops") :: string?) or "", ";") do
		if one ~= "" then
			table.insert(l, string.split(one, ","))
		end
	end
	return l
end
local function byId(id: string): Player?
	return Players:GetPlayerByUserId(tonumber(id) or 0)
end
local function trunk(p: Player?): BasePart?
	return p and p.Character and p.Character.PrimaryPart
end
local function names(l: { Player }): string
	local n, mine = {}, false
	for _, p in l do
		table.insert(n, if p == me then "You" else p.DisplayName)
		mine = mine or p == me
	end
	return table.concat(n, " and ") .. (if #n > 1 or mine then " are" else " is") .. " the robot!"
end

-- ---- poses. The Animate script that comes with every body plays its own: it writes the joints first, PreSimulation comes after it, so ours counts.
-- Transform is not sent to others and not kept, so nothing is left over when we stop. (C0 would have to be put back, and new bodies have none.)
local lit: { [Player]: number } = {}
local posed: { [Player]: { char: Model, kind: string } } = setmetatable({}, { __mode = "k" }) :: any
local function act(p: Player, char: Model): string?
	local phase, t = Stage.clock()
	local side = p:GetAttribute("Side")
	if p:GetAttribute("Down") then
		return nil
	elseif phase == "pick" then
		return if side == "Hunter" then "robo" elseif p:GetAttribute("Pick") and t >= 3.3 then "gulp" else "wait"
	elseif phase == "change" then
		return if p:GetAttribute("Pick") then "change" elseif side == "Hunter" then "robo" elseif t < 4.1 then "scared" else "fade"
	elseif done() then
		return if side ~= state:GetAttribute("Winner") then "sad" elseif side == "Hider" then "party" else "robo"
	end
	return if char:FindFirstChild("Gun") then "gun" else nil
end
Run.PreSimulation:Connect(function()
	local now, _, t = workspace:GetServerTimeNow(), Stage.clock()
	for _, p in Players:GetPlayers() do
		local c = p.Character
		if c and c.Parent and c.PrimaryPart then
			local a = act(p, c)
			local kind, last = if a == "gun" then "arms" elseif a then "all" else "none", posed[p]
			if last and last.char == c and last.kind ~= kind then
				Show.apply(c, nil)
			end
			posed[p] = { char = c, kind = kind }
			if a then
				local pose = Show.pose(a, now % 3600, p.UserId % 12, t, c:FindFirstChild("Torso") ~= nil)
				local s = now - (lit[p] or 0) -- a small start when the light comes
				if kind == "all" and s < 0.2 then
					pose.hips = CFrame.new(0, math.sin(s / 0.2 * math.pi) * 0.3, 0) * pose.hips
				end
				Show.apply(c, pose)
			end
		end
	end
end)

-- ---- things of the show
local box = Instance.new("Folder")
box.Name, box.Parent = "ShowThings", workspace
local function part(size: Vector3, color: Color3, mat: Enum.Material, clear: number): Part
	local p = Instance.new("Part")
	p.Size, p.Color, p.Material, p.Transparency = size, color, mat, clear
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	return p
end
type Lamp = { top: Part, disc: Part }
local lamps: { Lamp } = {}
local function lamp(k: number): Lamp
	if not lamps[k] then
		local top, disc = part(Vector3.one, PARTY[3], Enum.Material.SmoothPlastic, 1), part(Vector3.new(0.06, 4.6, 4.6), Color3.fromRGB(255, 240, 176), Enum.Material.Neon, 0.5)
		disc.Shape = Enum.PartType.Cylinder
		local a, b, beam, s = Instance.new("Attachment"), Instance.new("Attachment"), Instance.new("Beam"), Instance.new("SpotLight")
		b.Position = Vector3.new(0, -10, 0)
		beam.Attachment0, beam.Attachment1, beam.Width0, beam.Width1, beam.FaceCamera, beam.LightEmission = a, b, 0.9, 4.6, true, 1
		beam.Color, beam.Transparency = ColorSequence.new(Color3.fromRGB(255, 240, 176)), NumberSequence.new(0.65, 0.85)
		s.Face, s.Angle, s.Range, s.Brightness, s.Color = Enum.NormalId.Bottom, 32, 20, 8, Color3.fromRGB(255, 240, 200)
		a.Parent, b.Parent, beam.Parent, s.Parent = top, top, top, top
		lamps[k] = { top = top, disc = disc }
	end
	return lamps[k]
end
local function lampsOff()
	for _, l in lamps do
		l.top.Parent, l.disc.Parent = nil, nil
	end
end
local dust = part(Vector3.one, PARTY[3], Enum.Material.SmoothPlastic, 1)
local puff = Instance.new("ParticleEmitter")
puff.Enabled, puff.Texture, puff.Color = false, "rbxasset://textures/particles/smoke_main.dds", ColorSequence.new(Color3.fromRGB(190, 170, 150))
puff.Lifetime, puff.Speed, puff.SpreadAngle, puff.Drag = NumberRange.new(0.6, 1.2), NumberRange.new(8, 14), Vector2.new(85, 85), 5
puff.Size, puff.Transparency, puff.Parent = NumberSequence.new(1, 4), NumberSequence.new(0.4, 1), dust
dust.Parent = box

-- robot parts fly in, from the feet up to the head, and stay on the body until the server has dressed it
type Piece = { it: Part, on: BasePart, from: Vector3, turn: Vector3, s: number }
local pieces: { [Player]: { Piece } } = {}
local ORDER = {
	"LeftFoot", "RightFoot", "Left Leg", "Right Leg", "LeftLowerLeg", "RightLowerLeg", "LeftUpperLeg", "RightUpperLeg", "LowerTorso", "Torso", "UpperTorso",
	"LeftUpperArm", "RightUpperArm", "Left Arm", "Right Arm", "LeftLowerArm", "RightLowerArm", "LeftHand", "RightHand", "Head",
}
local function drop(p: Player)
	for _, q in pieces[p] or {} do
		q.it:Destroy()
	end
	pieces[p] = nil
end
local function forge(p: Player, char: Model)
	local l: { Piece }, color = {}, (p:GetAttribute("Paint") :: Color3?) or FIRE[1]
	for _, name in ORDER do
		local b = char:FindFirstChild(name)
		if b and b:IsA("BasePart") then
			local w, it = math.random() * 6.3, part(b.Size * 1.1 + Vector3.new(0.06, 0.06, 0.06), color, Enum.Material.Metal, 1)
			it.Parent = box
			table.insert(l, { it = it, on = b, from = Vector3.new(math.cos(w) * 7, 2 + math.random(-3, 3), math.sin(w) * 7), turn = Vector3.new(math.random(-7, 7), math.random(-7, 7), math.random(-7, 7)), s = 0 })
		end
	end
	for i, q in l do
		q.s = 0.8 + (i - 1) * 1.8 / math.max(1, #l - 1)
	end
	pieces[p] = l
end

-- ---- texts of the show
local gui = Instance.new("ScreenGui")
gui.Name, gui.ResetOnSpawn, gui.IgnoreGuiInset, gui.DisplayOrder = "Show", false, true, 5
local function frame(color: Color3, clear: number, size: UDim2, at: UDim2, up: Instance): Frame
	local f = Instance.new("Frame")
	f.BackgroundColor3, f.BackgroundTransparency, f.BorderSizePixel, f.Size, f.Position, f.Parent = color, clear, 0, size, at, up
	return f
end
local function text(size: UDim2, at: UDim2, most: number, up: Instance): TextLabel
	local t, m = Instance.new("TextLabel"), Instance.new("UITextSizeConstraint")
	t.BackgroundTransparency, t.Size, t.Position, t.AnchorPoint, t.Font, t.TextScaled, t.Text = 1, size, at, Vector2.new(0.5, 0), Enum.Font.GothamBlack, true, ""
	t.TextColor3, t.TextStrokeTransparency, m.MaxTextSize = Color3.fromRGB(255, 238, 214), 0.3, most
	m.Parent, t.Parent = t, up
	return t
end
local BLACK, WHITE, WARM = Color3.fromRGB(0, 0, 0), Color3.fromRGB(255, 244, 220), Color3.fromRGB(255, 138, 92)
local call = text(UDim2.fromScale(0.8, 0.12), UDim2.fromScale(0.5, 0.08), 54, gui)
local boot = frame(Color3.fromRGB(18, 3, 3), 0.06, UDim2.fromScale(1, 1), UDim2.fromScale(0, 0), gui)
local bootText = text(UDim2.fromScale(0.8, 0.1), UDim2.fromScale(0.5, 0.38), 44, boot)
local rail = frame(Color3.fromRGB(70, 30, 20), 0, UDim2.fromScale(0.4, 0.025), UDim2.fromScale(0.3, 0.51), boot)
local bar = frame(WARM, 0, UDim2.fromScale(0, 1), UDim2.fromScale(0, 0), rail)
local bootSmall = text(UDim2.fromScale(0.8, 0.05), UDim2.fromScale(0.5, 0.56), 20, boot)
bootText.TextColor3, bootSmall.TextColor3, boot.Visible = WARM, WARM, false
local over = frame(BLACK, 1, UDim2.fromScale(1, 1), UDim2.fromScale(0, 0), gui)
local title, why = text(UDim2.fromScale(0.9, 0.17), UDim2.fromScale(0.5, 0.05), 110, over), text(UDim2.fromScale(0.86, 0.06), UDim2.fromScale(0.5, 0.22), 26, over)
local best: { TextLabel } = {}
for i = 1, 3 do
	local b = text(UDim2.fromScale(0.27, 0.12), UDim2.fromScale(0.21 + (i - 1) * 0.29, 0.82), 22, over)
	b.BackgroundColor3, b.BackgroundTransparency = BLACK, 0.4
	Instance.new("UICorner").Parent = b
	best[i] = b
end
over.Visible = false
local flash = frame(WHITE, 1, UDim2.fromScale(1, 1), UDim2.fromScale(0, 0), gui)
local dark = frame(BLACK, 1, UDim2.fromScale(1, 1), UDim2.fromScale(0, 0), gui)
local OIL = { "Oiling the knees", "Tying the bow tie", "Combing the moustache", "Loading corks", "Opening the eye" }

-- ---- the camera. Gives back where it stands and what it looks at, or nothing when the player has their own eyes
local function look(phase: string, t: number, now: number): (Vector3?, Vector3?)
	local c, f = state:GetAttribute("Stage") :: Vector3?, (state:GetAttribute("Front") :: number?) or 1
	local waits = me:GetAttribute("Side") == nil -- came in the middle: looks at the hall until the next round
	if not c or not (phase == "pick" or phase == "change" or done() or waits) then
		return nil, nil
	end
	local wide = math.max(1, #Players:GetPlayers() / 6)
	local a, d, h, to = 0, 12, 5, c + Vector3.new(0, 3.1, 0)
	if phase == "pick" then
		a, d, h = math.sin(t * 0.5) * 0.25, (11.5 - t * 0.7) * wide, 5.2
	elseif phase == "change" then
		local mid, n = Vector3.zero, 0
		for _, p in Players:GetPlayers() do
			local r = trunk(p)
			if r and p:GetAttribute("Pick") then
				mid += r.Position
				n += 1
			end
		end
		mid = if n > 0 then mid / n else c
		local back = Show.soft((t - 4) / 0.8)
		a, d, h = 0.75 - t * 0.28 + back * 0.35, 8.2 + n * 1.4 - Show.soft(t / 3) * 1.6 + back * 3.2, 2 + Show.soft(t / 3.2) * 2.4 + back
		to = Vector3.new(mid.X, c.Y + 3 + Show.rise(t) * 0.75, mid.Z - f * back * 2)
	elseif done() then
		local n, e = 0, t - Show.STAGE
		for _, p in Players:GetPlayers() do
			n += if p:GetAttribute("Side") == state:GetAttribute("Winner") then 1 else 0
		end
		a, d, h, to = math.sin(e * 0.4) * 0.32, 8 + n * 0.3 + Show.soft(e / 1.8) * (1.5 + n * 0.45), 2.4 + Show.soft(e / 1.8) * 1.6, c + Vector3.new(0, 3.7, f * 2.2)
	else
		a, d, h = math.sin(now * 0.2) * 0.5, 13, 7
	end
	local cam = workspace.CurrentCamera
	d *= math.max(1, 1.5 * cam.ViewportSize.Y / math.max(1, cam.ViewportSize.X)) -- a narrow screen needs more room
	local from = Vector3.new(to.X + math.sin(a) * d, c.Y + h, to.Z + f * math.cos(a) * d)
	-- not through a wall
	local house = workspace:FindFirstChild("House")
	if house then
		local params, way = RaycastParams.new(), from - to
		params.FilterType, params.FilterDescendantsInstances = Enum.RaycastFilterType.Include, { house:FindFirstChild("House") :: Instance }
		local r = workspace:Raycast(to, way + way.Unit * 0.6, params)
		if r then
			from = to + way.Unit * math.max(2.5, (r.Position - to).Magnitude - 0.6)
		end
	end
	return from, to
end
-- buttons for phones are in the way of the show
local function buttons(on: boolean)
	Gui.TouchControlsEnabled = on
	local pg = me:FindFirstChildOfClass("PlayerGui")
	local b = pg and pg:FindFirstChild("ContextActionGui")
	if b and b:IsA("ScreenGui") then
		b.Enabled = on
	end
end
local function giveBack(cam: Camera)
	local char = me.Character
	local hum, r = char and char:FindFirstChildOfClass("Humanoid"), trunk(me)
	if r then -- start behind the own back, looking where the body looks
		local eye = r.Position + Vector3.new(0, 1.5, 0)
		cam.CFrame = CFrame.lookAt(eye - r.CFrame.LookVector * 8 + Vector3.new(0, 2, 0), eye)
	end
	cam.CameraType, cam.FieldOfView = Enum.CameraType.Custom, 70
	if hum then
		cam.CameraSubject, hum.CameraOffset = hum, Vector3.zero
	end
	Input.MouseBehavior = Enum.MouseBehavior.Default
	buttons(true)
end

-- the lamps of the house go down while the light picks
local dimmed: { [Light]: number } = {}
local function dim(k: number)
	local house = workspace:FindFirstChild("House")
	local l = house and house:FindFirstChild("Lamps")
	for _, d in if l then l:GetDescendants() else {} do
		if d:IsA("SpotLight") then
			dimmed[d] = dimmed[d] or d.Brightness
			d.Brightness = dimmed[d] * k
		end
	end
	if k == 1 then
		table.clear(dimmed)
	end
end

-- bit and sound come from the player's script
function Stage.open(bit: (Vector3, Color3, Vector3, number, number) -> (), sound: (string, Vector3?, number, number, number?) -> ())
	gui.Parent = me:WaitForChild("PlayerGui")
	local run, was, shake, light, party = -1, 0, 0, 1, 0
	local function sparks(at: Vector3, n: number, v: number)
		for i = 1, n do
			bit(at, FIRE[i % 2 + 1], Vector3.new(math.random(-v, v), math.random(2, v), math.random(-v, v)), 0.14, 0.5)
		end
	end
	Run:BindToRenderStep("GhostShow", Enum.RenderPriority.Camera.Value + 1, function(dt: number)
		local phase, t = Stage.clock()
		local now, cam, ends = workspace:GetServerTimeNow(), workspace.CurrentCamera, (state:GetAttribute("Ends") :: number?) or 0
		if ends ~= run then -- a new part of the round
			run, was = ends, if t < 1 then -1 else t
			lampsOff()
			for p in pieces do
				drop(p)
			end
		end
		local function at(x: number): boolean
			return was < x and t >= x
		end
		local dimTo = if phase == "pick" then 0.35 elseif phase == "change" then 0.8 else 1
		if dimTo ~= light then
			light = dimTo
			dim(light)
		end
		call.Text = ""
		if phase == "pick" then
			local all, last = hops(), {}
			for k, l in all do
				local here, n = nil :: BasePart?, 0
				for i, id in l do
					local w = Show.hop(i, #l)
					if t >= w then
						here, n = trunk(byId(id)) or here, i
					end
					local p = at(w) and byId(id)
					if p then
						lit[p] = now
						sound("rbxasset://sounds/electronicpingshort.wav", nil, if i < #l then 0.35 else 0.8, 80, if i < #l then 1.2 + (i % 3) * 0.12 else 0.6)
					end
				end
				if here then
					local floor, q = here.Position * Vector3.new(1, 0, 1) + Vector3.new(0, (state:GetAttribute("Stage") :: Vector3).Y, 0), lamp(k)
					q.top.CFrame, q.disc.CFrame = CFrame.new(floor + Vector3.new(0, 10, 0)), CFrame.new(floor + Vector3.new(0, 0.05, 0)) * CFrame.Angles(0, 0, math.rad(90))
					q.top.Parent, q.disc.Parent = box, box
				end
				local p = byId(l[#l])
				if n == #l and p then
					table.insert(last, p)
				end
			end
			call.Text = if #last > 0 and #last == #all then names(last) else "Who is the robot?"
		elseif phase == "change" then
			for _, p in Players:GetPlayers() do
				local char, r = p.Character, trunk(p)
				if p:GetAttribute("Pick") and char and r then
					local robot = p:GetAttribute("Side") == "Hunter"
					if t < Show.ON and not robot and not pieces[p] then
						forge(p, char)
					end
					if pieces[p] and (robot or t > Show.ON + 1.5) then
						drop(p)
					end
					for i, q in pieces[p] or {} do
						local k = math.clamp((t - q.s) / 0.45, 0, 1)
						local e = 1 - k * k
						if q.on.Parent then
							q.it.CFrame = q.on.CFrame * CFrame.new(q.from * e) * CFrame.Angles(q.turn.X * e, q.turn.Y * e, q.turn.Z * e)
							q.it.Transparency = if t > q.s then 0 else 1
							if at(q.s + 0.45) then
								sparks(q.on.Position, 4, 11)
								sound("rbxasset://sounds/electronicpingshort.wav", nil, 0.35, 80, 0.8 + i * 0.045)
							end
						end
					end
					if at(Show.ON) then
						sparks(r.Position + Vector3.new(0, Show.rise(t), 0), 16, 20)
						sound("rbxasset://sounds/snap.mp3", nil, 1, 80, 0.6)
						flash.BackgroundTransparency, shake = 0.35, 1
						local l = Instance.new("PointLight")
						l.Color, l.Brightness, l.Range, l.Parent = FIRE[1], 8, 40, r
						task.delay(0.15, l.Destroy, l)
					end
					if at(Show.DOWN) then
						dust.CFrame = CFrame.new(r.Position - Vector3.new(0, 2.6, 0))
						puff:Emit(26)
						sound("rbxasset://sounds/collide.wav", nil, 1, 80, 0.6)
						shake = 1.6
					end
				end
			end
		elseif done() and t > party then
			party = t + (if state:GetAttribute("Winner") == "Hider" then 0.75 else 1.5)
			local l = {}
			for _, p in Players:GetPlayers() do
				if p:GetAttribute("Side") == state:GetAttribute("Winner") and trunk(p) then
					table.insert(l, trunk(p) :: BasePart)
				end
			end
			if #l > 0 then
				local at2 = l[math.random(1, #l)].Position + Vector3.new(math.random(-2, 2), 4, 0)
				for i = 1, if state:GetAttribute("Winner") == "Hider" then 30 else 16 do
					bit(at2, PARTY[i % 5 + 1], Vector3.new(math.random(-14, 14), math.random(8, 26), math.random(-14, 14)), 0.3, 1.8)
				end
				sound("rbxasset://sounds/snap.mp3", nil, 0.5, 80)
			end
		end
		if phase ~= "over" then
			party = 0
		end
		was = t

		local from, to = look(phase, t, now)
		if from and to then
			if not Stage.on then
				Stage.on, dark.BackgroundTransparency = true, 0
				buttons(false)
				Input.MouseBehavior = Enum.MouseBehavior.Default
			end
			shake *= math.exp(-dt * 6)
			local s = Vector3.new(math.sin(now % 60 * 71), math.sin(now % 60 * 93), 0) * shake * 0.16
			cam.CameraType, cam.FieldOfView = Enum.CameraType.Scriptable, 58
			cam.CFrame, cam.Focus = CFrame.lookAt(from + s, to), CFrame.new(to)
			-- who looks through the own eyes has a hidden body: show it
			for _, d in if me.Character then me.Character:GetDescendants() else {} do
				if d:IsA("BasePart") then
					d.LocalTransparencyModifier = 0
				end
			end
		elseif Stage.on then
			Stage.on, dark.BackgroundTransparency = false, 0
			giveBack(cam)
		else -- a new body: the camera goes to it
			local hum = me.Character and me.Character:FindFirstChildOfClass("Humanoid")
			if hum and cam.CameraSubject ~= hum then
				cam.CameraSubject = hum
			end
		end
		dark.BackgroundTransparency = math.min(1, dark.BackgroundTransparency + dt * 2.5)
		flash.BackgroundTransparency = math.min(1, flash.BackgroundTransparency + dt * 2.5)

		boot.Visible = phase == "hide" and me:GetAttribute("Side") == "Hunter"
		if boot.Visible then
			local k = math.clamp(1 - (ends - now) / math.max(1, (state:GetAttribute("HideTime") :: number?) or 14), 0, 1)
			bootText.Text, bar.Size, bootSmall.Text = "Robot is starting", UDim2.fromScale(k, 1), OIL[math.min(5, math.floor(k * 5) + 1)]
		end
		over.Visible = done()
		if over.Visible then
			local hiders = state:GetAttribute("Winner") == "Hider"
			title.Text, title.TextColor3 = if hiders then "Hiders win!" else "Robots win!", if hiders then Color3.fromRGB(125, 255, 138) else Color3.fromRGB(255, 170, 50)
			why.Text = tostring(state:GetAttribute("Why")) .. ". " .. (if me:GetAttribute("Side") == state:GetAttribute("Winner") then "You are on the winning side" else "Next time!")
			for i, b in best do
				b.Text = (state:GetAttribute("Best" .. i) :: string?) or ""
				b.Visible = b.Text ~= ""
			end
		end
	end)
end

return Stage

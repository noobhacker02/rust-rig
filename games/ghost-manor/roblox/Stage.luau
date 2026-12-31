--!strict
-- The show on one player's screen: 3-2-1, the light that picks, the change into a robot, who is who, the stage at the end.
-- Everybody stays in their own body and walks about. Only who changes sees it from the front, and the stage at the end has a camera of its own.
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
local shake = 0
function Stage.shake(k: number)
	shake = math.max(shake, k)
end
-- sounds that every Roblox brings along, until ours are uploaded
local PING, POP, THUD = "rbxasset://sounds/volume_slider.ogg", "rbxasset://sounds/impact_water.mp3", "rbxasset://sounds/impact_explosion_03.mp3"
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
local posed: { [Player]: { char: Model, kind: string } } = setmetatable({}, { __mode = "k" }) :: any
local function act(p: Player, char: Model): (string?, number)
	local phase, t = Stage.clock()
	local now, side = workspace:GetServerTimeNow(), p:GetAttribute("Side")
	if p:GetAttribute("Down") or p:GetAttribute("Fall") then
		return nil, 0
	elseif p:GetAttribute("Pick") and phase == "pick" and t >= Show.TOLD then
		return "gulp", t
	elseif p:GetAttribute("Pick") and phase == "change" then
		return "change", t
	elseif done() then
		return if side ~= state:GetAttribute("Winner") then "sad" elseif side == "Hider" then "party" else "robo", t
	end
	local rise = (now - ((p:GetAttribute("Rise") :: number?) or 0)) / Show.RISE
	local shove = (now - ((p:GetAttribute("Shove") :: number?) or 0)) / Show.SHOVE
	if rise < 1 then
		return if p:GetAttribute("Back") then "back" else "belly", rise
	elseif shove < 1 then
		return "shove", shove
	end
	return if char:FindFirstChild("Gun") then "gun" else nil, 0
end
Run.PreSimulation:Connect(function()
	local now = workspace:GetServerTimeNow()
	for _, p in Players:GetPlayers() do
		local c = p.Character
		if c and c.Parent and c.PrimaryPart then
			local a, t = act(p, c)
			local kind, last = if a == "gun" or a == "shove" then "arms" elseif a then "all" else "none", posed[p]
			if last and last.char == c and last.kind ~= kind then
				Show.apply(c, nil)
			end
			posed[p] = { char = c, kind = kind }
			if a then
				Show.apply(c, Show.pose(a, now % 3600, p.UserId % 12, t, c:FindFirstChild("Torso") ~= nil))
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
local count = text(UDim2.fromScale(0.8, 0.3), UDim2.fromScale(0.5, 0.24), 100, gui) -- Roblox writes no letters above 100
count.TextColor3 = Color3.fromRGB(255, 196, 70)
-- who is who, right after the change: both sides with their names, the own side is the big one. Nothing here takes a click or a finger
type Side = { card: Frame, head: TextLabel, note: TextLabel, names: TextLabel }
local who = frame(BLACK, 0.55, UDim2.fromScale(1, 0.56), UDim2.fromScale(0, 0.2), gui)
local function card(color: Color3, robot: boolean): Side
	local c = frame(color, 0.25, UDim2.fromScale(0.4, 0.8), UDim2.fromScale(0, 0), who)
	c.AnchorPoint = Vector2.new(0.5, 0.5)
	Instance.new("UICorner").Parent = c
	-- a small face: two white eyes or one red one
	local face = frame(if robot then Color3.fromRGB(217, 134, 47) else Color3.fromRGB(70, 192, 76), 0, UDim2.fromScale(0.3, 0.3), UDim2.fromScale(0.5, 0.06), c)
	face.AnchorPoint = Vector2.new(0.5, 0)
	local square = Instance.new("UIAspectRatioConstraint")
	square.Parent = face
	Instance.new("UICorner").Parent = face
	for _, x in if robot then { 0.5 } else { 0.3, 0.7 } do
		local eye = frame(if robot then Color3.fromRGB(255, 58, 32) else WHITE, 0, UDim2.fromScale(if robot then 0.4 else 0.26, if robot then 0.4 else 0.26), UDim2.fromScale(x, 0.42), face)
		eye.AnchorPoint = Vector2.new(0.5, 0.5)
		local round = Instance.new("UICorner")
		round.CornerRadius, round.Parent = UDim.new(1, 0), eye
	end
	return { card = c, head = text(UDim2.fromScale(0.9, 0.17), UDim2.fromScale(0.5, 0.38), 44, c), note = text(UDim2.fromScale(0.9, 0.11), UDim2.fromScale(0.5, 0.56), 20, c), names = text(UDim2.fromScale(0.9, 0.26), UDim2.fromScale(0.5, 0.69), 24, c) }
end
local green, metal = card(Color3.fromRGB(10, 58, 28), false), card(Color3.fromRGB(74, 22, 12), true)
text(UDim2.fromScale(0.08, 0.2), UDim2.fromScale(0.5, 0.4), 50, who).Text = "VS"
who.Visible = false
local function whoIsWho()
	for team, q in { Hider = green, Hunter = metal } do
		local l, mine = {}, me:GetAttribute("Side") == team
		for _, p in Players:GetPlayers() do
			if p:GetAttribute("Side") == team then
				table.insert(l, if p == me then "You" else p.DisplayName)
			end
		end
		q.card.Size, q.card.Position = if mine then UDim2.fromScale(0.44, 0.94) else UDim2.fromScale(0.34, 0.74), UDim2.fromScale(if team == "Hider" then 0.25 else 0.75, 0.5)
		q.head.Text = if mine then (if team == "Hider" then "You are a hider" elseif #l > 1 then "You are a robot" else "You are the robot") elseif team == "Hider" then "Hiders" else "Robots"
		q.note.Text = if team == "Hider" then `Run and hide! Then pull {state:GetAttribute("Need")} levers` else "Find every hider in time"
		q.names.Text = table.concat(l, ", ")
	end
end
-- names over the heads: in the lobby, so that one knows who is who, and YOU on the stage
local tags: { [Player]: BillboardGui } = {}
local function tag(p: Player, show: boolean)
	local head = p.Character and p.Character:FindFirstChild("Head")
	local b = tags[p]
	if not show or not head or not head:IsA("BasePart") then
		if b then
			b:Destroy()
			tags[p] = nil
		end
		return
	end
	if not b then
		local n = Instance.new("BillboardGui")
		n.Name, n.Size, n.StudsOffset, n.AlwaysOnTop, n.MaxDistance, n.ResetOnSpawn = "Tag", UDim2.fromOffset(140, 24), Vector3.new(0, 1.9, 0), false, 60, false
		local t = text(UDim2.fromScale(1, 1), UDim2.fromScale(0.5, 0), 18, n)
		t.Text = if p == me then "YOU" else p.DisplayName
		n.Parent = gui.Parent
		tags[p], b = n, n
	end
	(b :: BillboardGui).Adornee = head
end
local over = frame(BLACK, 1, UDim2.fromScale(1, 1), UDim2.fromScale(0, 0), gui)
local title, why = text(UDim2.fromScale(0.9, 0.17), UDim2.fromScale(0.5, 0.09), 100, over), text(UDim2.fromScale(0.86, 0.06), UDim2.fromScale(0.5, 0.26), 26, over)
local mood = text(UDim2.fromScale(0.6, 0.06), UDim2.fromScale(0.5, 0.03), 34, over)
local best: { TextLabel } = {}
for i = 1, 4 do
	local b = text(UDim2.fromScale(0.22, 0.12), UDim2.fromScale(0.14 + (i - 1) * 0.24, 0.84), 22, over)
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
	local mine = if phase == "change" and me:GetAttribute("Pick") then trunk(me) else nil -- whoever changes sees it from the front
	if not c or not (mine or done() or waits) then
		return nil, nil
	end
	local a, d, h, to = 0, 12, 5, c + Vector3.new(0, 3.1, 0)
	local out = Vector3.new(0, 0, f) -- which way the camera stands from there
	if mine then
		local eye = mine.CFrame.LookVector * Vector3.new(1, 0, 1)
		out = if eye.Magnitude > 0.1 then eye.Unit else out
		a, d, h, to = 0.5 - t * 0.12, 8.6 - Show.soft(t / 3) * 1.4, 3 + Show.soft(t / 3.2) * 1.4, Vector3.new(mine.Position.X, mine.Position.Y + 0.2 + Show.rise(t) * 0.75, mine.Position.Z)
		c = Vector3.new(to.X, mine.Position.Y - 3, to.Z)
	elseif done() then
		local n, e = 0, t - Show.STAGE
		for _, p in Players:GetPlayers() do
			n += if p:GetAttribute("Side") == state:GetAttribute("Winner") then 1 else 0
		end
		a, d, h, to = math.sin(e * 0.4) * 0.32, 9 + n * 0.3 + Show.soft(e / 1.8) * (2.5 + n * 0.5), 2.4 + Show.soft(e / 1.8) * 1.6, c + Vector3.new(0, 3.7, f * 2.2)
	else
		a, d, h = math.sin(now * 0.2) * 0.5, 13, 7
	end
	local cam = workspace.CurrentCamera
	d *= math.max(1, 1.5 * cam.ViewportSize.Y / math.max(1, cam.ViewportSize.X)) -- a narrow screen needs more room
	local way2 = CFrame.Angles(0, a, 0) * out * d
	local from = Vector3.new(to.X + way2.X, (c :: Vector3).Y + h, to.Z + way2.Z)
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
	local run, was, light, party, turned, quiet = -1, 0, 1, 0, nil :: Vector3?, false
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
		local dimTo = if phase == "pick" then 0.6 elseif phase == "change" then 0.85 else 1
		if dimTo ~= light then
			light = dimTo
			dim(light)
		end
		call.Text, count.Text = "", ""
		if phase == "lobby" then
			local left = math.ceil(ends - now)
			if left >= 1 and left <= 3 then
				count.Text = tostring(left)
				if at(Show.LONG.lobby - left) then
					sound(PING, nil, 0.8, 80, 0.7 + (3 - left) * 0.12)
				end
			end
		elseif phase == "pick" and t < 0.8 then
			count.Text = "START!"
			if at(0) then
				sound(PING, nil, 1, 80, 1.4)
			end
		end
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
						sound(PING, nil, if i < #l then 0.35 else 0.8, 80, if i < #l then 1.2 + (i % 3) * 0.12 else 0.6)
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
			call.Text = if #last > 0 and #last == #all then names(last) elseif t < 0.8 then "" elseif #all > 1 then "Who are the robots?" else "Who is the robot?"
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
								sound(PING, nil, 0.35, 80, 0.8 + i * 0.045)
							end
						end
					end
					if at(Show.ON) then
						sparks(r.Position + Vector3.new(0, Show.rise(t), 0), 16, 20)
						sound(POP, nil, 1, 80, 0.6)
						flash.BackgroundTransparency, shake = 0.35, 1
						local l = Instance.new("PointLight")
						l.Color, l.Brightness, l.Range, l.Parent = FIRE[1], 8, 40, r
						task.delay(0.15, l.Destroy, l)
					end
					if at(Show.DOWN) then
						dust.CFrame = CFrame.new(r.Position - Vector3.new(0, 2.6, 0))
						puff:Emit(26)
						sound(THUD, nil, 1, 80, 0.6)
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
				sound(POP, nil, 0.5, 80)
			end
		end
		if phase ~= "over" then
			party = 0
		end
		was = t

		shake *= math.exp(-dt * 6)
		local s = Vector3.new(math.sin(now % 60 * 71), math.sin(now % 60 * 93), 0) * shake * 0.16
		local from, to = look(phase, t, now)
		if from and to then
			if not Stage.on then
				Stage.on, dark.BackgroundTransparency = true, 0
				buttons(false)
				Input.MouseBehavior = Enum.MouseBehavior.Default
			end
			cam.CameraType, cam.FieldOfView = Enum.CameraType.Scriptable, 58
			cam.CFrame, cam.Focus = CFrame.lookAt(from + s, to), CFrame.new(to)
			turned = nil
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
			-- the light has stopped: the head turns to whoever it is, once and softly. A move of the mouse or the finger stops it
			local star: BasePart?
			if phase == "pick" and t > Show.TOLD and not me:GetAttribute("Pick") then
				for _, p in Players:GetPlayers() do
					star = star or (if p:GetAttribute("Pick") then trunk(p) else nil)
				end
			end
			local own, eye = trunk(me), cam.CFrame.LookVector
			if not star or not own then
				turned = nil
				quiet = false
			elseif not quiet then
				if turned and (turned - eye).Magnitude > 0.004 then
					quiet = true
				else
					local w = star.Position - own.Position
					-- a little past them, else the own head hides them
					local d = math.atan2(-w.X, -w.Z) - math.atan2(-eye.X, -eye.Z) + math.min(0.6, 4 / math.max(5, w.Magnitude))
					d = math.atan2(math.sin(d), math.cos(d))
					local f = cam.Focus.Position
					cam.CFrame = CFrame.new(f) * CFrame.Angles(0, d * (1 - math.exp(-dt * 4.3)), 0) * CFrame.new(-f) * cam.CFrame
					turned, quiet = cam.CFrame.LookVector, math.abs(d) < 0.05
				end
			end
			if shake > 0.01 then
				cam.CFrame *= CFrame.new(s)
			end
		end
		dark.BackgroundTransparency = math.min(1, dark.BackgroundTransparency + dt * 2.5)
		flash.BackgroundTransparency = math.min(1, flash.BackgroundTransparency + dt * 2.5)

		local early, stage = phase == "lobby" or phase == "pick" or phase == "change", done()
		for _, p in Players:GetPlayers() do
			tag(p, if p == me then stage else early)
		end
		for p in tags do
			if not p.Parent then
				tag(p, false)
			end
		end
		local both = phase == "hide" and t < Show.WHO and me:GetAttribute("Side") ~= nil
		if both then
			whoIsWho()
		end
		who.Visible = both
		boot.Visible = phase == "hide" and not both and me:GetAttribute("Side") == "Hunter"
		if boot.Visible then
			local k = math.clamp(1 - (ends - now) / math.max(1, (state:GetAttribute("HideTime") :: number?) or 14), 0, 1)
			bootText.Text, bar.Size, bootSmall.Text = "Robot is starting", UDim2.fromScale(k, 1), OIL[math.min(5, math.floor(k * 5) + 1)]
		end
		over.Visible = done()
		if over.Visible then
			local hiders = state:GetAttribute("Winner") == "Hider"
			title.Text, title.TextColor3 = if hiders then "Hiders win!" else "Robots win!", if hiders then Color3.fromRGB(125, 255, 138) else Color3.fromRGB(255, 170, 50)
			mood.Text = if me:GetAttribute("Side") == nil then "" elseif me:GetAttribute("Side") == state:GetAttribute("Winner") then "VICTORY" else "DEFEAT"
			why.Text = tostring(state:GetAttribute("Why"))
			for i, b in best do
				b.Text = (state:GetAttribute("Best" .. i) :: string?) or ""
				b.Visible = b.Text ~= ""
			end
		end
	end)
end

return Stage

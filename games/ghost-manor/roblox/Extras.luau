--!strict
-- Beside the game itself: the shadow at the feet of hiders, the arm that works, the map, the field of view and the shop.
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local Run = game:GetService("RunService")
local C = require(RS:WaitForChild("Configs"):WaitForChild("GameConfig")) :: any
local Shop = require(RS:WaitForChild("Shop")) :: any
local net, state = RS:WaitForChild("Net") :: any, RS:WaitForChild("State")
local me, cam = Players.LocalPlayer, workspace.CurrentCamera
local Extras = { fov = 80 }
local FLAT = Vector3.new(1, 0, 1)

-- ---- the shadow at the feet: the body pressed flat onto the floor, away from the lamp. It always begins where somebody stands,
-- so one can aim above it. A pale edge glows with every move
local BODY = { { "Head", "Head", 1 }, { "UpperTorso", "LowerTorso", 1.5 }, { "RightUpperArm", "RightHand", 0.6 }, { "LeftUpperArm", "LeftHand", 0.6 }, { "RightUpperLeg", "RightFoot", 0.75 }, { "LeftUpperLeg", "LeftFoot", 0.75 } }
local SIX = { { "Head", "Head", 1 }, { "Torso", "Torso", 1.5 }, { "Right Arm", "Right Arm", 0.6 }, { "Left Arm", "Left Arm", 0.6 }, { "Right Leg", "Right Leg", 0.75 }, { "Left Leg", "Left Leg", 0.75 } }
type Mark = { dark: { Part }, edge: { Part }, t: number, floor: number, way: Vector3, to: Vector3, far: number, glow: number, lit: number, want: number }
local marks: { [Model]: Mark } = {}
local folder = Instance.new("Folder")
folder.Name, folder.Parent = "Marks", workspace
local function flat(edge: boolean): Part
	local p = Instance.new("Part")
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	p.Material, p.Color, p.Transparency, p.Parent = if edge then Enum.Material.Neon else Enum.Material.SmoothPlastic, if edge then Color3.fromRGB(150, 205, 255) else Color3.fromRGB(0, 0, 0), if edge then 1 else 0.15, folder
	return p
end
local walls = RaycastParams.new()
walls.FilterType, walls.RespectCanCollide = Enum.RaycastFilterType.Include, true
local function look(m: Mark, at: Vector3)
	local house = workspace:FindFirstChild("House")
	local solid, lamps = house and house:FindFirstChild("House"), house and house:FindFirstChild("Lamps")
	if not solid or not lamps then
		return
	end
	walls.FilterDescendantsInstances = { solid }
	local best, most = nil :: BasePart?, 0
	for _, l in lamps:GetChildren() do
		local s = l:FindFirstChild("Light")
		if l:IsA("BasePart") and s and s:IsA("SpotLight") and s.Enabled then
			local way = at - l.Position
			local d = way.Magnitude
			local k = s.Brightness / (20 + d * d)
			if d < s.Range and k > most and way.Unit:Dot(l.CFrame.LookVector) > math.cos(math.rad(s.Angle / 2)) and not workspace:Raycast(l.Position, way * 0.97, walls) then
				best, most = l, k
			end
		end
	end
	m.want = if best then 1 else 0 -- no light, no shadow
	if not best then
		return
	end
	local way, len = Vector3.new(0.4, 0, 1), 0.5
	if ((at - best.Position) * FLAT).Magnitude > 0.1 then
		way = (at - best.Position) * FLAT
		len = math.clamp(way.Magnitude / math.max(1, best.Position.Y - at.Y + 1), 0.35, 0.95)
	end
	m.to = way.Unit * len
	local down = workspace:Raycast(at, Vector3.new(0, -14, 0), walls)
	m.floor = if down then down.Position.Y else at.Y - 3.4
	local wall = workspace:Raycast(Vector3.new(at.X, m.floor + 1.2, at.Z), way.Unit * 8, walls)
	m.far = if wall then math.max(0.2, wall.Distance - 0.2) else 99
end
local function ends(p: BasePart): (Vector3, Vector3)
	local up = p.CFrame.UpVector * p.Size.Y / 2
	return p.Position + up, p.Position - up
end
local function drop(char: Model)
	local m = marks[char]
	if m then
		for _, l in { m.dark, m.edge } do
			for _, p in l do
				p:Destroy()
			end
		end
		marks[char] = nil
	end
end
local function mark(char: Model, main: BasePart, dt: number)
	local m = marks[char]
	if not m then
		m = { dark = {}, edge = {}, t = 0, floor = main.Position.Y - 3, way = Vector3.zAxis, to = Vector3.zAxis, far = 99, glow = 0, lit = 0, want = 0 }
		for i = 1, 6 do
			m.dark[i], m.edge[i] = flat(false), flat(true)
		end
		marks[char] = m
	end
	if os.clock() > m.t then
		local first = m.t == 0
		m.t = os.clock() + 0.12
		look(m, main.Position)
		if first then
			m.way, m.lit = m.to, m.want
		end
	end
	m.way = m.way:Lerp(m.to, math.min(1, dt * 7))
	local fast = (main.AssemblyLinearVelocity * FLAT).Magnitude
	local want = 0.14 + 0.5 * math.min(1, fast / C.WalkSpeed)
	m.lit += (m.want - m.lit) * math.min(1, dt * 8)
	m.glow += (want - m.glow) * math.min(1, dt * 5)
	local far, dir = m.far, if m.way.Magnitude > 0.01 then m.way.Unit else Vector3.zAxis
	local function down(p: Vector3): Vector3
		local s = math.min(math.max(0, p.Y - m.floor) * m.way.Magnitude, far)
		return Vector3.new(p.X, m.floor, p.Z) + dir * s
	end
	for i, b in if char:FindFirstChild("Torso") then SIX else BODY do
		local p, q = char:FindFirstChild(b[1] :: string), char:FindFirstChild(b[2] :: string)
		if p and q and p:IsA("BasePart") and q:IsA("BasePart") then
			local a, z = down((ends(p))), down(select(2, ends(q)))
			local w, l = (b[3] :: number) * C.Big, math.max(0.6, (a - z).Magnitude)
			local mid = (a + z) / 2
			local at = if (a - z).Magnitude > 0.05 then CFrame.lookAt(mid, a) else CFrame.new(mid)
			m.dark[i].Size, m.dark[i].CFrame = Vector3.new(w, 0.05, l), at + Vector3.new(0, 0.09, 0)
			m.edge[i].Size, m.edge[i].CFrame, m.edge[i].Transparency = Vector3.new(w + 0.24, 0.05, l + 0.24), at + Vector3.new(0, 0.07, 0), 1 - m.glow * m.lit
			m.dark[i].Transparency = 1 - 0.85 * m.lit
		end
	end
end

-- ---- the arm that works: every computer moves it for itself, after Roblox's own movements
Run.Stepped:Connect(function(t: number)
	for _, p in Players:GetPlayers() do
		local job, char = p:GetAttribute("Work"), p.Character
		if job and char then
			local far = if job == "clock" then 1.3 + 0.5 * math.sin(t * 7) elseif job == "fuse" then 1.4 + 0.15 * math.sin(t * 18) else 2.2 - math.min(1.4, (workspace:GetServerTimeNow() - ((p:GetAttribute("WorkT") :: number?) or 0)) * 0.7)
			for _, j in char:GetDescendants() do
				if (j:IsA("Motor6D") or j:IsA("AnimationConstraint")) and (j.Name == "RightShoulder" or j.Name == "Right Shoulder") then
					local r = CFrame.Angles(far, 0, if job == "clock" then 0.4 * math.cos(t * 7) else 0)
					local q = if j:IsA("Motor6D") then j.C0.Rotation else (j :: any).Attachment0.CFrame.Rotation -- old bodies have turned joints
					local arm = j :: any
					arm.Transform = q:Inverse() * r * q
				end
			end
		end
	end
end)

-- ---- buttons and windows
local INK, PAPER, GOLD = Color3.fromRGB(34, 16, 12), Color3.fromRGB(255, 233, 200), Color3.fromRGB(255, 200, 90)
local gui = Instance.new("ScreenGui")
gui.Name, gui.ResetOnSpawn, gui.DisplayOrder = "Extras", false, 5
gui.Parent = me:WaitForChild("PlayerGui")
local function round(o: GuiObject, r: number)
	local c = Instance.new("UICorner")
	c.CornerRadius, c.Parent = UDim.new(0, r), o
end
local function text(parent: Instance, class: string, words: string, size: UDim2, at: UDim2, px: number): any
	local t = Instance.new(class) :: any
	t.Size, t.Position, t.Text, t.TextSize, t.Font, t.TextColor3, t.TextWrapped = size, at, words, px, Enum.Font.GothamBold, PAPER, true
	t.BackgroundTransparency, t.BackgroundColor3, t.BorderSizePixel = if class == "TextButton" then 0.15 else 1, INK, 0
	t.Parent = parent
	if class == "TextButton" then
		round(t, 8)
	end
	return t
end
local function window(w: number, h: number): Frame
	local f = Instance.new("Frame")
	f.AnchorPoint, f.Position, f.Size, f.BackgroundColor3, f.BackgroundTransparency, f.BorderSizePixel, f.Visible, f.Parent = Vector2.new(0.5, 0.5), UDim2.fromScale(0.5, 0.5), UDim2.fromScale(w, h), INK, 0.1, 0, false, gui
	round(f, 14)
	local s = Instance.new("UISizeConstraint")
	s.MaxSize, s.Parent = Vector2.new(760, 560), f
	return f
end
local map, shop = window(0.8, 0.8), window(0.8, 0.84)
local bar = Instance.new("Frame")
bar.BackgroundTransparency, bar.Size, bar.Position, bar.Parent = 1, UDim2.fromOffset(92, 120), UDim2.new(0, 10, 0.32, 0), gui
local bMap, bShop, bView = text(bar, "TextButton", "Map (M)", UDim2.fromOffset(92, 34), UDim2.fromOffset(0, 0), 14), text(bar, "TextButton", "Shop (B)", UDim2.fromOffset(92, 34), UDim2.fromOffset(0, 40), 14), text(bar, "TextButton", "View 80 (V)", UDim2.fromOffset(92, 34), UDim2.fromOffset(0, 80), 14)
function Extras.view()
	Extras.fov = if Extras.fov >= 110 then 60 else Extras.fov + 10
	bView.Text = `View {Extras.fov} (V)`
end
bView.Activated:Connect(Extras.view)

-- the map: rooms from above, every job, the fuse, and where I am
local NAMES = { lever = "Lever", clock = "Clock", fuse = "Fuse box" }
local COLORS = { lever = Color3.fromRGB(226, 51, 31), clock = Color3.fromRGB(58, 128, 255), fuse = Color3.fromRGB(224, 161, 0) } :: { [string]: Color3 }
local paper, x0, z0, wide, deep = nil :: Frame?, 0, 0, 1, 1
local dots: { [string]: any } = {}
local tiles: { [string]: TextLabel } = {}
local drawn: Instance? = nil
local function spot(name: string, at: Vector3, color: Color3, words: string)
	local d = dots[name]
	if not d and paper then
		d = text(paper, "TextLabel", "", UDim2.fromOffset(16, 16), UDim2.new(), 12)
		d.AnchorPoint, d.BackgroundTransparency = Vector2.new(0.5, 0.5), 0
		round(d, 8)
		local t = text(d, "TextLabel", "", UDim2.fromOffset(90, 16), UDim2.new(0.5, -45, 1, 1), 12)
		t.Name = "Words"
		dots[name] = d
	end
	if d then
		d.Position, d.BackgroundColor3, d.Words.Text, d.Visible = UDim2.fromScale(math.clamp((at.X - x0) / wide, 0.02, 0.98), math.clamp((at.Z - z0) / deep, 0.02, 0.94)), color, words, true
	end
end
local function draw()
	local house = workspace:FindFirstChild("House")
	local rooms = house and house:FindFirstChild("Rooms")
	if not house or not rooms then
		return
	end
	if drawn ~= house then
		drawn, dots, tiles = house, {}, {}
		for _, c in map:GetChildren() do
			if not c:IsA("UISizeConstraint") and not c:IsA("UICorner") then
				c:Destroy()
			end
		end
		text(map, "TextLabel", "Jobs in this house", UDim2.new(1, 0, 0, 30), UDim2.fromOffset(0, 6), 20)
		local f, l = Instance.new("Frame"), {}
		f.Size, f.Position, f.BackgroundTransparency, f.Parent = UDim2.new(1, -40, 1, -60), UDim2.fromOffset(20, 42), 1, map
		paper = f
		local x1, z1 = -math.huge, -math.huge
		x0, z0 = math.huge, math.huge
		for _, r in rooms:GetChildren() do
			local q = string.split((r :: StringValue).Value, ",")
			local a, b, c, d = tonumber(q[1]) or 0, tonumber(q[2]) or 0, tonumber(q[3]) or 0, tonumber(q[4]) or 0
			x0, z0, x1, z1 = math.min(x0, a), math.min(z0, b), math.max(x1, c), math.max(z1, d)
			table.insert(l, { n = r.Name, key = q[5] or "", a = a, b = b, c = c, d = d })
		end
		wide, deep = math.max(1, x1 - x0), math.max(1, z1 - z0)
		for _, r in l do
			local b = text(f, "TextLabel", r.n, UDim2.fromScale((r.c - r.a) / wide, (r.d - r.b) / deep), UDim2.fromScale((r.a - x0) / wide, (r.b - z0) / deep), 14)
			b.BackgroundTransparency, b.BackgroundColor3, b.BorderSizePixel, b.BorderColor3, b.TextTransparency = 0.6, Color3.fromRGB(120, 66, 40), 2, Color3.fromRGB(201, 154, 90), 0.4
			tiles[r.key] = b
		end
	end
	for key, b in tiles do -- a dark room is dark on the map too
		b.BackgroundColor3 = if house:GetAttribute("Dark_" .. key) then Color3.fromRGB(6, 6, 14) else Color3.fromRGB(120, 66, 40)
		b.BackgroundTransparency = if house:GetAttribute("Dark_" .. key) then 0.1 else 0.6
	end
	for _, l in (house :: any).Levers:GetChildren() do
		local job = (l:GetAttribute("Job") :: string?) or "lever"
		spot(l.Name, l.Plate.Position, if l:GetAttribute("Done") then Color3.fromRGB(47, 191, 78) else COLORS[job], if l:GetAttribute("Done") then "Done" else NAMES[job])
	end
	local fuse = house:FindFirstChild("Fuse")
	if fuse and fuse:IsA("BasePart") and me:GetAttribute("Side") == "Hider" then
		spot("*fuse", fuse.Position, Color3.fromRGB(255, 216, 74), "Fuse")
	elseif dots["*fuse"] then
		dots["*fuse"].Visible = false
	end
	local main = me.Character and me.Character.PrimaryPart
	if main then
		spot("*me", main.Position, Color3.fromRGB(70, 224, 96), "You")
	end
end
function Extras.map()
	map.Visible, shop.Visible = not map.Visible, false
	if map.Visible then
		draw()
	end
end
bMap.Activated:Connect(Extras.map)

-- the shop. Prices are asked from Roblox, so they are always the true ones
local Market = game:GetService("MarketplaceService")
local prices: { [number]: string } = {}
local rows: { [string]: any } = {}
local function tell()
	for _, i in Shop.Items do
		local b = rows[i.key]
		if b then
			b.Text = if me:GetAttribute("Own_" .. i.key) then (if me:GetAttribute("Wear_" .. i.slot) == i.key then "Take off" else "Wear") elseif i.id == 0 then "Soon" else (prices[i.id] or "Buy")
			b.BackgroundColor3 = if me:GetAttribute("Wear_" .. i.slot) == i.key then Color3.fromRGB(47, 140, 70) else Color3.fromRGB(150, 84, 30)
		end
	end
end
do
	text(shop, "TextLabel", "Shop: looks only, no advantage", UDim2.new(1, -50, 0, 34), UDim2.fromOffset(10, 8), 20)
	local x = text(shop, "TextButton", "X", UDim2.fromOffset(34, 34), UDim2.new(1, -44, 0, 8), 18)
	x.Modal = true -- frees the mouse of a robot while the shop is open
	x.Activated:Connect(function()
		shop.Visible = false
	end)
	local list = Instance.new("ScrollingFrame")
	list.Size, list.Position, list.BackgroundTransparency, list.BorderSizePixel, list.ScrollBarThickness, list.CanvasSize, list.Parent = UDim2.new(1, -24, 1, -56), UDim2.fromOffset(12, 50), 1, 0, 6, UDim2.fromOffset(0, math.ceil(#Shop.Items / 2) * 60), shop
	for n, i in Shop.Items do
		local f = Instance.new("Frame")
		f.Size, f.Position, f.BackgroundColor3, f.BackgroundTransparency, f.BorderSizePixel, f.Parent = UDim2.new(0.5, -10, 0, 52), UDim2.new(((n - 1) % 2) * 0.5, 0, 0, (n - 1) // 2 * 60), Color3.fromRGB(90, 46, 30), 0.3, 0, list
		round(f, 10)
		local t = text(f, "TextLabel", i.name, UDim2.new(1, -110, 1, 0), UDim2.fromOffset(10, 0), 15)
		t.TextXAlignment, t.TextColor3 = Enum.TextXAlignment.Left, i.color or GOLD
		local b = text(f, "TextButton", "", UDim2.fromOffset(90, 34), UDim2.new(1, -98, 0.5, -17), 14)
		rows[i.key] = b
		b.Activated:Connect(function()
			if me:GetAttribute("Own_" .. i.key) then
				net.Wear:FireServer(i.key)
			elseif i.id ~= 0 then
				Market:PromptGamePassPurchase(me, i.id)
			end
		end)
	end
	tell()
	me.AttributeChanged:Connect(function(k: string)
		if string.sub(k, 1, 4) == "Own_" or string.sub(k, 1, 5) == "Wear_" then
			tell()
		end
	end)
end
function Extras.busy(): boolean
	return shop.Visible
end
me:GetAttributeChangedSignal("Side"):Connect(function()
	shop.Visible = false
end)
function Extras.shop()
	shop.Visible, map.Visible = not shop.Visible, false
	if shop.Visible then
		task.spawn(function()
			for _, i in Shop.Items do
				if i.id ~= 0 and not prices[i.id] then
					local fine, info = pcall(function()
						return Market:GetProductInfo(i.id, Enum.InfoType.GamePass)
					end)
					if fine and info and info.PriceInRobux then
						prices[i.id] = info.PriceInRobux .. " Robux"
					end
				end
			end
			tell()
		end)
	end
end
bShop.Activated:Connect(Extras.shop)

-- a line for the middle of the screen while I work: what, how far, and a warning
function Extras.work(): string
	local job = me:GetAttribute("Work")
	if not job then
		return ""
	end
	local from, len = (me:GetAttribute("WorkFrom") :: number?) or 0, math.max(0.1, (me:GetAttribute("WorkLen") :: number?) or 1)
	local done = math.clamp(from + (workspace:GetServerTimeNow() - ((me:GetAttribute("WorkT") :: number?) or 0)) / len, 0, 1)
	return `{if job == "clock" then "Winding up the clock" elseif job == "fuse" then "Fixing the fuse" else "Pulling the lever"}... {math.floor(done * 100)}%  Everybody sees you!`
end
local nextDraw = 0
-- a room without its lamps is really dark, for whoever stands in it
local Lighting = game:GetService("Lighting")
local bright, dim = Lighting.Ambient, 1
local function darken(dt: number)
	local house, want, at = workspace:FindFirstChild("House"), 1, cam.CFrame.Position
	local rooms = house and house:FindFirstChild("Rooms")
	if house and rooms then
		for _, r in rooms:GetChildren() do
			local q = string.split((r :: StringValue).Value, ",")
			if house:GetAttribute("Dark_" .. (q[5] or "")) and at.X > (tonumber(q[1]) or 0) and at.Z > (tonumber(q[2]) or 0) and at.X < (tonumber(q[3]) or 0) and at.Z < (tonumber(q[4]) or 0) then
				want = 0.4
			end
		end
	end
	if math.abs(want - dim) > 0.005 then
		dim += (want - dim) * math.min(1, dt * 5)
		Lighting.Ambient = Color3.fromRGB(bright.R * 255 * dim, bright.G * 255 * dim, bright.B * 255 * dim)
	end
end
-- once for each picture. show: the show is on, everything else hides
function Extras.step(dt: number, show: boolean)
	gui.Enabled = not show
	darken(dt)
	if not show and cam.CameraType == Enum.CameraType.Custom and math.abs(cam.FieldOfView - Extras.fov) > 0.1 then
		cam.FieldOfView += (Extras.fov - cam.FieldOfView) * math.min(1, dt * 9)
	end
	if map.Visible and os.clock() > nextDraw then
		nextDraw = os.clock() + 0.15
		draw()
	end
	local phase, seen = state:GetAttribute("Phase"), {} :: { [Model]: boolean }
	if phase == "hide" or phase == "hunt" or phase == "final" then
		for _, p in Players:GetPlayers() do
			local char = p.Character
			local main = char and char.PrimaryPart
			if char and main and char.Parent and p:GetAttribute("Side") == "Hider" and not p:GetAttribute("Down") then
				seen[char] = true
				mark(char, main, dt)
			end
		end
	end
	for char in marks do
		if not seen[char] then
			drop(char)
		end
	end
end
return Extras

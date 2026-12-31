-- A small stand-in for Roblox, only for tests: things, places, time, players. It knows no physics.
-- CLASSES (name -> {parent, members}) and ENUMS come from the official type list, so a wrong name is an error here too.
local NOW, QUEUE = 1000, {}
local realtype, V3, CF = REALTYPE, {}, {}
local function tagged(mt, t) return setmetatable(t, mt) end
V3.__index = function(v, k)
	if k == "Magnitude" then return math.sqrt(v.X ^ 2 + v.Y ^ 2 + v.Z ^ 2) elseif k == "Unit" then return v / math.max(1e-9, v.Magnitude) end
	local f = V3[k]; if f == nil then error("Vector3 has no " .. tostring(k), 2) end return f
end
local Vector3 = { new = function(x, y, z) return tagged(V3, { X = x or 0, Y = y or 0, Z = z or 0 }) end }
Vector3.zero, Vector3.one = Vector3.new(), Vector3.new(1, 1, 1)
local function isv(a) return realtype(a) == "table" and getmetatable(a) == V3 end
V3.__add = function(a, b) assert(isv(a) and isv(b), "Vector3 + something else") return Vector3.new(a.X + b.X, a.Y + b.Y, a.Z + b.Z) end
V3.__sub = function(a, b) assert(isv(a) and isv(b), "Vector3 - something else") return Vector3.new(a.X - b.X, a.Y - b.Y, a.Z - b.Z) end
V3.__mul = function(a, b) if not isv(a) then a, b = b, a end if isv(b) then return Vector3.new(a.X * b.X, a.Y * b.Y, a.Z * b.Z) end return Vector3.new(a.X * b, a.Y * b, a.Z * b) end
V3.__div = function(a, b) return Vector3.new(a.X / b, a.Y / b, a.Z / b) end
V3.__unm = function(a) return a * -1 end
V3.__eq = function(a, b) return a.X == b.X and a.Y == b.Y and a.Z == b.Z end
function V3.Dot(a, b) return a.X * b.X + a.Y * b.Y + a.Z * b.Z end
function V3.Cross(a, b) return Vector3.new(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X) end
local function cf(p, x, y, z) return tagged(CF, { Position = p, RightVector = x, UpVector = y, back = z }) end
local X, Y, Z = Vector3.new(1, 0, 0), Vector3.new(0, 1, 0), Vector3.new(0, 0, 1)
CF.__index = function(c, k) if k == "LookVector" then return -rawget(c, "back") end local f = CF[k]; if f == nil then error("CFrame has no " .. tostring(k), 2) end return f end
local function turn(c, v) return c.RightVector * v.X + c.UpVector * v.Y + c.back * v.Z end
CF.__mul = function(a, b) if isv(b) then return a.Position + turn(a, b) end assert(getmetatable(b) == CF, "CFrame * something else") return cf(a.Position + turn(a, b.Position), turn(a, b.RightVector), turn(a, b.UpVector), turn(a, b.back)) end
CF.__add = function(a, b) return cf(a.Position + b, a.RightVector, a.UpVector, a.back) end
function CF.Inverse(c) local r, u, b = c.RightVector, c.UpVector, c.back; local i = cf(Vector3.zero, Vector3.new(r.X, u.X, b.X), Vector3.new(r.Y, u.Y, b.Y), Vector3.new(r.Z, u.Z, b.Z)); return cf(turn(i, -c.Position), i.RightVector, i.UpVector, i.back) end
local function axis(a, t) local c, s = math.cos(t), math.sin(t); if a == 1 then return cf(Vector3.zero, X, Vector3.new(0, c, s), Vector3.new(0, -s, c)) elseif a == 2 then return cf(Vector3.zero, Vector3.new(c, 0, -s), Y, Vector3.new(s, 0, c)) end return cf(Vector3.zero, Vector3.new(c, s, 0), Vector3.new(-s, c, 0), Z) end
local CFrame = {
	new = function(a, b, c) return cf(if isv(a) then a else Vector3.new(a, b, c), X, Y, Z) end,
	Angles = function(a, b, c) return axis(1, a) * axis(2, b) * axis(3, c) end,
	lookAt = function(p, q) local b = (p - q).Unit; local r = if math.abs(b.Y) > 0.9999 then X else Y:Cross(b).Unit; return cf(p, r, b:Cross(r), b) end,
}
CFrame.identity = CFrame.new()
local U2, C3, PP, RP = {}, {}, {}, {}
local UDim2 = { new = function(a, b, c, d) assert(a and b and c and d) return tagged(U2, { a, b, c, d }) end, fromScale = function(a, b) return tagged(U2, { a, 0, b, 0 }) end, fromOffset = function(a, b) return tagged(U2, { 0, a, 0, b }) end }
local Vector2 = { new = function(a, b) return { X = a, Y = b } end }
local Color3 = { fromRGB = function(a, b, c) assert(a and b and c and a <= 255 and b <= 255 and c <= 255) return tagged(C3, { a, b, c }) end }
local PhysicalProperties = { new = function(...) for _, v in { ... } do assert(v >= 0 and v <= 100) end return tagged(PP, {}) end }
local RaycastParams = { new = function() return tagged(RP, { FilterDescendantsInstances = {} }) end }
local Random = { new = function() return { NextNumber = function(_, a, b) return if a then a + math.random() * (b - a) else math.random() end, NextInteger = function(_, a, b) return math.random(a, b) end } end }
local EI = {}
local Enum = setmetatable({}, { __index = function(_, k) local l = ENUMS[k]; if not l then error("no Enum." .. k, 2) end return setmetatable({}, { __index = function(_, i) if not l[i] then error("no Enum." .. k .. "." .. i, 2) end l.made = l.made or {}; l.made[i] = l.made[i] or tagged(EI, { Name = i, kind = k }); return l.made[i] end }) end })

-- ---- time
local task = {}
local function run(co, ...) local r = table.pack(coroutine.resume(co, ...)); if not r[1] then ERRORS[#ERRORS + 1] = tostring(r[2]) .. "\n" .. debug.traceback(co) elseif coroutine.status(co) == "suspended" and r[2] ~= "sleep" then error("a script stopped by itself") end end
function task.spawn(f, ...) local co = coroutine.create(f); run(co, ...); return co end
function task.delay(t, f, ...) local a = table.pack(...); QUEUE[#QUEUE + 1] = { NOW + (t or 0), function() task.spawn(f, table.unpack(a, 1, a.n)) end } end
function task.wait(t) local co, s = coroutine.running(), NOW; QUEUE[#QUEUE + 1] = { NOW + math.max(t or 0, 1 / 60), function() run(co) end }; coroutine.yield("sleep"); return NOW - s end
local function tick(dt) NOW += dt; local l = QUEUE; QUEUE = {}; for _, q in l do if q[1] <= NOW then q[2]() else QUEUE[#QUEUE + 1] = q end end end
local os = { clock = function() return NOW end, time = function() return NOW // 1 end }

-- ---- things
local function signal() local l = {}; return { Connect = function(_, f) assert(f); local c = { Connected = true }; l[c] = f; c.Disconnect = function() l[c] = nil end; return c end, fire = function(_, ...) local n = {}; for c, f in l do n[#n + 1] = f end for _, f in n do task.spawn(f, ...) end end, count = function() local n = 0; for _ in l do n += 1 end return n end } end
local I, M, WORLD, NEXT = {}, {}, nil, 0
local function member(class, k) while class do local c = CLASSES[class]; if not c then error("no class " .. class) end if c[2][k] then return c[2][k] end class = c[1] end return nil end
local function isa(class, k) while class do if class == k then return true end class = CLASSES[class][1] end return false end
local START = { Position = Vector3.zero, Size = Vector3.new(4, 1.2, 2), CFrame = CFrame.identity, AssemblyLinearVelocity = Vector3.zero, AssemblyAngularVelocity = Vector3.zero, Value = 0, Transparency = 0, Volume = 0.5, Enabled = true, MoveDirection = Vector3.zero, WorldPosition = Vector3.zero, C0 = CFrame.identity, C1 = CFrame.identity, Anchored = false, CanCollide = true }
local function has(o, k) if o.gone and k ~= "Parent" and k ~= "Name" then error("something destroyed is used: " .. o.class .. "." .. k, 3) end end
I.__index = function(o, k)
	local d = rawget(o, "d")
	if k == "Parent" then return d.up elseif k == "ClassName" then return d.class elseif d.p[k] ~= nil and not (k == "Position" or k == "Velocity") then return d.p[k] end
	local kind = member(d.class, k)
	if kind == "event" then d.s[k] = d.s[k] or signal(); return d.s[k] end
	if kind == "method" then return M[k] or error("the fake Roblox has no " .. k, 2) end
	if kind == "prop" then if k == "Position" and isa(d.class, "BasePart") then return d.p.CFrame.Position end if d.class == "StringValue" then return "" end return START[k] end
	for _, c in d.kids do if c.Name == k then return c end end
	error(k .. " is no member of " .. d.class .. " " .. tostring(d.p.Name), 2)
end
I.__newindex = function(o, k, v)
	local d = rawget(o, "d")
	if k == "Parent" then
		if d.gone and v then error("Parent of something destroyed", 2) end
		if d.up then local l = rawget(d.up, "d").kids; table.remove(l, table.find(l, o)) end
		d.up = v; if v then local u = rawget(v, "d"); if u.gone then error("parent is destroyed", 2) end table.insert(u.kids, o) end return
	end
	if member(d.class, k) ~= "prop" then error(k .. " cannot be set on " .. d.class, 2) end
	local want = START[k]; if want ~= nil and realtype(v) ~= realtype(want) and d.class ~= "StringValue" and k ~= "Value" then error(k .. " gets a " .. realtype(v), 2) end
	if realtype(v) == "number" and v ~= v then error(k .. " is not a number", 2) end
	if d.p.Anchored and k:find("Assembly") then error("speed of something anchored", 2) end
	if k == "CFrame" or k == "Position" then d.p.CFrame = if k == "CFrame" then v else CFrame.new(v) else d.p[k] = v end
end
local function make(class, name) NEXT += 1; return setmetatable({ d = { class = class, p = { Name = name or class, CFrame = if isa(class, "BasePart") then CFrame.identity else nil }, kids = {}, s = {}, a = {}, as = {}, id = NEXT } }, I) end
local Instance = { new = function(c, up) if not CLASSES[c] then error("no class " .. c, 2) end local o = make(c); if up then o.Parent = up end return o end }
local D = function(o) return rawget(o, "d") end
function M.GetChildren(o) return table.clone(D(o).kids) end
function M.GetDescendants(o) local l = {}; local function f(q) for _, c in D(q).kids do l[#l + 1] = c; f(c) end end f(o); return l end
function M.FindFirstChild(o, n, deep) for _, c in D(o).kids do if c.Name == n then return c end end if deep then for _, c in D(o).kids do local r = M.FindFirstChild(c, n, true); if r then return r end end end return nil end
M.WaitForChild = function(o, n) return M.FindFirstChild(o, n) or error("waits for ever for " .. n, 2) end
function M.FindFirstChildOfClass(o, n) for _, c in D(o).kids do if c.ClassName == n then return c end end return nil end
function M.FindFirstAncestorOfClass(o, n) local u = o.Parent; while u and u.ClassName ~= n do u = u.Parent end return u end
function M.FindFirstAncestor(o, n) local u = o.Parent; while u and u.Name ~= n do u = u.Parent end return u end
function M.IsA(o, n) return isa(o.ClassName, n) end
function M.Destroy(o) local d = D(o); if d.gone then return end for _, c in table.clone(d.kids) do M.Destroy(c) end o.Parent = nil; d.gone = true end
function M.Clone(o) local map, joins = {}, {}; local function f(q) local d = D(q); local n = make(d.class); for k, v in d.p do D(n).p[k] = v end for k, v in d.a do D(n).a[k] = v end map[q] = n; for _, c in d.kids do f(c).Parent = n end return n end local r = f(o); for _, n in map do for k, v in D(n).p do if map[v] then D(n).p[k] = map[v] end end end return r end
function M.GetAttribute(o, k) return D(o).a[k] end
function M.SetAttribute(o, k, v) assert(v == nil or type(v) ~= "table", "attribute " .. k); local d = D(o); if d.a[k] == v then return end d.a[k] = v; if d.as[k] then d.as[k]:fire() end end
function M.GetAttributeChangedSignal(o, k) local d = D(o); d.as[k] = d.as[k] or signal(); return d.as[k] end
function M.GetPivot(o) return if o:IsA("BasePart") then o.CFrame else (o.PrimaryPart or o:FindFirstChildWhichIsA("BasePart")).CFrame end
function M.FindFirstChildWhichIsA(o, n) for _, c in D(o).kids do if c:IsA(n) then return c end end return nil end
function M.PivotTo(o, to) local from = M.GetPivot(o):Inverse(); for _, p in M.GetDescendants(o) do if p:IsA("BasePart") then p.CFrame = to * (from * p.CFrame) end end end
function M.Play(o) assert(o.SoundId ~= nil and o.SoundId ~= ""); PLAYED[o.SoundId] = (PLAYED[o.SoundId] or 0) + 1 end
M.ChangeState, M.ApplyImpulseAtPosition = function() end, function(_, a, b) assert(isv(a) and isv(b)) end
function M.SetNetworkOwner(o) assert(not o.Anchored, "SetNetworkOwner on something anchored") end
M.GetServerTimeNow = function() return NOW end
M.IsStudio = function() return false end
M.BindAction = function(_, name, f, phone, ...) assert(select("#", ...) > 0); BOUND[name] = f end
M.SetTitle, M.SetPosition = function(_, n) assert(BOUND[n]) end, function(_, n, p) assert(BOUND[n] and getmetatable(p) == U2) end
M.ViewportPointToRay = function(o) return { Origin = o.CFrame.Position, Direction = o.CFrame.LookVector } end
function M.FireServer(o, ...) local p = game:GetService("Players").LocalPlayer; o.OnServerEvent:fire(p, ...) end
function M.FireClient(o, p, ...) if p == game:GetService("Players").LocalPlayer then o.OnClientEvent:fire(...) end end
function M.FireAllClients(o, ...) o.OnClientEvent:fire(...) end
-- ---- players
local PLAYERS = {}
function M.GetPlayers() return table.clone(PLAYERS) end
function M.GetPlayerFromCharacter(_, m) for _, p in PLAYERS do if p.Character == m then return p end end return nil end
function M.LoadCharacter(p)
	if p.Character then p.Character:Destroy() end
	task.wait(0.1) -- as in Roblox this takes a moment
	local c, r6 = make("Model", p.Name), D(p).id % 2 == 0
	for n, at in { HumanoidRootPart = Vector3.new(0, 3, 0), Head = Vector3.new(0, 4.5, 0), [if r6 then "Torso" else "UpperTorso"] = Vector3.new(0, 3, 0), [if r6 then "Right Arm" else "RightHand"] = Vector3.new(1.5, 3, 0), LeftFoot = Vector3.new(0, 1, 0) } do local b = make(if r6 then "Part" else "MeshPart", n); b.CFrame, b.Size, b.Parent = CFrame.new(at), Vector3.new(1.2, 1.2, 1.2), c end
	make("Decal", "face").Parent = c.Head; make("Accessory").Parent = c; make("Shirt").Parent = c; local s = make("Sound", "Running"); s.Parent = c.HumanoidRootPart
	for _, b in c:GetChildren() do if b:IsA("BasePart") and b.Name ~= "HumanoidRootPart" then local j = make("Motor6D"); j.Part0, j.Part1, j.Parent = c.HumanoidRootPart, b, b; if b.Name ~= "Head" then j.Part0 = c.Head end end end
	make("Humanoid").Parent = c; D(c).p.PrimaryPart = c.HumanoidRootPart; c.Parent = workspace; D(p).p.Character = c
end
function M.Raycast(_, from, d, params)
	local best, who, at = 1, nil, nil
	for _, p in PLAYERS do local c = p.Character; if c and not D(c).gone and not table.find(params.FilterDescendantsInstances, c) then for _, b in c:GetChildren() do if b:IsA("BasePart") then local v = b.Position - from; local t = v:Dot(d) / d:Dot(d); if t > 0 and t < best and (v - d * t).Magnitude < 0.8 then best, who, at = t, b, from + d * t end end end end end
	return if who then { Instance = who, Position = at } else nil
end
typeof = function(v) local m = realtype(v) == "table" and getmetatable(v); return if m == V3 then "Vector3" elseif m == CF then "CFrame" elseif m == I then "Instance" elseif m == EI then "EnumItem" elseif m == C3 then "Color3" else realtype(v) end
game = make("DataModel", "Game")
function M.GetService(_, n) for _, c in D(game).kids do if c.ClassName == n then return c end end local s = Instance.new(n); s.Parent = game; return s end
workspace = M.GetService(nil, "Workspace")
local cam, terrain = make("Camera"), make("Terrain"); cam.Parent, terrain.Parent = workspace, workspace; D(cam).p.CFrame, D(workspace).p.CurrentCamera, D(workspace).p.Terrain, D(cam).p.ViewportSize = CFrame.new(0, 5, 0), cam, terrain, { X = 1280, Y = 720 }
function LOAD(text) -- the place file, one line for each thing: depth|class|name|x y z|w h d|anchored|value
	local up = { [0] = game }
	for line in text:gmatch("[^\n]+") do
		local q = line:split("|"); local depth, o = tonumber(q[1]), nil
		if depth == 0 then o = M.GetService(nil, q[2]) else o = make(q[2], q[3]); o.Parent = up[depth] end up[depth + 1] = o
		if q[4] ~= "" then local a, b = q[4]:split(" "), q[5]:split(" "); D(o).p.CFrame = CFrame.new(tonumber(a[1]), tonumber(a[2]), tonumber(a[3])); D(o).p.Size = Vector3.new(tonumber(b[1]), tonumber(b[2]), tonumber(b[3])); D(o).p.Anchored = q[6] == "true" end
		if q[7] ~= "" then D(o).p.Value = if q[2] == "StringValue" then q[7] else tonumber(q[7]) end
	end
end

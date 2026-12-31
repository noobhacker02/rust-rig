-- Made-up players play whole rounds on the real scripts. ROUNDS = {how many players, ...}
local S = game:GetService("Players")
local function join(i) local p = make("Player", "P" .. i); D(p).p.DisplayName, D(p).p.UserId = "Player " .. i, i; make("PlayerGui").Parent = p; p.Parent = S; PLAYERS[#PLAYERS + 1] = p; return p end
local LEFT, BORN = 0, -9 -- BORN: when a body was taken away in the middle of the lobby
local function leave(who) LEFT = NOW; local p = table.remove(PLAYERS, who and table.find(PLAYERS, who)); S.PlayerRemoving:fire(p); if p.Character then p.Character:Destroy() end p:Destroy() end
local state, out, run = nil, {}, game:GetService("RunService")
D(S).p.LocalPlayer = join(1)
task.spawn(GAME, game:GetService("ServerScriptService").Game)
state = game:GetService("ReplicatedStorage").State
task.spawn(CLIENT, game:GetService("StarterPlayer").StarterPlayerScripts.Player)
if #ERRORS > 0 then return "the scripts did not start", ERRORS[1], #ERRORS end
local pressed, seen, GREEN = 0, {}, Color3.fromRGB(47, 210, 74)
-- ---- the show, looked at in every step
local did, told = {}, {} -- what was proven, how often. What went wrong is told once
local function ok(good, what) if good then did[what] = (did[what] or 0) + 1 elseif not told[what] then told[what] = true; ERRORS[#ERRORS + 1] = `NOT: {what}   (phase {state:GetAttribute("Phase")}, {#PLAYERS} players)` end end
local function skin(c) local l = {}; for _, b in c:GetChildren() do if b:IsA("BasePart") and b.Name ~= "HumanoidRootPart" and not b:FindFirstChildOfClass("Weld") then l[#l + 1] = b end end return l end
local function hand(c, side) return (c:FindFirstChild(side .. "Hand") or c:FindFirstChild(side .. " Arm")).CFrame * Vector3.new(0, if c:FindFirstChild("Torso") then -1 else 0, 0) end
local function has(p) return p.Character and not D(p.Character).gone and p.Character.PrimaryPart end
local function hunters() local n, all = 0, 0; for _, p in PLAYERS do if p:GetAttribute("Side") then all += 1 end if p:GetAttribute("Side") == "Hunter" then n += 1 end end return n, all end
local function gui(name) return S.LocalPlayer.PlayerGui.Show:FindFirstChild(name, true) end
local function words() local l = {}; for _, d in S.LocalPlayer.PlayerGui.Show:GetDescendants() do if d.ClassName == "TextLabel" and d.Text ~= "" then local u, all = d, true; while u and u.ClassName ~= "ScreenGui" do all = all and u.Visible; u = u.Parent end if all then l[#l + 1] = d.Text end end end return table.concat(l, " / ") end
local LONG, high, waved, last, phaseAt = { lobby = 6.5, pick = 3, change = 5.6, hide = require(game:GetService("ReplicatedStorage").Configs.GameConfig).HideTime, over = 14 }, {}, {}, "", 0
local function watch()
	local phase, me = state:GetAttribute("Phase"), S.LocalPlayer
	local t, mid, front = (LONG[phase] or 0) - (state:GetAttribute("Ends") - NOW), state:GetAttribute("Stage"), state:GetAttribute("Front")
	if phase ~= last then last, phaseAt = phase, NOW end
	if NOW - phaseAt < 0.35 then return end -- bodies are loading, the picture is one step behind
	if phase == "lobby" and t > 1 then local guns = 0; for _, d in cam:GetChildren() do if d.ClassName == "Model" then guns += 1 end end ok(guns == 0, "lobby: no gun is left before the eyes") end
	if (phase == "lobby" or phase == "pick" or phase == "change") and not (phase == "change" and me:GetAttribute("Pick")) then ok(cam.CameraType == Enum.CameraType.Custom, phase .. ": own camera") end
	if phase == "lobby" and t > 3.6 and t < 6.4 then local c = math.ceil(LONG.lobby - t); ok((" / " .. words() .. " / "):find(" / " .. c .. " / ", 1, true), "lobby: 3, 2, 1") end
	if phase == "pick" and t < 0.7 then ok(words():find("START!", 1, true), "pick: START!") end
	if phase == "lobby" and t > 1 and t < LONG.lobby then
		for _, p in PLAYERS do local c = has(p) and p.Character; if c then
			local green, clear = true, 0; for _, b in skin(c) do green = green and b.Color == GREEN; clear = math.max(clear, b.Transparency) end
			ok(green and p:GetAttribute("Side") == "Hider", "lobby: everybody is green"); ok(clear == 0, "lobby: everybody can be seen"); ok(not c.PrimaryPart.Anchored, "lobby: everybody may walk")
			if t > 1.6 and NOW - BORN > 1 then ok(not c:FindFirstChildOfClass("Accessory") and not c:FindFirstChildOfClass("Shirt"), "lobby: no clothes") end local eyes = 0; for _, b in c:GetChildren() do local w = b:FindFirstChildOfClass("Weld"); if w and w.Part0 == c.Head then eyes += 1 end end ok(c.Head:FindFirstChildOfClass("Decal") or eyes == 2, "lobby: a face")
		end end
		ok(cam.CameraSubject == me.Character:FindFirstChildOfClass("Humanoid"), "lobby: own camera"); ok(game:GetService("GuiService").TouchControlsEnabled ~= false, "lobby: buttons for phones are there")
		ok(me.CameraMode == Enum.CameraMode.Classic, "lobby: seen from behind"); ok(hunters() == 0, "lobby: nobody is a hunter yet")
	elseif phase == "pick" then
		-- who is a robot already (the second one left late, another is chosen) waits standing still as well
		for _, p in PLAYERS do if has(p) and (t < 2 or t > 2.3) and NOW - LEFT > 0.4 then ok(p.Character.PrimaryPart.Anchored == (p:GetAttribute("Side") == "Hunter" or (t > 2.2 and p:GetAttribute("Pick") == true)), "pick: all walk, only the chosen one stands still") end end
		local n = 0; for _, d in workspace.ShowThings:GetDescendants() do if d.ClassName == "Beam" then n += 1 end end
		if t > 0.6 then ok(n >= 1, "pick: the light is on") end
		if t > 2.4 then local want = 0; for _, p in PLAYERS do if p:GetAttribute("Pick") then want += 1; ok(words():find(if p == me then "You" else p.DisplayName, 1, true), "pick: the name is told"); local near = false; for _, d in workspace.ShowThings:GetChildren() do if d.Name == "Part" and d.Shape == Enum.PartType.Cylinder and (d.Position - p.Character.PrimaryPart.Position).Magnitude < 3.9 then near = true end end ok(near, "pick: the light stops on the chosen one") end end ok(want == n, "pick: one light for each") end
	elseif phase == "change" then
		if t > 0.4 and t < 5.4 and me:GetAttribute("Pick") and has(me) then local w = cam.CFrame.Position - me.Character.PrimaryPart.Position; ok(cam.CameraType == Enum.CameraType.Scriptable and w:Dot(me.Character.PrimaryPart.CFrame.LookVector) > 2, "change: whoever changes sees it from the front") end
		local pieces = 0; for _, d in workspace.ShowThings:GetChildren() do if d.Material == Enum.Material.Metal then pieces += 1 end end
		for _, p in PLAYERS do local c = has(p) and p.Character; if c then local y = c.Head.Position.Y - mid.Y
			ok(c.PrimaryPart.Anchored == (p:GetAttribute("Pick") == true or p:GetAttribute("Side") == "Hunter"), "change: the others may walk away")
			if p:GetAttribute("Pick") then
				local kind = ({ [0] = "6 parts", "15 parts", "15 parts, new joints" })[p.UserId % 3]
				if t > 1.6 and t < 3 then ok(y > 6.4, "change: floats, " .. kind); ok((hand(c, "Right") - hand(c, "Left")).Magnitude > 4, "change: arms spread, " .. kind); ok(pieces >= 6, "change: robot parts fly") end
				if t > 3.95 and t < 4.2 then ok(y < 4.75 and y > 2, "change: on one knee, " .. kind); local low = 9; for _, b in skin(c) do low = math.min(low, b.Position.Y - mid.Y) end ok(low > -0.45, "change: no leg in the floor, " .. kind) end
				if t > 3.6 then ok(p:GetAttribute("Side") == "Hunter" and skin(c)[1].Material == Enum.Material.Metal, "change: is a robot"); ok(pieces == 0, "change: loose parts are gone") end
				if t > 4.9 then ok(c:FindFirstChild("Gun") ~= nil, "change: has the gun"); ok(y > 4 and y < 6, "change: stands, " .. kind); ok((hand(c, "Right") - c.Head.Position):Dot(c.PrimaryPart.CFrame.LookVector) > 0.8, "change: holds the gun in front, " .. kind) end
			elseif t < 3.9 and p:GetAttribute("Side") == "Hider" then ok(skin(c)[1].Transparency == 0, "change: the others are green until then")
			elseif t > 4.6 and t < 4.8 and p:GetAttribute("Side") == "Hider" then local v = skin(c)[1].Transparency; ok(v > 0.15 and v < 0.8, "change: the others fade slowly") end
		end end
	elseif phase == "hide" then
		local h, all = hunters(); ok(h == math.max(1, math.floor(all / 4 + 0.5)), "hide: the right number of hunters"); ok(cam.CameraType == Enum.CameraType.Custom, "hide: camera is given back"); if t < 2.3 then local all = true; for _, p in PLAYERS do if p:GetAttribute("Side") then all = all and words():find(if p == me then "You" else p.DisplayName, 1, true) ~= nil end end ok(all and words():find("VS", 1, true), "hide: who is who, with all names") elseif t > 2.6 then ok(not words():find("VS", 1, true), "hide: who is who goes away") end ok(game:GetService("GuiService").TouchControlsEnabled, "hide: buttons are given back")
		local mine = me:GetAttribute("Side")
		for _, p in PLAYERS do if has(p) then ok(p.Character.PrimaryPart.Anchored == (p:GetAttribute("Side") == "Hunter"), "hide: hiders run, robots wait")
			local v = skin(p.Character)[1].Transparency
			if p:GetAttribute("Side") == "Hider" then
				local h, bump = p.Character:FindFirstChild("Glow"), false
				if p == me then ok(math.abs(v - 0.86) < 0.01 and h and h.FillTransparency == 1 and h.OutlineTransparency < 0.4, "hide: I see myself faintly")
				elseif mine == "Hider" then ok(v > 0.97 and h and h.FillTransparency == 1 and h.OutlineTransparency > 0.5 and h.OutlineTransparency < 0.95, "hide: other hiders are only an outline")
				elseif bump then
				else local far = (p.Character.PrimaryPart.Position - cam.CFrame.Position).Magnitude; ok(v >= 0.94 and (far < 60 or v == 1), "hide: a hunter sees nearly nothing") end
			else ok(v == 0, "hide: robots can be seen") end end end
		ok((words():find("Robot is starting", 1, true) ~= nil) == (mine == "Hunter" and t > 2.35) or math.abs(t - 2.4) < 0.15, "hide: only the robot sees the bar")
		if mine == "Hunter" then ok(me.CameraMode == Enum.CameraMode.LockFirstPerson and me:GetAttribute("Guns") == "shotgun,revolver,tommy,blunder", "hide: the robot looks through the own eyes") end
	elseif phase == "over" and t > 4.6 and t < 13.8 then
		local w = state:GetAttribute("Winner"); ok(state:GetAttribute("OnStage"), "end: the stage"); ok(cam.CameraType == Enum.CameraType.Scriptable, "end: camera of the show")
		ok(words():find(if w == "Hider" then "Hiders win!" else "Robots win!", 1, true), "end: big title, " .. w); ok(words():find(state:GetAttribute("Why"), 1, true), "end: the reason"); ok(words():find(if me:GetAttribute("Side") == w then "VICTORY" else "DEFEAT", 1, true), "end: victory or defeat")
		for _, p in PLAYERS do if not p:GetAttribute("Side") then continue end ok(has(p), "end: everybody has a body"); if has(p) then local c, at = p.Character, (p.Character.PrimaryPart.Position - mid); local wins = p:GetAttribute("Side") == w
			ok(c.PrimaryPart.Anchored and (at.Z * front > 0) == wins, "end: winners in front, others behind"); if not wins then local most = 0; for _, q in PLAYERS do if has(q) and q:GetAttribute("Side") == w and q.Character.PrimaryPart.Position.Z * front > mid.Z * front + 1 then most = math.max(most, math.abs(q.Character.PrimaryPart.Position.X - mid.X)) end end ok(math.abs(at.X) > most, "end: losers at the sides") end; ok(skin(c)[1].Transparency == 0, "end: all can be seen"); ok(not c:FindFirstChild("Gun"), "end: no guns")
			if wins and w == "Hider" then high[p] = math.max(high[p] or 0, c.Head.Position.Y - mid.Y); if hand(c, "Right").Y > c.Head.Position.Y then did["end: hiders wave"] = (did["end: hiders wave"] or 0) + 1 end end
			if wins and w == "Hunter" and c.Head.CFrame.LookVector.Y < -0.6 then did["end: robots bow"] = (did["end: robots bow"] or 0) + 1 end
			if not wins and t > 5 then ok(c.Head.CFrame.LookVector.Y < -0.5, "end: heads hang") end
			if t < 4.8 then local root = workspace.House; for _, part in { root.House, root.Props } do for _, b in part:GetDescendants() do if b:IsA("BasePart") and b.CanCollide then local q, h = b.Position - mid - at, b.Size / 2; ok(not (math.abs(q.X) < h.X + 0.9 and math.abs(q.Z) < h.Z + 0.6 and q.Y + h.Y > -2.2 and q.Y - h.Y < 2), "end: nobody stands in a wall or a chair") end end end end
		end end
	end
end
local function clock() -- a sixtieth of a second... ten of them at once, in the order of Roblox
	tick(0.1); for _, q in STEPS do q[2](0.1) end run.RenderStepped:fire(0.1); animate(); run.PreSimulation:fire(0.1); solve(); run.Heartbeat:fire(0.1); watch()
end
-- the first player on a server is alone: looks into the hall
for _ = 1, 15 do clock() end
ok(state:GetAttribute("Phase") == "wait" and workspace:FindFirstChild("House") and cam.CameraType == Enum.CameraType.Scriptable, "first alone: sees the hall, not the dark")
local PLAN = { "stay", "pick", "change", "late" } -- in which part of the show a chosen player leaves
local function many(n) while #PLAYERS < n do local i = 1; while M.GetPlayerByUserId(nil, i) do i += 1 end join(i) end while #PLAYERS > n do leave() end end
for at, n in ROUNDS do
	many(n)
	-- the player with the screen is the robot in every other round: whoever is lowest is asked first
	S.LocalPlayer:SetAttribute("WasHunter", if at % 2 == 1 then -1 else 1e9)
	local i, plan, gone = 0, PLAN[(at - 1) % 4 + 1], nil
	repeat clock(); i += 1
		local phase, t = state:GetAttribute("Phase"), (LONG[state:GetAttribute("Phase")] or 0) - (state:GetAttribute("Ends") - NOW)
		if n > 2 and not gone and ((plan == "pick" and phase == "pick" and t > 2) or (plan == "change" and phase == "change" and t > 1.5) or (plan == "late" and phase == "change" and t > 4)) then
			for _, p in PLAYERS do if p:GetAttribute("Pick") and p ~= S.LocalPlayer then gone = p.Name; leave(p); break end end
			did["a chosen one left: " .. plan] = 1
		end
	until state:GetAttribute("Phase") == "hide" or i > 600
	if i > 600 then ERRORS[#ERRORS + 1] = "the show never ends" end
	-- somebody who comes now has to wait
	local late = if at % 4 == 3 then join(90) else nil
	local house, r = state:GetAttribute("House"), { n = n, shots = 0, turned = 0 }
	local skill = math.random() * 0.12
	i = 0; local mean = at % 2 == 0 -- in every other round the hiders are left alone and pull the levers
	while state:GetAttribute("Phase") ~= "over" and i < 5000 do
		clock(); i += 1
		local phase, root = state:GetAttribute("Phase"), workspace:FindFirstChild("House")
		if phase == "hunt" and i % 40 == 0 then -- a hider pulls, a hunter tries too: must not work
			for _, l in root.Levers:GetChildren() do local ask = l.Plate:FindFirstChild("Pull"); if ask and ask.Enabled then
				for _, p in PLAYERS do local was = state:GetAttribute("Pulled"); if math.random() < 0.3 and has(p) and not p:GetAttribute("Down") and not p:GetAttribute("Fall") then
					local c, home = p.Character, p.Character:GetPivot(); if (home.Position - l.Plate.Position).Magnitude > 13 then ask.Triggered:fire(p); ok(state:GetAttribute("Pulled") == was, "a lever cannot be pulled from far away") end
					local spot = CFrame.new(l.Plate.Position + Vector3.new(1, 0, 1)); c:PivotTo(spot); if ask.HoldDuration > 1 and l:GetAttribute("Job") == "lever" then ask.Triggered:fire(p); ok(state:GetAttribute("Pulled") == was, "job: not without working") end; ask.PromptButtonHoldBegan:fire(p); for _ = 1, math.ceil(ask.HoldDuration * 10) do clock() end; if not has(p) or not ask.Parent then break end; c:PivotTo(spot); ask.Triggered:fire(p); ask.PromptButtonHoldEnded:fire(p); if has(p) then c:PivotTo(home) end if state:GetAttribute("Pulled") > was then assert(p:GetAttribute("Side") == "Hider", "a hunter pulled a lever"); pressed += 1; break end end end break end end
		end
		for _, p in PLAYERS do
			local g, c = p:GetAttribute("Guns"), p.Character
			local side = p:GetAttribute("Side"); if g and side then seen[side .. ":" .. g] = true end
			if c and not D(c).gone and g and g ~= "" and not p:GetAttribute("Down") then
				local gun = g:split(",")[1]
				if p:GetAttribute("Ammo_" .. gun) == 0 then if p == S.LocalPlayer then BOUND.Reload("Reload", Enum.UserInputState.Begin) else game:GetService("ReplicatedStorage").Net.Reload.OnServerEvent:fire(p, gun) end
				elseif math.random() < skill and not (mean and side == "Hunter" and phase == "hunt") then
					for _, q in PLAYERS do if q ~= p and q.Character and not D(q.Character).gone and q:GetAttribute("Side") ~= side and not q:GetAttribute("Down") and math.random() < 0.5 then
						local from = c.Head.Position; local dir = (q.Character.Head.Position - from).Unit; r.shots += 1
						if p == S.LocalPlayer then D(cam).p.CFrame = CFrame.lookAt(from - dir, from); BOUND.Shoot("Shoot", Enum.UserInputState.Begin) else game:GetService("ReplicatedStorage").Net.Shoot.OnServerEvent:fire(p, gun, from, dir) end break end end
				end
			end
		end
		if i % 50 == 0 then -- nonsense from cheats
			local net, p = game:GetService("ReplicatedStorage").Net, PLAYERS[math.random(#PLAYERS)]
			for _, bad in { { 1, 2, 3 }, { "shotgun", Vector3.new(0 / 0, 0, 0), Vector3.new(1, 0, 0) }, { "cannon", Vector3.zero, X }, { "rifle", Vector3.new(0, 500, 0), X }, {} } do net.Shoot.OnServerEvent:fire(p, bad[1], bad[2], bad[3]); net.Reload.OnServerEvent:fire(p, bad[1], bad[2]) end
		end
		if late and i == 30 then ok(late.Character == nil and late:GetAttribute("Side") == nil, "who comes late waits"); leave(late) end
		if n > 4 and i == 300 then leave() end
	end
	local guns = 0; for _, d in workspace:GetDescendants() do guns += 1 end
	out[#out + 1] = `{n} players  {state:GetAttribute("Mode")}  {house}  {state:GetAttribute("Winner")} win after {i // 10} s: {state:GetAttribute("Why")}  levers {state:GetAttribute("Pulled")}  shots {r.shots}  things {guns}`
	if i >= 5000 then ERRORS[#ERRORS + 1] = "the round never ends" end
	i = 0; high = {}; local stay = false
	repeat clock(); i += 1; if (state:GetAttribute("Ends") - NOW) < 0.15 and ROUNDS[at + 1] then many(ROUNDS[at + 1]) end -- before the next lobby
		if i == 100 then for k = 1, 4 do local b = state:GetAttribute("Best" .. k); if b ~= "" then out[#out] ..= "  *" .. b:gsub("\n", " ") end end end until state:GetAttribute("Phase") ~= "over" or i > 300
	if state:GetAttribute("Winner") == "Hider" then for _, y in high do ok(y > 4.7, "end: hiders hop") end end
end
-- ---- pushing and falling, in a quiet round
local net = game:GetService("ReplicatedStorage").Net
local function to(phase, most) for i = 1, most or 600 do if state:GetAttribute("Phase") == phase then return true end clock() end ERRORS[#ERRORS + 1] = "never came: " .. phase; return false end
local function side(team) local l = {}; for _, p in PLAYERS do if p:GetAttribute("Side") == team and has(p) then l[#l + 1] = p end end return l end
local function root(p) return p.Character.PrimaryPart end
local function set(p, at, v) p.Character:PivotTo(CFrame.new(at)); for _, b in p.Character:GetChildren() do if b:IsA("BasePart") and not b.Anchored then b.AssemblyLinearVelocity = v or Vector3.zero end end end
local function loose(p) local off, balls = 0, 0; for _, j in p.Character:GetDescendants() do if (j.ClassName == "Motor6D" or j.ClassName == "AnimationConstraint") and j.Enabled == false then off += 1 elseif j.ClassName == "BallSocketConstraint" then balls += 1 end end return off, balls end
many(4); to("over", 4500); to("lobby", 3000); for _ = 1, 20 do clock() end
do -- a body lost while it lies: the new one can walk
	local a, b = PLAYERS[1], PLAYERS[2]; for _, p in PLAYERS do if has(p) then set(p, state:GetAttribute("Stage") + Vector3.new(p.UserId % 7 * 8, 3, 0)) end end
	set(b, root(a).Position + Vector3.new(0, 0, 3)); net.Push.OnServerEvent:fire(a, Z); ok(b:GetAttribute("Fall") == true, "lobby: a push works"); b.Character:Destroy(); BORN = NOW; for _ = 1, 60 do clock() end
	ok(has(b) and not b:GetAttribute("Fall"), "lobby: the new body does not lie")
end
to("hunt", 600); for _ = 1, 20 do clock() end
do
	local h, r = side("Hider"), side("Hunter")[1]; local a, b, c = h[1], h[2], h[3]
	local mid, up = state:GetAttribute("Stage"), Vector3.new(0, 3, 0)
	local at = mid + up
	local function face(p) set(p, at + Vector3.new(0, 0, 3)); p.Character:PivotTo(CFrame.lookAt(at + Vector3.new(0, 0, 3), at + Vector3.new(0, 0, 9))) end -- shows its back
	local function spread() for i, p in PLAYERS do if has(p) then set(p, at + Vector3.new((i - 2) * 14, 0, 0)) end end clock() end
	-- a robot is only pushed over from behind
	spread(); set(a, at); r.Character:PivotTo(CFrame.lookAt(at + Vector3.new(0, 0, 3), at)); net.Push.OnServerEvent:fire(a, Z); ok(not r:GetAttribute("Fall"), "push: a robot does not fall from the front"); for _ = 1, 12 do clock() end
	for _, kind in { b, r } do
		spread(); local _, balls = loose(kind); local name = if kind == r then "robot" else "hider"
		set(a, at); set(kind, at + Vector3.new(0, 0, 7)); net.Push.OnServerEvent:fire(a, Z); ok(not kind:GetAttribute("Fall"), "push: seven studs are too far"); for _ = 1, 12 do clock() end
		set(a, at); set(kind, at + Vector3.new(0, 0, -3)); net.Push.OnServerEvent:fire(a, Z); ok(not kind:GetAttribute("Fall"), "push: not whoever stands behind"); for _ = 1, 12 do clock() end
		local wall = Instance.new("Part"); wall.Size, wall.CFrame, wall.Anchored, wall.Parent = Vector3.new(6, 12, 0.4), CFrame.new(at + Vector3.new(0, 0, 1.5)), true, workspace.House.House
		set(a, at); face(kind); net.Push.OnServerEvent:fire(a, Z); ok(not kind:GetAttribute("Fall"), "push: not through a wall"); wall:Destroy(); for _ = 1, 12 do clock() end
		set(a, at); face(kind); net.Push.OnServerEvent:fire(a, Vector3.new(0 / 0, 0, 0)); net.Push.OnServerEvent:fire(a, 5); net.Push.OnServerEvent:fire(a, Z * 900); ok(not kind:GetAttribute("Fall"), "push: nonsense does nothing")
		net.Push.OnServerEvent:fire(a, Z)
		ok(kind:GetAttribute("Fall") == true and loose(kind) >= 5 and root(kind).AssemblyLinearVelocity:Dot(Z) > 8, "push: falls and is loose, " .. name); ok(OWNER[root(kind)] == "server", "push: the server moves whoever falls"); ok(tostring(SAID[kind]):find(a.DisplayName .. " pushed you", 1, true), "push: is told who it was")
		if kind ~= r then set(c, at + Vector3.new(0, 0, 3)); net.Push.OnServerEvent:fire(a, Z); ok(not c:GetAttribute("Fall"), "push: not twice within a second"); set(c, at + Vector3.new(30, 0, 0)) end
		for _, d in kind.Character:GetChildren() do if d:IsA("BasePart") then d.CFrame = CFrame.new(d.Position) * axis(1, HALF) end end -- lies on the back
		local t0 = NOW; while kind:GetAttribute("Fall") and NOW - t0 < 7 do clock() end
		local head = kind.Character.Head; ok(head.Position.Y - mid.Y < 3.4 and head.Position.Z - root(kind).Position.Z > 0.5 and head.CFrame.LookVector.Y > 0.5, "push: gets up from where it lay")
		local want = if kind == r then 4 else 1.1; ok(math.abs(NOW - t0 - want) < 0.25, "push: lies as long as planned, " .. name)
		local off, now = loose(kind); ok(off == 0 and now == balls, "push: joints are whole again"); ok(root(kind).CFrame.UpVector.Y > 0.99 and math.abs(root(kind).Position.Y - mid.Y - 3.3) < 0.6, "push: stands on the floor again"); ok(OWNER[root(kind)] == kind, "push: the own computer moves the body again")
		ok(kind.Character:FindFirstChildOfClass("Humanoid").PlatformStand == false, "push: can walk again")
		for _ = 1, 9 do clock() end ok(head.Position.Y - mid.Y > 4, "push: stands upright at the end"); set(a, at); face(kind); net.Push.OnServerEvent:fire(a, Z); ok(not kind:GetAttribute("Fall"), "push: stands firm after a fall")
	end
	-- things fly too
	for _ = 1, 40 do clock() end; spread(); local t; for _, m in workspace.House.Props:GetChildren() do if m.PrimaryPart then t = m end end
	set(a, t.PrimaryPart.Position + Vector3.new(0, 0, -2.5)); local was = t.PrimaryPart.AssemblyLinearVelocity; net.Push.OnServerEvent:fire(a, Z); ok((t.PrimaryPart.AssemblyLinearVelocity - was).Magnitude > 10, "push: furniture flies")
	-- steps as on water: rings for a hider, none for a robot, small and silent when creeping
	local function ringsOf(p, v) for _ = 1, 100 do clock() end; spread(); set(p, at, X * v); for _, d in workspace.Terrain:GetChildren() do if d.Name == "Ring" then d.Name = "Old" end end local n = 0; for _ = 1, 8 do set(p, at, X * v); clock(); for _, d in workspace.Terrain:GetChildren() do if d.Name == "Ring" then n += 1 end end end return n end
	ok(ringsOf(b, 15) > 0, "steps: a hider who walks leaves rings"); ok(ringsOf(b, 0) == 0, "steps: a hider who stands leaves none"); ok(ringsOf(r, 15) == 0, "steps: a robot leaves none")
	-- light switches: no light, no shadow
	do
		local house = workspace.House; local sws = house.Switches:GetChildren(); ok(#sws >= 4, "light: switches in the rooms")
		local function dark() local n = 0; for _, d in workspace.Marks:GetChildren() do if d.Material == Enum.Material.SmoothPlastic and d.Transparency < 0.6 then n += 1 end end return n end
		local function on(key) local n = 0; for _, l in house.Lamps:GetChildren() do local q = l:FindFirstChild("Room"); local s = l:FindFirstChild("Light"); if q and s and q.Value == key and s.Enabled then n += 1 end end return n end
		local function press(p, s) set(p, s.Plate.Position + Vector3.new(0.5, 0, 0.5)); s.Plate.Flip.Triggered:fire(p) end
		local s = sws[1]; local key = s.Room.Value; for _ = 1, 10 do clock() end; ok(on(key) > 0, "light: is on at first")
		set(b, s.Plate.Position + Vector3.new(0, 60, 0)); s.Plate.Flip.Triggered:fire(b); ok(on(key) > 0, "light: not from far away")
		press(b, s); ok(on(key) == 0 and house:GetAttribute("Dark_" .. key) == true, "light: a hider puts it out"); s.Plate.Flip.Triggered:fire(b); ok(on(key) == 0, "light: not twice at once")
		for _ = 1, 9 do clock() end; press(r, s); ok(on(key) > 0, "light: a robot puts it on")
		for _ = 1, 9 do clock() end; spread(); for _ = 1, 12 do clock() end; local n = dark(); for _, q in sws do if n == 0 then set(b, q.Plate.Position + Vector3.new(0.5, 0, 0.5) + (state:GetAttribute("Stage") - q.Plate.Position).Unit * Vector3.new(5, 0, 5)); for _ = 1, 9 do clock() end; n = dark() end end; ok(n > 0, "light: hiders in the light have a shadow")
		for _, l in house.Lamps:GetChildren() do local q = l:FindFirstChild("Light"); if q then q.Enabled = false end end for _ = 1, 20 do clock() end; ok(dark() == 0, "light: without light there is no shadow"); for _, l in house.Lamps:GetChildren() do local q = l:FindFirstChild("Light"); if q then q.Enabled = true end end
	end
	-- a job: seen while working, what is done stays
	do
		local l; for _, q in workspace.House.Levers:GetChildren() do if q:GetAttribute("Job") ~= "fuse" and not q:GetAttribute("Done") then l = q end end
		if l and state:GetAttribute("Phase") == "hunt" then
			local ask = l.Plate.Pull; local len = ask.HoldDuration; for _ = 1, 150 do clock() end; set(b, l.Plate.Position + Vector3.new(1, 0, 1)); ask.PromptButtonHoldBegan:fire(b); ok(b:GetAttribute("Work") == l:GetAttribute("Job"), "job: everybody can see who works"); for _ = 1, 10 do clock() end
			ask.PromptButtonHoldEnded:fire(b); ok(b:GetAttribute("Work") == nil, "job: unseen again"); ok(ask.HoldDuration < len - 0.8 and ask.HoldDuration > 0, "job: what is done stays")
			ask.PromptButtonHoldBegan:fire(r); ok(r:GetAttribute("Work") == nil, "job: not for robots")
		end
	end
	-- the shop: nothing without paying
	do
		net.Wear.OnServerEvent:fire(b, "Crown"); ok(b:GetAttribute("Wear_Hat") == nil, "shop: not without owning it"); net.Wear.OnServerEvent:fire(b, 5); net.Wear.OnServerEvent:fire(b, nil)
		b:SetAttribute("Own_Crown", true); net.Wear.OnServerEvent:fire(b, "Crown"); ok(b:GetAttribute("Wear_Hat") == "Crown", "shop: puts on what is owned"); net.Wear.OnServerEvent:fire(b, "Crown"); ok(b:GetAttribute("Wear_Hat") == "", "shop: and takes it off")
	end
	-- running into each other
	for _ = 1, 80 do clock() end; spread(); set(b, at, X * 15); set(c, at + Vector3.new(2.5, 0, 0), X * -15); tick(0.06); ok(b:GetAttribute("Fall") and c:GetAttribute("Fall"), "bump: two fast hiders both fall")
	for _ = 1, 45 do clock() end; spread(); set(b, at, X * 8); set(c, at + Vector3.new(2.5, 0, 0), X * -8); tick(0.06); ok(not b:GetAttribute("Fall") and not c:GetAttribute("Fall"), "bump: slow ones do not fall")
	for _ = 1, 5 do clock() end; spread(); set(b, at, X * 26); set(r, at + Vector3.new(2.5, 0, 0)); tick(0.06); ok(b:GetAttribute("Fall") and not r:GetAttribute("Fall"), "bump: a hider falls, a robot only wobbles")
	-- out of the world
	for _ = 1, 30 do clock() end; b.Character:Destroy(); for _ = 1, 4 do clock() end; ok(b:GetAttribute("Down") or b:GetAttribute("Side") == "Hunter", "whoever falls out of the world is caught")
	r.Character:Destroy(); for _ = 1, 4 do clock() end; ok(r:GetAttribute("Down"), "a robot that falls out of the world is out")
end
to("over", 4500); to("lobby", 400)
-- two players, one leaves while the light picks: the other one waits, then a new lobby
while #PLAYERS > 2 do leave() end while #PLAYERS < 2 do join(50) end
for i = 1, 400 do clock(); if state:GetAttribute("Phase") == "pick" and #PLAYERS == 2 then leave() end if state:GetAttribute("Phase") == "wait" then break end end
ok(state:GetAttribute("Phase") == "wait", "alone: waits"); clock(); clock(); ok(cam.CameraType == Enum.CameraType.Custom and has(PLAYERS[1]) and not PLAYERS[1].Character.PrimaryPart.Anchored, "alone: own camera, may walk")
join(51); for i = 1, 40 do clock() end ok(state:GetAttribute("Phase") == "lobby" and has(PLAYERS[2]), "then a new lobby")
do local l = {}; for k, n in did do l[#l + 1] = `  {k} ({n})` end table.sort(l); out[#out + 1] = "proven:\n" .. table.concat(l, "\n") end
local l = {}; for k in seen do l[#l + 1] = k end table.sort(l); out[#out + 1] = "seen: " .. table.concat(l, "  ") .. "  levers pulled " .. pressed
local s = {}; for k, v in PLAYED do s[#s + 1] = k:match("[^/]+$") .. " " .. v end out[#out + 1] = "sounds: " .. table.concat(s, ", ")
return table.concat(out, "\n"), table.concat(ERRORS, "\n---\n", 1, math.min(6, #ERRORS)), #ERRORS

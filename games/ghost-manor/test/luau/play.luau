-- Made-up players play whole rounds on the real scripts. ROUNDS = {how many players, ...}
local S = game:GetService("Players")
local function join(i) local p = make("Player", "P" .. i); D(p).p.DisplayName, D(p).p.UserId = "Player " .. i, i; make("PlayerGui").Parent = p; p.Parent = S; PLAYERS[#PLAYERS + 1] = p; return p end
local function leave(who) local p = table.remove(PLAYERS, who and table.find(PLAYERS, who)); S.PlayerRemoving:fire(p); if p.Character then p.Character:Destroy() end p:Destroy() end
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
local LONG, high, waved, last, phaseAt = { lobby = 6, pick = 4.4, change = 5.6, over = 14 }, {}, {}, "", 0
local function watch()
	local phase, me = state:GetAttribute("Phase"), S.LocalPlayer
	local t, mid, front = (LONG[phase] or 0) - (state:GetAttribute("Ends") - NOW), state:GetAttribute("Stage"), state:GetAttribute("Front")
	if phase ~= last then last, phaseAt = phase, NOW end
	if NOW - phaseAt < 0.35 then return end -- bodies are loading, the picture is one step behind
	if phase == "lobby" and t > 1 and t < LONG.lobby then
		for _, p in PLAYERS do local c = has(p) and p.Character; if c then
			local green, clear = true, 0; for _, b in skin(c) do green = green and b.Color == GREEN; clear = math.max(clear, b.Transparency) end
			ok(green and p:GetAttribute("Side") == "Hider", "lobby: everybody is green"); ok(clear == 0, "lobby: everybody can be seen"); ok(not c.PrimaryPart.Anchored, "lobby: everybody may walk")
			if t > 1.6 then ok(not c:FindFirstChildOfClass("Accessory") and not c:FindFirstChildOfClass("Shirt"), "lobby: no clothes") end local eyes = 0; for _, b in c:GetChildren() do local w = b:FindFirstChildOfClass("Weld"); if w and w.Part0 == c.Head then eyes += 1 end end ok(c.Head:FindFirstChildOfClass("Decal") or eyes == 2, "lobby: a face")
		end end
		ok(cam.CameraType == Enum.CameraType.Custom and cam.CameraSubject == me.Character:FindFirstChildOfClass("Humanoid"), "lobby: own camera"); ok(game:GetService("GuiService").TouchControlsEnabled ~= false, "lobby: buttons for phones are there")
		ok(me.CameraMode == Enum.CameraMode.Classic, "lobby: seen from behind"); ok(hunters() == 0, "lobby: nobody is a hunter yet")
	elseif phase == "pick" then
		for _, p in PLAYERS do if has(p) then ok(p.Character.PrimaryPart.Anchored, "pick: all are held") end end
		ok(cam.CameraType == Enum.CameraType.Scriptable, "pick: camera of the show"); local n = 0; for _, d in workspace.ShowThings:GetDescendants() do if d.ClassName == "Beam" then n += 1 end end
		if t > 0.6 then ok(n >= 1, "pick: the light is on") end
		if t > 3.5 then local want = 0; for _, p in PLAYERS do if p:GetAttribute("Pick") then want += 1; ok(words():find(if p == me then "You" else p.DisplayName, 1, true), "pick: the name is told"); local near = false; for _, d in workspace.ShowThings:GetChildren() do if d.Name == "Part" and d.Shape == Enum.PartType.Cylinder and (d.Position - p.Character.PrimaryPart.Position).Magnitude < 3.2 then near = true end end ok(near, "pick: the light stops on the chosen one") end end ok(want == n, "pick: one light for each") end
	elseif phase == "change" then
		local pieces = 0; for _, d in workspace.ShowThings:GetChildren() do if d.Material == Enum.Material.Metal then pieces += 1 end end
		for _, p in PLAYERS do local c = has(p) and p.Character; if c then local y = c.Head.Position.Y - mid.Y
			if p:GetAttribute("Pick") then
				local kind = ({ [0] = "6 parts", "15 parts", "15 parts, new joints" })[p.UserId % 3]
				if t > 1.6 and t < 3 then ok(y > 6.4, "change: floats, " .. kind); ok((hand(c, "Right") - hand(c, "Left")).Magnitude > 4, "change: arms spread, " .. kind); ok(pieces >= 6, "change: robot parts fly") end
				if t > 3.95 and t < 4.2 then ok(y < 4.1 and y > 2, "change: on one knee, " .. kind); local low = 9; for _, b in skin(c) do low = math.min(low, b.Position.Y - mid.Y) end ok(low > -0.45, "change: no leg in the floor, " .. kind) end
				if t > 3.6 then ok(p:GetAttribute("Side") == "Hunter" and skin(c)[1].Material == Enum.Material.Metal, "change: is a robot"); ok(pieces == 0, "change: loose parts are gone") end
				if t > 4.9 then ok(c:FindFirstChild("Gun") ~= nil, "change: has the gun"); ok(y > 4 and y < 5.2, "change: stands, " .. kind); ok((hand(c, "Right") - c.Head.Position):Dot(c.PrimaryPart.CFrame.LookVector) > 0.8, "change: holds the gun in front, " .. kind) end
			elseif t < 3.9 and p:GetAttribute("Side") == "Hider" then ok(skin(c)[1].Transparency == 0, "change: the others are green until then")
			elseif t > 4.6 and t < 4.8 and p:GetAttribute("Side") == "Hider" then local v = skin(c)[1].Transparency; ok(v > 0.15 and v < 0.8, "change: the others fade slowly") end
		end end
	elseif phase == "hide" then
		local h, all = hunters(); ok(h == math.max(1, math.floor(all / 4 + 0.5)), "hide: the right number of hunters"); ok(cam.CameraType == Enum.CameraType.Custom, "hide: camera is given back"); ok(game:GetService("GuiService").TouchControlsEnabled, "hide: buttons are given back")
		local mine = me:GetAttribute("Side")
		for _, p in PLAYERS do if has(p) then ok(p.Character.PrimaryPart.Anchored == (p:GetAttribute("Side") == "Hunter"), "hide: hiders run, robots wait")
			local v = skin(p.Character)[1].Transparency
			if p:GetAttribute("Side") == "Hider" then
				if mine == "Hider" then ok(math.abs(v - 0.65) < 0.01, "hide: hiders see each other a little")
				else local far = (p.Character.PrimaryPart.Position - cam.CFrame.Position).Magnitude; ok(math.abs(v - (0.9 + 0.1 * math.min(1, far / 40))) < 0.03, "hide: for a hunter near ones show a little, far ones not") end
			else ok(v == 0, "hide: robots can be seen") end end end
		ok((words():find("Robot is starting", 1, true) ~= nil) == (mine == "Hunter"), "hide: only the robot sees the bar")
		if mine == "Hunter" then ok(me.CameraMode == Enum.CameraMode.LockFirstPerson and me:GetAttribute("Guns") == "shotgun,revolver", "hide: the robot looks through the own eyes") end
	elseif phase == "over" and t > 4.6 and t < 13.8 then
		local w = state:GetAttribute("Winner"); ok(state:GetAttribute("OnStage"), "end: the stage"); ok(cam.CameraType == Enum.CameraType.Scriptable, "end: camera of the show")
		ok(words():find(if w == "Hider" then "Hiders win!" else "Robots win!", 1, true), "end: big title, " .. w); ok(words():find(state:GetAttribute("Why"), 1, true), "end: the reason")
		for _, p in PLAYERS do ok(has(p), "end: everybody has a body"); if has(p) then local c, at = p.Character, (p.Character.PrimaryPart.Position - mid); local wins = p:GetAttribute("Side") == w
			ok(c.PrimaryPart.Anchored and (at.Z * front > 0) == wins, "end: winners in front, others behind"); ok(skin(c)[1].Transparency == 0, "end: all can be seen"); ok(not c:FindFirstChild("Gun"), "end: no guns")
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
				for _, p in PLAYERS do local was = state:GetAttribute("Pulled"); if math.random() < 0.3 and p.Character and not p:GetAttribute("Down") then ask.Triggered:fire(p); if state:GetAttribute("Pulled") > was then assert(p:GetAttribute("Side") == "Hider", "a hunter pulled a lever"); pressed += 1; break end end end break end end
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
		if i == 100 then for k = 1, 3 do local b = state:GetAttribute("Best" .. k); if b ~= "" then out[#out] ..= "  *" .. b:gsub("\n", " ") end end end until state:GetAttribute("Phase") ~= "over" or i > 300
	if state:GetAttribute("Winner") == "Hider" then for _, y in high do ok(y > 4.7, "end: hiders hop") end end
end
-- two players, one leaves while the light picks: the other one waits, then a new lobby
while #PLAYERS > 2 do leave() end while #PLAYERS < 2 do join(50) end
for i = 1, 400 do clock(); if state:GetAttribute("Phase") == "pick" and #PLAYERS == 2 then leave() end if state:GetAttribute("Phase") == "wait" then break end end
ok(state:GetAttribute("Phase") == "wait", "alone: waits"); clock(); clock(); ok(cam.CameraType == Enum.CameraType.Custom, "alone: own camera")
join(51); for i = 1, 40 do clock() end ok(state:GetAttribute("Phase") == "lobby" and has(PLAYERS[2]), "then a new lobby")
do local l = {}; for k, n in did do l[#l + 1] = `  {k} ({n})` end table.sort(l); out[#out + 1] = "proven:\n" .. table.concat(l, "\n") end
local l = {}; for k in seen do l[#l + 1] = k end table.sort(l); out[#out + 1] = "seen: " .. table.concat(l, "  ") .. "  levers pulled " .. pressed
local s = {}; for k, v in PLAYED do s[#s + 1] = k:match("[^/]+$") .. " " .. v end out[#out + 1] = "sounds: " .. table.concat(s, ", ")
return table.concat(out, "\n"), table.concat(ERRORS, "\n---\n", 1, math.min(6, #ERRORS)), #ERRORS

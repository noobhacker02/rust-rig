-- Made-up players play whole rounds on the real scripts. ROUNDS = {how many players, ...}
local S = game:GetService("Players")
local function join(i) local p = make("Player", "P" .. i); D(p).p.DisplayName, D(p).p.UserId = "Player " .. i, i; make("PlayerGui").Parent = p; p.Parent = S; PLAYERS[#PLAYERS + 1] = p; return p end
local function leave() local p = table.remove(PLAYERS); S.PlayerRemoving:fire(p); if p.Character then p.Character:Destroy() end p:Destroy() end
local state, out, run = nil, {}, game:GetService("RunService")
D(S).p.LocalPlayer = join(1)
task.spawn(GAME, game:GetService("ServerScriptService").Game)
state = game:GetService("ReplicatedStorage").State
task.spawn(CLIENT, nil)
local pressed, seen = 0, {}
local function clock() -- a sixtieth of a second... ten of them at once
	tick(0.1); run.Heartbeat:fire(0.1); run.RenderStepped:fire(0.1)
end
for _, n in ROUNDS do
	while #PLAYERS < n do join(#PLAYERS + 1) end while #PLAYERS > n do leave() end
	local i, gave = 0, ""
	repeat clock(); i += 1 until state:GetAttribute("Phase") == "hide" or i > 400
	local house, r = state:GetAttribute("House"), { n = n, shots = 0, turned = 0 }
	local skill = math.random() * 0.12
	i = 0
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
				elseif math.random() < skill then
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
		if n > 4 and i == 300 then leave() end
	end
	local guns = 0; for _, d in workspace:GetDescendants() do guns += 1 end
	out[#out + 1] = `{n} players  {state:GetAttribute("Mode")}  {house}  {state:GetAttribute("Winner")} win after {i // 10} s: {state:GetAttribute("Why")}  levers {state:GetAttribute("Pulled")}  shots {r.shots}  things {guns}`
	if i >= 5000 then ERRORS[#ERRORS + 1] = "the round never ends" end
	for _ = 1, 30 do clock() end
end
local l = {}; for k in seen do l[#l + 1] = k end table.sort(l); out[#out + 1] = "seen: " .. table.concat(l, "  ") .. "  levers pulled " .. pressed
local s = {}; for k, v in PLAYED do s[#s + 1] = k:match("[^/]+$") .. " " .. v end out[#out + 1] = "sounds: " .. table.concat(s, ", ")
return table.concat(out, "\n"), table.concat(ERRORS, "\n---\n", 1, math.min(6, #ERRORS)), #ERRORS

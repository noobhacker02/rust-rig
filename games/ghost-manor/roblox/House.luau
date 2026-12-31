--!strict
-- One house: welds each thing together and lets it go, hangs the doors, listens for things that fall and break.
local House = {}
House.onBump = nil :: ((Vector3) -> ())? -- the game counts who bumps into things
-- kinds of noise. These are the few sounds that every Roblox still brings along, only until our own recordings are uploaded (see README): then put their ids here
local SOUND = {
	wood = "rbxasset://sounds/action_jump_land.mp3",
	metal = "rbxasset://sounds/volume_slider.ogg",
	pan = "rbxasset://sounds/volume_slider.ogg",
	glass = "rbxasset://sounds/volume_slider.ogg",
	soft = "rbxasset://sounds/action_jump_land.mp3",
	fall = "rbxasset://sounds/ouch.ogg",
	crash = "rbxasset://sounds/impact_water.mp3",
}

function House.noise(at: Vector3, kind: string, loud: number)
	local spot = Instance.new("Attachment")
	spot.WorldPosition = at
	spot.Parent = workspace.Terrain
	local s = Instance.new("Sound")
	s.SoundId = SOUND[kind] or SOUND.wood
	s.Volume = math.clamp(loud, 0.05, 1.5)
	s.PlaybackSpeed = 0.85 + math.random() * 0.3
	s.RollOffMode = Enum.RollOffMode.InverseTapered
	s.RollOffMaxDistance = 30 + 60 * loud
	s.Parent = spot
	s:Play()
	task.delay(3, spot.Destroy, spot)
end

local function biggest(model: Instance): BasePart?
	local best: BasePart? = nil
	local size = 0
	for _, p in model:GetChildren() do
		if p:IsA("BasePart") then
			local v = p.Size.X * p.Size.Y * p.Size.Z
			if v > size then
				best, size = p, v
			end
		end
	end
	return best
end

local function weld(model: Model, heavy: number): BasePart?
	local main = biggest(model)
	if not main then
		return nil
	end
	model.PrimaryPart = main
	for _, p in model:GetChildren() do
		if p:IsA("BasePart") then
			p.CustomPhysicalProperties = PhysicalProperties.new(0.6 * heavy, 0.5, 0.25)
			if p ~= main then
				local w = Instance.new("WeldConstraint")
				w.Part0, w.Part1 = main, p
				w.Parent = p
			end
		end
	end
	return main
end

local function free(model: Model)
	for _, p in model:GetChildren() do
		if p:IsA("BasePart") then
			p.Anchored = false
		end
	end
end

local function text(m: Instance, name: string): string
	local v = m:FindFirstChild(name)
	return if v and v:IsA("StringValue") then v.Value else ""
end

local function number(m: Instance, name: string, other: number): number
	local v = m:FindFirstChild(name)
	return if v and v:IsA("NumberValue") then v.Value else other
end

-- a vase that falls or is shot: nine pieces, gone after a while
function House.smash(m: Model)
	local main = m.PrimaryPart
	if not main or m:GetAttribute("Gone") then
		return
	end
	m:SetAttribute("Gone", true)
	House.noise(main.Position, "crash", 1.2)
	for i = 1, 9 do
		local p = Instance.new("Part")
		p.Size = Vector3.new(0.5, 0.2, 0.5) * (0.6 + math.random() * 0.7)
		p.Color, p.Material = main.Color, Enum.Material.SmoothPlastic
		p.CFrame = main.CFrame * CFrame.new(math.cos(i * 0.7) * 0.4, (i % 3) * 0.4, math.sin(i * 0.7) * 0.4)
		p.AssemblyLinearVelocity = main.AssemblyLinearVelocity * 0.5 + Vector3.new(math.cos(i * 0.7) * 9, 8 + math.random() * 12, math.sin(i * 0.7) * 9)
		p.Parent = m.Parent
		task.delay(12 + math.random() * 4, p.Destroy, p)
	end
	m:Destroy()
end

-- a thing that stops suddenly makes a noise. That is what gives hiders away
local function listen(m: Model, main: BasePart)
	local kind, loud, breaks = text(m, "Sound"), number(m, "Loud", 1), number(m, "Breaks", 0) > 0
	local last, quiet, born = Vector3.zero, 0, os.clock()
	return function()
		local v = main.AssemblyLinearVelocity
		local hit = (v - last).Magnitude
		last = v
		if hit < 9 or os.clock() < quiet or os.clock() - born < 2 then
			return
		end
		quiet = os.clock() + 0.25
		if House.onBump then
			House.onBump(main.Position)
		end
		if breaks and hit > 34 then
			House.smash(m)
		else
			House.noise(main.Position, kind, (0.25 + math.min(1, hit / 45) * 0.75) * loud)
		end
	end
end

-- makes a house that was just put into the world ready to play. Gives back a function that stops it again
function House.open(root: Instance): () -> ()
	local ears: { [Model]: () -> () } = {}
	for _, m in (root :: any).Props:GetChildren() do
		if m:IsA("Model") then
			local h = m:FindFirstChild("Heavy")
			if weld(m, if h and h:IsA("NumberValue") then h.Value else 1) then
				free(m)
				ears[m] = listen(m, m.PrimaryPart :: BasePart)
			end
		end
	end

	for _, m in (root :: any).Doors:GetChildren() do
		if m:IsA("Model") then
			local main = weld(m, 1)
			if main then
				-- the leaf is 6.6 long, the hinge sits at its start
				local post = Instance.new("Part")
				post.Name, post.Anchored, post.CanCollide, post.Transparency = "Hinge", true, false, 1
				post.Size = Vector3.new(0.2, 0.2, 0.2)
				post.CFrame = main.CFrame * CFrame.new(-3.3, 0, 0)
				post.Parent = m
				local a, b = Instance.new("Attachment"), Instance.new("Attachment")
				a.CFrame = CFrame.Angles(0, 0, math.rad(90)) -- a hinge turns round the x axis of its attachments
				b.CFrame = CFrame.new(-3.3, 0, 0) * CFrame.Angles(0, 0, math.rad(90))
				a.Parent, b.Parent = post, main
				local h = Instance.new("HingeConstraint")
				h.Attachment0, h.Attachment1 = a, b
				h.LimitsEnabled, h.LowerAngle, h.UpperAngle = true, -95, 95
				h.ActuatorType = Enum.ActuatorType.Servo
				h.TargetAngle, h.AngularSpeed, h.ServoMaxTorque = 0, 2, 4000
				h.Parent = m
				free(m)
			end
		end
	end
	local beat = game:GetService("RunService").Heartbeat:Connect(function()
		for m, f in ears do
			if m.Parent then
				f()
			else
				ears[m] = nil
			end
		end
	end)
	return function()
		beat:Disconnect()
	end
end

return House

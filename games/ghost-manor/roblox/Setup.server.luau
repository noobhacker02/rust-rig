--!strict
-- Welds each thing together and lets it go, hangs the doors. Runs once when the place starts.
local root = workspace:WaitForChild("GhostManor")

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
			p.CustomPhysicalProperties = PhysicalProperties.new(0.6 * heavy, 0.6, 0.12)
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

for _, m in root.Props:GetChildren() do
	if m:IsA("Model") then
		local h = m:FindFirstChild("Heavy")
		if weld(m, if h and h:IsA("NumberValue") then h.Value else 1) then
			free(m)
		end
	end
end

for _, m in root.Doors:GetChildren() do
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
print("Ghost Manor: house is ready")

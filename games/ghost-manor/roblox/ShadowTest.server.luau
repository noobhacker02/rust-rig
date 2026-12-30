--!strict
-- The first question for Studio: does somebody invisible still throw a shadow?
-- Three figures stand in the lounge in front of the fire. Look at the wall behind them.
--   1 left:   normal
--   2 middle: Transparency 1
--   3 right:  Transparency 0.95
-- Delete this script when the answer is written into roblox/README.md.
local function figure(x: number, clear: number, label: string)
	local m = Instance.new("Model")
	m.Name = "ShadowTest " .. label
	for _, s in { { 0, 4.2, 0, 1.2, 1.2, 1.2 }, { 0, 2.8, 0, 2, 1.8, 1 }, { -0.5, 1, 0, 0.8, 1.9, 0.9 }, { 0.5, 1, 0, 0.8, 1.9, 0.9 } } do
		local p = Instance.new("Part")
		p.Anchored, p.CastShadow, p.Transparency = true, true, clear
		p.Size = Vector3.new(s[6], s[5], s[4])
		p.Position = Vector3.new(46, s[2], x + s[1])
		p.Color = Color3.fromRGB(60, 200, 90)
		p.Parent = m
	end
	m.Parent = workspace
end
figure(16, 0, "normal")
figure(20, 1, "invisible")
figure(24, 0.95, "nearly invisible")

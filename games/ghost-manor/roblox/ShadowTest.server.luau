--!strict
-- The first question for Studio: does somebody invisible still throw a shadow?
-- Open ShadowTest.rbxlx, press Play. Three figures stand before a lamp. Look at the wall behind them.
--   1 left:   normal
--   2 middle: Transparency 1
--   3 right:  Transparency 0.95
-- The answer goes into HIDDEN at the top of Player.client.luau.
local function figure(x: number, clear: number, label: string)
	local m = Instance.new("Model")
	m.Name = "ShadowTest " .. label
	for _, s in { { 0, 4.2, 0, 1.2, 1.2, 1.2 }, { 0, 2.8, 0, 2, 1.8, 1 }, { -0.5, 1, 0, 0.8, 1.9, 0.9 }, { 0.5, 1, 0, 0.8, 1.9, 0.9 } } do
		local p = Instance.new("Part")
		p.Anchored, p.CastShadow, p.Transparency = true, true, clear
		p.Size = Vector3.new(s[4], s[5], s[6])
		p.Position = Vector3.new(x + s[1], s[2], 4)
		p.Color = Color3.fromRGB(60, 200, 90)
		p.Parent = m
	end
	m.Parent = workspace
end
figure(-8, 0, "normal")
figure(0, 1, "invisible")
figure(8, 0.95, "nearly invisible")

--!strict
-- What can be bought: only looks, never an advantage. Robots see nothing of a hider, whatever they wear.
-- HOW TO SWITCH AN ITEM ON: make a Game Pass in the Creator Dashboard (your game > Monetization > Passes), set its price there,
-- and write its number behind `id`. While `id` is 0 the item says "Soon". In Studio everything with 0 can be tried on for free.
export type Item = { key: string, name: string, slot: string, id: number, color: Color3? }
local function rgb(r: number, g: number, b: number): Color3
	return Color3.fromRGB(r, g, b)
end
local Items: { Item } = {
	{ key = "Crown", name = "Golden crown", slot = "Hat", id = 0 },
	{ key = "TopHat", name = "Butler's top hat", slot = "Hat", id = 0 },
	{ key = "Wizard", name = "Wizard hat", slot = "Hat", id = 0 },
	{ key = "Party", name = "Party hat", slot = "Hat", id = 0 },
	{ key = "Pink", name = "Pink ghost", slot = "Skin", id = 0, color = rgb(255, 96, 180) },
	{ key = "Ice", name = "Ice ghost", slot = "Skin", id = 0, color = rgb(90, 200, 255) },
	{ key = "GoldBot", name = "Golden robot", slot = "Robot", id = 0, color = rgb(255, 196, 40) },
	{ key = "NightBot", name = "Midnight robot", slot = "Robot", id = 0, color = rgb(38, 34, 70) },
	{ key = "GoldGun", name = "Golden guns", slot = "Gun", id = 0, color = rgb(255, 200, 60) },
	{ key = "RedGun", name = "Candy red guns", slot = "Gun", id = 0, color = rgb(214, 30, 52) },
}
local Shop = { Items = Items, Slots = { "Hat", "Skin", "Robot", "Gun" } }
function Shop.find(key: any): Item?
	for _, i in Items do
		if i.key == key then
			return i
		end
	end
	return nil
end
-- hats out of simple parts: { size, place over the middle of the head, colour, shape }
local GOLD, C = rgb(255, 200, 60), Enum.PartType.Cylinder
local up = CFrame.Angles(0, 0, math.rad(90)) -- a cylinder of Roblox lies on its side
Shop.Hats = {
	Crown = { { Vector3.new(0.35, 1.15, 1.15), CFrame.new(0, 0.7, 0) * up, GOLD, C }, { Vector3.new(0.2, 0.4, 0.2), CFrame.new(0.45, 1, 0), GOLD }, { Vector3.new(0.2, 0.4, 0.2), CFrame.new(-0.45, 1, 0), GOLD }, { Vector3.new(0.2, 0.4, 0.2), CFrame.new(0, 1, 0.45), GOLD }, { Vector3.new(0.2, 0.5, 0.2), CFrame.new(0, 1.05, -0.45), GOLD }, { Vector3.new(0.2, 0.2, 0.2), CFrame.new(0, 0.75, -0.6), rgb(220, 30, 60), Enum.PartType.Ball } },
	TopHat = { { Vector3.new(0.1, 1.7, 1.7), CFrame.new(0, 0.58, 0) * up, rgb(24, 24, 28), C }, { Vector3.new(0.9, 1.1, 1.1), CFrame.new(0, 1.05, 0) * up, rgb(24, 24, 28), C }, { Vector3.new(0.2, 1.14, 1.14), CFrame.new(0, 0.75, 0) * up, rgb(170, 24, 36), C } },
	Wizard = { { Vector3.new(0.1, 1.8, 1.8), CFrame.new(0, 0.58, 0) * up, rgb(75, 45, 134), C }, { Vector3.new(0.5, 1.05, 1.05), CFrame.new(0, 0.85, 0) * up, rgb(75, 45, 134), C }, { Vector3.new(0.5, 0.7, 0.7), CFrame.new(0, 1.3, 0.04) * up, rgb(75, 45, 134), C }, { Vector3.new(0.5, 0.36, 0.36), CFrame.new(0, 1.75, 0.1) * up, rgb(75, 45, 134), C }, { Vector3.new(0.16, 1.1, 1.1), CFrame.new(0, 0.7, 0) * up, GOLD, C } },
	Party = { { Vector3.new(0.4, 0.9, 0.9), CFrame.new(0, 0.75, 0) * up, rgb(255, 80, 140), C }, { Vector3.new(0.4, 0.6, 0.6), CFrame.new(0, 1.1, 0) * up, rgb(60, 200, 255), C }, { Vector3.new(0.4, 0.3, 0.3), CFrame.new(0, 1.45, 0) * up, rgb(255, 210, 60), C }, { Vector3.new(0.3, 0.3, 0.3), CFrame.new(0, 1.75, 0), rgb(255, 255, 255), Enum.PartType.Ball } },
} :: { [string]: { { any } } }
return Shop

# Made by tools/js2gd.js from src/sim.js, src/ways.js and src/arts.js. Do not edit: change those files and run it again.
extends "res://game/js.gd"

var o = null
var df = null
var warn = null
var ventT = null
var stormT = null
var storm = null
var souls = null
var webs = null
var shrines = null
var held = null
var planT = null
var n = null
var structs = null
var kegs = null
var t = null
var lvA = null
var units = null
var projs = null
var zones = null
var timers = null
var ev = null
var id = null
var s = null
var over = null
var kills = null
var wardT = null
var walls = null
var waveT = null
var waveN = null
var surged = null
var peaches = null
var boss = null
var rivers = null
var player = null
var snags = null
var snagLog = null
var bossAt = null

var NAV = null
var TUNE = null
var BOONS = null
var TROPHIES = null
var HEROES = null
var HERO_IDS = null
var METER = null
var METERD = null
var ALTS = null
var CHARMS = null
var SETS = null
var STREAKS = null
var MULTI = null

func rnd() -> float: # the same dice as src/sim.js
	s = (int(s) * 1664525 + 1013904223) & 0xffffffff
	return s / 4294967296.0

func tables():
	NAV = {"x": 0.0, "z": 0.0}
	TUNE = {"waveEvery": 15.0, "towerHp": [1750.0, 2100.0], "coreHp": 2900.0, "surgeAt": 150.0, "decreeAt": 300.0, "structMul": _f14, "levelXp": (func(l = null): return (55.0 + (24.0 * l))), "maxLevel": 15.0, "diff": [{"think": 0.65, "err": 0.45, "dmg": 0.7, "hp": 0.86, "dodge": 0.05, "cast": 0.34, "toYou": 0.76, "focus": 6.0, "ally": 0.88, "wall": [0.34, 0.13], "wallT": 205.0, "team": {"think": 0.5, "err": 0.37, "dmg": 0.78, "hp": 0.92, "dodge": 0.1, "cast": 0.45, "toYou": 0.79, "focus": 4.0}}, {"think": 0.46, "err": 0.28, "dmg": 0.862, "hp": 0.975, "dodge": 0.16, "cast": 0.5, "toYou": 0.888, "focus": 3.0, "ally": 0.92, "wall": [0.62, 0.36], "team": {"think": 0.36, "cast": 0.6, "dmg": 0.87, "hp": 0.985, "toYou": 0.89, "ally": 0.89, "wall": [0.62, 0.48]}}, {"think": 0.3, "err": 0.18, "dmg": 0.915, "hp": 0.99, "dodge": 0.32, "cast": 0.7, "toYou": 0.92, "focus": 1.0, "ally": 0.92, "wall": [0.9, 0.8], "team": {"dmg": 0.935, "hp": 1.02, "toYou": 0.915, "ally": 0.905}}], "duel": {"wukong": 0.86, "tang": 0.73, "sha": 1.1, "bajie": 1.05, "dragon": 0.98, "fan": 1.23, "bull": 1.04, "bone": 0.88}, "allySkill": {"think": 0.28, "err": 0.15, "dodge": 0.4, "cast": 0.8}, "aid": {"tire": 0.65, "full": 0.3, "calm": 0.03, "late": 0.5, "guard": 0.25, "guardAt": 0.5, "guardR": 5.5, "weak": 0.25, "wilt": 0.5}, "lateFall": 0.07, "ult": {"idle": 0.5, "ab": 1.2, "rest": 0.35, "per": {"wukong": 127.0, "tang": 125.0, "sha": 130.0, "bajie": 91.0, "dragon": 135.0, "fan": 100.0, "bull": 100.0, "bone": 105.0}}, "rot": {"max": 5.0, "t": 3.5, "dps": 9.0, "leap": 5.0, "to": 3.0}, "ride": {"after": 3.0, "speed": 0.9}, "shrine": {"open": 20.0, "time": 3.5, "dmg": 0.1}, "boss": {"wake": 75.0, "hp": 5600.0, "duel": 0.5, "dmg": 62.0, "dmgT": 0.32, "spd": 3.6, "siege": 5.2, "tamed": 0.75, "life": 60.0}}
	BOONS = [{"id": "hp", "n": "Peach of Longevity", "d": "+20% health", "f": _f16}, {"id": "pow", "n": "Golden Fillet", "d": "+18% ability power", "f": _f17}, {"id": "atk", "n": "Black Iron of the East Sea", "d": "+20% attack damage", "f": _f18}, {"id": "spd", "n": "Cloud-Treading Boots", "d": "+12% movement", "f": _f19}, {"id": "cd", "n": "Heart Sutra", "d": "Abilities recharge 20% faster", "f": _f20}, {"id": "ls", "n": "Vermilion Talisman", "d": "Heal for 12% of damage dealt", "f": _f21}, {"id": "burn", "n": "Sacred Ember", "d": "Attacks set foes alight", "f": _f22}, {"id": "dr", "n": "Tortoise Shell", "d": "Take 12% less damage", "f": _f23}, {"id": "as", "n": "Tiger-Skin Wraps", "d": "+22% attack speed", "f": _f24}, {"id": "siege", "n": "Heaven-Breaking Drum", "d": "+35% damage to guardians", "f": _f25}]
	TROPHIES = {"flame": {"slot": "head", "n": "Samadhi Flame", "d": "Abilities hit 6% harder", "f": _f26}, "bamboo": {"slot": "head", "n": "Tiger Hood", "d": "Attacks hit 5% harder", "f": _f27}, "snow": {"slot": "head", "n": "Rhino Horn Helm", "d": "7% more health", "f": _f28}, "market": {"slot": "head", "n": "Lion Dance Mask", "d": "Abilities recharge 6% faster", "f": _f29}, "hell": {"slot": "head", "n": "Underworld Horns", "d": "Heal for 4% of the damage you deal", "f": _f30}, "terrace": {"slot": "back", "n": "Crane Wings", "d": "Move 5% faster", "f": _f31}, "palace": {"slot": "back", "n": "Dragon Turtle Shell", "d": "Take 5% less damage", "f": _f32}, "court": {"slot": "back", "n": "Celestial Ribbon", "d": "Dodge is ready one second sooner", "f": _f33}, "desert": {"slot": "back", "n": "Scorpion Tail", "d": "Attacks poison the target", "f": _f34}, "webs": {"slot": "back", "n": "Spider Legs", "d": "Attack 5% faster", "f": _f35}}
	HEROES = {"wukong": {"name": "Sun Wukong", "zh": "孫悟空", "title": "The Monkey King", "role": "Fighter", "help": "You make space. Your staff shoves foes off your friends, and your clones draw the blows.", "res": "qi", "hp": 860.0, "hpL": 72.0, "atk": 54.0, "atkL": 5.4, "spd": 6.7, "as": 0.52, "range": 3.1, "arc": 1.15, "lunge": 1.4, "col": "#ffc53d", "dr": 0.1, "passive": ["Stone-Born", "Dropping below 30% health hardens you, granting a shield. Once every 35s."], "ab": [{"n": "Sea-Splitter", "d": "Tell the staff to grow. It shoots out the length of the lane and shoves whatever it meets.", "cd": 6.0, "cost": 22.0, "wind": 0.16, "dur": 0.5, "aim": "line", "range": 12.0, "width": 1.5, "ai": "dmg"}, {"n": "A Fistful of Kings", "d": "Pluck a tuft of hair and blow: three more Monkey Kings fight for 7 seconds.", "cd": 14.0, "cost": 30.0, "wind": 0.2, "dur": 0.45, "aim": "self", "range": 9.0, "ai": "summon"}, {"n": "Leap to World’s Edge", "d": "Somersault to a spot on your cloud and slam down, slowing foes.", "cd": 9.0, "cost": 22.0, "wind": 0.05, "dur": 0.7, "aim": "spot", "range": 10.0, "radius": 3.2, "ai": "gap", "hit": 1.0}, {"n": "The Pillar That Pinned the Sea", "d": "Grow into a giant for 7 seconds and bring down the staff that once held the ocean floor. It crushes the whole lane.", "cd": 46.0, "cost": 0.0, "wind": 0.3, "dur": 1.15, "aim": "line", "range": 22.0, "width": 4.6, "ai": "ultline"}]}, "tang": {"name": "Tang Sanzang", "zh": "唐三藏", "title": "The Golden Cicada", "role": "Healer", "sup": 1.0, "help": "Stay near your friends. Your aura heals them, and your bell heals everyone it passes.", "res": "spirit", "hp": 825.0, "hpL": 63.0, "atk": 36.0, "atkL": 3.9, "spd": 6.5, "as": 0.36, "range": 2.9, "arc": 1.2, "lunge": 4.2, "col": "#ffd873", "passive": ["Cicada’s Grace", "You and friends near you steadily regain health."], "ab": [{"n": "Sandals of Thunder", "d": "Dash straight through your enemies, striking each one. Very short recharge.", "cd": 2.6, "cost": 20.0, "wind": 0.0, "dur": 0.3, "aim": "dash", "range": 7.5, "width": 1.7, "ai": "gap"}, {"n": "The Palm No One Leaves", "d": "Drag in everyone around you, then Buddha’s golden hand comes down on them. It once held the Monkey King for five hundred years.", "cd": 5.0, "cost": 35.0, "wind": 0.1, "dur": 0.7, "aim": "self", "range": 6.5, "radius": 6.5, "ai": "pull"}, {"n": "Cold Mountain Bell", "d": "Strike a bell of golden light; its peal rolls forward as a wave. It hurts foes, heals friends and frees them from slows.", "cd": 4.0, "cost": 40.0, "wind": 0.22, "dur": 0.55, "aim": "line", "range": 11.0, "width": 3.2, "ai": "dmg", "aid": {"k": "heal", "r": 2.4}}, {"n": "Nine Tolls for the Wicked", "d": "A temple bell the size of a hall drops from the sky. Your shadows strike it eight times, and Buddha’s palm breaks it on the ninth. You cannot be harmed.", "cd": 44.0, "cost": 0.0, "wind": 0.2, "dur": 1.9, "aim": "spot", "range": 9.0, "radius": 6.0, "ai": "ultspot"}]}, "sha": {"name": "Sha Wujing", "zh": "沙悟淨", "title": "Friar of the Flowing Sands", "role": "Protector", "sup": 1.0, "help": "Stand between your friends and the foe. The harder you are hit, the more you can do, and your river decides where the fight happens.", "res": "tide", "hp": 800.0, "hpL": 62.0, "atk": 41.0, "atkL": 4.1, "spd": 6.2, "as": 0.64, "range": 3.7, "arc": 1.45, "lunge": 1.8, "col": "#3f9bff", "passive": ["General of the Broken Cup", "Blows on you and on friends near you raise your Tide. The higher it stands, the less you are hurt, up to 25%."], "ab": [{"n": "The Nine Who Came Before", "d": "Nine skulls leave your necklace to guard you and the friend who needs it most. Each one takes a blow for you and bites whoever struck it.", "cd": 12.0, "cost": 36.0, "wind": 0.05, "dur": 0.4, "aim": "self", "range": 9.0, "radius": 9.0, "ai": "ward", "aid": {"k": "shield", "r": 0.0}}, {"n": "Where No Feather Floats", "d": "Open a sinking pit. It slows whoever stands in it, then swallows them whole and spits them out.", "cd": 9.0, "cost": 36.0, "wind": 0.2, "dur": 0.5, "aim": "spot", "range": 9.0, "radius": 3.8, "ai": "zone"}, {"n": "Drowned Man’s Stride", "d": "Surge forward as a wave, knocking foes aside. Friends you pass get a water shield, and the river stays behind you: it slows foes, hurries friends and heals you.", "cd": 8.0, "cost": 28.0, "wind": 0.0, "dur": 0.4, "aim": "dash", "range": 8.0, "width": 2.0, "ai": "gap", "hit": 1.0, "aid": {"k": "shield", "r": 2.4}}, {"n": "The River With No Far Shore", "d": "Call the whole river. A towering wave, and the giant who lives in it, carry enemies away. The lane stays flooded.", "cd": 46.0, "cost": 0.0, "wind": 0.45, "dur": 0.9, "aim": "line", "range": 22.0, "width": 6.0, "ai": "ultline"}]}, "bajie": {"name": "Zhu Bajie", "zh": "豬八戒", "title": "Marshal of the Heavenly Canopy", "role": "Tank", "help": "Stand beside hurt friends and take part of every blow for them. Your buns feed them too.", "res": "qi", "hp": 950.0, "hpL": 84.0, "atk": 53.5, "atkL": 4.95, "spd": 6.0, "as": 0.68, "range": 3.2, "arc": 1.3, "lunge": 1.0, "col": "#ff8fa3", "dr": 0.1, "passive": ["Lard Armour", "Take 10% less damage and heal quickly out of a fight. When a friend beside you is badly hurt, you take a quarter of each blow for them."], "ab": [{"n": "Plough the Battlefield", "d": "Hook the ground with your rake, dragging foes in front towards you.", "cd": 7.0, "cost": 22.0, "wind": 0.22, "dur": 0.6, "aim": "cone", "range": 6.5, "angle": 0.75, "ai": "dmg"}, {"n": "A Hundred Buns, No Regrets", "d": "Wolf down steamed buns: heal over 2 seconds and gain a shield. Friends near you get a bun too.", "cd": 12.0, "cost": 28.0, "wind": 0.1, "dur": 0.7, "aim": "self", "range": 0.0, "ai": "heal", "aid": {"k": "heal", "r": 7.0}}, {"n": "Runaway Bridegroom", "d": "Barrel forward, bowling over everything in the way and stunning briefly.", "cd": 10.0, "cost": 25.0, "wind": 0.12, "dur": 0.6, "aim": "dash", "range": 9.5, "width": 2.1, "ai": "gap", "hit": 1.0}, {"n": "Heaven Drops a Pig", "d": "Leap out of sight, swell to the size of a hill, and land belly-first. Long stun.", "cd": 45.0, "cost": 0.0, "wind": 0.1, "dur": 1.1, "aim": "spot", "range": 12.0, "radius": 5.6, "ai": "ultspot"}]}, "dragon": {"name": "Bai Longma", "zh": "白龍馬", "title": "White Dragon Prince", "role": "Healing mage", "sup": 1.0, "help": "Let it rain where your friends are fighting. It heals them while it hurts the foe.", "res": "qi", "hp": 870.0, "hpL": 66.0, "atk": 53.0, "atkL": 5.3, "spd": 6.4, "as": 0.62, "range": 9.5, "col": "#8fe6ff", "shot": "water", "passive": ["Third Prince’s Temper", "Every third attack splashes nearby foes and chills them, slowing them down."], "ab": [{"n": "Winter’s Antler", "d": "Hurl a piercing antler of ice that slows everything it passes through.", "cd": 5.0, "cost": 20.0, "wind": 0.16, "dur": 0.42, "aim": "line", "range": 15.0, "width": 1.3, "ai": "dmg"}, {"n": "The Burned Pearl Weeps", "d": "The pearl you once set alight calls a cloudburst. The rain hurts foes, and heals you and the friends in it.", "cd": 8.0, "cost": 30.0, "wind": 0.2, "dur": 0.5, "aim": "spot", "range": 11.0, "radius": 3.6, "ai": "zone", "aid": {"k": "heal", "r": 1.6}}, {"n": "Nobody’s Horse", "d": "Gallop as a rush of water, then keep running at high speed.", "cd": 10.0, "cost": 20.0, "wind": 0.0, "dur": 0.35, "aim": "dash", "range": 7.0, "width": 1.4, "ai": "flee"}, {"n": "The Horse Was a Dragon", "d": "Drop the disguise. Your real body tears down the lane through everyone in it.", "cd": 46.0, "cost": 0.0, "wind": 0.5, "dur": 0.9, "aim": "line", "range": 28.0, "width": 4.4, "ai": "ultline"}]}, "fan": {"name": "Princess Iron Fan", "zh": "鐵扇公主", "title": "Lady of Palm-Leaf Cave", "role": "Wind dancer", "help": "Never stand still. Blow foes into walls, throw their shots back at them, and put the wind behind your friends.", "res": "gale", "hp": 915.0, "hpL": 72.0, "atk": 67.0, "atkL": 6.7, "spd": 6.9, "as": 0.6, "range": 5.6, "arc": 0.72, "sweep": 1.0, "glide": 1.0, "col": "#5fe0a8", "passive": ["Wind at Her Heels", "Striking never slows you down. Moving builds Gale, and with a full Gale your next blow flies on down the lane."], "ab": [{"n": "Begone, Monkey", "d": "One beat of the fan throws back everyone in front of you, and whoever hits a wall is stunned. Your friends get the wind at their backs.", "cd": 7.0, "cost": 22.0, "wind": 0.16, "dur": 0.45, "aim": "cone", "range": 8.0, "angle": 0.6, "ai": "dmg", "aid": {"k": "haste", "r": 9.0}}, {"n": "A Wife’s Opinion", "d": "Raise a wall of wind. It throws enemy shots back where they came from, shoves foes away, and hurries friends who step through.", "cd": 9.0, "cost": 28.0, "wind": 0.14, "dur": 0.5, "aim": "spot", "range": 7.0, "radius": 3.8, "wall": 1.0, "ai": "wall", "aid": {"k": "haste", "r": 0.0}}, {"n": "Leaf Under the Tongue", "d": "Ride a leaf in any direction, up to three times in a row, cutting whoever you pass. Nothing can touch you in the air.", "cd": 10.0, "cost": 20.0, "wind": 0.0, "dur": 0.3, "aim": "dash", "range": 4.8, "width": 1.8, "hops": 3.0, "ai": "flee"}, {"n": "Forty-Nine Beats of the Fan", "d": "The true fan opens, taller than a temple. Each beat blows foes further down the lane.", "cd": 46.0, "cost": 0.0, "wind": 0.4, "dur": 0.9, "aim": "cone", "range": 16.0, "angle": 0.62, "ai": "ultline"}]}, "bull": {"name": "Bull Demon King", "zh": "牛魔王", "title": "Great Sage Who Pacifies Heaven", "role": "Tank", "help": "Go in first. Your roar and your horns stop foes, so friends can strike or get away.", "res": "qi", "hp": 960.0, "hpL": 85.0, "atk": 54.5, "atkL": 5.05, "spd": 6.0, "as": 0.74, "range": 3.4, "arc": 1.25, "lunge": 1.2, "col": "#ff5a36", "dr": 0.06, "passive": ["Sees Only Red", "Attack faster the more hurt you are."], "ab": [{"n": "Crack Hell’s Roof", "d": "Your axe opens a molten crack that erupts down its length.", "cd": 7.0, "cost": 24.0, "wind": 0.28, "dur": 0.6, "aim": "line", "range": 11.0, "width": 2.0, "ai": "dmg"}, {"n": "Roar of Seven Sages", "d": "A roar stuns those close by and wraps you in a shield.", "cd": 12.0, "cost": 28.0, "wind": 0.15, "dur": 0.6, "aim": "self", "range": 5.0, "radius": 5.0, "ai": "near"}, {"n": "Meet the Horns", "d": "Lower your horns, charge and toss whoever you hit.", "cd": 10.0, "cost": 24.0, "wind": 0.12, "dur": 0.5, "aim": "dash", "range": 9.0, "width": 2.0, "ai": "gap", "hit": 1.0}, {"n": "Eight Hundred Miles of Fire", "d": "Raise the burning mountain under your enemies. It erupts, then keeps burning.", "cd": 46.0, "cost": 0.0, "wind": 0.4, "dur": 0.8, "aim": "spot", "range": 11.0, "radius": 5.6, "ai": "ultspot"}]}, "bone": {"name": "White Bone Spirit", "zh": "白骨精", "title": "Lady of White Tiger Ridge", "role": "Necromancer", "help": "Rot them slowly. Keep your touch on a foe until five marks show, spread it when they fall, then let the ridge eat it all at once.", "res": "bones", "hp": 745.0, "hpL": 58.0, "atk": 43.0, "atkL": 4.3, "spd": 6.5, "as": 0.44, "range": 7.4, "drain": 1.0, "col": "#c79bff", "passive": ["A Thousand Years Hungry", "Your touch drains, and every third pulse leaves a mark of grave rot, up to five. Rot eats at a foe until you let go for 3.5 seconds. When a rotting foe dies, half of it jumps to those nearby. Whatever dies near you feeds you and leaves a bone; a hero leaves three."], "ab": [{"n": "Graveyard Bouquet", "d": "Skeletons climb out of the ground where you point, one for every bone you hold, and fight for 9 seconds. Whoever they claw keeps rotting.", "cd": 7.0, "cost": 20.0, "all": 1.0, "wind": 0.2, "dur": 0.5, "aim": "spot", "range": 9.0, "radius": 2.8, "ai": "raise"}, {"n": "Fetch Me a Soul", "d": "A skull hunts the nearest foe, leaves two marks of rot and brings back their life force. For 3 seconds they hit softer and heal half as much.", "cd": 6.0, "cost": 20.0, "wind": 0.14, "dur": 0.4, "aim": "line", "range": 13.0, "width": 1.4, "ai": "dmg"}, {"n": "Daughter, Mother, Father", "d": "Leave a false body behind and walk off as one of the enemy’s own soldiers for 5 seconds. Nobody notices you until you strike, and that first blow terrifies and leaves two marks of rot.", "cd": 13.0, "cost": 20.0, "wind": 0.0, "dur": 0.3, "aim": "self", "range": 6.0, "ai": "flee"}, {"n": "White Tiger Ridge Feeds", "d": "A skeletal hand the size of a house closes on an area and eats all the rot inside at once: the more marks, the worse it hurts. Then the ridge itself bites down.", "cd": 46.0, "cost": 0.0, "wind": 0.3, "dur": 0.7, "aim": "spot", "range": 12.0, "radius": 5.0, "ai": "ultspot"}]}}
	HERO_IDS = _keys(HEROES)
	METER = {"qi": "Qi", "spirit": "Spirit", "gale": "Gale", "bones": "Bones", "tide": "Tide"}
	METERD = {"spirit": "builds Spirit by striking", "gale": "builds Gale by moving", "bones": "collects Bones from the dead", "tide": "his Tide rises when he or a friend is hit"}
	ALTS = {"wukong": [{"n": "The Stable Boy Resigns", "s": "Resigns", "snd": "boom", "d": "Swing the staff in two wide circles and throw back everyone around you.", "cd": 6.5, "cost": 22.0, "wind": 0.1, "dur": 0.7, "aim": "self", "range": 4.6, "radius": 4.8, "ai": "near"}, {"n": "One Good Hair", "s": "One Hair", "snd": "puff", "d": "Blow on a single hair: one Monkey King, much bigger than you, fights at your side for 9 seconds.", "cd": 14.0, "cost": 30.0, "wind": 0.2, "dur": 0.45, "aim": "self", "range": 9.0, "ai": "summon"}, {"n": "Thief of a Thousand Peaches", "s": "Thief", "snd": "dash", "d": "Slip through your foes and rob each one. The more you pass, the bigger your shield.", "cd": 9.0, "cost": 22.0, "wind": 0.0, "dur": 0.35, "aim": "dash", "range": 8.5, "width": 2.2, "ai": "gap", "hit": 1.0}, {"n": "Equal of Heaven", "s": "Equal", "snd": "gong", "d": "Grow into a giant for 7 seconds and stamp three times. Each stamp throws everyone around you into the air.", "cd": 46.0, "cost": 0.0, "wind": 0.3, "dur": 1.5, "aim": "self", "range": 6.0, "radius": 6.0, "ai": "ultnear"}], "tang": [{"n": "Eighteen Thousand Li on Foot", "s": "On Foot", "snd": "dash", "d": "A short dash that heals you for every foe you touch.", "cd": 2.8, "cost": 20.0, "wind": 0.0, "dur": 0.3, "aim": "dash", "range": 5.5, "width": 2.4, "ai": "gap"}, {"n": "The Palm From Afar", "s": "Far Palm", "snd": "holy", "d": "Buddha’s golden hand comes down where you point and holds whoever is under it.", "cd": 5.5, "cost": 35.0, "wind": 0.12, "dur": 0.6, "aim": "spot", "range": 9.5, "radius": 3.8, "ai": "zone"}, {"n": "The Bell Stays", "s": "Bell Stays", "snd": "bell", "d": "Set the bell down in front of you. It tolls four times: foes are hurt and slowed, and you and your friends are healed.", "cd": 8.5, "cost": 40.0, "wind": 0.2, "dur": 0.5, "aim": "self", "range": 5.0, "radius": 5.2, "ai": "zone", "aid": {"k": "heal", "r": 0.6}}, {"n": "A Roof Against Heaven", "s": "The Roof", "snd": "gong", "d": "The great bell comes down over you and your friends. For 2 seconds nothing can harm anyone under it. Then it rises, heals them and hurls your foes away.", "cd": 46.0, "cost": 0.0, "wind": 0.2, "dur": 0.9, "aim": "self", "range": 6.0, "radius": 6.0, "ai": "ultnear", "aid": {"k": "heal", "r": 0.0}}], "sha": [{"n": "Nine Hungry Mouths", "s": "Mouths", "snd": "bone", "d": "Throw all nine skulls at once. They spread out, bite, and slow whoever they catch.", "cd": 6.5, "cost": 30.0, "wind": 0.12, "dur": 0.45, "aim": "cone", "range": 9.5, "angle": 0.62, "ai": "dmg"}, {"n": "The River Remembers", "s": "Whirlpool", "snd": "water", "d": "A whirlpool opens where you point, drags foes to its heart, bursts, and leaves the river behind.", "cd": 9.0, "cost": 34.0, "wind": 0.2, "dur": 0.5, "aim": "spot", "range": 9.0, "radius": 4.4, "ai": "zone"}, {"n": "Both Banks at Once", "s": "Both Banks", "snd": "water", "d": "Water bursts out all around you. It throws foes back and leaves a shield on you and every friend it reaches. The river stays.", "cd": 7.5, "cost": 26.0, "wind": 0.08, "dur": 0.5, "aim": "self", "range": 5.4, "radius": 5.4, "ai": "near", "aid": {"k": "shield", "r": 0.0}}, {"n": "Where the Crystal Cup Broke", "s": "The Cup", "snd": "water", "d": "The sea stands up in a column. It lifts everyone inside, holds them there, and drops them.", "cd": 46.0, "cost": 0.0, "wind": 0.35, "dur": 0.9, "aim": "spot", "range": 11.0, "radius": 5.2, "ai": "ultspot"}], "bajie": [{"n": "Nine Teeth, One Swing", "s": "Nine Teeth", "snd": "boom", "d": "Rake everything around you in one great swing. The cuts go on hurting.", "cd": 7.0, "cost": 22.0, "wind": 0.24, "dur": 0.6, "aim": "self", "range": 4.4, "radius": 4.6, "ai": "near"}, {"n": "Second Supper", "s": "Supper", "snd": "heal", "d": "Eat until nothing hurts: one huge shield for you, and a smaller one for each friend beside you.", "cd": 12.5, "cost": 28.0, "wind": 0.1, "dur": 0.7, "aim": "self", "range": 0.0, "ai": "heal", "aid": {"k": "shield", "r": 7.0}}, {"n": "Carry Me, Little Wife", "s": "Carry Me", "snd": "dash", "d": "A heavy hop, over walls too. Whoever you land on is knocked flat.", "cd": 10.0, "cost": 25.0, "wind": 0.08, "dur": 0.6, "aim": "spot", "range": 9.0, "radius": 3.6, "ai": "gap", "hit": 1.0}, {"n": "Downhill All the Way", "s": "Downhill", "snd": "dash", "d": "Swell to the size of a hill and roll down the lane, over everyone.", "cd": 45.0, "cost": 0.0, "wind": 0.25, "dur": 1.5, "aim": "dash", "range": 18.0, "width": 5.0, "ai": "ultline"}], "dragon": [{"n": "A Handful of Hail", "s": "Hail", "snd": "ice", "d": "Five splinters of ice spread out in front of you. Up close, several hit at once.", "cd": 5.0, "cost": 20.0, "wind": 0.14, "dur": 0.4, "aim": "cone", "range": 10.5, "angle": 0.42, "ai": "dmg"}, {"n": "A Small Cloud of My Own", "s": "My Cloud", "snd": "water", "d": "A rain cloud follows you for 4 seconds and carries you along faster. It hurts foes near you and heals you and your friends.", "cd": 8.0, "cost": 28.0, "wind": 0.1, "dur": 0.4, "aim": "self", "range": 5.0, "radius": 4.8, "ai": "near", "reach": 7.5, "aid": {"k": "heal", "r": 1.4}}, {"n": "Eagle’s Grief Stream", "s": "Stream", "snd": "water", "d": "Sink into the water and rise further on. Nobody sees you on the way, and the pool you leave behind slows them.", "cd": 10.0, "cost": 20.0, "wind": 0.0, "dur": 0.35, "aim": "dash", "range": 8.5, "width": 0.0, "ai": "flee"}, {"n": "Four Seas, One Family", "s": "Four Seas", "snd": "roar", "d": "Your uncles, the four Dragon Kings, answer. For 3 seconds spears of ice as tall as trees fall where you point.", "cd": 46.0, "cost": 0.0, "wind": 0.35, "dur": 0.9, "aim": "spot", "range": 13.0, "radius": 6.2, "ai": "ultspot"}], "fan": [{"n": "Come Here, Then", "s": "Come Here", "snd": "wind", "d": "Beat the fan towards yourself. Everyone in front is dragged closer and slowed, and your friends get the wind at their backs.", "cd": 7.0, "cost": 22.0, "wind": 0.16, "dur": 0.45, "aim": "cone", "range": 9.0, "angle": 0.6, "ai": "dmg", "aid": {"k": "haste", "r": 9.0}}, {"n": "A Wife’s Last Word", "s": "Last Word", "snd": "wind", "d": "The whirlwind stays with you and circles for 5 seconds, throwing back whoever comes near. It quickens your steps too.", "cd": 8.0, "cost": 26.0, "wind": 0.1, "dur": 0.45, "aim": "self", "range": 5.0, "radius": 4.8, "ai": "near", "reach": 7.0}, {"n": "Leaf on a High Wind", "s": "High Wind", "snd": "wind", "d": "Rise on the leaf, over walls and heads, and come down with a gust that throws foes back.", "cd": 8.5, "cost": 20.0, "wind": 0.0, "dur": 0.5, "aim": "spot", "range": 9.5, "radius": 3.2, "ai": "flee"}, {"n": "Eighty-Four Thousand Li", "s": "The Storm", "snd": "wind", "d": "One storm, as tall as a mountain. It drags everyone in, spins them round, and throws them as far as the wind goes.", "cd": 46.0, "cost": 0.0, "wind": 0.4, "dur": 0.9, "aim": "spot", "range": 12.0, "radius": 6.0, "ai": "ultspot"}], "bull": [{"n": "Hell Has Three Doors", "s": "Three Doors", "snd": "fire", "d": "Three shorter cracks open side by side in front of you.", "cd": 7.5, "cost": 24.0, "wind": 0.26, "dur": 0.6, "aim": "cone", "range": 8.0, "angle": 0.62, "ai": "dmg"}, {"n": "Old Blood, New Anger", "s": "Anger", "snd": "roar", "d": "Let it out. For 5 seconds you and the friends around you attack much faster and move quicker.", "cd": 12.0, "cost": 28.0, "wind": 0.1, "dur": 0.5, "aim": "self", "range": 6.0, "radius": 6.0, "ai": "near", "aid": {"k": "haste", "r": 7.0}}, {"n": "Come Along, Little Brother", "s": "Come Along", "snd": "dash", "d": "Catch the first hero you reach on your horns, carry them with you, and throw them down.", "cd": 10.5, "cost": 24.0, "wind": 0.12, "dur": 0.6, "aim": "dash", "range": 9.5, "width": 2.2, "ai": "gap", "hit": 1.0}, {"n": "The Great White Bull", "s": "White Bull", "snd": "fire", "d": "Show your true size for 7 seconds. The ground burns wherever you walk.", "cd": 46.0, "cost": 0.0, "wind": 0.35, "dur": 0.8, "aim": "self", "range": 5.0, "radius": 4.8, "ai": "ultnear"}], "bone": [{"n": "A Fence of Ribs", "s": "Ribs", "snd": "bone", "d": "Ribs shoot up in a ring around you, hold whoever they catch and leave two marks of rot.", "cd": 7.0, "cost": 20.0, "wind": 0.16, "dur": 0.5, "aim": "self", "range": 4.6, "radius": 4.8, "ai": "near"}, {"n": "Three Small Souls", "s": "Three Souls", "snd": "ghost", "d": "Three skulls hunt three victims. Each brings back a little life and leaves its foe weaker, with a mark of rot.", "cd": 6.5, "cost": 20.0, "wind": 0.14, "dur": 0.4, "aim": "line", "range": 12.5, "width": 1.4, "ai": "dmg"}, {"n": "Three Funerals", "s": "Funerals", "snd": "ghost", "d": "Slip away and leave a false body. When it is struck down or falls apart, it bursts and leaves two marks of rot.", "cd": 11.0, "cost": 20.0, "wind": 0.0, "dur": 0.3, "aim": "dash", "range": 7.5, "width": 0.0, "ai": "flee"}, {"n": "Every Grave on the Ridge", "s": "Graves", "snd": "bone", "d": "Bones fly out of every grave and circle you for 5 seconds, cutting, draining and rotting everyone near. You move faster while they do.", "cd": 46.0, "cost": 0.0, "wind": 0.3, "dur": 0.7, "aim": "self", "range": 5.0, "radius": 5.8, "ai": "ultnear", "reach": 7.0}]}
	for h in _keys(ALTS):
		for a in _g(ALTS, h):
			a.alt = 1.0
	CHARMS = {"furnace": {"n": "Ember of Laozi’s Furnace", "d": "Abilities hit 4% harder", "f": _f36}, "mountain": {"n": "Pebble of Five Finger Mountain", "d": "4% more health", "f": _f37}, "beast": {"n": "Claw of the Tiger Vanguard", "d": "Attacks hit 4% harder", "f": _f38}, "heaven": {"n": "Pass to the South Gate", "d": "Abilities recharge 4% faster", "f": _f39}, "under": {"n": "Page from the Book of the Dead", "d": "Heal for 3% of the damage you deal", "f": _f40}}
	SETS = {"furnace": {"n": "The Furnace", "c": "#ff8a3a", "head": "flame", "back": "desert", "two": "Your burns hurt half as much again", "three": "Burning foes explode when they die", "f": _f41}, "mountain": {"n": "The Mountain", "c": "#8fd0c8", "head": "snow", "back": "palace", "two": "5% more health", "three": "Survive one killing blow each life", "f": _f42}, "beast": {"n": "The Beast", "c": "#e8b04a", "head": "bamboo", "back": "webs", "two": "Attack 5% faster", "three": "Your third blow strikes twice", "f": _f43}, "heaven": {"n": "The Court of Heaven", "c": "#ffd76a", "head": "market", "back": "court", "two": "Abilities recharge 5% faster", "three": "A dodge makes your slowest ability ready again", "f": _f44}, "under": {"n": "The Underworld", "c": "#8ad0ff", "head": "hell", "back": "terrace", "two": "Heal for 3% more of the damage you deal", "three": "Fight on for 3 seconds after you die", "f": _f45}}
	STREAKS = {"3": "Trouble in heaven", "5": "Unbound", "8": "Older than the stones"}
	MULTI = {"2": "Two at one blow", "3": "Three at one blow"}

func smooth(t = null):
	t = clamp_(t, 0.0, 1.0)
	return ((t * t) * (3.0 - (2.0 * t)))

func angDiff(a = null, b = null):
	var d = fmod((a - b), TAU)
	if (d > PI):
		d -= TAU
	if (d < (-PI)):
		d += TAU
	return d

func other(t = null):
	return (1.0 - t)

func fwd(team = null):
	return (-1.0 if (team == 0.0) else 1.0)

func shapeDist(s = null, x = null, z = null):
	var _t1 = _g(s, 0.0)
	if _t1 == "circle":
		return (hyp((x - _gn(s, 1.0)), (z - _gn(s, 2.0))) - _gn(s, 3.0))
	elif _t1 == "cap":
		return capD(x, z, _g(s, 1.0), _g(s, 2.0), _g(s, 3.0), _g(s, 4.0), _g(s, 5.0), (_g(s, 6.0) if _g(s, 6.0) != null else _g(s, 5.0)))
	elif _t1 == "line":
		var d = 1000000000.0
		var P = _g(s, 1.0)
		if true:
			var i = 1.0
			while (i < float(P.size())):
				d = minf(d, capD(x, z, _g(_g(P, (i - 1.0)), 0.0), _g(_g(P, (i - 1.0)), 1.0), _g(_g(P, i), 0.0), _g(_g(P, i), 1.0), _g(s, 2.0), _g(s, 2.0)))
				i += 1.0
		return d
	elif _t1 == "box":
		var a = (((_g(s, 5.0) if _g(s, 5.0) else 0.0) * PI) / 180.0)
		var c = cos(a)
		var n = sin(a)
		var q = minf(minf((_g(s, 6.0) if _g(s, 6.0) != null else 1.5), _gn(s, 3.0)), _gn(s, 4.0))
		var dx = (x - _gn(s, 1.0))
		var dz = (z - _gn(s, 2.0))
		var X = ((absf(((dx * c) - (dz * n))) - _gn(s, 3.0)) + q)
		var Z = ((absf(((dx * n) + (dz * c))) - _gn(s, 4.0)) + q)
		return ((hyp(maxf(X, 0.0), maxf(Z, 0.0)) + minf(maxf(X, Z), 0.0)) - q)
	elif _t1 == "ring":
		return (absf((hyp((x - _gn(s, 1.0)), (z - _gn(s, 2.0))) - _gn(s, 3.0))) - _gn(s, 4.0))
	elif _t1 == "poly":
		var P2 = _g(s, 1.0)
		var d2 = 1000000000.0
		var on = false
		if true:
			var i2 = [0.0]
			var j = (float(P2.size()) - 1.0)
			while (i2[0] < float(P2.size())):
				var _t4 = _g(P2, i2[0])
				var ax = _g(_t4, 0)
				var az = _g(_t4, 1)
				var _t5 = _g(P2, j)
				var bx = _g(_t5, 0)
				var bz = _g(_t5, 1)
				d2 = minf(d2, capD(x, z, ax, az, bx, bz, 0.0, 0.0))
				if ((not ((az > z) == (bz > z))) and (x < ((((bx - ax) * (z - az)) / (bz - az)) + ax))):
					on = (not on)
				j = _incb(i2, 1.0, false)
		return (((-d2) if on else d2) - (_g(s, 2.0) if _g(s, 2.0) else 0.0))
	return 1000000000.0

func tallAt(x = null, z = null):
	var i = _round(((x + MAP.get("hx", NAN)) * 2.0))
	var j = _round(((z + MAP.get("hz", NAN)) * 2.0))
	return ((_g(MAP.get("tall"), (i + (j * MAP.get("nx", NAN)))) == 1.0) if ((((i >= 0.0) and (j >= 0.0)) and (i < MAP.get("nx", NAN))) and (j < MAP.get("nz", NAN))) else ((j < MAP.get("nz", NAN)) if (((i >= 0.0) and (j >= 0.0)) and (i < MAP.get("nx", NAN))) else ((i < MAP.get("nx", NAN)) if ((i >= 0.0) and (j >= 0.0)) else ((i >= 0.0) and (j >= 0.0)))))

func halfWidth(z = null):
	var f = clamp_(((z + MAP.get("hz", NAN)) * 2.0), 0.0, (MAP.get("nz", NAN) - 1.001))
	var j = _i(f)
	return maxf(3.0, lerp_(_g(MAP.get("hw"), j), _g(MAP.get("hw"), (j + 1.0)), (f - j)))

func pathDist(x = null, z = null):
	var d = 1000000000.0
	for L in MAP.get("lanes"):
		if true:
			var i = 0.0
			while (i < float(L.size())):
				var j = minf((float(L.size()) - 1.0), (i + 2.0))
				d = minf(d, capD(x, z, _g(_g(L, i), 0.0), _g(_g(L, i), 1.0), _g(_g(L, j), 0.0), _g(_g(L, j), 1.0), 0.0, 0.0))
				i += 2.0
	return d

func holeDist(x = null, z = null):
	var d = 1000000000.0
	for s in MAP.get("cuts"):
		d = minf(d, shapeDist(s, x, z))
	return d

func zoneDist(x = null, z = null):
	var d = 1000000000.0
	for s in MAP.get("area"):
		d = minf(d, shapeDist(s, x, z))
	return d

func pushIn(o = null, r = null):
	if true:
		var k = 0.0
		while (k < 4.0):
			var d = (walkDist(o.get("x"), o.get("z")) + r)
			if (d <= 0.0):
				return (k > 0.0)
			var gx = (walkDist((o.get("x", NAN) + 0.25), o.get("z")) - walkDist((o.get("x", NAN) - 0.25), o.get("z")))
			var gz = (walkDist(o.get("x"), (o.get("z", NAN) + 0.25)) - walkDist(o.get("x"), (o.get("z", NAN) - 0.25)))
			var l = hyp(gx, gz)
			if (l < 0.02):
				var c = navCell(o.get("x"), o.get("z"))
				if (d > 0.4):
					o.x = _g(MAP.get("G").get("x"), c)
					o.z = _g(MAP.get("G").get("z"), c)
				return true
			o.x -= ((gx / l) * (d + 0.01))
			o.z -= ((gz / l) * (d + 0.01))
			k += 1.0
	return true

func clearLine(x0 = null, z0 = null, x1 = null, z1 = null, r = null):
	var dx = (x1 - x0)
	var dz = (z1 - z0)
	var L = hyp(dx, dz)
	if (L < 0.5):
		return true
	dx /= L
	dz /= L
	var d0 = (-walkDist(x0, z0))
	var t = 0.0
	while (t < L):
		var d = (-walkDist((x0 + (dx * t)), (z0 + (dz * t))))
		if ((t and (d < 0.0)) or ((d < r) and ((d < (d0 - 0.03)) if (t < 0.9) else (t < (L - 0.9))))):
			return false
		t += maxf(0.4, (d - r))
	return true

func openLine(x0 = null, z0 = null, x1 = null, z1 = null, r = null):
	for p in MAP.get("posts"):
		if (((capD(_g(p, 0.0), _g(p, 1.0), x0, z0, x1, z1, 0.0, 0.0) < 2.4) and (hyp((_gn(p, 0.0) - x0), (_gn(p, 1.0) - z0)) > 3.0)) and (hyp((_gn(p, 0.0) - x1), (_gn(p, 1.0) - z1)) > 3.4)):
			return false
	return clearLine(x0, z0, x1, z1, r)

func sees(x0 = null, z0 = null, x1 = null, z1 = null):
	var dx = (x1 - x0)
	var dz = (z1 - z0)
	var n = ceilf((hyp(dx, dz) * 1.6))
	if true:
		var i = 1.0
		while (i < n):
			if tallAt((x0 + ((dx * i) / n)), (z0 + ((dz * i) / n))):
				return false
			i += 1.0
	return true

func cellFrom(x = null, z = null):
	var G = MAP.get("G")
	var c = navCell(x, z)
	if clearLine(x, z, _g(G.get("x"), c), _g(G.get("z"), c), 0.1):
		return c
	var C = MapKit_C
	var i = _i(((x + MAP.get("hx", NAN)) / C))
	var j = _i(((z + MAP.get("hz", NAN)) / C))
	var b = c
	var bs = 1000000000.0
	if true:
		var q = -2.0
		while (q <= 2.0):
			if true:
				var a = -2.0
				var _n10 = false
				while true:
					if _n10:
						a += 1.0
					_n10 = true
					if not (a <= 2.0):
						break
					var X = (i + a)
					var Z = (j + q)
					if ((((X < 0.0) or (Z < 0.0)) or (X >= MAP.get("cx", NAN))) or (Z >= MAP.get("cz", NAN))):
						continue
					var k = _g(G.get("id"), (X + (Z * MAP.get("cx", NAN))))
					if (k < 0.0):
						continue
					var d = hyp((_gn(G.get("x"), k) - x), (_gn(G.get("z"), k) - z))
					if ((d < bs) and clearLine(x, z, _g(G.get("x"), k), _g(G.get("z"), k), 0.1)):
						bs = d
						b = k
			q += 1.0
	return b

func walkLen(x0 = null, z0 = null, x1 = null, z1 = null):
	var d = hyp((x1 - x0), (z1 - z0))
	return (d if (d < 3.0) else maxf(d, (_gn(navField(navCell(x1, z1)), navCell(x0, z0)) / 10.0)))

func steer(x0 = null, z0 = null, x1 = null, z1 = null, r = null):
	if r == null: r = 0.5
	var tx = x1
	var tz = z1
	if (not openLine(x0, z0, x1, z1, r)):
		var G = MAP.get("G")
		var F = navField(cellFrom(x1, z1))
		var c = cellFrom(x0, z0)
		tx = _g(G.get("x"), c)
		tz = _g(G.get("z"), c)
		if (hyp((tx - x0), (tz - z0)) < 1.2):
			var b = c
			if true:
				var k = 0.0
				while (k < 8.0):
					var j = _g(G.get("nb"), ((c * 8.0) + k))
					if ((j >= 0.0) and (_gn(F, j) < _gn(F, b))):
						b = j
					k += 1.0
			tx = _g(G.get("x"), b)
			tz = _g(G.get("z"), b)
		if true:
			var n = 0.0
			while ((n < 12.0) and (_gn(F, c) > 0.0)):
				var b2 = c
				if true:
					var k2 = 0.0
					while (k2 < 8.0):
						var j2 = _g(G.get("nb"), ((c * 8.0) + k2))
						if ((j2 >= 0.0) and (_gn(F, j2) < _gn(F, b2))):
							b2 = j2
						k2 += 1.0
				if _same(b2, c):
					break
				c = b2
				if (fmod(n, 2.0) or (_g(F, c) == 0.0)):
					if (not openLine(x0, z0, _g(G.get("x"), c), _g(G.get("z"), c), r)):
						break
					tx = _g(G.get("x"), c)
					tz = _g(G.get("z"), c)
				n += 1.0
	var dx = (tx - x0)
	var dz = (tz - z0)
	var l = _or(hyp(dx, dz), 1.0)
	NAV.x = (dx / l)
	NAV.z = (dz / l)
	return NAV

func newSt(o = null):
	return _assign({"stun": 0.0, "root": 0.0, "slow": 0.0, "air": 0.0, "haste": 0.0, "inv": 0.0, "hide": 0.0, "giant": 0.0, "huge": 0.0, "peach": 0.0, "weak": 0.0, "rage": 0.0, "fear": 0.0, "sink": 0.0, "guise": 0.0}, [o])

func fadeSt(s = null, dt = null):
	if (s.get("stun", NAN) > 0.0):
		s.stun -= dt
	if (s.get("root", NAN) > 0.0):
		s.root -= dt
	if (s.get("slow", NAN) > 0.0):
		s.slow -= dt
	if (s.get("air", NAN) > 0.0):
		s.air -= dt
	if (s.get("haste", NAN) > 0.0):
		s.haste -= dt
	if (s.get("inv", NAN) > 0.0):
		s.inv -= dt
	if (s.get("hide", NAN) > 0.0):
		s.hide -= dt
	if (s.get("giant", NAN) > 0.0):
		s.giant -= dt
	if (s.get("huge", NAN) > 0.0):
		s.huge -= dt
	if (s.get("peach", NAN) > 0.0):
		s.peach -= dt
	if (s.get("weak", NAN) > 0.0):
		s.weak -= dt
	if (s.get("rage", NAN) > 0.0):
		s.rage -= dt
	if (s.get("fear", NAN) > 0.0):
		s.fear -= dt
	if (s.get("sink", NAN) > 0.0):
		s.sink -= dt
	if (s.get("guise", NAN) > 0.0):
		s.guise -= dt

func meterAt(r = null):
	return _g({"qi": 100.0, "spirit": 30.0, "gale": 60.0, "bones": 40.0, "tide": 45.0}, r)

func kitOf(D = null, id = null, kit = null):
	return (_assign({}, [D, {"ab": _map(D.get("ab"), (func(a = null, i = null): return (_g(_g(ALTS, id), i) if _g(kit, i) else a)))}]) if (kit and _some(kit, (func(k = null): return k))) else D)

func setOf(gear = null, charm = null):
	if gear == null: gear = []
	if charm == null: charm = null
	for id in _keys(SETS):
		var S = _g(SETS, id)
		var n = ((float(_has(gear, S.get("head"))) + float(_has(gear, S.get("back")))) + float(_same(charm, id)))
		if (n > 1.0):
			return {"id": id, "n": n}
	return null

func start(o = null):
	self.o = _assign({"hero": "wukong", "mode": 3.0, "diff": 1.0, "seed": 1.0, "auto": false, "map": "terrace"}, [o])
	setMap(self.o.get("map"))
	self.df = _assign({}, [_g(TUNE.get("diff"), self.o.get("diff")), (_g(TUNE.get("diff"), self.o.get("diff")).get("team") if (self.o.get("mode") == 3.0) else null)])
	self.warn = []
	self.ventT = 11.0
	self.stormT = 18.0
	self.storm = 0.0
	self.souls = []
	self.webs = _map((MAP.get("webs") if MAP.get("webs") else []), (func(w = null): return _assign({"up": true, "t": 0.0}, [w])))
	self.shrines = _map(MAP.get("shrines"), (func(s = null, i = null): return {"i": i, "x": s.get("x"), "z": s.get("z"), "r": s.get("r"), "own": 2.0, "p": 0.0, "cap": 2.0, "contest": false}))
	self.held = [0.0, 0.0]
	self.planT = 1.0
	self.n = 0.0
	self.structs = []
	self.kegs = _map((MAP.get("kegs") if MAP.get("kegs") else []), (func(k = null): return _assign({"up": true, "t": 0.0, "fuse": 0.0}, [k])))
	self.t = 0.0
	self.lvA = 1.0
	self.units = []
	self.projs = []
	self.zones = []
	self.timers = []
	self.ev = []
	self.id = 1.0
	self.s = ((self.o.get("seed", NAN) * 7919.0) + 13.0)
	self.over = null
	self.kills = [0.0, 0.0]
	self.wardT = [0.0, 0.0]
	self.walls = []
	self.waveT = 2.5
	self.waveN = 0.0
	self.surged = false
	self.peaches = _map(MAP.get("peaches"), (func(p = null): return {"x": p.get("x"), "z": p.get("z"), "up": false, "t": 22.0}))
	for team in [0.0, 1.0]:
		_each(MAP.get("towers"), (func(p = null, i = null): return self.callv("struct", ["tower", team] + (MapKit_flip(MAP, p) if team else p) + [i])))
		self.struct("core", team, 0.0, ((-fwd(team)) * MAP.get("core", NAN)), 2.0)
	if true:
		var B = MAP.get("boss")
		var hp = (TUNE.get("boss").get("hp", NAN) * (TUNE.get("boss").get("duel", NAN) if (self.o.get("mode") == 1.0) else 1.0))
		self.boss = self.unit({"kind": "boss", "boss": MAP.get("id"), "name": B.get("name"), "team": 2.0, "x": _g(B.get("at"), 0.0), "z": _g(B.get("at"), 1.0), "hx": _g(B.get("at"), 0.0), "hz": _g(B.get("at"), 1.0), "r": 1.9, "hp": hp, "max": hp, "spd": TUNE.get("boss").get("spd"), "sleep": true, "mv": 0.0, "cd": [0.0, 3.0, 5.0], "agT": -9.0, "dir": (B.get("dir") if B.get("dir") != null else atan2((-_gn(B.get("at"), 0.0)), 0.001))})
	var n = self.o.get("mode")
	var pool = _sort(_filter(HERO_IDS, (func(h = null): return (not _same(h, self.o.get("hero"))))), (func(): return (self.rnd() - 0.5)))
	var picks = (self.o.get("picks") if self.o.get("picks") else _call((func(): return _f46(n, pool)), []))
	if (self.o.get("practice") and (not self.o.get("picks"))):
		picks = [[self.o.get("hero")], ([_g(_g(picks, 1.0), 0.0)] + _slice(pool, -2.0))]
	_each(picks, (func(P = null, team = null): return _each(P, (func(h = null, i = null): return self.hero(h, team, i, ((not self.o.get("auto")) if ((team == 0.0) and (i == 0.0)) else ((team == 0.0) and (i == 0.0))))))))
	self.rivers = _map([0.0, 1.0], (func(t = null): return _filter(self.units, (func(u = null): return (_same(u.get("team"), t) if ((u.get("hid") == "sha") and (u.get("kind") == "hero")) else ((u.get("hid") == "sha") and (u.get("kind") == "hero")))))))
	self.player = _orf(_find(self.units, (func(u = null): return u.get("isPlayer"))), func(): return _find(self.units, (func(u = null): return (u.get("kind") == "hero"))))
	if (self.o.get("gear") or self.o.get("charm")):
		self.equip(self.player, (self.o.get("gear") if self.o.get("gear") else []), self.o.get("charm"))
	if self.o.get("practice"):
		var P = self.player
		P.lvl = 9.0
		self.restat(P)
		P.hp = P.get("max")
		var L = _g(MAP.get("lanes"), 0.0)
		var mid = float(int(float(L.size())) >> 1)
		var at = (func(k = null, s = null): return _f47(L, mid, k, s))
		_assign(P, [_call(at, [-5.0, 0.0])])
		P.dir = atan2((_gn(_g(L, mid), 0.0) - P.get("x", NAN)), (_gn(_g(L, mid), 1.0) - P.get("z", NAN)))
		self.boss.wakeT = 4.0
		self.waveT = 1000000000.0
		_each(_filter(self.units, (func(u = null): return ((u.get("kind") == "hero") and (not _same(u, P))))), (func(u = null, i = null): return _f48(at, P, u, i)))
	for u in self.units:
		if (u.get("kind") == "hero"):
			pushIn(u, 0.5)

func emit(type = null, o = null):
	_push(self.ev, _assign({"type": type}, [o]))

func after(t = null, fn = null):
	_push(self.timers, {"t": t, "fn": fn})

func unit(o = null):
	var u = _assign({"team": 0.0, "shI": 0.0, "ward": 0.0, "wardT": 0.0, "wardBy": null, "hopN": 0.0, "hopT": 0.0, "hopI": 2.0, "hold": 0.0, "held": 0.0, "heldT": 0.0, "ambush": 0.0, "slamT": 0.0, "slamN": 0.0, "slamAb": 0.0, "slamBy": null, "rotN": 0.0, "rotT": 0.0, "rotK": 0.0, "rotAb": 0.0, "rotBy": null, "sinkD": 1.0, "fearX": 0.0, "fearZ": 0.0, "wetT": 0.0, "wetA": 0.0, "slim": 0.0, "id": _incm(self, "id", 1.0, false), "x": 0.0, "z": 0.0, "y": 0.0, "dir": 0.0, "r": 0.55, "hp": 100.0, "max": 100.0, "dr": 0.0, "spd": 5.0, "st": newSt(), "slowA": 0.0, "hasteA": 0.0, "sh": 0.0, "shT": 0.0, "kx": 0.0, "kz": 0.0, "act": null, "atkCd": 0.0, "combo": 0.0, "comboT": 0.0, "dead": false, "dots": [], "moving": 0.0, "scale": 1.0, "dmgT": -9.0}, [o])
	_push(self.units, u)
	return u

func struct(kind = null, team = null, x = null, z = null, tier = null):
	var hp = (TUNE.get("coreHp") if (kind == "core") else _g(TUNE.get("towerHp"), (0.0 if ((1.0 - tier) > 0.0) else 1.0)))
	var u = self.unit({"kind": kind, "team": team, "x": x, "z": z, "tier": tier, "r": (2.9 if (kind == "core") else 1.55), "hp": hp, "max": hp, "dir": (PI if (team == 0.0) else 0.0), "heat": 0.0})
	u.at = self.lanePos(u)
	_push(self.structs, u)

func hero(id = null, team = null, slot = null, isPlayer = null):
	var kit = (self.o.get("kit") if ((self.o.get("kit") and (team == 0.0)) and (slot == 0.0)) else ((_g(_g(self.o.get("kits"), team), slot) if _g(self.o.get("kits"), team) else _g(self.o.get("kits"), team)) if self.o.get("kits") else (_map([0.0, 0.0, 0.0, 0.0], (func(): return (1.0 if (self.rnd() < self.o.get("alts", NAN)) else 0.0))) if (self.o.get("alts") and (not isPlayer)) else null)))
	var D = kitOf(_g(HEROES, id), id, kit)
	var a = (-fwd(team))
	var u = self.unit({"kind": "hero", "hid": id, "D": D, "kit": kit, "team": team, "slot": slot, "isPlayer": isPlayer, "lvl": 1.0, "xp": 0.0, "res": meterAt(D.get("res")), "cds": [0.0, 0.0, 0.0, 0.0], "dodgeCd": 0.0, "x": (((slot - 1.0) * 3.0) * (1.0 if (self.o.get("mode", NAN) > 1.0) else 0.0)), "z": (a * (MAP.get("core", NAN) - 5.0)), "dir": (0.0 if team else PI), "r": 0.6, "powB": 1.0, "atkB": 1.0, "spdB": 1.0, "cdB": 0.0, "ls": 0.0, "burn": 0.0, "asB": 0.0, "siege": 1.0, "dr": (D.get("dr") if D.get("dr") else 0.0), "boons": [], "offers": [], "cmd": {"mx": 0.0, "mz": 0.0, "ax": 0.0, "az": (a * -1.0), "ad": 6.0, "atk": false, "cast": -1.0, "dodge": false}, "ai": {"t": (self.rnd() * 0.3), "mode": "push"}, "k": 0.0, "d": 0.0, "as": 0.0, "stoneT": 0.0, "dmgDone": 0.0, "ride": 0.0, "actT": -9.0, "stats": {"heal": 0.0, "shield": 0.0, "guard": 0.0, "hold": 0.0}, "fed": 0.0, "aided": {}, "shBy": null, "guT": 0.0, "guN": 0.0, "you": ((team == 0.0) and (slot == 0.0)), "dmgMul": (self.df.get("dmg") if (team == 1.0) else (1.0 if (slot == 0.0) else self.df.get("ally"))), "skill": (self.df if (team == 1.0) else ((self.o.get("bot") if (slot == 0.0) else false) if (self.o.get("bot") if (slot == 0.0) else false) else TUNE.get("allySkill"))), "maxB": ((self.df.get("hp", NAN) if (team == 1.0) else 1.0) * ((_g(TUNE.get("duel"), id) if (self.o.get("mode") == 1.0) else false) if (_g(TUNE.get("duel"), id) if (self.o.get("mode") == 1.0) else false) else 1.0))})
	self.restat(u)
	u.hp = u.get("max")
	return u

func restat(u = null):
	var D = u.get("D")
	var m = ((D.get("hp", NAN) + (D.get("hpL", NAN) * (u.get("lvl", NAN) - 1.0))) * u.get("maxB", NAN))
	var f = ((u.get("hp", NAN) / u.get("max", NAN)) if u.get("max") else 1.0)
	_put(u, "max", m)
	u.hp = (clamp_(f, 0.0, 1.0) * m)
	u.spd = (D.get("spd", NAN) * u.get("spdB", NAN))

func pow(u = null):
	return ((self.pow(u.get("owner")) * 0.5) if u.get("owner") else (((((1.0 + (0.085 * (u.get("lvl", NAN) - 1.0))) * u.get("powB", NAN)) * u.get("dmgMul", NAN)) * (1.2 if u.get("st").get("peach") else 1.0)) if u.get("D") else 1.0))

func atkd(u = null):
	return (((((u.get("D").get("atk", NAN) + (u.get("D").get("atkL", NAN) * (u.get("lvl", NAN) - 1.0))) * u.get("atkB", NAN)) * u.get("dmgMul", NAN)) * (1.2 if u.get("st").get("peach") else 1.0)) * (1.3 if u.get("st").get("giant") else 1.0))

func foes(u = null, f = null):
	return _filter(self.units, (func(e = null): return (((not f) if (not f) else _call(f, [e])) if (((not e.get("dead")) and (not _same(e.get("team"), u.get("team")))) and (not e.get("sleep"))) else ((not e.get("sleep")) if ((not e.get("dead")) and (not _same(e.get("team"), u.get("team")))) else ((not e.get("dead")) and (not _same(e.get("team"), u.get("team"))))))))

func attackable(e = null):
	if e.get("sleep"):
		return false
	if ((not (e.get("kind") == "tower")) and (not (e.get("kind") == "core"))):
		return true
	return (not _some(self.units, (func(o = null): return ((o.get("tier", NAN) < e.get("tier", NAN)) if (((not o.get("dead")) and _same(o.get("team"), e.get("team"))) and (o.get("kind") == "tower")) else ((o.get("kind") == "tower") if ((not o.get("dead")) and _same(o.get("team"), e.get("team"))) else ((not o.get("dead")) and _same(o.get("team"), e.get("team"))))))))

func hurt(src = null, e = null, amt = null, o = null):
	if o == null: o = {}
	if ((((not e) or e.get("dead")) or e.get("sleep")) or self.over):
		return 0.0
	var S = ((src.get("owner") if src.get("owner") else src) if src else src)
	var str_ = ((e.get("kind") == "tower") or (e.get("kind") == "core"))
	if (e.get("st").get("inv", NAN) > 0.0):
		self.emit("txt", {"x": e.get("x"), "z": e.get("z"), "y": 2.4, "s": "Immune", "c": "#ffe9a8", "to": e.get("id")})
		return 0.0
	if str_:
		if (not self.attackable(e)):
			if (S and S.get("isPlayer")):
				self.emit("txt", {"x": e.get("x"), "z": e.get("z"), "y": 4.0, "s": "Warded", "c": "#cfd8e6", "to": e.get("id")})
			return 0.0
		amt *= ((((((_call(TUNE.get("structMul"), [self.t]) * (lerp_(_g(self.df.get("wall"), (0.0 if (self.o.get("mode") == 1.0) else 1.0)), 1.0, clamp_(((self.t - (self.df.get("wallT") if self.df.get("wallT") else 175.0)) / 50.0), 0.0, 1.0)) if (e.get("team") == 1.0) else 1.0)) * (1.35 if (self.o.get("mode") == 1.0) else 1.0)) * (0.35 if (self.t < (_g(self.wardT, e.get("team")) if _g(self.wardT, e.get("team")) else 0.0)) else 1.0)) * (0.5 if o.get("ab") else 1.0)) * ((S.get("siege") if S else S) if (S.get("siege") if S else S) else 1.0)) * (lerp_(0.22, 1.0, clamp_(((self.t - 172.0) / 16.0), 0.0, 1.0)) if (e.get("kind") == "core") else 1.0))
		if (not _some(self.units, (func(m = null): return ((dist(m, e) < 11.0) if (((not m.get("dead")) and (not _same(m.get("team"), e.get("team")))) and ((m.get("kind") == "minion") or (m.get("kind") == "boss"))) else (((m.get("kind") == "minion") or (m.get("kind") == "boss")) if ((not m.get("dead")) and (not _same(m.get("team"), e.get("team")))) else ((not m.get("dead")) and (not _same(m.get("team"), e.get("team"))))))))):
			amt *= 0.45
	if (S and (S.get("team", NAN) < 2.0)):
		amt *= (1.0 + (TUNE.get("shrine").get("dmg", NAN) * _gn(self.held, S.get("team"))))
	if (S and (S.get("st").get("weak", NAN) > 0.0)):
		amt *= (1.0 - TUNE.get("aid").get("weak", NAN))
	if ((src and (src.get("kind") == "minion")) and (e.get("kind") == "hero")):
		amt *= 0.7
	if e.get("you"):
		amt *= self.df.get("toYou", NAN)
	if (((o.get("dot") == 1.0) and S) and (S.get("set2") == "furnace")):
		amt *= 1.5
	var dr = e.get("dr")
	if (e.get("hid") == "sha"):
		dr = (1.0 - ((1.0 - dr) * (1.0 - ((0.25 * e.get("res", NAN)) / 100.0))))
	amt *= (1.0 - dr)
	if (((((e.get("ward", NAN) > 0.0) and S) and (not (S.get("kind") == "minion"))) and (not o.get("dot"))) and (amt > 12.0)):
		amt -= self.skull(e, S, amt)
	if (((((S and S.get("D")) and (not (o.get("crit") == false))) and (not o.get("ab"))) and (not o.get("dot"))) and (self.rnd() < 0.12)):
		amt *= 1.6
		o.isCrit = true
	if ((e.get("kind") == "hero") and float(_g(self.rivers, e.get("team")).size())):
		self.swell(e, amt)
	if ((((e.get("st").get("guise", NAN) > 0.0) and S) and (S.get("kind") == "hero")) and (not o.get("dot"))):
		e.get("st").guise = 0.0
	if (((e.get("kind") == "hero") and (not (e.get("hid") == "bajie"))) and (e.get("hp", NAN) < (e.get("max", NAN) * TUNE.get("aid").get("guardAt", NAN)))):
		amt -= self.guard(S, e, amt)
	var left = amt
	if (e.get("sh", NAN) > 0.0):
		var a = minf(e.get("sh", NAN), left)
		e.sh -= a
		left -= a
		if e.get("shBy"):
			e.get("shBy").get("stats").shield += a
			self.fill(e.get("shBy"), a, (2.0 if (e.get("shI") == 3.0) else 1.0))
	var took = (minf(left, maxf(0.0, e.get("hp", NAN))) + (amt - left))
	e.hp -= left
	e.dmgT = self.t
	e.lastBy = (S if S else e.get("lastBy"))
	if (((e.get("kind") == "boss") and S) and (S.get("team", NAN) < 2.0)):
		e.agT = self.t
		e.byT = S.get("team")
	if (S and (S.get("kind") == "hero")):
		if (not o.get("dot")):
			S.actT = self.t
		e.lastHero = S
		e.lastHeroT = self.t
		S.dmgDone += amt
		self.fill(S, (took * (1.0 if (e.get("kind") == "hero") else TUNE.get("ult").get("rest", NAN))), ((o.get("ab") if o.get("ab") else o.get("da")) if (o.get("ab") if o.get("ab") else o.get("da")) else 0.0))
		if (e.get("kind") == "hero"):
			S.agg = self.t
			_put(_orset(e, "assist", {}), S.get("id"), self.t)
	if (((S and S.get("ls")) and (not str_)) and (S.get("kind") == "hero")):
		self.heal(S, ((amt * S.get("ls", NAN)) * (1.0 if (e.get("kind") == "hero") else 0.5)), true)
	if ((o.get("heal") and S) and (not str_)):
		self.heal(S, (amt * o.get("heal", NAN)))
	self.emit("dmg", {"x": e.get("x"), "z": e.get("z"), "to": e.get("id"), "from": (S.get("id") if S else 0.0), "n": amt, "crit": o.get("isCrit"), "dot": o.get("dot"), "k": e.get("kind"), "ult": (1.0 if (o.get("ab") == 2.0) else 0.0)})
	if (((((e.get("hid") == "wukong") and (not e.get("owner"))) and (e.get("hp", NAN) < (e.get("max", NAN) * 0.3))) and (e.get("hp", NAN) > 0.0)) and (self.t > e.get("stoneT", NAN))):
		e.stoneT = (self.t + 35.0)
		self.shield(e, (e.get("max", NAN) * 0.22), 4.0)
		self.emit("fx", {"n": "stone", "u": e.get("id")})
	if ((e.get("hp", NAN) <= 0.0) and (not (e.get("set3") and self.cheat(e, S)))):
		if ((e.get("kind") == "boss") and (e.get("team") == 2.0)):
			self.tame(e, S)
		else:
			self.kill(e, S)
	return amt

func heal(u = null, n = null, quiet = null, by = null):
	if u.get("dead"):
		return
	if (u.get("st").get("weak", NAN) > 0.0):
		n *= (1.0 - TUNE.get("aid").get("wilt", NAN))
	var b = u.get("hp")
	u.hp = minf(u.get("max", NAN), (u.get("hp", NAN) + n))
	if ((not quiet) and ((u.get("hp", NAN) - b) > 8.0)):
		self.emit("heal", {"x": u.get("x"), "z": u.get("z"), "to": u.get("id"), "n": (u.get("hp", NAN) - b), "by": by})

func shield(u = null, n = null, t = null, by = null, i = null):
	if (n < u.get("sh", NAN)):
		return
	u.sh = n
	u.shT = t
	u.shBy = (by if (by and (not _same(by, u))) else null)
	u.shI = (3.0 if (i == 3.0) else 0.0)

func fill(u = null, n = null, k = null):
	var K = TUNE.get("ult")
	if (((((not u) or (not (u.get("kind") == "hero"))) or (k == 2.0)) or (not (_gn(u.get("cds"), 3.0) > 0.0))) or (not (n > 0.0))):
		return
	_put(u.get("cds"), 3.0, maxf(0.0, (_gn(u.get("cds"), 3.0) - ((n * (K.get("ab", NAN) if k else 1.0)) / ((_g(K.get("per"), u.get("hid")) if _g(K.get("per"), u.get("hid")) else 100.0) * (1.0 + (0.085 * (self.lvA - 1.0))))))))

func friends(u = null, r = null, f = null):
	return _filter(self.units, (func(e = null): return _and(((dist(u, e) < r) if ((((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not _same(e, u))) and (not e.get("dead"))) else ((not e.get("dead")) if (((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not _same(e, u))) else ((not _same(e, u)) if ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) else ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team")))))), func(): return ((not f) if (not f) else _call(f, [e])))))

func aidK(e = null):
	var K = TUNE.get("aid")
	return ((1.0 - (K.get("tire", NAN) * minf(1.0, ((e.get("fed") if e.get("fed") else 0.0) / K.get("full", NAN))))) * lerp_(1.0, K.get("late"), clamp_(((self.t - TUNE.get("surgeAt", NAN)) / 90.0), 0.0, 1.0)))

func aid(u = null, e = null, k = null, n = null, by = null, t = null):
	if t == null: t = 3.0
	if (e.get("dead") or self.over):
		return
	if (k == "heal"):
		n *= self.aidK(e)
		var b = e.get("hp")
		self.heal(e, n, false, (null if _same(e, u) else u.get("id")))
		n = (e.get("hp", NAN) - b)
		e.fed += (n / e.get("max", NAN))
		if (not _same(e, u)):
			u.get("stats").heal += n
			self.fill(u, n, (2.0 if (by == 3.0) else (1.0 if (by >= 0.0) else 0.0)))
		if (n < 4.0):
			return
	else:
		if (k == "shield"):
			n *= self.aidK(e)
			if (n <= e.get("sh", NAN)):
				return
			self.shield(e, n, t, u, by)
			self.emit("shield", {"x": e.get("x"), "z": e.get("z"), "to": e.get("id"), "by": u.get("id"), "n": n})
		else:
			if (k == "haste"):
				if ((e.get("st").get("haste", NAN) > 0.4) and (e.get("hasteA", NAN) >= n)):
					return
				self.haste(e, n, t)
			else:
				if (k == "cleanse"):
					if (not (((e.get("st").get("slow", NAN) > 0.15) or (e.get("st").get("root", NAN) > 0.15)) or (e.get("rotN", NAN) > 0.0))):
						return
					var _t49 = 0.0
					e.rotN = _t49
					e.slowA = _t49
					e.get("st").root = _t49
					e.get("st").slow = _t49
	if (not _same(e, u)):
		_put(e.get("aided"), u.get("id"), self.t)
	self.emit("aid", {"k": k, "u": u.get("id"), "to": e.get("id"), "n": n, "t": t, "i": by, "x": e.get("x"), "z": e.get("z")})

func guard(S = null, e = null, amt = null):
	var K = TUNE.get("aid")
	var g = _find(self.units, (func(b = null): return ((dist(b, e) < K.get("guardR", NAN)) if ((((((b.get("hid") == "bajie") and (b.get("kind") == "hero")) and (not _same(b, e))) and _same(b.get("team"), e.get("team"))) and (not b.get("dead"))) and (b.get("hp", NAN) > (b.get("max", NAN) * 0.25))) else ((b.get("hp", NAN) > (b.get("max", NAN) * 0.25)) if (((((b.get("hid") == "bajie") and (b.get("kind") == "hero")) and (not _same(b, e))) and _same(b.get("team"), e.get("team"))) and (not b.get("dead"))) else ((not b.get("dead")) if ((((b.get("hid") == "bajie") and (b.get("kind") == "hero")) and (not _same(b, e))) and _same(b.get("team"), e.get("team"))) else (_same(b.get("team"), e.get("team")) if (((b.get("hid") == "bajie") and (b.get("kind") == "hero")) and (not _same(b, e))) else ((not _same(b, e)) if ((b.get("hid") == "bajie") and (b.get("kind") == "hero")) else ((b.get("hid") == "bajie") and (b.get("kind") == "hero")))))))))
	if (not g):
		return 0.0
	var n = (amt * K.get("guard", NAN))
	if (g.get("st").get("inv", NAN) > 0.0):
		return n
	var left = (n * (1.0 - g.get("dr", NAN)))
	if (g.get("sh", NAN) > 0.0):
		var a = minf(g.get("sh", NAN), left)
		g.sh -= a
		left -= a
		if g.get("shBy"):
			g.get("shBy").get("stats").shield += a
			self.fill(g.get("shBy"), a, (2.0 if (g.get("shI") == 3.0) else 1.0))
	g.hp = maxf(1.0, (g.get("hp", NAN) - left))
	g.dmgT = self.t
	g.get("stats").guard += n
	self.fill(g, n, 0.0)
	_put(e.get("aided"), g.get("id"), self.t)
	g.guN += n
	if ((self.t > g.get("guT", NAN)) and (g.get("guN", NAN) > 8.0)):
		g.guT = (self.t + 0.5)
		self.emit("aid", {"k": "guard", "u": g.get("id"), "to": e.get("id"), "n": g.get("guN"), "t": 0.0, "i": -1.0, "x": e.get("x"), "z": e.get("z")})
		g.guN = 0.0
	return n

func hinder(u = null, e = null, k = null, n = null, t = null):
	var old = (e.get("st").get("slow") if (k == "slow") else (e.get("st").get("weak") if (k == "weaken") else maxf(e.get("st").get("stun", NAN), e.get("st").get("root", NAN))))
	if (not ((u and (u.get("kind") == "hero")) and (e.get("kind") == "hero"))):
		return
	u.get("stats").hold += maxf(0.0, (t - maxf(0.0, (old if old else 0.0))))
	if (not (old > 0.1)):
		self.emit("aid", {"k": k, "u": u.get("id"), "to": e.get("id"), "n": n, "t": t, "i": -1.0, "x": e.get("x"), "z": e.get("z")})

func haste(u = null, a = null, t = null):
	u.get("st").haste = maxf((u.get("st").get("haste") if u.get("st").get("haste") else 0.0), t)
	u.hasteA = a

func status(src = null, e = null, o = null):
	if (((e.get("dead") or (e.get("kind") == "tower")) or (e.get("kind") == "core")) or (e.get("st").get("inv", NAN) > 0.0)):
		return
	if (o.get("rot") and src):
		self.rot(src, e, o.get("rot"), (o.get("ab") if o.get("ab") else 0.0))
	if (o.get("keep") and (e.get("rotN", NAN) > 0.0)):
		e.rotT = TUNE.get("rot").get("t")
	if (e.get("kind") == "boss"):
		if o.get("slow"):
			e.get("st").slow = maxf((e.get("st").get("slow") if e.get("st").get("slow") else 0.0), (o.get("slowT") if o.get("slowT") else 1.5))
			e.slowA = maxf(e.get("slowA", NAN), (o.get("slow", NAN) * 0.4))
		if o.get("burn"):
			_push(e.get("dots"), {"src": src, "dps": o.get("burn"), "t": (o.get("burnT") if o.get("burnT") else 3.0), "tick": 0.0, "da": (o.get("ab") if o.get("ab") else 0.0)})
		return
	var ten = (0.4 if e.get("st").get("giant") else 1.0)
	if true:
		var hold = (maxf(maxf((o.get("stun") if o.get("stun") else 0.0), (o.get("root") if o.get("root") else 0.0)), (o.get("air") if o.get("air") else 0.0)) * ten)
		if (hold > 0.25):
			self.hinder(src, e, "hold", 1.0, hold)
		if (o.get("slow", NAN) >= 0.2):
			self.hinder(src, e, "slow", o.get("slow"), (o.get("slowT") if o.get("slowT") else 1.5))
		if o.get("weak"):
			self.hinder(src, e, "weaken", TUNE.get("aid").get("weak"), o.get("weak"))
			e.get("st").weak = maxf((e.get("st").get("weak") if e.get("st").get("weak") else 0.0), o.get("weak", NAN))
	if o.get("stun"):
		e.get("st").stun = maxf((e.get("st").get("stun") if e.get("st").get("stun") else 0.0), (o.get("stun", NAN) * ten))
		e.casting = null
	if o.get("root"):
		e.get("st").root = maxf((e.get("st").get("root") if e.get("st").get("root") else 0.0), (o.get("root", NAN) * ten))
	if o.get("slow"):
		e.get("st").slow = maxf((e.get("st").get("slow") if e.get("st").get("slow") else 0.0), (o.get("slowT") if o.get("slowT") else 1.5))
		e.slowA = maxf((e.get("slowA", NAN) if (e.get("st").get("slow", NAN) > 0.0) else 0.0), o.get("slow", NAN))
	if o.get("air"):
		e.get("st").stun = maxf((e.get("st").get("stun") if e.get("st").get("stun") else 0.0), (o.get("air", NAN) * ten))
		e.get("st").air = (o.get("air", NAN) * ten)
		e.airD = (o.get("air", NAN) * ten)
	if (o.get("kb") and src):
		var dx = (e.get("x", NAN) - (o.get("kx") if o.get("kx") != null else src.get("x", NAN)))
		var dz = (e.get("z", NAN) - (o.get("kz") if o.get("kz") != null else src.get("z", NAN)))
		if (not (o.get("kd") == null)):
			dx = sin(o.get("kd", NAN))
			dz = cos(o.get("kd", NAN))
		var l = _or(hyp(dx, dz), 1.0)
		e.kx = ((((dx / l) * o.get("kb", NAN)) * 5.0) * ten)
		e.kz = ((((dz / l) * o.get("kb", NAN)) * 5.0) * ten)
	if (o.get("pull") and src):
		var dx2 = (src.get("x", NAN) - e.get("x", NAN))
		var dz2 = (src.get("z", NAN) - e.get("z", NAN))
		var l2 = _or(hyp(dx2, dz2), 1.0)
		var k = (maxf(0.0, (l2 - 1.6)) * ten)
		e.kx = (((dx2 / l2) * k) * 5.0)
		e.kz = (((dz2 / l2) * k) * 5.0)
	if o.get("sink"):
		var _t50 = (o.get("sink", NAN) * ten)
		e.sinkD = _t50
		e.get("st").sink = _t50
		e.get("st").stun = maxf((e.get("st").get("stun") if e.get("st").get("stun") else 0.0), (o.get("sink", NAN) * ten))
		e.casting = null
	if (o.get("fear") and src):
		if (e.get("kind") == "hero"):
			e.get("st").fear = maxf((e.get("st").get("fear") if e.get("st").get("fear") else 0.0), (o.get("fear", NAN) * ten))
			e.fearX = src.get("x")
			e.fearZ = src.get("z")
			e.casting = null
			self.emit("txt", {"x": e.get("x"), "z": e.get("z"), "y": 2.6, "s": "Terrified", "c": "#e0b0ff", "to": e.get("id")})
		else:
			e.get("st").stun = maxf((e.get("st").get("stun") if e.get("st").get("stun") else 0.0), 0.6)
	if (o.get("slam") and src):
		e.slamT = (self.t + 0.55)
		e.slamN = o.get("slam")
		e.slamBy = src
		e.slamAb = (o.get("ab") if o.get("ab") else 1.0)
	if (o.get("tug") and src):
		e.kx = (((((o.get("kx") if o.get("kx") != null else src.get("x", NAN)) - e.get("x", NAN)) * o.get("tug", NAN)) * 5.0) * ten)
		e.kz = (((((o.get("kz") if o.get("kz") != null else src.get("z", NAN)) - e.get("z", NAN)) * o.get("tug", NAN)) * 5.0) * ten)
	if o.get("burn"):
		_push(e.get("dots"), {"src": src, "dps": o.get("burn"), "t": (o.get("burnT") if o.get("burnT") else 3.0), "tick": 0.0, "da": (o.get("ab") if o.get("ab") else 0.0)})

func hit(src = null, e = null, o = null):
	var a = (self.hurt(src, e, o.get("dmg"), o) if o.get("dmg") else 0.0)
	if (not e.get("dead")):
		self.status(src, e, o)
	self.emit("hit", {"x": e.get("x"), "z": e.get("z"), "to": e.get("id"), "by": (src.get("id") if src else null), "look": (o.get("look") if o.get("look") else (src.get("hid") if src else src)), "big": o.get("big")})
	return a

func circle(u = null, x = null, z = null, r = null, o = null, ok = null):
	var n = 0.0
	for e in self.foes(u):
		if ((hyp((e.get("x", NAN) - x), (e.get("z", NAN) - z)) < (r + e.get("r", NAN))) and ((not ok) or _call(ok, [e]))):
			self.hit(u, e, o)
			n += 1.0
	return n

func cone(u = null, d = null, range_ = null, half = null, o = null):
	var n = 0.0
	for e in self.foes(u):
		var D = dist(u, e)
		if ((D < (range_ + e.get("r", NAN))) and ((D < (1.2 + e.get("r", NAN))) or (absf(angDiff(atan2((e.get("x", NAN) - u.get("x", NAN)), (e.get("z", NAN) - u.get("z", NAN))), d)) < (half + (e.get("r", NAN) / maxf(1.0, D)))))):
			self.hit(u, e, o)
			n += 1.0
	return n

func line(u = null, d = null, len_ = null, w = null, o = null):
	var sx = sin(d)
	var sz = cos(d)
	var n = 0.0
	for e in self.foes(u):
		var dx = (e.get("x", NAN) - u.get("x", NAN))
		var dz = (e.get("z", NAN) - u.get("z", NAN))
		var a = ((dx * sx) + (dz * sz))
		var b = absf(((dx * sz) - (dz * sx)))
		if (((a > -0.6) and (a < (len_ + e.get("r", NAN)))) and (b < ((w / 2.0) + e.get("r", NAN)))):
			self.hit(u, e, (_call(o, [e, a]) if (_type(o) == "function") else o))
			n += 1.0
	return n

func proj(o = null):
	if (((self.storm and (not o.get("sure"))) and (not (o.get("look") == "flood"))) and (not (o.get("look") == "dragonhit"))):
		_put(o, "range", minf((o.get("range") if o.get("range") != null else 12.0), 6.5))
	_push(self.projs, _assign({"id": _incm(self, "id", 1.0, false), "hit": JMap.new(), "trav": 0.0, "spd": 20.0, "range": 12.0, "r": 0.4, "y": 1.2}, [o]))

func zone(o = null):
	var z = _assign({"id": _incm(self, "id", 1.0, false), "t": 0.0, "dur": 3.0, "tick": 0.5, "tk": 0.0, "r": 3.0}, [o])
	_push(self.zones, z)
	self.emit("zone", {"z": z})
	return z

func dash(u = null, d = null, dd = null, spd = null, o = null):
	if o == null: o = {}
	if o.get("h"):
		var T = self.landing(u, d, dd)
		if (not _same(T, dd)):
			spd *= (T / dd)
			dd = T
	u.dash = _assign({"sx": sin(d), "sz": cos(d), "spd": spd, "t": 0.0, "dur": (dd / spd), "hit": JMap.new(), "h": 0.0}, [o])

func landing(u = null, d = null, dd = null):
	var S = sin(d)
	var C = cos(d)
	var ok = (func(l = null): return (walkDist((u.get("x", NAN) + (S * l)), (u.get("z", NAN) + (C * l))) < -0.4))
	if _call(ok, [dd]):
		return dd
	if true:
		var k = 1.0
		while (k < 24.0):
			if (((dd - (k * 0.5)) > 0.0) and _call(ok, [(dd - (k * 0.5))])):
				return (dd - (k * 0.5))
			if ((k < 8.0) and _call(ok, [(dd + (k * 0.5))])):
				return (dd + (k * 0.5))
			k += 1.0
	return 0.5

func kill(e = null, S = null):
	var lit = ((not _same(e.get("team"), S.get("team"))) if ((S and (S.get("set3") == "furnace")) and float(e.get("dots").size())) else (float(e.get("dots").size()) if (S and (S.get("set3") == "furnace")) else ((S.get("set3") == "furnace") if S else S)))
	e.dead = true
	e.hp = 0.0
	e.deadT = self.t
	e.casting = null
	e.dash = null
	self.emit("death", {"u": e, "by": S})
	if e.get("boom"):
		self.burst(e)
	if lit:
		self.emit("fx", {"n": "blaze", "x": e.get("x"), "z": e.get("z"), "r": 3.2, "d": 0.0, "team": S.get("team")})
		self.circle(S, e.get("x"), e.get("z"), 3.2, {"dmg": (40.0 * self.pow(S)), "burn": (10.0 * self.pow(S)), "burnT": 2.0, "look": "fire"})
	if (e.get("rotN", NAN) > 0.0):
		self.rotLeap(e)
	var giveXp = (func(n = null, r = null): return _f52(e, n, r))
	for b in self.units:
		if (((((b.get("hid") == "bone") and (b.get("kind") == "hero")) and (not b.get("dead"))) and (dist(b, e) < 10.0)) and (not _same(e, b))):
			self.gather(b, e)
	if (e.get("kind") == "minion"):
		_call(giveXp, [(46.0 if e.get("big") else 20.0)])
	if (e.get("kind") == "hero"):
		var K = (S if (S and (S.get("kind") == "hero")) else (e.get("lastHero") if (e.get("lastHero") and ((self.t - e.get("lastHeroT", NAN)) < 8.0)) else null))
		var run = self.streaks(K, e)
		_incm(self.kills, other(e.get("team")), 1.0, false)
		e.d += 1.0
		if K:
			K.k += 1.0
			self.xp(K, 60.0)
			for id in _keys(K.get("aided")):
				if (((self.t - _gn(K.get("aided"), id)) < 5.0) and (not (e.get("assist") and ((self.t - _gn(e.get("assist"), id)) < 8.0)))):
					var a = _find(self.units, (func(h = null): return _same(h.get("id"), _num(id))))
					if a:
						a.as += 1.0
			for id2 in _keys((e.get("assist") if e.get("assist") else {})):
				if ((not _same(_num(id2), K.get("id"))) and ((self.t - _gn(e.get("assist"), id2)) < 8.0)):
					var a2 = _find(self.units, (func(h = null): return _same(h.get("id"), _num(id2))))
					if a2:
						a2.as += 1.0
		e.assist = {}
		e.lastHero = null
		e.lastHeroT = -99.0
		_call(giveXp, [(80.0 + (8.0 * e.get("lvl", NAN)))])
		e.respawn = ((3.5 + (e.get("lvl", NAN) * 0.65)) + (maxf(0.0, (self.t - 180.0)) * TUNE.get("lateFall", NAN)))
		if (MAP.get("gim") == "souls"):
			var q = {"id": _incm(self, "id", 1.0, false), "x": e.get("x"), "z": e.get("z"), "u": e, "t": 9.0}
			pushIn(q, 1.0)
			_push(self.souls, q)
		e.st = newSt()
		e.dots = []
		e.sh = 0.0
		e.fed = 0.0
		e.aided = {}
		e.scale = 1.0
		self.emit("kill", _assign({"e": e, "by": (K if K else S)}, [run]))
	if (e.get("kind") == "tower"):
		_each(self.units, (func(h = null): return (self.xp(h, 90.0) if ((h.get("kind") == "hero") and (not _same(h.get("team"), e.get("team")))) else ((h.get("kind") == "hero") and (not _same(h.get("team"), e.get("team")))))))
		if (self.t < 195.0):
			_put(self.wardT, e.get("team"), (self.t + 20.0))
		self.emit("tower", {"team": e.get("team"), "tier": e.get("tier")})
	if (e.get("kind") == "boss"):
		_call(giveXp, [120.0])
		self.emit("bossdown", {"u": e, "by": S})
	if (e.get("kind") == "core"):
		self.finish(other(e.get("team")), "core")

func finish(team = null, why = null):
	if self.over:
		return
	self.over = {"team": team, "why": why, "t": self.t}
	self.emit("over", {"team": team, "why": why})

func xp(u = null, n = null):
	if self.o.get("practice"):
		return
	u.xp += n
	while ((u.get("lvl", NAN) < TUNE.get("maxLevel", NAN)) and (u.get("xp", NAN) >= _call(TUNE.get("levelXp"), [u.get("lvl")]))):
		u.xp -= _call(TUNE.get("levelXp"), [u.get("lvl")])
		u.lvl += 1.0
		var h = u.get("hp")
		var m = u.get("max")
		self.restat(u)
		u.hp = (0.0 if u.get("dead") else minf(u.get("max", NAN), ((h + (u.get("max", NAN) - m)) + (u.get("max", NAN) * 0.1))))
		self.emit("level", {"u": u})
		if true:
			var n2 = 0.0
			var sum = 0.0
			for h2 in self.units:
				if ((h2.get("kind") == "hero") and (not h2.get("owner"))):
					n2 += 1.0
					sum += h2.get("lvl", NAN)
			self.lvA = ((sum / n2) if n2 else 1.0)
		if (((u.get("lvl") == 3.0) or (u.get("lvl") == 6.0)) or (u.get("lvl") == 9.0)):
			self.offer(u)

func offer(u = null):
	var pool = _slice(_sort(_filter(BOONS, (func(b = null): return ((not _has(u.get("boons"), b.get("id"))) and (not _some(u.get("offers"), (func(O = null): return _has(O, b))))))), (func(): return (self.rnd() - 0.5))), 0.0, 3.0)
	if u.get("isPlayer"):
		_push(u.get("offers"), pool)
		self.emit("offer", {})
	else:
		var w = (["pow", "cd", "spd", "hp"] if ((u.get("D").get("range", NAN) > 5.0) or u.get("D").get("sup")) else (["hp", "dr", "atk", "ls"] if (u.get("D").get("role") == "Tank") else ["atk", "as", "ls", "pow", "burn"]))
		self.boon(u, _or(_find(pool, (func(b = null): return _has(w, b.get("id")))), _g(pool, 0.0)))

func boon(u = null, b = null):
	_push(u.get("boons"), b.get("id"))
	_call(b.get("f"), [u])
	self.restat(u)

func choose(i = null):
	var p = self.player
	var O = _g(p.get("offers"), 0.0)
	if (O and _g(O, i)):
		_shift(p.get("offers"))
		self.boon(p, _g(O, i))
		self.emit("boon", {"b": _g(O, i)})

func bestTarget(u = null, range_ = null, dir = null, half = null):
	if self.storm:
		range_ = minf(range_, 6.0)
	var best = null
	var bs = 1000000000.0
	for e in self.foes(u):
		var d = (dist(u, e) - e.get("r", NAN))
		if ((((d > range_) or (not self.attackable(e))) or self.unseen(e)) or (((u.get("D") and (u.get("D").get("range", NAN) > 5.0)) and (d > 2.0)) and (not sees(u.get("x"), u.get("z"), e.get("x"), e.get("z"))))):
			continue
		var a = (0.0 if (dir == null) else absf(angDiff(atan2((e.get("x", NAN) - u.get("x", NAN)), (e.get("z", NAN) - u.get("z", NAN))), dir)))
		if ((not (dir == null)) and (a > half)):
			continue
		var s = ((d + (a * 2.5)) + (-3.0 if (e.get("kind") == "hero") else (1.0 if (e.get("kind") == "pet") else (0.0 if (e.get("kind") == "minion") else (0.0 if (e.get("kind") == "boss") else -1.0)))))
		if (s < bs):
			bs = s
			best = e
	return best

func attack(u = null):
	if (u.get("st").get("guise", NAN) > 0.0):
		u.get("st").guise = 0.0
		u.ambush = (self.t + 0.7)
	var D = u.get("D")
	var melee = ((D.get("range", NAN) < 5.0) if (D.get("range", NAN) < 5.0) else D.get("sweep"))
	var c = u.get("cmd")
	var aim = atan2(c.get("ax", NAN), c.get("az", NAN))
	var g = (u.get("st").get("giant", NAN) > 0.0)
	var range_ = (minf(D.get("range", NAN), (6.0 if self.storm else 99.0)) * (1.5 if g else 1.0))
	var T = _orf((_find(self.units, (func(e = null): return (((dist(u, e) - e.get("r", NAN)) < ((range_ + (D.get("lunge") if D.get("lunge") else 0.0)) + 0.5)) if (_same(e.get("id"), c.get("tid")) and (not e.get("dead"))) else (_same(e.get("id"), c.get("tid")) and (not e.get("dead")))))) if c.get("tid") else c.get("tid")), func(): return self.bestTarget(u, (range_ + (D.get("lunge") if D.get("lunge") else 0.0)), (null if c.get("free") else aim), 1.1))
	var dir = (atan2((T.get("x", NAN) - u.get("x", NAN)), (T.get("z", NAN) - u.get("z", NAN))) if T else aim)
	u.dir = dir
	u.actT = self.t
	var step = fmod(u.get("combo", NAN), 3.0)
	u.combo += 1.0
	u.comboT = 1.6
	var fin = (step == 2.0)
	var spd = ((1.0 + u.get("asB", NAN)) + (0.34 if (u.get("st").get("rage", NAN) > 0.0) else 0.0))
	if (u.get("hid") == "bull"):
		spd *= (1.0 + (0.45 * (1.0 - (u.get("hp", NAN) / u.get("max", NAN)))))
	var per = ((D.get("as", NAN) / spd) * (1.35 if (fin and melee) else 1.0))
	u.atkCd = per
	u.act = {"n": (_s("atk") + _s(step)), "t": 0.0, "d": maxf(0.26, (per * 1.05))}
	u.atkSlow = (0.0 if D.get("glide") else (per * 0.7))
	if D.get("drain"):
		if T:
			self.drain(u, T, per, range_, fin)
		else:
			u.atkCd = 0.15
		return
	if melee:
		var land = (per * 0.32)
		if (T and D.get("lunge")):
			var gap = ((dist(u, T) - T.get("r", NAN)) - (D.get("range", NAN) * 0.62))
			if (gap > 0.3):
				var go = minf(gap, (D.get("lunge", NAN) + 0.6))
				self.dash(u, dir, go, 20.0)
				land = maxf(land, ((go / 20.0) + 0.02))
		self.after(land, (func(): return _f53(u, fin, g, D, range_, T, step)))
	else:
		self.after((per * 0.3), (func(): return _f56(u, D, range_, T, fin)))

func canCast(u = null, i = null):
	var a = _g(u.get("D").get("ab"), i)
	if ((i == 3.0) and (u.get("lvl", NAN) < 4.0)):
		return "Level 4"
	if (_gn(u.get("cds"), i) > 0.0):
		return "cd"
	if ((a.get("aim") == "dash") and (u.get("st").get("root", NAN) > 0.0)):
		return "Rooted"
	if ((u.get("res", NAN) < a.get("cost", NAN)) and (not (a.get("hops") and (u.get("hopN", NAN) > 0.0)))):
		return (_s("Not enough ") + _s(_g(METER, u.get("D").get("res"))))
	if ((((u.get("st").get("stun", NAN) > 0.0) or u.get("dead")) or u.get("casting")) or (u.get("dash") and (not u.get("dash").get("soft")))):
		return "busy"
	return ""

func cast(u = null, i = null):
	if self.canCast(u, i):
		return false
	var a = _g(u.get("D").get("ab"), i)
	var c = u.get("cmd")
	var d = atan2(c.get("ax", NAN), c.get("az", NAN))
	var ad = clamp_((c.get("ad") if c.get("ad") != null else a.get("range")), 1.5, (a.get("range") if a.get("range") else 1.0))
	if ((a.get("aim") == "dash") and (u.get("st").get("root", NAN) > 0.0)):
		return false
	u.actT = self.t
	if (u.get("st").get("guise", NAN) > 0.0):
		u.get("st").guise = 0.0
		u.ambush = (self.t + 1.0)
	if (not (a.get("hops") and (u.get("hopN", NAN) > 0.0))):
		u.res -= a.get("cost", NAN)
	_put(u.get("cds"), i, (a.get("cd", NAN) / (1.0 + u.get("cdB", NAN))))
	if a.get("hops"):
		u.hopN = ((u.get("hopN", NAN) if (u.get("hopN", NAN) > 0.0) else a.get("hops", NAN)) - 1.0)
		u.hopT = 2.6
		u.hopI = i
		if (u.get("hopN", NAN) > 0.0):
			_put(u.get("cds"), i, 0.1)
	if (not (a.get("aim") == "self")):
		u.dir = d
	u.act = {"n": (_s("ab") + _s(i)), "t": 0.0, "d": a.get("dur")}
	u.casting = {"i": i, "t": a.get("wind"), "d": d, "ad": ad, "x": (u.get("x", NAN) + (sin(d) * ad)), "z": (u.get("z", NAN) + (cos(d) * ad))}
	self.emit("cast", {"u": u.get("id"), "i": i})
	if (a.get("wind", NAN) <= 0.0):
		self.fire(u)
	return true

func fire(u = null):
	var c = u.get("casting")
	u.casting = null
	if ((not c) or u.get("dead")):
		return
	var i = c.get("i")
	var d = c.get("d")
	var a = _g(u.get("D").get("ab"), i)
	var p = self.pow(u)
	var F = (func(n = null, o = null): return _f58(u, d, n, o))
	var ab = (2.0 if (i == 3.0) else 1.0)
	pushIn(c, 0.0)
	if a.get("alt"):
		return self.fireAlt(u, i, c)
	var x = c.get("x")
	var z = c.get("z")
	var AB = {"wukong": [(func(): return _f59(F, a, u, d, p, ab)), (func(): return _f60(F, d, u)), (func(): return _f62(x, u, z, F, a, p, ab)), (func(): return _f64(F, u, p, ab, a, d))], "tang": [(func(): return _f66(F, u, d, a, p, ab)), (func(): return _f67(F, a, u, p, ab, d)), (func(): return _f69(F, u, d, a, p, ab)), (func(): return _f71(u, F, x, z, a, p, ab, d))], "sha": [(func(): return _f75(u, a, F, p, ab)), (func(): return _f76(u, x, z, a, p, ab, F)), (func(): return _f78(F, u, d, a, p, ab)), (func(): return _f80(F, a, u, d, p, ab))], "bajie": [(func(): return _f82(F, a, u, d, p, ab)), (func(): return _f83(F, u, a, p)), (func(): return _f87(F, u, d, a, p, ab)), (func(): return _f88(x, u, z, F, a, p, ab))], "dragon": [(func(): return self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "dir": d, "spd": 28.0, "cover": 1.0, "range": a.get("range"), "r": (a.get("width", NAN) / 2.0), "look": "lance", "pierce": 1.0, "o": {"dmg": (122.0 * p), "slow": 0.4, "slowT": 1.6, "ab": ab, "big": 1.0}})), (func(): return self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "rain", "r": a.get("radius"), "dur": 2.4, "tick": 0.4, "o": {"dmg": (37.0 * p), "slow": 0.25, "slowT": 0.6, "ab": ab}, "aidR": a.get("aid").get("r"), "aid": (func(e = null): return self.aid(u, e, "heal", ((22.0 if _same(e, u) else 32.0) * p), 1.0))})), (func(): return _f90(F, u, d, a, p, ab)), (func(): return _f91(F, a, u, d, p, ab))], "fan": [(func(): return _f92(F, a, u, d, p, ab)), (func(): return self.windWall(u, x, z, d)), (func(): return _f93(F, u, d, a, p, ab)), (func(): return _f94(F, a, u, d, p, ab))], "bull": [(func(): return _f97(F, a, u, d, p, ab)), (func(): return _f100(F, a, u, p, ab)), (func(): return _f101(F, u, d, a, p, ab)), (func(): return _f102(F, x, z, a, u, p, ab))], "bone": [(func(): return _f104(u, F, x, z, a, p, ab)), (func(): return _f105(u, a, d, p, ab)), (func(): return _f106(F, u, d)), (func(): return _f107(F, x, z, a, u, p, ab))]}
	_call(_g(_g(AB, u.get("hid")), i), [])

func wave():
	self.waveN += 1.0
	var late = (self.t > TUNE.get("surgeAt", NAN))
	var g = (1.0 + (0.2 * (self.t / 30.0)))
	var lane = fmod((self.waveN - 1.0), float(MAP.get("lanes").size()))
	var L = _g(MAP.get("lanes"), lane)
	for team in [0.0, 1.0]:
		var mk = (func(type = null, k = null): return _f109(g, team, L, lane, late, type, k))
		var n = (2.0 if (self.o.get("mode") == 1.0) else 3.0)
		if true:
			var k = 0.0
			while (k < n):
				_call(mk, ["melee", k])
				k += 1.0
		_call(mk, ["cast", 1.0])
		if ((fmod(self.waveN, 3.0) == 0.0) or late):
			_call(mk, ["big", 1.0])
	self.emit("wave", {"n": self.waveN})

func step(dt = null):
	if self.over:
		self.t += 0.0
		self.moveDead()
		return
	self.t += dt
	if (_put(self, "waveT", self.waveT - dt) <= 0.0):
		self.waveT = TUNE.get("waveEvery")
		self.wave()
	if self.o.get("practice"):
		var P = self.player
		if true:
			var i = 0.0
			while (i < 4.0):
				_put(P.get("cds"), i, maxf(0.0, (_gn(P.get("cds"), i) - (dt * 4.0))))
				i += 1.0
		P.dodgeCd -= (dt * 2.0)
		if (not P.get("dead")):
			P.res = minf(100.0, (P.get("res", NAN) + (45.0 * dt)))
		for u in self.units:
			if u.get("dummy"):
				if u.get("dead"):
					u.respawn = minf(u.get("respawn", NAN), 1.6)
					u.home = 1.0
				else:
					if u.get("home"):
						u.home = 0.0
						u.x = u.get("dummy").get("x")
						u.z = u.get("dummy").get("z")
					if ((self.t - u.get("dmgT", NAN)) > 2.0):
						u.hp = minf(u.get("max", NAN), (u.get("hp", NAN) + (u.get("max", NAN) * dt)))
	else:
		if ((not self.surged) and (self.t > TUNE.get("surgeAt", NAN))):
			self.surged = true
			self.emit("surge", {})
	if ((self.t >= TUNE.get("decreeAt", NAN)) and (not self.o.get("practice"))):
		var s = _map([0.0, 1.0], (func(T = null): return (_reduce(_filter(self.units, (func(u = null): return ((not u.get("dead")) if (_same(u.get("team"), T) and ((u.get("kind") == "tower") or (u.get("kind") == "core"))) else (((u.get("kind") == "tower") or (u.get("kind") == "core")) if _same(u.get("team"), T) else false)))), (func(a = null, u = null): return (a + (u.get("hp", NAN) / u.get("max", NAN)))), 0.0) + (_gn(self.kills, T) * 0.001))))
		self.finish((0.0 if (_gn(s, 0.0) >= _gn(s, 1.0)) else 1.0), "decree")
		return
	for p in self.peaches:
		if (not p.get("up")):
			if (_put(p, "t", p.get("t", NAN) - dt) <= 0.0):
				p.up = true
				self.emit("peach", {"p": p})
		else:
			for u2 in self.units:
				if (((u2.get("kind") == "hero") and (not u2.get("dead"))) and (hyp((u2.get("x", NAN) - p.get("x", NAN)), (u2.get("z", NAN) - p.get("z", NAN))) < 1.6)):
					p.up = false
					p.t = 38.0
					self.heal(u2, (u2.get("max", NAN) * 0.35))
					u2.get("st").peach = 12.0
					self.emit("gotpeach", {"u": u2, "p": p})
					break
	if true:
		var i2 = (float(self.timers.size()) - 1.0)
		while (i2 >= 0.0):
			if (_put(_g(self.timers, i2), "t", _g(self.timers, i2).get("t", NAN) - dt) <= 0.0):
				var f = _g(self.timers, i2).get("fn")
				_splice(self.timers, i2, 1.0)
				_call(f, [])
				if self.over:
					return
			i2 -= 1.0
	self.n += 1.0
	self.shrineTick(dt)
	self.warnTick(dt)
	self.plan(dt)
	self.gimmick(dt)
	for u3 in _slice(self.units):
		self.tick(u3, dt)
	self.tickWalls(dt)
	self.tickProj(dt)
	self.tickZones(dt)
	var L = _filter(self.units, (func(u = null): return ((not (u.get("st").get("hide", NAN) > 0.0)) if ((not u.get("dead")) and (not u.get("dash"))) else ((not u.get("dead")) and (not u.get("dash"))))))
	if true:
		var i3 = 0.0
		while (i3 < float(L.size())):
			if true:
				var j = (i3 + 1.0)
				var _n114 = false
				while true:
					if _n114:
						j += 1.0
					_n114 = true
					if not (j < float(L.size())):
						break
					var a = _g(L, i3)
					var b = _g(L, j)
					var sA = ((a.get("kind") == "tower") or (a.get("kind") == "core"))
					var sB = ((b.get("kind") == "tower") or (b.get("kind") == "core"))
					if (sA and sB):
						continue
					var dx = (b.get("x", NAN) - a.get("x", NAN))
					var dz = (b.get("z", NAN) - a.get("z", NAN))
					var m = ((a.get("r", NAN) + b.get("r", NAN)) * (1.0 if (sA or sB) else 0.9))
					var q = ((dx * dx) + (dz * dz))
					if (q >= (m * m)):
						continue
					var l = (sqrt(q) if sqrt(q) else 0.01)
					var over = (m - l)
					var nx = ((dx / l) if q else 1.0)
					var nz = ((dz / l) if q else 0.0)
					var wa = (0.0 if sA else (1.0 if sB else (0.04 if (a.get("kind") == "boss") else (0.96 if (b.get("kind") == "boss") else (0.5 if ((a.get("kind") == "hero") == (b.get("kind") == "hero")) else (0.15 if (a.get("kind") == "hero") else 0.85))))))
					var k = (1.0 if (sA or sB) else minf(1.0, (dt * 12.0)))
					a.x -= (((nx * over) * wa) * k)
					a.z -= (((nz * over) * wa) * k)
					b.x += (((nx * over) * (1.0 - wa)) * k)
					b.z += (((nz * over) * (1.0 - wa)) * k)
			i3 += 1.0
	for u4 in self.units:
		if (not u4.get("dead")):
			self.wall(u4)
	self.units = _filter(self.units, (func(u = null): return (not ((((u.get("dead") and (not (u.get("kind") == "hero"))) and (not (u.get("kind") == "tower"))) and (not (u.get("kind") == "core"))) and ((self.t - u.get("deadT", NAN)) > 0.1)))))

func moveDead():
	pass

func onIce(u = null):
	return ((zoneDist(u.get("x"), u.get("z")) < 0.0) if ((MAP.get("gim") == "ice") and (not (u.get("ride", NAN) > 0.5))) else ((MAP.get("gim") == "ice") and (not (u.get("ride", NAN) > 0.5))))

func wall(u = null):
	if ((u.get("kind") == "tower") or (u.get("kind") == "core")):
		return
	var h = u.get("dash")
	if (h and h.get("h")):
		if ((((h.get("h", NAN) < 7.0) and tallAt(u.get("x"), u.get("z"))) or (absf(u.get("x", NAN)) > (MAP.get("hx", NAN) - 1.0))) or (absf(u.get("z", NAN)) > (MAP.get("hz", NAN) - 1.0))):
			u.x = u.get("ox")
			u.z = u.get("oz")
		return
	var fast = ((u.get("slamT", NAN) > self.t) and ((absf(u.get("kx", NAN)) + absf(u.get("kz", NAN))) > 3.2))
	if (pushIn(u, ((0.3 if (u.get("slim", NAN) > self.t) else 0.8) if (u.get("kind") == "boss") else (minf(u.get("r", NAN), 1.1) * 0.75))) and (([self.crash(u), 0.0][1]) if fast else (h and (not h.get("bump"))))):
		h.bump = 1.0
		self.emit("bump", {"u": u.get("id"), "x": u.get("x"), "z": u.get("z")})

func unseen(e = null):
	return (((e.get("st").get("hide", NAN) > 0.0) or (not (not e.get("veil")))) if ((e.get("st").get("hide", NAN) > 0.0) or (not (not e.get("veil")))) else (e.get("st").get("guise", NAN) > 0.0))

func inWarn(w = null, e = null, pad = null):
	if pad == null: pad = 0.0
	var dx = (e.get("x", NAN) - w.get("x", NAN))
	var dz = (e.get("z", NAN) - w.get("z", NAN))
	var D = hyp(dx, dz)
	var _t115 = w.get("shape")
	if _t115 == "ring":
		return ((D < (w.get("r", NAN) + pad)) and (D > (w.get("r0", NAN) - pad)))
	elif _t115 == "cone":
		return (((D < 1.0) or (absf(angDiff(atan2(dx, dz), w.get("d"))) < (w.get("half", NAN) + (pad / maxf(1.0, D))))) if (D < (w.get("r", NAN) + pad)) else false)
	elif _t115 == "line":
		var S = sin(w.get("d", NAN))
		var C = cos(w.get("d", NAN))
		var a = ((dx * S) + (dz * C))
		return ((absf(((dx * C) - (dz * S))) < ((w.get("w", NAN) / 2.0) + pad)) if ((a > (-0.5 - pad)) and (a < (w.get("len", NAN) + pad))) else ((a > (-0.5 - pad)) and (a < (w.get("len", NAN) + pad))))
	elif true:
		return (D < (w.get("r", NAN) + pad))

func warnTick(dt = null):
	for w in self.warn:
		if ((_put(w, "t", w.get("t", NAN) - dt) <= 0.0) and (not w.get("done"))):
			w.done = true
			if w.get("fire"):
				_call(w.get("fire"), [w])
	if float(self.warn.size()):
		self.warn = _filter(self.warn, (func(w = null): return (not w.get("done"))))

func gimmick(dt = null):
	var heroes = _filter(self.units, (func(u = null): return ((u.get("kind") == "hero") and (not u.get("dead")))))
	if (MAP.get("gim") == "vents"):
		if (_put(self, "ventT", self.ventT - dt) <= 0.0):
			self.ventT = (7.5 - minf(2.5, (self.t / 90.0)))
			var n = 3.0
			var tg = _g(heroes, _i((self.rnd() * float(heroes.size()))))
			if true:
				var i = 0.0
				while (i < n):
					var c = _i((self.rnd() * MAP.get("G").get("n", NAN)))
					var w = {"shape": "circle", "x": _g(MAP.get("G").get("x"), c), "z": _g(MAP.get("G").get("z"), c), "r": 2.5, "t": 1.25, "dur": 1.25, "team": -1.0, "look": "vent"}
					if ((not i) and tg):
						w.x = (tg.get("x", NAN) + ((self.rnd() - 0.5) * 3.0))
						w.z = (tg.get("z", NAN) + ((self.rnd() - 0.5) * 3.0))
						pushIn(w, 0.5)
					w.fire = (func(): return _f117(w))
					_push(self.warn, w)
					self.emit("fx", {"n": "mark", "x": w.get("x"), "z": w.get("z"), "r": w.get("r"), "t": w.get("t"), "team": -1.0, "vent": 1.0})
					i += 1.0
	else:
		if (MAP.get("gim") == "current"):
			for u in heroes:
				var on = (zoneDist(u.get("x"), u.get("z")) < 0.0)
				if ((on and (u.get("moving", NAN) > 0.5)) and (not (u.get("st").get("haste", NAN) > 0.0))):
					self.haste(u, 0.3, 0.2)
					u.swim = true
				else:
					if (not on):
						u.swim = false
		else:
			if (MAP.get("gim") == "brush"):
				for u2 in heroes:
					var b = _find_index(MAP.get("brush"), (func(q = null): return (hyp((u2.get("x", NAN) - q.get("x", NAN)), (u2.get("z", NAN) - q.get("z", NAN))) < q.get("r", NAN))))
					u2.bush = (b + 1.0)
					if ((u2.get("act") and (not (u2.get("act").get("n") == "dodge"))) or ((self.t - u2.get("dmgT", NAN)) < 0.9)):
						u2.shown = (self.t + 1.1)
					u2.veil = ((not _some(self.units, (func(e = null): return (_or((hyp((e.get("x", NAN) - u2.get("x", NAN)), (e.get("z", NAN) - u2.get("z", NAN))) < 2.6), (_same(e.get("bush"), u2.get("bush")) if e.get("bush") else e.get("bush"))) if ((((not e.get("dead")) and (not _same(e.get("team"), u2.get("team")))) and (not (e.get("kind") == "tower"))) and (not (e.get("kind") == "core"))) else ((not (e.get("kind") == "core")) if (((not e.get("dead")) and (not _same(e.get("team"), u2.get("team")))) and (not (e.get("kind") == "tower"))) else ((not (e.get("kind") == "tower")) if ((not e.get("dead")) and (not _same(e.get("team"), u2.get("team")))) else ((not e.get("dead")) and (not _same(e.get("team"), u2.get("team")))))))))) if ((u2.get("bush", NAN) > 0.0) and (not (self.t < (u2.get("shown") if u2.get("shown") else 0.0)))) else ((u2.get("bush", NAN) > 0.0) and (not (self.t < (u2.get("shown") if u2.get("shown") else 0.0)))))
			else:
				if (MAP.get("gim") == "storm"):
					self.stormT -= dt
					if ((self.stormT <= 0.0) if (self.storm > 0.0) else (self.stormT <= 0.0)):
						self.storm = (0.0 if self.storm else 1.0)
						self.stormT = (9.0 if self.storm else 17.0)
						self.emit("storm", {"on": self.storm})
				else:
					if (MAP.get("gim") == "webs"):
						for w2 in self.webs:
							if (not w2.get("up")):
								if (_put(w2, "t", w2.get("t", NAN) - dt) <= 0.0):
									w2.up = true
									self.emit("web", {"w": w2})
								continue
							for u3 in heroes:
								var d = hyp((u3.get("x", NAN) - w2.get("x", NAN)), (u3.get("z", NAN) - w2.get("z", NAN)))
								if ((d < w2.get("r", NAN)) and (not (u3.get("dash") and u3.get("dash").get("h")))):
									u3.get("st").slow = maxf((u3.get("st").get("slow") if u3.get("st").get("slow") else 0.0), 0.2)
									u3.slowA = maxf(u3.get("slowA", NAN), 0.42)
								if ((((d < (w2.get("r", NAN) + 1.2)) and u3.get("act")) and (not (u3.get("act").get("n") == "dodge"))) and (u3.get("act").get("t", NAN) > 0.12)):
									w2.up = false
									w2.t = 24.0
									self.emit("fx", {"n": "webcut", "x": w2.get("x"), "z": w2.get("z"), "r": w2.get("r"), "team": u3.get("team")})
									break
					else:
						if (MAP.get("gim") == "kegs"):
							for k in self.kegs:
								if (not k.get("up")):
									if (_put(k, "t", k.get("t", NAN) - dt) <= 0.0):
										k.up = true
										self.emit("keg", {"k": k})
									continue
								if (k.get("fuse", NAN) > 0.0):
									if (_put(k, "fuse", k.get("fuse", NAN) - dt) <= 0.0):
										k.up = false
										k.t = 26.0
										self.emit("fx", {"n": "kegboom", "x": k.get("x"), "z": k.get("z"), "r": 3.7, "team": k.get("team")})
										for e in self.units:
											if (((((not e.get("dead")) and (not _same(e.get("team"), k.get("team")))) and (not (e.get("kind") == "tower"))) and (not (e.get("kind") == "core"))) and (hyp((e.get("x", NAN) - k.get("x", NAN)), (e.get("z", NAN) - k.get("z", NAN))) < (3.7 + e.get("r", NAN)))):
												self.hurt(k.get("by"), e, ((e.get("max", NAN) * 0.55) if (e.get("kind") == "minion") else (e.get("max", NAN) * 0.13)), {"ab": 1.0})
												if (not e.get("dead")):
													self.status(k.get("by"), e, {"kb": 2.6, "kx": k.get("x"), "kz": k.get("z"), "stun": 0.45})
												self.emit("hit", {"x": e.get("x"), "z": e.get("z"), "to": e.get("id"), "look": "fire", "big": 1.0})
									continue
								for u4 in heroes:
									if (((u4.get("act") and (not (u4.get("act").get("n") == "dodge"))) and (u4.get("act").get("t", NAN) > 0.1)) and (hyp((u4.get("x", NAN) - k.get("x", NAN)), (u4.get("z", NAN) - k.get("z", NAN))) < 2.5)):
										k.fuse = 0.85
										k.team = u4.get("team")
										k.by = u4
										self.emit("fx", {"n": "mark", "x": k.get("x"), "z": k.get("z"), "r": 3.7, "t": 0.85, "team": u4.get("team")})
										break
						else:
							if (MAP.get("gim") == "souls"):
								for s in self.souls:
									if ((_put(s, "t", s.get("t", NAN) - dt) <= 0.0) or (not s.get("u").get("dead"))):
										s.done = true
										continue
									for u5 in heroes:
										if (hyp((u5.get("x", NAN) - s.get("x", NAN)), (u5.get("z", NAN) - s.get("z", NAN))) < 1.5):
											s.done = true
											if _same(u5.get("team"), s.get("u").get("team")):
												s.get("u").respawn = minf(s.get("u").get("respawn", NAN), maxf(0.6, (s.get("u").get("respawn", NAN) * 0.4)))
											else:
												self.heal(u5, (u5.get("max", NAN) * 0.2))
												self.haste(u5, 0.3, 4.0)
											self.emit("soul", {"u": u5, "s": s, "own": _same(u5.get("team"), s.get("u").get("team"))})
											break
								self.souls = _filter(self.souls, (func(s = null): return (not s.get("done"))))
							else:
								if (MAP.get("gim") == "pads"):
									for u6 in heroes:
										if ((((_put(u6, "padT", ((u6.get("padT") if u6.get("padT") else 0.0) - dt)) > 0.0) or u6.get("dash")) or (u6.get("st").get("stun", NAN) > 0.0)) or (u6.get("st").get("root", NAN) > 0.0)):
											continue
										var b2 = _find(MAP.get("pads"), (func(q = null): return (hyp((u6.get("x", NAN) - q.get("x", NAN)), (u6.get("z", NAN) - q.get("z", NAN))) < q.get("r", NAN))))
										if (not b2):
											continue
										var _t118 = b2.get("to")
										var tx = _g(_t118, 0)
										var tz = _g(_t118, 1)
										u6.padT = 5.0
										var L = hyp((tx - u6.get("x", NAN)), (tz - u6.get("z", NAN)))
										self.dash(u6, atan2((tx - u6.get("x", NAN)), (tz - u6.get("z", NAN))), L, (L / clamp_((L / 22.0), 0.8, 1.3)), {"h": 7.4, "cloud": 1.0, "soft": 0.0})
										self.emit("fx", {"n": "launch", "x": b2.get("x"), "z": b2.get("z"), "team": u6.get("team")})

func tick(u = null, dt = null):
	u.ox = u.get("x")
	u.oz = u.get("z")
	if (u.get("kind") == "hero"):
		if true:
			var i = 0.0
			while (i < 4.0):
				_put(u.get("cds"), i, maxf(0.0, (_gn(u.get("cds"), i) - ((dt * TUNE.get("ult").get("idle", NAN)) if (i == 3.0) else dt))))
				i += 1.0
		u.dodgeCd = maxf(0.0, (u.get("dodgeCd", NAN) - dt))
	if u.get("act"):
		u.get("act").t += dt
		if (u.get("act").get("t", NAN) > u.get("act").get("d", NAN)):
			u.act = null
	if u.get("dead"):
		if ((u.get("kind") == "hero") and (_put(u, "respawn", u.get("respawn", NAN) - dt) <= 0.0)):
			u.dead = false
			u.saved = 0.0
			u.ghostT = 0.0
			u.hp = u.get("max")
			var _t120 = (MapKit_flip(MAP, MAP.get("spawn")) if u.get("team") else MAP.get("spawn"))
			u.x = _g(_t120, 0)
			u.z = _g(_t120, 1)
			u.x += ((u.get("slot", NAN) - 1.0) * 3.0)
			pushIn(u, 0.5)
			var _t121 = -9.0
			u.dmgT = _t121
			u.actT = _t121
			u.dir = (0.0 if u.get("team") else PI)
			var _t122 = 0.0
			u.kz = _t122
			u.kx = _t122
			u.y = 0.0
			u.res = (40.0 if (u.get("D").get("res") == "spirit") else meterAt(u.get("D").get("res")))
			var _t123 = 0.0
			u.rotN = _t123
			u.hold = _t123
			u.hopN = _t123
			u.ward = _t123
			u.st = newSt({"inv": 1.2})
			u.get("ai").mode = "push"
			self.emit("respawn", {"u": u})
		return
	fadeSt(u.get("st"), dt)
	if ((u.get("sh", NAN) > 0.0) and (_put(u, "shT", u.get("shT", NAN) - dt) <= 0.0)):
		u.sh = 0.0
	if (not (u.get("st").get("slow", NAN) > 0.0)):
		u.slowA = 0.0
	if true:
		var i2 = (float(u.get("dots").size()) - 1.0)
		while (i2 >= 0.0):
			var d = _g(u.get("dots"), i2)
			d.t -= dt
			d.tick += dt
			if (d.get("tick", NAN) > 0.5):
				d.tick -= 0.5
				self.hurt(d.get("src"), u, (d.get("dps", NAN) * 0.5), {"dot": 1.0, "da": d.get("da")})
				if u.get("dead"):
					return
				if (not _same(_g(u.get("dots"), i2), d)):
					break
			if (d.get("t", NAN) <= 0.0):
				_splice(u.get("dots"), i2, 1.0)
			i2 -= 1.0
	if (u.get("rotN", NAN) > 0.0):
		self.decay(u, dt)
		if u.get("dead"):
			return
	u.atkCd -= dt
	u.y = 0.0
	if (u.get("st").get("air", NAN) > 0.0):
		u.y = (sin((PI * (1.0 - (u.get("st").get("air", NAN) / u.get("airD", NAN))))) * 1.8)
	if (u.get("st").get("sink", NAN) > 0.0):
		u.y = (-1.9 * minf(minf(1.0, ((u.get("sinkD", NAN) - u.get("st").get("sink", NAN)) / 0.22)), (u.get("st").get("sink", NAN) / 0.3)))
	var K = exp((-5.0 * dt))
	if ((absf(u.get("kx", NAN)) + absf(u.get("kz", NAN))) > 0.05):
		u.x += (u.get("kx", NAN) * dt)
		u.z += (u.get("kz", NAN) * dt)
		u.kx *= K
		u.kz *= K
	else:
		var _t125 = 0.0
		u.kz = _t125
		u.kx = _t125
	if ((u.get("kind") == "tower") or (u.get("kind") == "core")):
		return self.tickTower(u, dt)
	if ((u.get("kind") == "minion") or (u.get("kind") == "pet")):
		self.tickMinion(u, dt)
	else:
		if (u.get("kind") == "boss"):
			self.tickBoss(u, dt)
		else:
			self.tickHero(u, dt)

func speed(u = null):
	return (((u.get("spd", NAN) * (1.0 - (u.get("slowA") if u.get("slowA") else 0.0))) * (1.0 + (u.get("hasteA", NAN) if (u.get("st").get("haste", NAN) > 0.0) else 0.0))) * (1.0 + (TUNE.get("ride").get("speed", NAN) * (u.get("ride") if u.get("ride") else 0.0))))

func tickHero(u = null, dt = null):
	if ((u.get("ghostT", NAN) > 0.0) and (_put(u, "ghostT", u.get("ghostT", NAN) - dt) <= 0.0)):
		self.kill(u, u.get("killer"))
		return
	var D = u.get("D")
	var c = u.get("cmd")
	if (_put(u, "comboT", u.get("comboT", NAN) - dt) <= 0.0):
		u.combo = 0.0
	u.atkSlow = maxf(0.0, ((u.get("atkSlow") if u.get("atkSlow") else 0.0) - dt))
	u.scale = lerp_(u.get("scale"), (1.85 if (u.get("st").get("giant", NAN) > 0.0) else (3.1 if (u.get("st").get("huge", NAN) > 0.0) else 1.0)), (1.0 - exp(((-(5.0 if (u.get("st").get("huge", NAN) > 0.0) else 7.0)) * dt))))
	u.r = (0.6 * minf(1.75, u.get("scale", NAN)))
	self.meter(u, dt)
	self.xp(u, (dt * 1.6))
	if (u.get("fed", NAN) > 0.0):
		u.fed -= (TUNE.get("aid").get("calm", NAN) * dt)
	if (hyp(u.get("x"), (u.get("z", NAN) - ((-fwd(u.get("team"))) * MAP.get("core", NAN)))) < 11.0):
		self.heal(u, ((u.get("max", NAN) * 0.16) * dt), true)
	var ooc = ((self.t - u.get("dmgT", NAN)) > 5.0)
	self.heal(u, ((u.get("max", NAN) * ((0.035 if (u.get("hid") == "bajie") else 0.012) if ooc else 0.002)) * dt), true)
	if (u.get("hid") == "tang"):
		for a in self.units:
			if ((((a.get("kind") == "hero") and _same(a.get("team"), u.get("team"))) and (not a.get("dead"))) and (dist(a, u) < 9.0)):
				var b = a.get("hp")
				self.heal(a, ((a.get("max", NAN) * (0.009 if _same(a, u) else 0.013)) * dt), true)
				if (not _same(a, u)):
					u.get("stats").heal += (a.get("hp", NAN) - b)
					self.fill(u, (a.get("hp", NAN) - b), 0.0)
	if ((not u.get("isPlayer")) or self.o.get("auto")):
		self.think(u, dt)
		self.lookAfter(u)
		self.walk(u, dt)
	self.cloud(u, dt)
	if u.get("casting"):
		if (u.get("st").get("stun", NAN) > 0.0):
			u.casting = null
		else:
			if (_put(u.get("casting"), "t", u.get("casting").get("t", NAN) - dt) <= 0.0):
				self.fire(u)
	if u.get("dash"):
		var h = u.get("dash")
		h.t += dt
		var nx = (u.get("x", NAN) + ((h.get("sx", NAN) * h.get("spd", NAN)) * dt))
		var nz = (u.get("z", NAN) + ((h.get("sz", NAN) * h.get("spd", NAN)) * dt))
		u.x = nx
		u.z = nz
		u.dir = atan2(h.get("sx", NAN), h.get("sz", NAN))
		if h.get("h"):
			u.y = (sin((PI * clamp_((h.get("t", NAN) / h.get("dur", NAN)), 0.0, 1.0))) * h.get("h", NAN))
		if h.get("grab"):
			var g = h.get("grab")
			if (g.get("dead") or (g.get("st").get("inv", NAN) > 0.0)):
				h.grab = null
			else:
				g.x = (u.get("x", NAN) + (h.get("sx", NAN) * 1.3))
				g.z = (u.get("z", NAN) + (h.get("sz", NAN) * 1.3))
				pushIn(g, 0.4)
				g.get("st").stun = maxf((g.get("st").get("stun") if g.get("st").get("stun") else 0.0), 0.15)
		if ((h.get("o") and (not h.get("h"))) or h.get("leaf")):
			for e in self.foes(u):
				if ((not h.get("hit").has_(e.get("id"))) and (dist(u, e) < (((h.get("w", NAN) / 2.0) + e.get("r", NAN)) + 0.5))):
					h.get("hit").add_(e.get("id"))
					var free_ = (not (e.get("st").get("inv", NAN) > 0.0))
					self.hit(u, e, h.get("o"))
					if free_:
						if (D.get("res") == "spirit"):
							u.res = minf(100.0, (u.get("res", NAN) + 5.0))
						if h.get("onHit"):
							_call(h.get("onHit"), [e])
		if h.get("aid"):
			for e2 in self.friends(u, ((h.get("w", NAN) / 2.0) + h.get("aidR", NAN))):
				if (not h.get("hit").has_(e2.get("id"))):
					h.get("hit").add_(e2.get("id"))
					_call(h.get("aid"), [e2])
		if (h.get("t", NAN) >= h.get("dur", NAN)):
			u.dash = null
			u.y = 0.0
			if h.get("end"):
				_call(h.get("end"), [])
		return
	if (u.get("st").get("stun", NAN) > 0.0):
		u.moving = 0.0
		return
	if (u.get("st").get("fear", NAN) > 0.0):
		var x = ((u.get("x", NAN) - u.get("fearX", NAN)) if (u.get("x", NAN) - u.get("fearX", NAN)) else 0.1)
		var z = ((u.get("z", NAN) - u.get("fearZ", NAN)) if (u.get("z", NAN) - u.get("fearZ", NAN)) else 0.1)
		var l = hyp(x, z)
		c.mx = ((x / l) * 0.85)
		c.mz = ((z / l) * 0.85)
		var _t126 = false
		c.dodge = _t126
		c.atk = _t126
		c.cast = -1.0
	if ((c.get("dodge") and (u.get("dodgeCd", NAN) <= 0.0)) and (not (u.get("st").get("root", NAN) > 0.0))):
		u.dodgeCd = (6.0 - (u.get("dodgeB") if u.get("dodgeB") else 0.0))
		u.casting = null
		var d = (atan2(c.get("mx", NAN), c.get("mz", NAN)) if (hyp(c.get("mx"), c.get("mz")) > 0.2) else u.get("dir"))
		u.get("st").inv = maxf((u.get("st").get("inv") if u.get("st").get("inv") else 0.0), 0.3)
		self.dash(u, d, 4.8, 19.0, {"dodge": 1.0})
		u.act = {"n": "dodge", "t": 0.0, "d": 0.3}
		self.emit("dodge", {"u": u.get("id")})
		c.dodge = false
		if (u.get("set3") == "heaven"):
			var b2 = 0.0
			for k in [1.0, 2.0]:
				if (_gn(u.get("cds"), k) > _gn(u.get("cds"), b2)):
					b2 = k
			if (_gn(u.get("cds"), b2) > 0.5):
				_put(u.get("cds"), b2, 0.0)
				self.emit("fx", {"n": "recharge", "u": u.get("id"), "x": u.get("x"), "z": u.get("z"), "d": u.get("dir"), "i": b2, "team": u.get("team")})
		return
	c.dodge = false
	if (c.get("cast", NAN) >= 0.0):
		self.cast(u, c.get("cast"))
		c.cast = -1.0
		if u.get("dash"):
			return
	var m = hyp(c.get("mx"), c.get("mz"))
	u.moving = 0.0
	if (u.get("ix") or u.get("iz")):
		if self.onIce(u):
			u.x += (u.get("ix", NAN) * dt)
			u.z += (u.get("iz", NAN) * dt)
			if (m <= 0.12):
				var q = exp((-1.5 * dt))
				u.ix *= q
				u.iz *= q
				if ((absf(u.get("ix", NAN)) + absf(u.get("iz", NAN))) < 0.15):
					var _t127 = 0.0
					u.iz = _t127
					u.ix = _t127
		else:
			var _t128 = 0.0
			u.iz = _t128
			u.ix = _t128
	if (((m > 0.12) and (not (u.get("st").get("root", NAN) > 0.0))) and (not (u.get("casting") and (u.get("casting").get("i") == 3.0)))):
		var s = (((self.speed(u) * minf(1.0, m)) * (0.55 if (u.get("atkSlow", NAN) > 0.0) else 1.0)) * (0.4 if u.get("casting") else 1.0))
		if self.onIce(u):
			var g2 = (1.0 - exp((-2.6 * dt)))
			var top = 1.16
			u.ix = lerp_((u.get("ix") if u.get("ix") else 0.0), (((c.get("mx", NAN) / m) * s) * top), g2)
			u.iz = lerp_((u.get("iz") if u.get("iz") else 0.0), (((c.get("mz", NAN) / m) * s) * top), g2)
		else:
			u.x += (((c.get("mx", NAN) / m) * s) * dt)
			u.z += (((c.get("mz", NAN) / m) * s) * dt)
		u.moving = s
		if (((u.get("atkSlow", NAN) <= 0.0) and (not u.get("casting"))) and (not (u.get("act") and (_g(u.get("act").get("n"), 1.0) == "b")))):
			var w = atan2(c.get("mx", NAN), c.get("mz", NAN))
			u.dir += (angDiff(w, u.get("dir")) * (1.0 - exp((-14.0 * dt))))
	if (((c.get("atk") and (u.get("atkCd", NAN) <= 0.0)) and (not u.get("casting"))) and (not (u.get("st").get("hide", NAN) > 0.0))):
		self.attack(u)

func lanePos(u = null, lane = null):
	var b = [1000000000.0]
	var R = [0.0]
	var W = [0.0]
	_each(MAP.get("lanes"), (func(L = null, l = null): return _f129(lane, u, b, R, W, L, l)))
	return ({"lane": W[0], "i": R[0]} if (lane == null) else R[0])

func march(u = null):
	var L = _g(MAP.get("lanes"), _orset(u, "lane", 0.0))
	var s = (-1.0 if u.get("team") else 1.0)
	if (u.get("pi") == null):
		var p2 = self.lanePos(u)
		u.lane = p2.get("lane")
		u.pi = p2.get("i")
		return self.march(u)
	var b = (((_gn(_g(L, u.get("pi")), 0.0) - u.get("x", NAN)) ** 2.0) + ((_gn(_g(L, u.get("pi")), 1.0) - u.get("z", NAN)) ** 2.0))
	if true:
		var k = 1.0
		var i = u.get("pi")
		while (k <= 3.0):
			var p3 = _g(L, (i + (s * k)))
			if (not p3):
				break
			var d = (((_gn(p3, 0.0) - u.get("x", NAN)) ** 2.0) + ((_gn(p3, 1.0) - u.get("z", NAN)) ** 2.0))
			if (d < b):
				b = d
				u.pi = (i + (s * k))
			k += 1.0
	if _same(u.get("pi"), (0.0 if u.get("team") else (float(L.size()) - 1.0))):
		var o = _find(self.structs, (func(e = null): return (self.attackable(e) if ((not _same(e.get("team"), u.get("team"))) and (not e.get("dead"))) else ((not _same(e.get("team"), u.get("team"))) and (not e.get("dead"))))))
		if o:
			steer(u.get("x"), u.get("z"), o.get("x"), o.get("z"), (0.85 if (u.get("kind") == "boss") else 0.5))
		return
	var j = clamp_((u.get("pi", NAN) + (3.0 * s)), 0.0, (float(L.size()) - 1.0))
	var p = _g(L, j)
	var q = (0.0 if (u.get("kind") == "boss") else ((fmod(u.get("id", NAN), 5.0) - 2.0) * 0.9))
	var tx = (_gn(p, 0.0) + (_gn(p, 2.0) * q))
	var tz = (_gn(p, 1.0) + (_gn(p, 3.0) * q))
	if ((fmod((self.n + u.get("id", NAN)), 12.0) == 0.0) or (u.get("off") == null)):
		if ((b > 36.0) and (not (self.t < u.get("lost", NAN)))):
			u.pi = self.lanePos(u, u.get("lane"))
			u.lost = (self.t + 3.0)
		u.off = (not openLine(u.get("x"), u.get("z"), tx, tz, (0.85 if (u.get("kind") == "boss") else 0.3)))
		if u.get("off"):
			steer(u.get("x"), u.get("z"), tx, tz, (0.85 if (u.get("kind") == "boss") else 0.5))
			u.nx = NAV.get("x")
			u.nz = NAV.get("z")
	if u.get("off"):
		NAV.x = u.get("nx")
		NAV.z = u.get("nz")
	else:
		var dx = (tx - u.get("x", NAN))
		var dz = (tz - u.get("z", NAN))
		var l = _or(hyp(dx, dz), 1.0)
		NAV.x = (dx / l)
		NAV.z = (dz / l)

func avoid(u = null, T = null):
	for o in self.structs:
		if (o.get("dead") or _same(o, T)):
			continue
		var dx = (o.get("x", NAN) - u.get("x", NAN))
		var dz = (o.get("z", NAN) - u.get("z", NAN))
		var d = hyp(dx, dz)
		var gap = ((d - o.get("r", NAN)) - u.get("r", NAN))
		if (gap > 1.4):
			continue
		var dot = (((NAV.get("x", NAN) * dx) + (NAV.get("z", NAN) * dz)) / d)
		if (dot <= 0.0):
			continue
		var tx = ((-dz) / d)
		var tz = (dx / d)
		var side = ((NAV.get("x", NAN) * tx) + (NAV.get("z", NAN) * tz))
		var w = ((o.get("r", NAN) + u.get("r", NAN)) + 0.7)
		var a = (-walkDist((o.get("x", NAN) + (tx * w)), (o.get("z", NAN) + (tz * w))))
		var b = (-walkDist((o.get("x", NAN) - (tx * w)), (o.get("z", NAN) - (tz * w))))
		var g = ((1.0 if (a > b) else -1.0) if (minf(a, b) < 0.3) else (signf(side) if (absf(side) > 0.15) else (1.0 if (a > b) else -1.0)))
		var k = (dot * (1.0 - (maxf(0.0, gap) / 1.4)))
		NAV.x += ((((-dx) / d) * k) + ((tx * g) * k))
		NAV.z += ((((-dz) / d) * k) + ((tz * g) * k))
		var l = _or(hyp(NAV.get("x"), NAV.get("z")), 1.0)
		NAV.x /= l
		NAV.z /= l

func tickMinion(u = null, dt = null):
	var pet = (u.get("kind") == "pet")
	if (pet and (_put(u, "life", u.get("life", NAN) - dt) <= 0.0)):
		u.dead = true
		u.deadT = self.t
		self.emit("death", {"u": u, "fade": 1.0})
		self.burst(u)
		return
	if u.get("decoy"):
		return
	if (u.get("st").get("stun", NAN) > 0.0):
		u.moving = 0.0
		return
	var R = (2.4 if pet else u.get("range"))
	var ag = (10.0 if pet else 7.5)
	u.rt = ((u.get("rt") if u.get("rt") else 0.0) - dt)
	if (u.get("tgt") and ((u.get("tgt").get("dead") or (dist(u, u.get("tgt")) > (ag + 2.0))) or self.unseen(u.get("tgt")))):
		u.tgt = null
		u.rt = 0.0
	if (u.get("rt", NAN) <= 0.0):
		var b = null
		var bs = 1000000000.0
		for e in self.units:
			if ((((e.get("dead") or _same(e.get("team"), u.get("team"))) or e.get("sleep")) or self.unseen(e)) or (((e.get("kind") == "boss") and (e.get("team") == 2.0)) and (not pet))):
				continue
			var d = (dist(u, e) - e.get("r", NAN))
			if ((d > ag) or (not self.attackable(e))):
				continue
			var s = ((d + ((-4.0 if pet else 3.0) if (e.get("kind") == "hero") else 0.0)) + (-5.0 if e.get("decoy") else 0.0))
			if ((s < bs) and ((d < 2.0) or _call((sees if (R > 4.0) else clearLine), [u.get("x"), u.get("z"), e.get("x"), e.get("z"), 0.1]))):
				bs = s
				b = e
		u.tgt = b
		u.rt = (0.5 if b else 0.2)
	var T = u.get("tgt")
	var mx = 0.0
	var mz = 0.0
	u.moving = 0.0
	if T:
		var d2 = ((dist(u, T) - T.get("r", NAN)) - u.get("r", NAN))
		u.dir += (angDiff(atan2((T.get("x", NAN) - u.get("x", NAN)), (T.get("z", NAN) - u.get("z", NAN))), u.get("dir")) * minf(1.0, (dt * 10.0)))
		if (d2 > (R - 0.3)):
			mx = (T.get("x", NAN) - u.get("x", NAN))
			mz = (T.get("z", NAN) - u.get("z", NAN))
		else:
			if (u.get("atkCd", NAN) <= 0.0):
				u.atkCd = (0.6 if pet else u.get("as"))
				u.act = {"n": (_s("atk") + _s(fmod(_incm(u, "combo", 1.0, false), 3.0))), "t": 0.0, "d": 0.45}
				var o = {"dmg": u.get("atk"), "keep": (1.0 if (u.get("hid") == "skel") else 0.0), "look": (("bone" if (u.get("hid") == "skel") else "wukong") if pet else "minion")}
				if (R > 4.0):
					self.after(0.2, (func(): return (u.get("dead") if u.get("dead") else self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "dir": u.get("dir"), "spd": 14.0, "range": 11.0, "look": "orb", "home": T, "o": o, "r": 0.3}))))
				else:
					self.after(0.2, (func(): return _f132(u, T, o)))
	else:
		if pet:
			var O = u.get("owner")
			if (dist(u, O) > 3.0):
				steer(u.get("x"), u.get("z"), O.get("x"), O.get("z"))
				mx = NAV.get("x")
				mz = NAV.get("z")
		else:
			self.march(u)
			mx = NAV.get("x")
			mz = NAV.get("z")
	var l = hyp(mx, mz)
	if ((l > 0.0) and (not (u.get("st").get("root", NAN) > 0.0))):
		NAV.x = (mx / l)
		NAV.z = (mz / l)
		self.avoid(u, T)
		var s2 = self.speed(u)
		u.x += ((NAV.get("x", NAN) * s2) * dt)
		u.z += ((NAV.get("z", NAN) * s2) * dt)
		u.moving = s2
		u.dir += (angDiff(atan2(NAV.get("x", NAN), NAV.get("z", NAN)), u.get("dir")) * minf(1.0, (dt * 9.0)))

func shrineTick(dt = null):
	if (self.t < TUNE.get("shrine").get("open", NAN)):
		return
	var H = _filter(self.units, (func(u = null): return ((u.get("kind") == "hero") and (not u.get("dead")))))
	var step = (dt / TUNE.get("shrine").get("time", NAN))
	for s in self.shrines:
		var n = [0.0, 0.0]
		for u in H:
			if (hyp((u.get("x", NAN) - s.get("x", NAN)), (u.get("z", NAN) - s.get("z", NAN))) < s.get("r", NAN)):
				_incm(n, u.get("team"), 1.0, false)
		s.contest = (not (not (_g(n, 0.0) and _g(n, 1.0))))
		var T = (2.0 if (s.get("contest") or ((not _g(n, 0.0)) and (not _g(n, 1.0)))) else (0.0 if _g(n, 0.0) else 1.0))
		if (T == 2.0):
			s.cap = 2.0
			if (not s.get("contest")):
				var rest = (1.0 if (s.get("own") == 0.0) else (-1.0 if (s.get("own") == 1.0) else 0.0))
				s.p += clamp_((rest - s.get("p", NAN)), ((-step) * 0.4), (step * 0.4))
			continue
		var goal = (-1.0 if T else 1.0)
		if ((not _same(s.get("p"), goal)) and (not _same(s.get("cap"), T))):
			self.emit("shrinetake", {"s": s, "team": T})
		s.cap = (2.0 if _same(s.get("p"), goal) else T)
		if (_same(s.get("p"), goal) and _same(s.get("own"), T)):
			continue
		s.p = clamp_((s.get("p", NAN) + ((goal * step) * (1.5 if (_gn(n, T) > 1.0) else 1.0))), -1.0, 1.0)
		if (_same(s.get("own"), other(T)) and ((s.get("p", NAN) * goal) >= 0.0)):
			s.own = 2.0
			self.emit("shrine", {"s": s, "team": 2.0, "from": other(T), "by": T})
		if (_same(s.get("p"), goal) and (not _same(s.get("own"), T))):
			s.own = T
			s.cap = 2.0
			self.emit("shrine", {"s": s, "team": T, "from": 2.0, "by": T})
	var _t133 = 0.0
	_put(self.held, 1.0, _t133)
	_put(self.held, 0.0, _t133)
	for s2 in self.shrines:
		if (s2.get("own", NAN) < 2.0):
			_incm(self.held, s2.get("own"), 1.0, false)

func tickBoss(u = null, dt = null):
	var go = [null]
	var K = TUNE.get("boss")
	var B = MAP.get("boss")
	var wild = (u.get("team") == 2.0)
	var _t134 = 0.0
	u.mv = _t134
	u.moving = _t134
	if true:
		var i = 0.0
		while (i < 3.0):
			_put(u.get("cd"), i, _gn(u.get("cd"), i) - dt)
			i += 1.0
	if u.get("sleep"):
		if (self.t < (u.get("wakeT") if u.get("wakeT") != null else K.get("wake", NAN))):
			return
		u.sleep = false
		u.act = {"n": "roar", "t": 0.0, "d": 1.6}
		self.emit("bosswake", {"u": u})
		return
	if ((not wild) and (_put(u, "life", u.get("life", NAN) - dt) <= 0.0)):
		u.hp -= ((u.get("max", NAN) * 0.06) * dt)
		if (u.get("hp", NAN) <= 0.0):
			return self.kill(u, null)
	if u.get("dash"):
		var h = u.get("dash")
		h.t += dt
		u.x += ((h.get("sx", NAN) * h.get("spd", NAN)) * dt)
		u.z += ((h.get("sz", NAN) * h.get("spd", NAN)) * dt)
		if h.get("h"):
			u.y = (sin((PI * clamp_((h.get("t", NAN) / h.get("dur", NAN)), 0.0, 1.0))) * h.get("h", NAN))
		if (h.get("t", NAN) >= h.get("dur", NAN)):
			u.dash = null
			u.y = 0.0
		return
	if u.get("act"):
		return
	var home = hyp((u.get("x", NAN) - u.get("hx", NAN)), (u.get("z", NAN) - u.get("hz", NAN)))
	var move = (func(x = null, z = null, T = null): return _f136(u, go, x, z, T))
	go[0] = (func(T = null): return _f137(u, dt, T))
	if ((_put(u, "rt", ((u.get("rt") if u.get("rt") else 0.0) - dt)) <= 0.0) or (u.get("tgt") and u.get("tgt").get("dead"))):
		u.rt = 0.3
		var b = null
		var bs = 1000000000.0
		var angry = ((self.t - u.get("agT", NAN)) < 4.0)
		for e in self.units:
			if ((((e.get("dead") or _same(e.get("team"), u.get("team"))) or (e.get("kind") == "boss")) or self.unseen(e)) or (e.get("st").get("inv", NAN) > 0.5)):
				continue
			var d2 = (dist(u, e) - e.get("r", NAN))
			var str_2 = ((e.get("kind") == "tower") or (e.get("kind") == "core"))
			if wild:
				if ((((not (e.get("kind") == "hero")) and (not (e.get("kind") == "pet"))) or (hyp((e.get("x", NAN) - u.get("hx", NAN)), (e.get("z", NAN) - u.get("hz", NAN))) > (B.get("r", NAN) + 2.0))) or (d2 > (99.0 if angry else 6.0))):
					continue
			else:
				if ((d2 > (5.0 if str_2 else 6.5)) or (not self.attackable(e))):
					continue
			var s = (d2 + (0.0 if (e.get("kind") == "hero") else (1.0 if str_2 else 2.0)))
			if ((s < bs) and ((d2 < 3.0) or clearLine(u.get("x"), u.get("z"), e.get("x"), e.get("z"), 0.2))):
				bs = s
				b = e
		u.tgt = b
	var T = u.get("tgt")
	if (not T):
		if (not wild):
			self.march(u)
			_call(go[0], [])
		else:
			if (((self.t - u.get("agT", NAN)) > 5.0) and (u.get("hp", NAN) < u.get("max", NAN))):
				u.hp = minf(u.get("max", NAN), (u.get("hp", NAN) + ((u.get("max", NAN) * 0.05) * dt)))
			if (home > 0.8):
				_call(move, [u.get("hx"), u.get("hz")])
		return
	var d = ((dist(u, T) - T.get("r", NAN)) - u.get("r", NAN))
	var str_ = ((T.get("kind") == "tower") or (T.get("kind") == "core"))
	var far = _g({"rain": 11.0, "cone": 7.0, "line": 9.0, "fan": 8.0, "rings": 6.0, "leap": 10.0, "charge": 10.0}, B.get("special").get("kind"))
	u.dir += (angDiff(atan2((T.get("x", NAN) - u.get("x", NAN)), (T.get("z", NAN) - u.get("z", NAN))), u.get("dir")) * minf(1.0, (dt * 6.0)))
	if (((not str_) and (_gn(u.get("cd"), 2.0) <= 0.0)) and (d < far)):
		self.bossAct(u, "special", T)
	else:
		if ((_gn(u.get("cd"), 1.0) <= 0.0) and (d < 2.6)):
			self.bossAct(u, "slam", T)
		else:
			if ((_gn(u.get("cd"), 0.0) <= 0.0) and (d < 2.2)):
				self.bossAct(u, "atk", T)
			else:
				if (d > 1.6):
					if ((wild and (home > (B.get("r", NAN) - 1.5))) and (hyp((T.get("x", NAN) - u.get("hx", NAN)), (T.get("z", NAN) - u.get("hz", NAN))) > home)):
						return
					_call(move, [T.get("x"), T.get("z"), T])

func bossAct(u = null, n = null, T = null):
	var K = TUNE.get("boss")
	var X = MAP.get("boss").get("special")
	u.dir = atan2((T.get("x", NAN) - u.get("x", NAN)), (T.get("z", NAN) - u.get("z", NAN)))
	var d = u.get("dir")
	var t = _g({"atk": 1.1, "slam": 1.9, "special": 2.4}, n)
	var solo = (self.o.get("mode") == 1.0)
	var base = (((K.get("dmg", NAN) + (K.get("dmgT", NAN) * self.t)) * (0.8 if solo else 1.0)) * (1.2 if (u.get("team") == 2.0) else 1.0))
	u.act = {"n": n, "t": 0.0, "d": t}
	_put(u.get("cd"), 0.0, (t + 0.35))
	if (not (n == "atk")):
		_put(u.get("cd"), (1.0 if (n == "slam") else 2.0), (7.0 if (n == "slam") else 9.5))
	self.emit("bossact", {"u": u, "n": n, "kind": (X.get("kind") if (n == "special") else n), "d": d})
	var warn = (func(w0 = null, k = null, o = null): return _f139(u, d, t, n, X, base, K, solo, w0, k, o))
	if (n == "atk"):
		_call(warn, [{"shape": "cone", "r": 4.6, "half": 0.8}, 1.0])
	else:
		if (n == "slam"):
			_call(warn, [{"shape": "circle", "r": 5.4}, 1.6, {"air": 0.45}])
		else:
			if (X.get("kind") == "rain"):
				var H = _filter(self.units, (func(e = null): return ((dist(e, u) < 13.0) if (((e.get("kind") == "hero") and (not e.get("dead"))) and (not _same(e.get("team"), u.get("team")))) else ((not _same(e.get("team"), u.get("team"))) if ((e.get("kind") == "hero") and (not e.get("dead"))) else ((e.get("kind") == "hero") and (not e.get("dead")))))))
				if true:
					var i = 0.0
					while (i < X.get("n", NAN)):
						var e = (_g(H, fmod(i, (float(H.size()) if float(H.size()) else 1.0))) if _g(H, fmod(i, (float(H.size()) if float(H.size()) else 1.0))) else T)
						var s = (0.4 if (i < float(H.size())) else 3.4)
						var p = {"x": (e.get("x", NAN) + (((self.rnd() - 0.5) * 2.0) * s)), "z": (e.get("z", NAN) + (((self.rnd() - 0.5) * 2.0) * s))}
						pushIn(p, 0.3)
						_call(warn, [{"shape": "circle", "x": p.get("x"), "z": p.get("z"), "r": X.get("r"), "t": (1.2 + (i * 0.14))}, 1.15, X.get("o")])
						i += 1.0
			else:
				if (X.get("kind") == "cone"):
					_call(warn, [{"shape": "cone", "r": X.get("len"), "half": X.get("half")}, 1.45, X.get("o")])
				else:
					if (X.get("kind") == "line"):
						_call(warn, [{"shape": "line", "len": X.get("len"), "w": X.get("w")}, 1.5, X.get("o")])
					else:
						if (X.get("kind") == "fan"):
							if true:
								var i2 = 0.0
								while (i2 < X.get("n", NAN)):
									_call(warn, [{"shape": "line", "len": X.get("len"), "w": X.get("w"), "d": (d + ((i2 - ((X.get("n", NAN) - 1.0) / 2.0)) * X.get("spread", NAN)))}, 1.35, X.get("o")])
									i2 += 1.0
						else:
							if (X.get("kind") == "rings"):
								_call(warn, [{"shape": "circle", "r": _g(X.get("r"), 0.0)}, 1.35, X.get("o")])
								_call(warn, [{"shape": "ring", "r0": _g(X.get("r"), 0.0), "r": _g(X.get("r"), 1.0), "t": 1.95}, 1.35, X.get("o")])
							else:
								if (X.get("kind") == "leap"):
									var l = minf(10.0, dist(u, T))
									_call(warn, [{"shape": "circle", "x": (u.get("x", NAN) + (sin(d) * l)), "z": (u.get("z", NAN) + (cos(d) * l)), "r": X.get("r")}, 1.55, X.get("o")])
									self.after(0.75, (func(): return _f143(u, l, d)))
								else:
									if (X.get("kind") == "charge"):
										var l2 = [X.get("len")]
										while ((l2[0] > 3.0) and (not clearLine(u.get("x"), u.get("z"), (u.get("x", NAN) + (sin(d) * l2[0])), (u.get("z", NAN) + (cos(d) * l2[0])), 0.6))):
											l2[0] -= 1.0
										_call(warn, [{"shape": "line", "len": l2[0], "w": X.get("w")}, 1.5, X.get("o")])
										self.after(1.1, (func(): return _f144(u, d, l2)))

func tame(u = null, S = null):
	var team = (S.get("team") if (S and (S.get("team", NAN) < 2.0)) else (u.get("byT") if u.get("byT") != null else 0.0))
	var K = TUNE.get("boss")
	u.team = team
	u.hp = (u.get("max", NAN) * K.get("tamed", NAN))
	u.life = K.get("life")
	u.dots = []
	u.rotN = 0.0
	u.st = newSt({"inv": 1.8})
	u.tgt = null
	u.pi = null
	u.dash = null
	u.y = 0.0
	u.act = {"n": "roar", "t": 0.0, "d": 1.8}
	u.cd = [2.0, 5.0, 8.0]
	self.warn = _filter(self.warn, (func(w = null): return (not (w.get("team") == 2.0))))
	for h in self.units:
		if ((h.get("kind") == "hero") and _same(h.get("team"), team)):
			self.xp(h, 80.0)
	self.emit("bosstame", {"u": u, "team": team, "by": S})
	if self.o.get("practice"):
		self.after(6.0, (func(): return _f145(u)))

func tickTower(u = null, dt = null):
	var R = (6.8 if self.storm else 9.5)
	if (u.get("atkCd", NAN) > 0.0):
		return
	if (not self.attackable(u)):
		return
	var near = self.foes(u, (func(e = null): return _and(_and(((dist(u, e) < (R + e.get("r", NAN))) and (not (e.get("kind") == "tower"))), func(): return (e.get("team", NAN) < 2.0)), func(): return (not self.unseen(e)))))
	if (not float(near.size())):
		u.tgt = null
		u.heat = 0.0
		return
	var T = _or(_orf(_orf(_find(near, (func(e = null): return (((self.t - e.get("agg", NAN)) < 1.2) if ((e.get("kind") == "hero") and e.get("agg")) else (e.get("agg") if (e.get("kind") == "hero") else false)))), func(): return (u.get("tgt") if (u.get("tgt") and _has(near, u.get("tgt"))) else null)), func(): return _g(_sort(_filter(near, (func(e = null): return (not (e.get("kind") == "hero")))), (func(a = null, b = null): return (dist(a, u) - dist(b, u)))), 0.0)), _g(near, 0.0))
	if (not _same(T, u.get("tgt"))):
		u.heat = 0.0
	u.tgt = T
	u.atkCd = 1.05
	var dmg = (((72.0 + (self.t * 0.3)) if (T.get("kind") == "hero") else (105.0 + (self.t * 0.6))) * (1.0 + ((u.get("heat", NAN) * 0.3) if (T.get("kind") == "hero") else 0.0)))
	u.heat = minf(4.0, (u.get("heat", NAN) + 1.0))
	self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "y": (6.0 if (u.get("kind") == "core") else 4.4), "dir": atan2((T.get("x", NAN) - u.get("x", NAN)), (T.get("z", NAN) - u.get("z", NAN))), "spd": 17.0, "range": 30.0, "look": "tower", "home": T, "sure": 1.0, "r": 0.4, "o": {"dmg": dmg, "look": "tower"}})
	self.emit("towershot", {"u": u.get("id"), "to": T.get("id")})

func tickProj(dt = null):
	for p in self.projs:
		if (p.get("home") and (not p.get("home").get("dead"))):
			var w = atan2((p.get("home").get("x", NAN) - p.get("x", NAN)), (p.get("home").get("z", NAN) - p.get("z", NAN)))
			if (p.get("sure") or p.get("basic")):
				p.dir = w
			else:
				p.dir += clamp_(angDiff(w, p.get("dir")), ((-(p.get("turn") if p.get("turn") else 5.0)) * dt), ((p.get("turn") if p.get("turn") else 5.0) * dt))
			var D = dist(p, p.get("home"))
			p.y = lerp_(p.get("y"), 1.1, minf(1.0, ((p.get("spd", NAN) * dt) / maxf(0.5, D))))
		var s = (p.get("spd", NAN) * dt)
		var x0 = p.get("x")
		var z0 = p.get("z")
		p.x += (sin(p.get("dir", NAN)) * s)
		p.z += (cos(p.get("dir", NAN)) * s)
		p.trav += s
		if (float(self.walls.size()) and self.sendBack(p, x0, z0)):
			continue
		for e in self.units:
			if ((((e.get("dead") or e.get("sleep")) or _same(e.get("team"), p.get("team"))) or p.get("hit").has_(e.get("id"))) or ((e.get("st").get("hide", NAN) > 0.0) and (not p.get("pierce")))):
				continue
			if (p.get("sure") and (not _same(e, p.get("home")))):
				continue
			if (((p.get("basic") and p.get("home")) and (not p.get("home").get("dead"))) and (not _same(e, p.get("home")))):
				continue
			if (dist(p, e) > (p.get("r", NAN) + e.get("r", NAN))):
				continue
			if p.get("cap"):
				var n = _or(p.get("cap").get_(e.get("id")), 0.0)
				if (n >= p.get("most", NAN)):
					p.get("hit").add_(e.get("id"))
					continue
				p.get("cap").set_(e.get("id"), (n + 1.0))
			p.get("hit").add_(e.get("id"))
			self.hit(p.get("src"), e, p.get("o"))
			if p.get("splash"):
				self.circle(p.get("src"), p.get("x"), p.get("z"), p.get("splash"), {"dmg": (p.get("o").get("dmg", NAN) * 0.7), "slow": 0.3, "slowT": 1.3, "look": "water"})
				self.emit("fx", {"n": "splash", "x": p.get("x"), "z": p.get("z"), "r": p.get("splash")})
			if (not p.get("pierce")):
				p.dead = true
				break
		if p.get("aid"):
			for e2 in self.friends(p.get("src"), 99.0):
				if ((not p.get("hit").has_(e2.get("id"))) and (dist(p, e2) < (p.get("r", NAN) + p.get("aidR", NAN)))):
					p.get("hit").add_(e2.get("id"))
					_call(p.get("aid"), [e2])
		if ((p.get("trav", NAN) > p.get("range", NAN)) or ((p.get("home") and p.get("home").get("dead")) and p.get("sure"))):
			p.dead = true
		if ((p.get("cover") and (not p.get("dead"))) and tallAt(p.get("x"), p.get("z"))):
			p.dead = true
			self.emit("block", {"x": p.get("x"), "z": p.get("z"), "look": p.get("look")})
	self.projs = _filter(self.projs, _f146)

func tickZones(dt = null):
	for z in self.zones:
		z.t += dt
		z.tk -= dt
		if z.get("follow"):
			z.x = z.get("follow").get("x")
			z.z = z.get("follow").get("z")
			if z.get("orbit"):
				var w = (z.get("t", NAN) * z.get("spin", NAN))
				z.x += (sin(w) * z.get("orbit", NAN))
				z.z += (cos(w) * z.get("orbit", NAN))
			if z.get("follow").get("dead"):
				z.t = 99.0
		if ((z.get("t", NAN) < z.get("dur", NAN)) and (z.get("tk", NAN) <= 0.0)):
			z.tk = z.get("tick")
			if z.get("beat"):
				self.emit("fx", {"n": z.get("beat"), "x": z.get("x"), "z": z.get("z"), "r": z.get("r"), "d": 0.0, "team": z.get("team")})
			self.circle(z.get("src"), z.get("x"), z.get("z"), z.get("r"), z.get("o"), ((func(e = null): return (_put(e, "wetT", (self.t + 0.35)) if (self.t >= e.get("wetT", NAN)) else false)) if z.get("wet") else z.get("wet")))
			if z.get("aid"):
				for e in self.units:
					if ((((e.get("kind") == "hero") and _same(e.get("team"), z.get("team"))) and (not e.get("dead"))) and (hyp((e.get("x", NAN) - z.get("x", NAN)), (e.get("z", NAN) - z.get("z", NAN))) < (z.get("r", NAN) + z.get("aidR", NAN)))):
						_call(z.get("aid"), [e])
		if (z.get("t", NAN) >= z.get("dur", NAN)):
			z.dead = true
			if ((z.get("t", NAN) < 90.0) and z.get("end")):
				_call(z.get("end"), [z])
	self.zones = _filter(self.zones, (func(z = null): return (not z.get("dead"))))

func cloud(u = null, dt = null):
	var c = u.get("cmd")
	var was = u.get("ride")
	var calm = _and(_and(_and(_and(_and(_and((((not _put(u, "still", 0.0)) if (hyp(c.get("mx"), c.get("mz")) > 0.3) else ((was > 0.0) and (_put(u, "still", u.get("still", NAN) + dt) < 1.2))) if ((self.t - maxf(u.get("dmgT", NAN), u.get("actT", NAN))) > TUNE.get("ride").get("after", NAN)) else false), func(): return (not u.get("casting"))), func(): return (not u.get("dash"))), func(): return (not (u.get("st").get("stun", NAN) > 0.0))), func(): return (not (u.get("st").get("root", NAN) > 0.0))), func(): return (not (u.get("st").get("guise", NAN) > 0.0))), func(): return (not u.get("dummy")))
	u.ride = clamp_((was + ((dt * 2.0) if calm else ((-dt) * 7.0))), 0.0, 1.0)
	if (not ((u.get("ride", NAN) > 0.0) == (was > 0.0))):
		self.emit("cloud", {"u": u.get("id"), "on": (u.get("ride", NAN) > 0.0)})
	if (((u.get("ride", NAN) > 0.0) and (not u.get("dash"))) and (not (u.get("st").get("air", NAN) > 0.0))):
		u.y = (0.5 * smooth(u.get("ride")))

func walk(u = null, dt = null):
	var A = u.get("ai")
	var c = u.get("cmd")
	if (A.get("un", NAN) > 0.0):
		A.un -= dt
		c.mx = A.get("ux")
		c.mz = A.get("uz")
		return
	if (not A.get("go")):
		return
	if (fmod((self.n + u.get("id", NAN)), 6.0) == 0.0):
		self.head(u)
	if (_put(A, "sT", ((A.get("sT") if A.get("sT") else 0.0) + dt)) > 1.0):
		A.sT = 0.0
		var m = hyp((u.get("x", NAN) - (A.get("sx") if A.get("sx") != null else 99.0)), (u.get("z", NAN) - (A.get("sz") if A.get("sz") != null else 99.0)))
		A.sx = u.get("x")
		A.sz = u.get("z")
		if ((((((A.get("go") and A.get("on")) and (m < 0.5)) and (not (u.get("st").get("stun", NAN) > 0.0))) and (not (u.get("st").get("root", NAN) > 0.0))) and (not u.get("casting"))) and (u.get("atkSlow", NAN) <= 0.0)):
			self.snags = ((self.snags if self.snags else 0.0) + 1.0)
			if self.snagLog:
				_push(self.snagLog, [u.get("hid"), u.get("x"), u.get("z"), A.get("gx"), A.get("gz"), ((("boss" if _same(A.get("job"), "boss") else "shrine") if A.get("job") else A.get("job")) if (("boss" if _same(A.get("job"), "boss") else "shrine") if A.get("job") else A.get("job")) else A.get("mode"))])
			var a = (self.rnd() * TAU)
			A.un = 0.4
			A.ux = sin(a)
			A.uz = cos(a)
		A.on = A.get("go")

func head(u = null):
	var A = u.get("ai")
	var c = u.get("cmd")
	var d = hyp((A.get("gx", NAN) - u.get("x", NAN)), (A.get("gz", NAN) - u.get("z", NAN)))
	if (d <= A.get("stop", NAN)):
		var _t147 = 0.0
		c.mz = _t147
		c.mx = _t147
		A.on = false
		return
	steer(u.get("x"), u.get("z"), A.get("gx"), A.get("gz"))
	self.avoid(u)
	c.mx = NAV.get("x")
	c.mz = NAV.get("z")

func plan(dt = null):
	if (self.o.get("practice") or (_put(self, "planT", self.planT - dt) > 0.0)):
		return
	self.planT = 0.5
	var B = self.boss
	var solo = (self.o.get("mode") == 1.0)
	var up = ((B.get("team") == 2.0) if ((not B.get("sleep")) and (not B.get("dead"))) else ((not B.get("sleep")) and (not B.get("dead"))))
	var near = (func(h = null, o = null, r = null): return (hyp((h.get("x", NAN) - o.get("x", NAN)), (h.get("z", NAN) - o.get("z", NAN))) < r))
	if (up and (not self.bossAt)):
		self.bossAt = [((self.t + 4.0) + (self.rnd() * 14.0)), ((self.t + 4.0) + (self.rnd() * 14.0))]
	for team in [0.0, 1.0]:
		var L = _filter(self.units, (func(h = null): return ((not h.get("dead")) if ((h.get("kind") == "hero") and _same(h.get("team"), team)) else ((h.get("kind") == "hero") and _same(h.get("team"), team)))))
		var E = _filter(self.units, (func(h = null): return ((not h.get("dead")) if ((h.get("kind") == "hero") and (not _same(h.get("team"), team))) else ((h.get("kind") == "hero") and (not _same(h.get("team"), team))))))
		var free_ = _filter(L, (func(h = null): return ((not (h.get("ai").get("mode") == "flee")) if ((not h.get("isPlayer")) or self.o.get("auto")) else ((not h.get("isPlayer")) if (not h.get("isPlayer")) else self.o.get("auto")))))
		var was = JMap.new()
		for h in L:
			was.set_(h, h.get("ai").get("job"))
			h.get("ai").job = null
		if (not float(free_.size())):
			continue
		if up:
			var fit = _filter(free_, (func(h = null): return (h.get("hp", NAN) > (h.get("max", NAN) * (0.4 if _same(was.get_(h), "boss") else 0.6)))))
			var P = self.player
			var called = (_call(near, [P, B, 13.0]) if ((((((not self.o.get("auto")) and (team == 0.0)) and (P.get("team") == 0.0)) and (not P.get("dead"))) and (B.get("byT") == 0.0)) and ((self.t - B.get("agT", NAN)) < 3.0)) else (((self.t - B.get("agT", NAN)) < 3.0) if (((((not self.o.get("auto")) and (team == 0.0)) and (P.get("team") == 0.0)) and (not P.get("dead"))) and (B.get("byT") == 0.0)) else ((B.get("byT") == 0.0) if ((((not self.o.get("auto")) and (team == 0.0)) and (P.get("team") == 0.0)) and (not P.get("dead"))) else ((not P.get("dead")) if (((not self.o.get("auto")) and (team == 0.0)) and (P.get("team") == 0.0)) else ((P.get("team") == 0.0) if ((not self.o.get("auto")) and (team == 0.0)) else ((not self.o.get("auto")) and (team == 0.0)))))))
			var on = _some(L, (func(h = null): return (_call(near, [h, B, 13.0]) if _same(was.get_(h), "boss") else false)))
			var rivals = float(_filter(E, (func(h = null): return _call(near, [h, B, 14.0]))).size())
			var go = (called if called else (((((not float(E.size())) if (not float(E.size())) else on) if ((not float(E.size())) if (not float(E.size())) else on) else ((self.t > _gn(self.bossAt, team)) and (not _some(E, (func(h = null): return _some(fit, (func(q = null): return _call(near, [h, q, 12.0])))))))) if float(fit.size()) else float(fit.size())) if solo else (((((float(fit.size()) > float(E.size())) if (float(fit.size()) > float(E.size())) else ((float(fit.size()) >= rivals) if on else on)) if ((float(fit.size()) > float(E.size())) if (float(fit.size()) > float(E.size())) else ((float(fit.size()) >= rivals) if on else on)) else ((B.get("hp", NAN) < (B.get("max", NAN) * 0.5)) and (float(fit.size()) >= float(E.size())))) if (((float(fit.size()) > float(E.size())) if (float(fit.size()) > float(E.size())) else ((float(fit.size()) >= rivals) if on else on)) if ((float(fit.size()) > float(E.size())) if (float(fit.size()) > float(E.size())) else ((float(fit.size()) >= rivals) if on else on)) else ((B.get("hp", NAN) < (B.get("max", NAN) * 0.5)) and (float(fit.size()) >= float(E.size())))) else (self.t > _gn(self.bossAt, team))) if (float(fit.size()) >= 2.0) else false)))
			if go:
				_each(_slice(_sort(fit, (func(a = null, b = null): return (walkLen(a.get("x"), a.get("z"), B.get("x"), B.get("z")) - walkLen(b.get("x"), b.get("z"), B.get("x"), B.get("z"))))), 0.0, (3.0 if (rivals > 1.0) else 2.0)), _f148)
			else:
				if on:
					_put(self.bossAt, team, (self.t + 14.0))
		if (self.t > (TUNE.get("shrine").get("open", NAN) - 5.0)):
			var lead = _orf(_find(L, (func(h = null): return h.get("you"))), func(): return _find(L, (func(h = null): return (not h.get("D").get("sup")))))
			var left = (1.0 if solo else (2.0 if (float(E.size()) < float(L.size())) else 1.0))
			for s in _sort(_slice(self.shrines), (func(a = null, b = null): return (float(_same(b.get("own"), other(team))) - float(_same(a.get("own"), other(team)))))):
				if ((not left) or ((_same(s.get("own"), team) and (not s.get("contest"))) and (not _same(s.get("cap"), other(team))))):
					continue
				var foes = float(_filter(E, (func(h = null): return _call(near, [h, s, 11.0]))).size())
				var b = null
				var bs = 1000000000.0
				for h2 in free_:
					if (h2.get("ai").get("job") or (h2.get("hp", NAN) < (h2.get("max", NAN) * 0.5))):
						continue
					var w = walkLen(h2.get("x"), h2.get("z"), s.get("x"), s.get("z"))
					var same = _same(was.get_(h2), s)
					if ((((((h2.get("D").get("sup") and (not solo)) and (not h2.get("you"))) and (w > 12.0)) and lead) and (not _same(lead, h2))) and (not _call(near, [lead, s, 16.0]))):
						continue
					if ((w > (16.0 if (self.t > (TUNE.get("surgeAt", NAN) + 40.0)) else (60.0 if same else (38.0 if solo else 46.0)))) or (((foes and (not same)) and (not _some(L, (func(q = null): return (_call(near, [q, s, 14.0]) if (not _same(q, h2)) else false))))) and (h2.get("hp", NAN) < (h2.get("max", NAN) * 0.8)))):
						continue
					if ((solo and (not same)) and _some(E, (func(q = null): return _call(near, [q, h2, 13.0])))):
						continue
					var v = (w - (12.0 if same else 0.0))
					if (v < bs):
						bs = v
						b = h2
				if b:
					b.get("ai").job = s
					left -= 1.0

func think(u = null, dt = null):
	if u.get("dummy"):
		var c2 = u.get("cmd")
		var dx = (u.get("dummy").get("x", NAN) - u.get("x", NAN))
		var dz = (u.get("dummy").get("z", NAN) - u.get("z", NAN))
		var l = hyp(dx, dz)
		c2.atk = false
		c2.cast = -1.0
		c2.mx = ((dx / l) if (l > 0.4) else 0.0)
		c2.mz = ((dz / l) if (l > 0.4) else 0.0)
		if (l <= 0.4):
			u.dir = u.get("dummy").get("dir")
		return
	var A = u.get("ai")
	var c = u.get("cmd")
	var S = u.get("skill")
	A.t -= dt
	if (A.get("t", NAN) > 0.0):
		return
	A.t = (S.get("think", NAN) * (0.7 + (self.rnd() * 0.6)))
	A.n = ((A.get("n") if A.get("n") else 0.0) + 1.0)
	A.go = 0.0
	var D = u.get("D")
	var hpf = (u.get("hp", NAN) / u.get("max", NAN))
	var ranged = (D.get("range", NAN) > 5.0)
	c.atk = false
	c.cast = -1.0
	var _t149 = 0.0
	c.mz = _t149
	c.mx = _t149
	_put(c, "free", true)
	var seen = (func(e = null): return (not self.unseen(e)))
	var H = self.foes(u, (func(e = null): return _and(((e.get("kind") == "hero") and (dist(u, e) < 15.0)), func(): return _call(seen, [e]))))
	var M = self.foes(u, (func(e = null): return ((dist(u, e) < 12.0) if (((e.get("kind") == "minion") or (e.get("kind") == "pet")) or ((e.get("kind") == "boss") and (e.get("team", NAN) < 2.0))) else (((e.get("kind") == "minion") or (e.get("kind") == "pet")) if ((e.get("kind") == "minion") or (e.get("kind") == "pet")) else ((e.get("kind") == "boss") and (e.get("team", NAN) < 2.0))))))
	var allies = _filter(self.units, (func(a = null): return ((dist(a, u) < 13.0) if ((((a.get("kind") == "hero") and _same(a.get("team"), u.get("team"))) and (not a.get("dead"))) and (not _same(a, u))) else ((not _same(a, u)) if (((a.get("kind") == "hero") and _same(a.get("team"), u.get("team"))) and (not a.get("dead"))) else ((not a.get("dead")) if ((a.get("kind") == "hero") and _same(a.get("team"), u.get("team"))) else ((a.get("kind") == "hero") and _same(a.get("team"), u.get("team"))))))))
	var B = self.boss
	var strength = (func(h = null): return (((h.get("hp", NAN) / h.get("max", NAN)) + 0.25) * (1.0 + (0.1 * h.get("lvl", NAN)))))
	var beast = (func(t = null): return (0.9 if ((_same(B.get("team"), t) and (not B.get("dead"))) and (dist(B, u) < 10.0)) else 0.0))
	var mine = ((_call(strength, [u]) + _reduce(allies, (func(s = null, a = null): return (s + _call(strength, [a]))), 0.0)) + _call(beast, [u.get("team")]))
	var theirs = (_reduce(H, (func(s = null, a = null): return (s + _call(strength, [a]))), 0.0) + _call(beast, [other(u.get("team"))]))
	var tower = _find(self.structs, (func(e = null): return (self.attackable(e) if ((not _same(e.get("team"), u.get("team"))) and (not e.get("dead"))) else ((not _same(e.get("team"), u.get("team"))) and (not e.get("dead"))))))
	var myWave = _filter(self.units, (func(m = null): return ((not m.get("dead")) if (((m.get("kind") == "minion") or (m.get("kind") == "boss")) and _same(m.get("team"), u.get("team"))) else (_same(m.get("team"), u.get("team")) if ((m.get("kind") == "minion") or (m.get("kind") == "boss")) else ((m.get("kind") == "minion") or (m.get("kind") == "boss"))))))
	var late = (self.t > (TUNE.get("surgeAt", NAN) + 35.0))
	var base = (MapKit_flip(MAP, MAP.get("spawn")) if u.get("team") else MAP.get("spawn"))
	var toBase = navField(navCell(_g(base, 0.0), _g(base, 1.0)))
	var depth = (func(x = null, z = null): return (_gn(toBase, navCell(x, z)) / 10.0))
	var way = (func(e = null): return _f150(u, e))
	var goto = (func(x = null, z = null, stop = null): return _f151(A, u, x, z, stop))
	var back = (func(): return _call(goto, [_g(base, 0.0), _g(base, 1.0), 3.0]))
	var nudge = (func(dx = null, dz = null): return _f152(u, c, dx, dz))
	var aimAt = (func(e = null, lead = null): return _f153(S, u, c, e, lead))
	for W in self.warn:
		if (((not _same(W.get("team"), u.get("team"))) and self.inWarn(W, u, 0.8)) and (self.rnd() < (S.get("dodge", NAN) + 0.45))):
			var dx2 = ((u.get("x", NAN) - W.get("x", NAN)) if (u.get("x", NAN) - W.get("x", NAN)) else 0.3)
			var dz2 = ((u.get("z", NAN) - W.get("z", NAN)) if (u.get("z", NAN) - W.get("z", NAN)) else 0.3)
			if (W.get("shape") == "line"):
				var s2 = (1.0 if (((dx2 * cos(W.get("d", NAN))) - (dz2 * sin(W.get("d", NAN)))) >= 0.0) else -1.0)
				dx2 = (cos(W.get("d", NAN)) * s2)
				dz2 = ((-sin(W.get("d", NAN))) * s2)
			else:
				if (W.get("shape") == "cone"):
					var s3 = (1.0 if (angDiff(atan2(dx2, dz2), W.get("d")) >= 0.0) else -1.0)
					dx2 = sin((W.get("d", NAN) + (s3 * 1.9)))
					dz2 = cos((W.get("d", NAN) + (s3 * 1.9)))
				else:
					if (((W.get("shape") == "ring") and (hyp(dx2, dz2) < ((W.get("r", NAN) + W.get("r0", NAN)) / 2.0))) and (not _some(self.warn, (func(q = null): return ((q.get("t", NAN) > 0.0) if (((q.get("shape") == "circle") and _same(q.get("x"), W.get("x"))) and (q.get("t", NAN) < W.get("t", NAN))) else ((q.get("t", NAN) < W.get("t", NAN)) if ((q.get("shape") == "circle") and _same(q.get("x"), W.get("x"))) else ((q.get("shape") == "circle") and _same(q.get("x"), W.get("x"))))))))):
						dx2 = (-dx2)
						dz2 = (-dz2)
			_call(nudge, [dx2, dz2])
			if (((W.get("t", NAN) < 0.5) and (u.get("dodgeCd", NAN) <= 0.0)) and (self.rnd() < S.get("dodge", NAN))):
				c.dodge = true
			return
	for Z in self.zones:
		if (((not _same(Z.get("team"), u.get("team"))) and (hyp((u.get("x", NAN) - Z.get("x", NAN)), (u.get("z", NAN) - Z.get("z", NAN))) < (Z.get("r", NAN) + 0.8))) and (self.rnd() < (S.get("dodge", NAN) + 0.2))):
			_call(nudge, [((u.get("x", NAN) - Z.get("x", NAN)) if (u.get("x", NAN) - Z.get("x", NAN)) else 0.3), ((u.get("z", NAN) - Z.get("z", NAN)) if (u.get("z", NAN) - Z.get("z", NAN)) else 0.3)])
			if ((self.rnd() < (S.get("dodge", NAN) * 0.3)) and (not (Z.get("look") == "skulls"))):
				c.dodge = true
			if (hpf < 0.9):
				return
	for p2 in self.projs:
		if (((((not _same(p2.get("team"), u.get("team"))) and p2.get("pierce")) and (dist(p2, u) < 7.0)) and (absf(angDiff(atan2((u.get("x", NAN) - p2.get("x", NAN)), (u.get("z", NAN) - p2.get("z", NAN))), p2.get("dir"))) < 0.5)) and (self.rnd() < (S.get("dodge", NAN) * 0.5))):
			var X = cos(p2.get("dir", NAN))
			var Z2 = (-sin(p2.get("dir", NAN)))
			var s4 = (1.0 if ((((u.get("x", NAN) - p2.get("x", NAN)) * X) + ((u.get("z", NAN) - p2.get("z", NAN)) * Z2)) >= 0.0) else -1.0)
			_call(nudge, [(X * s4), (Z2 * s4)])
			if (p2.get("o").get("big") and (u.get("dodgeCd", NAN) <= 0.0)):
				c.dodge = true
			return
	var near = _g(_sort(_slice(H), (func(a = null, b = null): return (dist(a, u) - dist(b, u)))), 0.0)
	for w in self.webs:
		if ((w.get("up") and (not c.get("atk"))) and (hyp((u.get("x", NAN) - w.get("x", NAN)), (u.get("z", NAN) - w.get("z", NAN))) < (w.get("r", NAN) + 0.4))):
			c.atk = true
			break
	for k in self.kegs:
		if k.get("up"):
			var d = hyp((u.get("x", NAN) - k.get("x", NAN)), (u.get("z", NAN) - k.get("z", NAN)))
			if ((((k.get("fuse", NAN) > 0.0) and (not _same(k.get("team"), u.get("team")))) and (d < 4.4)) and (self.rnd() < (S.get("dodge", NAN) + 0.4))):
				_call(nudge, [((u.get("x", NAN) - k.get("x", NAN)) if (u.get("x", NAN) - k.get("x", NAN)) else 0.3), ((u.get("z", NAN) - k.get("z", NAN)) if (u.get("z", NAN) - k.get("z", NAN)) else 0.3)])
				return
			if (((((not k.get("fuse")) and (d < 5.0)) and (self.rnd() < (S.get("cast", NAN) * 0.8))) and _some(H, (func(e = null): return (hyp((e.get("x", NAN) - k.get("x", NAN)), (e.get("z", NAN) - k.get("z", NAN))) < 3.2)))) and clearLine(u.get("x"), u.get("z"), k.get("x"), k.get("z"), 0.3)):
				if (d < 2.3):
					c.atk = true
					c.ax = ((k.get("x", NAN) - u.get("x", NAN)) / (d if d else 1.0))
					c.az = ((k.get("z", NAN) - u.get("z", NAN)) / (d if d else 1.0))
				else:
					_call(goto, [k.get("x"), k.get("z"), 1.8])
				return
	for q2 in self.souls:
		if ((((hyp((q2.get("x", NAN) - u.get("x", NAN)), (q2.get("z", NAN) - u.get("z", NAN))) < 9.0) and (((not near) or (dist(near, u) > 4.0)) or (hpf > 0.5))) and (self.rnd() < (S.get("cast", NAN) + 0.25))) and (_call(way, [q2]) < 14.0)):
			_call(goto, [q2.get("x"), q2.get("z"), 0.2])
			return
	if ((A.get("mode") == "flee") and ((hpf > 0.72) or (((hpf > 0.5) and (not near)) and ((self.t - u.get("dmgT", NAN)) > 6.0)))):
		A.mode = "push"
	if ((not (A.get("mode") == "flee")) and ((hpf < (S.get("flee") if S.get("flee") else (0.2 if late else 0.27))) or (((theirs > (mine * 1.75)) and (hpf < 0.55)) and float(H.size())))):
		A.mode = "flee"
	if (A.get("mode") == "flee"):
		var deep = _call(depth, [u.get("x"), u.get("z")])
		var P2 = _find(self.peaches, (func(p = null): return _and(_and(((hyp((p.get("x", NAN) - u.get("x", NAN)), (p.get("z", NAN) - u.get("z", NAN))) < 14.0) if p.get("up") else p.get("up")), func(): return ((not near) or (hyp((p.get("x", NAN) - near.get("x", NAN)), (p.get("z", NAN) - near.get("z", NAN))) > 6.0))), func(): return (_call(way, [p]) < 20.0))))
		var hide = (_find(MAP.get("brush"), (func(b = null): return _and(((hyp((b.get("x", NAN) - u.get("x", NAN)), (b.get("z", NAN) - u.get("z", NAN))) < 11.0) and (_call(depth, [b.get("x"), b.get("z")]) < (deep + 3.0))), func(): return (_call(way, [b]) < 15.0)))) if (MAP.get("brush") and (S.get("dodge", NAN) > 0.04)) else ((S.get("dodge", NAN) > 0.04) if MAP.get("brush") else MAP.get("brush")))
		if P2:
			_call(goto, [P2.get("x"), P2.get("z"), 0.2])
		else:
			if hide:
				_call(goto, [hide.get("x"), hide.get("z"), 0.4])
			else:
				_call(back, [])
		if (near and (dist(near, u) < 8.0)):
			_each(D.get("ab"), (func(a = null, i = null): return _f154(c, u, S, near, aimAt, a, i)))
			if (((u.get("dodgeCd", NAN) <= 0.0) and (dist(near, u) < 4.0)) and (self.rnd() < S.get("dodge", NAN))):
				c.dodge = true
		return
	if (hpf < 0.6):
		var h = _find_index(D.get("ab"), (func(a = null): return (a.get("ai") == "heal")))
		if ((h >= 0.0) and (not self.canCast(u, h))):
			c.cast = h
	var P = _find(self.peaches, (func(p = null): return ((hyp((p.get("x", NAN) - u.get("x", NAN)), (p.get("z", NAN) - u.get("z", NAN))) < 15.0) if p.get("up") else p.get("up"))))
	if (((P and (((hpf < 0.75) or (self.o.get("mode") == 1.0)) or (not _some(allies, (func(a = null): return (dist(a, P) < dist(u, P))))))) and ((not near) or (dist(near, u) > 7.0))) and (_call(way, [P]) < 22.0)):
		_call(goto, [P.get("x"), P.get("z"), 0.2])
		return
	var waveAt = (float(_filter(myWave, (func(m = null): return (dist(m, tower) < 10.5))).size()) if tower else 0.0)
	var inT = ((dist(u, tower) < 11.3) if tower else tower)
	var dive = (late if late else ((tower.get("hp", NAN) < (tower.get("max", NAN) * 0.12)) if tower else tower))
	if (((inT and (not waveAt)) and (not dive)) and (not _same(A.get("job"), "boss"))):
		_call(back, [])
		if (near and (dist(near, u) < (D.get("range", NAN) + 1.0))):
			c.tid = near.get("id")
			c.atk = true
			_call(aimAt, [near])
		return
	if (((inT and _same(tower.get("tgt"), u)) and (tower.get("heat", NAN) > 2.0)) and (hpf < 0.6)):
		_call(back, [])
		return
	var T = null
	var bs = 1000000000.0
	for e in H:
		var d2 = dist(u, e)
		if (((tower and (not waveAt)) and (not dive)) and (dist(e, tower) < 9.0)):
			continue
		var s5 = ((((((d2 * 0.8) + ((e.get("hp", NAN) / e.get("max", NAN)) * 9.0)) + (3.0 if (e.get("D").get("role") == "Tank") else 0.0)) - (6.0 if (e.get("hp", NAN) < (self.atkd(u) * 3.0)) else 0.0)) + ((S.get("focus") if S.get("focus") else 0.0) if e.get("you") else 0.0)) - (4.0 if (D.get("sup") and _some(allies, (func(a = null): return ((a.get("hp", NAN) < (a.get("max", NAN) * 0.55)) and (dist(a, e) < 5.0))))) else 0.0))
		if (((d2 < (D.get("range", NAN) + 8.0)) and (s5 < bs)) and (_call(way, [e]) < (d2 + (3.0 if A.get("job") else 9.0)))):
			bs = s5
			T = e
	var brave = (((mine >= (theirs * 0.8)) or (hpf > 0.75)) if ((mine >= (theirs * 0.8)) or (hpf > 0.75)) else late)
	if (_same(A.get("job"), "boss") and (not ((T and brave) and (dist(u, T) < (D.get("range", NAN) + 3.0))))):
		var d3 = ((dist(u, B) - B.get("r", NAN)) + 0.6)
		if (d3 < 12.0):
			self.tryCast(u, B, [B], M, S, aimAt)
		if (d3 > (D.get("range", NAN) * (0.85 if ranged else 0.7))):
			_call(goto, [B.get("x"), B.get("z")])
		else:
			if (ranged and (d3 < 4.0)):
				_call(nudge, [(u.get("x", NAN) - B.get("x", NAN)), (u.get("z", NAN) - B.get("z", NAN))])
		if ((d3 < (D.get("range", NAN) + (D.get("lunge") if D.get("lunge") else 0.0))) and ((not ranged) or sees(u.get("x"), u.get("z"), B.get("x"), B.get("z")))):
			c.atk = true
			c.tid = B.get("id")
			if (c.get("cast", NAN) < 0.0):
				_call(aimAt, [B])
		return
	if ((A.get("job") and (not _same(A.get("job"), "boss"))) and (not ((T and brave) and (dist(u, T) < (D.get("range", NAN) + 5.0))))):
		var s6 = A.get("job")
		var m = _find(M, (func(e = null): return (dist(u, e) < (D.get("range", NAN) + e.get("r", NAN)))))
		_call(goto, [s6.get("x"), s6.get("z"), (s6.get("r", NAN) * 0.4)])
		if m:
			c.atk = true
			c.tid = m.get("id")
			_call(aimAt, [m])
		return
	if (T and brave):
		var d4 = dist(u, T)
		var open = ((not ranged) if (not ranged) else sees(u.get("x"), u.get("z"), T.get("x"), T.get("z")))
		self.tryCast(u, T, H, M, S, aimAt)
		var want = ((D.get("range", NAN) * 0.85) if ranged else (D.get("range", NAN) * 0.7))
		if ((d4 > want) or (not open)):
			_call(goto, [T.get("x"), T.get("z")])
		else:
			if (ranged and (d4 < (D.get("range", NAN) * (0.5 if (self.o.get("mode") == 3.0) else 0.62)))):
				steer(u.get("x"), u.get("z"), _g(base, 0.0), _g(base, 1.0))
				_call(nudge, [(((u.get("x", NAN) - T.get("x", NAN)) / (d4 if d4 else 1.0)) + (NAV.get("x", NAN) * 0.5)), (((u.get("z", NAN) - T.get("z", NAN)) / (d4 if d4 else 1.0)) + (NAV.get("z", NAN) * 0.5))])
			else:
				if (self.rnd() < 0.5):
					var s7 = (1.0 if fmod(float(int((u.get("id", NAN) + A.get("n", NAN))) >> 2), 2.0) else -1.0)
					_call(nudge, [((T.get("z", NAN) - u.get("z", NAN)) * s7), ((-(T.get("x", NAN) - u.get("x", NAN))) * s7)])
					c.mx *= 0.6
					c.mz *= 0.6
		if (open and (d4 < ((D.get("range", NAN) + T.get("r", NAN)) + (D.get("lunge") if D.get("lunge") else 0.0)))):
			c.atk = true
			c.tid = T.get("id")
			if (c.get("cast", NAN) < 0.0):
				_call(aimAt, [T])
		return
	if (((tower and inT) and waveAt) and ((float(M.size()) < 3.0) or late)):
		var d5 = (dist(u, tower) - tower.get("r", NAN))
		if (d5 > (D.get("range", NAN) * 0.8)):
			_call(goto, [(tower.get("x", NAN) + ((u.get("slot", NAN) - 1.0) * 1.5)), tower.get("z")])
		if (d5 < (D.get("range", NAN) + 1.0)):
			c.atk = true
			c.tid = tower.get("id")
			_call(aimAt, [tower])
			if (self.rnd() < (0.15 * S.get("cast", NAN))):
				var k2 = _find_index(D.get("ab"), (func(a = null, i = null): return ((not self.canCast(u, i)) if ((i < 3.0) and (a.get("ai") == "dmg")) else ((i < 3.0) and (a.get("ai") == "dmg")))))
				if (k2 >= 0.0):
					c.cast = k2
				var s8 = _find_index(D.get("ab"), (func(a = null): return ((a.get("ai") == "summon") if (a.get("ai") == "summon") else ((a.get("ai") == "raise") and (u.get("res", NAN) >= 58.0)))))
				if ((s8 >= 0.0) and (not self.canCast(u, s8))):
					c.cast = s8
		return
	if float(M.size()):
		var m2 = _find(_sort(M, (func(a = null, b = null): return (((dist(u, a) + ((a.get("hp", NAN) / a.get("max", NAN)) * 2.0)) - dist(u, b)) - ((b.get("hp", NAN) / b.get("max", NAN)) * 2.0)))), (func(m = null): return (_call(way, [m]) < 16.0)))
		if m2:
			var d6 = dist(u, m2)
			if ((d6 > ((D.get("range", NAN) * 0.8) + m2.get("r", NAN))) or (ranged and (not sees(u.get("x"), u.get("z"), m2.get("x"), m2.get("z"))))):
				_call(goto, [m2.get("x"), m2.get("z")])
			if (d6 < ((D.get("range", NAN) + m2.get("r", NAN)) + (D.get("lunge") if D.get("lunge") else 0.0))):
				c.atk = true
				c.tid = m2.get("id")
				_call(aimAt, [m2])
			if (((float(M.size()) >= 3.0) or (m2.get("kind") == "boss")) and (self.rnd() < (S.get("cast", NAN) * (0.5 if (D.get("res") == "spirit") else 0.22)))):
				var k3 = _find_index(D.get("ab"), (func(a = null, i = null): return _and(_and(_and(((i < 3.0) and _has(["dmg", "pull", "zone", "near"], a.get("ai"))), func(): return (not self.canCast(u, i))), func(): return (d6 < a.get("range", NAN))), func(): return ((u.get("res", NAN) > 55.0) if (D.get("res") == "spirit") else (u.get("res", NAN) > 60.0)))))
				if (k3 >= 0.0):
					_call(aimAt, [m2])
					c.cast = k3
			return
	var s = (-1.0 if u.get("team") else 1.0)
	var mineT = _find(self.structs, (func(e = null): return (_same(e.get("team"), u.get("team")) and (not e.get("dead")))))
	var fm = null
	var fs = 1000000000.0
	for m3 in myWave:
		if (m3.get("pi") == null):
			continue
		var L2 = _g(MAP.get("lanes"), m3.get("lane"))
		var v = (((m3.get("pi", NAN) if u.get("team") else ((float(L2.size()) - 1.0) - m3.get("pi", NAN))) * 1.5) + (dist(u, m3) * 0.4))
		if (v < fs):
			fs = v
			fm = m3
	var L = _g(MAP.get("lanes"), (fm.get("lane") if fm else 0.0))
	var i0 = ((mineT.get("at").get("i", NAN) + (3.0 * s)) if mineT else float(int(float(L.size())) >> 1))
	var i = ((fm.get("pi", NAN) - (s * (2.0 if ranged else 1.0))) if fm else i0)
	if (((i - i0) * s) < 0.0):
		i = i0
	var p = _g(L, clamp_(i, 0.0, (float(L.size()) - 1.0)))
	var q = (((u.get("slot", NAN) - 1.0) * 2.8) + (1.5 if (self.o.get("mode") == 1.0) else 0.0))
	_call(goto, [(_gn(p, 0.0) + (_gn(p, 2.0) * q)), (_gn(p, 1.0) + (_gn(p, 3.0) * q)), 1.2])

func helpAim(u = null, i = null, T = null):
	var a = _g(u.get("D").get("ab"), i)
	var K = a.get("aid")
	if (((not K) or (a.get("aim") == "self")) or (K.get("k") == "haste")):
		return null
	var reach = (((a.get("radius") if a.get("radius") else (a.get("width", NAN) / 2.0)) + K.get("r", NAN)) - 0.4)
	var b = null
	var bs = (0.6 if T else 0.93)
	for e in self.friends(u, (a.get("range", NAN) + 1.0)):
		var f = (e.get("hp", NAN) / e.get("max", NAN))
		if ((f >= bs) or ((K.get("k") == "shield") and (e.get("sh", NAN) > 0.0))):
			continue
		if T:
			var dx = (T.get("x", NAN) - u.get("x", NAN))
			var dz = (T.get("z", NAN) - u.get("z", NAN))
			var l = _or(hyp(dx, dz), 1.0)
			var ex = (e.get("x", NAN) - u.get("x", NAN))
			var ez = (e.get("z", NAN) - u.get("z", NAN))
			var along = (((ex * dx) + (ez * dz)) / l)
			if ((dist(e, T) < reach) if (a.get("aim") == "spot") else ((along > (-reach)) and ((absf(((ex * dz) - (ez * dx))) / l) < reach))):
				continue
		b = e
		bs = f
	return b

func lookAfter(u = null):
	var A = u.get("ai")
	var S = u.get("skill")
	var c = u.get("cmd")
	var D = u.get("D")
	if ((_same(A.get("n"), A.get("seen")) or u.get("dummy")) or (self.o.get("mode") == 1.0)):
		return
	A.seen = A.get("n")
	var F = self.friends(u, 15.0)
	var can = (func(i = null): return (not self.canCast(u, i)))
	var foes = _filter(self.units, (func(e = null): return _and(((not self.unseen(e)) if (((e.get("kind") == "hero") and (not _same(e.get("team"), u.get("team")))) and (not e.get("dead"))) else ((not e.get("dead")) if ((e.get("kind") == "hero") and (not _same(e.get("team"), u.get("team")))) else ((e.get("kind") == "hero") and (not _same(e.get("team"), u.get("team")))))), func(): return (dist(e, u) < 17.0))))
	var need = (func(e = null): return (((1.0 - (e.get("hp", NAN) / e.get("max", NAN))) * (1.25 if e.get("you") else 1.0)) + (0.12 if ((self.t - e.get("dmgT", NAN)) < 2.0) else 0.0)))
	var on = (func(e = null): return _g(_sort(_filter(foes, (func(q = null): return (dist(q, e) < 7.0))), (func(a = null, b = null): return (dist(a, e) - dist(b, e)))), 0.0))
	var go = (func(i = null, x = null, z = null): return _f155(u, S, c, i, x, z))
	var help = (func(): return _f156(F, need, u, on, can, D, go))
	if (((float(F.size()) and (not u.get("casting"))) and (not u.get("dash"))) and (self.rnd() < (S.get("cast", NAN) + 0.15))):
		_call(help, [])
	if ((((((not D.get("sup")) or u.get("you")) or A.get("job")) or (A.get("mode") == "flee")) or c.get("dodge")) or (A.get("un", NAN) > 0.0)):
		return
	var L = _filter(self.units, (func(e = null): return ((not e.get("D").get("sup")) if ((((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not _same(e, u))) and (not e.get("dead"))) else ((not e.get("dead")) if (((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not _same(e, u))) else ((not _same(e, u)) if ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) else ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))))))))
	var lead = _orf(_find(L, (func(e = null): return e.get("you"))), func(): return _g(_sort(L, (func(a = null, b = null): return ((a.get("z", NAN) - b.get("z", NAN)) * (-fwd(u.get("team")))))), 0.0))
	if (((not lead) or (hyp(lead.get("x"), (lead.get("z", NAN) + (fwd(u.get("team")) * MAP.get("core", NAN)))) < 16.0)) or ((lead.get("ai").get("mode") == "flee") and (not lead.get("isPlayer")))):
		return
	var b = (MapKit_flip(MAP, MAP.get("spawn")) if u.get("team") else MAP.get("spawn"))
	var d = dist(u, lead)
	if (((d < (10.0 if c.get("atk") else 6.0)) or (d > 75.0)) or (_some(foes, (func(e = null): return (dist(e, u) < (D.get("range", NAN) + 2.0)))) and (not ((d > 12.0) and (_call(need, [lead]) > 0.4))))):
		return
	steer(lead.get("x"), lead.get("z"), _g(b, 0.0), _g(b, 1.0))
	var k = (4.0 if (D.get("range", NAN) > 5.0) else 2.0)
	var p = {"x": (lead.get("x", NAN) + (NAV.get("x", NAN) * k)), "z": (lead.get("z", NAN) + (NAV.get("z", NAN) * k))}
	pushIn(p, 0.6)
	if (_some(self.structs, (func(o = null): return _and((self.attackable(o) if ((not _same(o.get("team"), u.get("team"))) and (not o.get("dead"))) else ((not _same(o.get("team"), u.get("team"))) and (not o.get("dead")))), func(): return (dist(o, p) < 11.0)))) and (not _some(self.units, (func(m = null): return ((dist(m, p) < 7.0) if (((m.get("kind") == "minion") and _same(m.get("team"), u.get("team"))) and (not m.get("dead"))) else ((not m.get("dead")) if ((m.get("kind") == "minion") and _same(m.get("team"), u.get("team"))) else ((m.get("kind") == "minion") and _same(m.get("team"), u.get("team"))))))))):
		return
	A.go = 1.0
	A.gx = p.get("x")
	A.gz = p.get("z")
	A.stop = 1.5
	self.head(u)

func tryCast(u = null, T = null, H = null, M = null, S = null, aimAt = null):
	if ((u.get("cmd").get("cast", NAN) >= 0.0) or (self.rnd() > S.get("cast", NAN))):
		return
	var d = (dist(u, T) - maxf(0.0, (T.get("r", NAN) - 0.8)))
	var open = sees(u.get("x"), u.get("z"), T.get("x"), T.get("z"))
	var c = u.get("cmd")
	var safe = (float(H.size()) <= (1.0 + float(_filter(self.units, (func(e = null): return ((dist(e, T) < 10.0) if ((((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not e.get("dead"))) and (not _same(e, u))) else ((not _same(e, u)) if (((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not e.get("dead"))) else ((not e.get("dead")) if ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) else ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team")))))))).size())))
	for i in [3.0, 1.0, 0.0, 2.0]:
		var a = _g(u.get("D").get("ab"), i)
		if (((self.canCast(u, i) or ((((i < 2.0) and (u.get("hid") == "tang")) and ((u.get("res", NAN) - a.get("cost", NAN)) < 40.0)) and float(self.friends(u, 12.0, (func(e = null): return (e.get("hp", NAN) < (e.get("max", NAN) * 0.6)))).size()))) or (((not open) and (i < 3.0)) and (a.get("aim") == "line"))) or (((a.get("ai") == "gap") and (a.get("aim") == "dash")) and (not clearLine(u.get("x"), u.get("z"), T.get("x"), T.get("z"), 0.3)))):
			continue
		var ok = false
		var _t157 = a.get("ai")
		if _t157 == "dmg":
			ok = (d < (a.get("range", NAN) * 0.92))
		elif _t157 == "zone":
			ok = (d < (a.get("range", NAN) + 1.0))
		elif _t157 == "near":
			ok = (d < (a.get("reach") if a.get("reach") else (a.get("radius", NAN) * 0.95)))
		elif _t157 == "pull":
			ok = ((d < a.get("radius", NAN)) and (d > 1.0))
		elif _t157 == "summon":
			ok = (d < 8.0)
		elif _t157 == "raise":
			ok = (((u.get("res", NAN) >= 58.0) or (T.get("hp", NAN) < (T.get("max", NAN) * 0.4))) if (d < (a.get("range", NAN) + 1.0)) else false)
		elif _t157 == "ward":
			ok = (((u.get("hp", NAN) < (u.get("max", NAN) * 0.92)) or (float(H.size()) > 1.0)) if (d < 7.0) else false)
		elif _t157 == "wall":
			ok = ((d < 8.0) and (d > 1.5))
		elif _t157 == "gap":
			ok = ((d < (a.get("range", NAN) + 2.0)) if (safe and (((d > (u.get("D").get("range", NAN) + 1.0)) or ((u.get("D").get("res") == "spirit") and (u.get("res", NAN) > 60.0))) or ((a.get("hit") and (T.get("kind") == "hero")) and (u.get("res", NAN) > 45.0)))) else ((((d > (u.get("D").get("range", NAN) + 1.0)) if (d > (u.get("D").get("range", NAN) + 1.0)) else ((u.get("D").get("res") == "spirit") and (u.get("res", NAN) > 60.0))) if ((d > (u.get("D").get("range", NAN) + 1.0)) if (d > (u.get("D").get("range", NAN) + 1.0)) else ((u.get("D").get("res") == "spirit") and (u.get("res", NAN) > 60.0))) else ((u.get("res", NAN) > 45.0) if (a.get("hit") and (T.get("kind") == "hero")) else ((T.get("kind") == "hero") if a.get("hit") else a.get("hit")))) if safe else safe))
		elif _t157 == "flee":
			ok = ((d < 3.6) and (u.get("hp", NAN) < (u.get("max", NAN) * 0.7)))
			if ((a.get("hops") and (u.get("hp", NAN) > (u.get("max", NAN) * 0.4))) and ((d < 7.0) if (u.get("hopN", NAN) > 0.0) else (safe and (d < 6.0)))):
				var n = (atan2((T.get("x", NAN) - u.get("x", NAN)), (T.get("z", NAN) - u.get("z", NAN))) + (0.0 if (d > 3.0) else ((1.0 if float(int((u.get("id", NAN) + self.n)) & int(1.0)) else -1.0) * 1.9)))
				var q = {"x": (u.get("x", NAN) + (sin(n) * a.get("range", NAN))), "z": (u.get("z", NAN) + (cos(n) * a.get("range", NAN)))}
				if (walkDist(q.get("x"), q.get("z")) < 0.0):
					c.ax = sin(n)
					c.az = cos(n)
					c.ad = a.get("range")
					c.cast = i
					return
		elif _t157 == "heal":
			ok = (u.get("hp", NAN) < (u.get("max", NAN) * 0.55))
		elif _t157 == "ultself":
			ok = ((d < 7.0) and (T.get("hp", NAN) > (T.get("max", NAN) * 0.25)))
		elif _t157 == "ultnear":
			ok = ((d < (a.get("reach") if a.get("reach") else 6.0)) and (T.get("hp", NAN) > (T.get("max", NAN) * 0.15)))
		elif _t157 == "ultline":
			ok = (((float(H.size()) > 1.0) or (T.get("hp", NAN) < (T.get("max", NAN) * 0.75))) if (d < 10.0) else false)
		elif _t157 == "ultspot":
			ok = (((((not (u.get("hid") == "bone")) if (not (u.get("hid") == "bone")) else a.get("alt")) if ((not (u.get("hid") == "bone")) if (not (u.get("hid") == "bone")) else a.get("alt")) else (T.get("rotN", NAN) > 2.0)) if (((not (u.get("hid") == "bone")) if (not (u.get("hid") == "bone")) else a.get("alt")) if ((not (u.get("hid") == "bone")) if (not (u.get("hid") == "bone")) else a.get("alt")) else (T.get("rotN", NAN) > 2.0)) else (T.get("hp", NAN) < (T.get("max", NAN) * 0.35))) if ((d < a.get("range", NAN)) and ((float(H.size()) > 1.0) or (T.get("hp", NAN) < (T.get("max", NAN) * 0.75)))) else (((float(H.size()) > 1.0) or (T.get("hp", NAN) < (T.get("max", NAN) * 0.75))) if (d < a.get("range", NAN)) else false))
		if ok:
			_call(aimAt, [T, (24.0 if (a.get("aim") == "line") else (18.0 if (a.get("aim") == "spot") else 0.0))])
			if (a.get("ai") == "flee"):
				c.ax *= -1.0
				c.az *= -1.0
				c.ad = a.get("range")
			if a.get("wall"):
				c.ad = maxf(2.0, (d * 0.6))
			c.cast = i
			return

func meter(u = null, dt = null):
	var r = u.get("D").get("res")
	if (not (r == "spirit")):
		u.res = minf(100.0, (u.get("res", NAN) + ((6.5 if (r == "qi") else ((12.5 if (u.get("moving", NAN) > 1.0) else 2.5) if (r == "gale") else (3.6 if (r == "bones") else 2.4))) * dt)))
	if ((u.get("hopN", NAN) > 0.0) and (_put(u, "hopT", u.get("hopT", NAN) - dt) <= 0.0)):
		u.hopN = 0.0
		_put(u.get("cds"), u.get("hopI"), maxf(_gn(u.get("cds"), u.get("hopI")), ((_g(u.get("D").get("ab"), u.get("hopI")).get("cd", NAN) / (1.0 + u.get("cdB", NAN))) - 2.6)))
	if ((u.get("ward", NAN) > 0.0) and (_put(u, "wardT", u.get("wardT", NAN) - dt) <= 0.0)):
		u.ward = 0.0

func swell(e = null, amt = null):
	for s in _g(self.rivers, e.get("team")):
		if ((not s.get("dead")) and (_same(s, e) or (dist(s, e) < 9.0))):
			s.res = minf(100.0, (s.get("res", NAN) + ((amt / e.get("max", NAN)) * (80.0 if _same(s, e) else 40.0))))

func skull(e = null, S = null, amt = null):
	var by = e.get("wardBy")
	var n = minf(amt, (15.0 * self.pow(by)))
	e.ward -= 1.0
	by.get("stats").shield += n
	self.fill(by, n, 1.0)
	if (not _same(by, e)):
		_put(e.get("aided"), by.get("id"), self.t)
	self.emit("fx", {"n": "skullblock", "u": e.get("id"), "x": e.get("x"), "z": e.get("z"), "d": atan2((S.get("x", NAN) - e.get("x", NAN)), (S.get("z", NAN) - e.get("z", NAN))), "team": e.get("team"), "left": e.get("ward")})
	if ((((not S.get("dead")) and (not (S.get("kind") == "tower"))) and (not (S.get("kind") == "core"))) and (dist(S, e) < 13.0)):
		self.proj({"src": by, "team": e.get("team"), "x": e.get("x"), "z": e.get("z"), "dir": atan2((S.get("x", NAN) - e.get("x", NAN)), (S.get("z", NAN) - e.get("z", NAN))), "spd": 20.0, "range": 16.0, "r": 0.5, "look": "mouth", "home": S, "turn": 12.0, "o": {"dmg": (32.0 * self.pow(by)), "slow": 0.2, "slowT": 1.0, "ab": 1.0}})
	return n

func guardWith(u = null, e = null, n = null, t = null):
	e.ward = n
	e.wardT = t
	e.wardBy = u
	if (not _same(e, u)):
		_put(e.get("aided"), u.get("id"), self.t)
		self.emit("aid", {"k": "shield", "u": u.get("id"), "to": e.get("id"), "n": 0.0, "t": t, "i": 0.0, "x": e.get("x"), "z": e.get("z")})

func pour(u = null, x = null, z = null, r = null, dur = null, ab = null):
	if ab == null: ab = 1.0
	var p = self.pow(u)
	self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "stream", "r": r, "dur": dur, "tick": 0.4, "wet": 1.0, "o": {"dmg": (5.0 * p), "slow": 0.2, "slowT": 0.6, "ab": ab, "look": "stream"}, "aidR": 0.0, "aid": (func(e = null): return _f158(u, p, e))})

func windWall(u = null, x = null, z = null, d = null):
	var w = {"x": x, "z": z, "d": d, "nx": sin(d), "nz": cos(d), "half": 3.8, "t": 4.5, "team": u.get("team"), "src": u, "seen": JMap.new()}
	_push(self.walls, w)
	self.emit("fx", {"n": "windwall", "u": u.get("id"), "x": x, "z": z, "d": d, "half": w.get("half"), "t": w.get("t"), "team": u.get("team")})

func tickWalls(dt = null):
	for w in self.walls:
		w.t -= dt
		for e in self.units:
			if ((((e.get("dead") or (e.get("kind") == "tower")) or (e.get("kind") == "core")) or (e.get("kind") == "boss")) or (e.get("dash") and e.get("dash").get("h"))):
				continue
			var dx = (e.get("x", NAN) - w.get("x", NAN))
			var dz = (e.get("z", NAN) - w.get("z", NAN))
			var s = ((dx * w.get("nx", NAN)) + (dz * w.get("nz", NAN)))
			var b = ((dx * w.get("nz", NAN)) - (dz * w.get("nx", NAN)))
			if (((absf(s) > (0.8 + (e.get("r", NAN) * 0.5))) or (absf(b) > (w.get("half", NAN) + 0.3))) or (self.t < _or(w.get("seen").get_(e.get("id")), 0.0))):
				continue
			if _same(e.get("team"), w.get("team")):
				if (e.get("kind") == "hero"):
					w.get("seen").set_(e.get("id"), (self.t + 1.2))
					self.aid(w.get("src"), e, "haste", 0.32, 1.0, 1.8)
				continue
			w.get("seen").set_(e.get("id"), (self.t + 0.4))
			self.hit(w.get("src"), e, {"dmg": (42.0 * self.pow(w.get("src"))), "kb": 1.5, "kd": (w.get("d") if (s >= 0.0) else (w.get("d", NAN) + PI)), "slow": 0.25, "slowT": 1.0, "ab": 1.0})
	if float(self.walls.size()):
		self.walls = _filter(self.walls, (func(w = null): return (w.get("t", NAN) > 0.0)))

func sendBack(p = null, x0 = null, z0 = null):
	for w in self.walls:
		if ((_same(w.get("team"), p.get("team")) or (p.get("look") == "flood")) or (p.get("look") == "dragonhit")):
			continue
		var a = (((x0 - w.get("x", NAN)) * w.get("nx", NAN)) + ((z0 - w.get("z", NAN)) * w.get("nz", NAN)))
		var b = (((p.get("x", NAN) - w.get("x", NAN)) * w.get("nx", NAN)) + ((p.get("z", NAN) - w.get("z", NAN)) * w.get("nz", NAN)))
		if ((((a * b) > 0.0) and (absf(b) > 0.2)) or (absf((((p.get("x", NAN) - w.get("x", NAN)) * w.get("nz", NAN)) - ((p.get("z", NAN) - w.get("z", NAN)) * w.get("nx", NAN)))) > (w.get("half", NAN) + (p.get("r", NAN) * 0.5)))):
			continue
		self.emit("fx", {"n": "sentback", "x": p.get("x"), "z": p.get("z"), "d": (p.get("dir", NAN) + PI), "team": w.get("team")})
		if p.get("sure"):
			p.dead = true
			return true
		var back = ((p.get("src").get("owner") if p.get("src").get("owner") else p.get("src")) if p.get("src") else p.get("src"))
		w.get("src").get("stats").guard += ((p.get("o").get("dmg") if p.get("o").get("dmg") else 0.0) * 0.5)
		p.dir = (atan2((back.get("x", NAN) - p.get("x", NAN)), (back.get("z", NAN) - p.get("z", NAN))) if (back and (not back.get("dead"))) else (p.get("dir", NAN) + PI))
		p.team = w.get("team")
		p.src = w.get("src")
		p.home = (back if ((back and (not back.get("dead"))) and self.attackable(back)) else null)
		p.turn = 9.0
		p.basic = false
		var _t159 = null
		p.cap = _t159
		p.aid = _t159
		p.hit = JMap.new()
		p.trav = 0.0
		_put(p, "range", maxf(p.get("range", NAN), 13.0))
		p.o = _assign({}, [p.get("o"), {"ab": 1.0, "heal": 0.0, "crit": false}])
		return true
	return false

func crash(u = null):
	var by = u.get("slamBy")
	u.slamT = 0.0
	var _t160 = 0.0
	u.kz = _t160
	u.kx = _t160
	self.emit("fx", {"n": "wallslam", "x": u.get("x"), "z": u.get("z"), "u": u.get("id"), "d": 0.0, "team": by.get("team")})
	self.hurt(by, u, u.get("slamN"), {"ab": (u.get("slamAb") if u.get("slamAb") else 1.0)})
	if (not u.get("dead")):
		self.status(by, u, {"stun": 0.9})

func inSight(u = null, e = null):
	var d = _or(dist(u, e), 1.0)
	var k = (maxf(0.0, ((d - e.get("r", NAN)) - 0.4)) / d)
	return sees(u.get("x"), u.get("z"), (u.get("x", NAN) + ((e.get("x", NAN) - u.get("x", NAN)) * k)), (u.get("z", NAN) + ((e.get("z", NAN) - u.get("z", NAN)) * k)))

func drain(u = null, T = null, per = null, range_ = null, fin = null):
	self.after((per * 0.18), (func(): return _f161(u, T, range_, per, fin)))

func gather(b = null, e = null):
	self.heal(b, (b.get("max", NAN) * (0.15 if (e.get("kind") == "hero") else 0.025)), true)
	if (e.get("kind") == "pet"):
		return
	var n = (3.0 if (e.get("kind") == "hero") else 1.0)
	if (b.get("res", NAN) < 100.0):
		self.emit("fx", {"n": "bonepick", "u": b.get("id"), "x": e.get("x"), "z": e.get("z"), "k": n, "d": 0.0, "team": b.get("team")})
	b.res = minf(100.0, (b.get("res", NAN) + (20.0 * n)))

func rot(u = null, e = null, n = null, ab = null):
	var K = TUNE.get("rot")
	var S = (u.get("owner") if u.get("owner") else u)
	var b = e.get("rotN")
	if (not (b > 0.0)):
		e.rotK = 0.0
	e.rotN = minf(K.get("max", NAN), (b + n))
	e.rotT = K.get("t")
	e.rotBy = S
	e.rotAb = (2.0 if ((b > 0.0) and (e.get("rotAb") == 2.0)) else ab)
	if (not _same(e.get("rotN"), b)):
		self.emit("rot", {"u": S.get("id"), "to": e.get("id"), "n": e.get("rotN"), "was": b, "x": e.get("x"), "z": e.get("z")})

func decay(e = null, dt = null):
	e.rotT -= dt
	e.rotK += dt
	if (e.get("rotK", NAN) > 0.5):
		e.rotK -= 0.5
		self.hurt(e.get("rotBy"), e, (((e.get("rotN", NAN) * TUNE.get("rot").get("dps", NAN)) * 0.5) * self.pow(e.get("rotBy"))), {"dot": 2.0, "da": e.get("rotAb")})
		if e.get("dead"):
			return
	if (e.get("rotT", NAN) <= 0.0):
		e.rotN = 0.0

func rotLeap(e = null):
	var K = TUNE.get("rot")
	var S = e.get("rotBy")
	var n = ceilf((e.get("rotN", NAN) / 2.0))
	e.rotN = 0.0
	if ((not S) or _same(S.get("team"), e.get("team"))):
		return
	var L = _slice(_sort(self.foes(S, (func(q = null): return ((dist(q, e) < (K.get("leap", NAN) + q.get("r", NAN))) if ((((not _same(q, e)) and (not (q.get("kind") == "tower"))) and (not (q.get("kind") == "core"))) and (not (q.get("st").get("inv", NAN) > 0.0))) else ((not (q.get("st").get("inv", NAN) > 0.0)) if (((not _same(q, e)) and (not (q.get("kind") == "tower"))) and (not (q.get("kind") == "core"))) else ((not (q.get("kind") == "core")) if ((not _same(q, e)) and (not (q.get("kind") == "tower"))) else ((not _same(q, e)) and (not (q.get("kind") == "tower")))))))), (func(a = null, b = null): return ((((0.0 if (a.get("kind") == "hero") else 9.0) + dist(a, e)) - (0.0 if (b.get("kind") == "hero") else 9.0)) - dist(b, e)))), 0.0, K.get("to"))
	for q in L:
		self.emit("fx", {"n": "rotleap", "u": q.get("id"), "x": e.get("x"), "z": e.get("z"), "d": atan2((q.get("x", NAN) - e.get("x", NAN)), (q.get("z", NAN) - e.get("z", NAN))), "team": S.get("team")})
		self.rot(S, q, n, (2.0 if (e.get("rotAb") == 2.0) else 1.0))

func reap(u = null, x = null, z = null, r = null, k = null):
	for e in self.foes(u, (func(q = null): return ((q.get("rotN", NAN) > 0.0) and (hyp((q.get("x", NAN) - x), (q.get("z", NAN) - z)) < (r + q.get("r", NAN)))))):
		var n = e.get("rotN")
		e.rotN = 0.0
		self.emit("fx", {"n": "reap", "u": e.get("id"), "x": e.get("x"), "z": e.get("z"), "k": n, "d": 0.0, "team": u.get("team")})
		self.hit(u, e, {"dmg": (k * n), "ab": 2.0, "big": 1.0, "look": "bone"})

func raise(u = null, x = null, z = null, n = null):
	if true:
		var k = 0.0
		while (k < n):
			var a = (u.get("dir", NAN) + (k * 2.4))
			var r = ((0.7 + (0.28 * k)) if (n > 1.0) else 0.0)
			var q = {"x": (x + (sin(a) * r)), "z": (z + (cos(a) * r))}
			pushIn(q, 0.4)
			self.unit({"kind": "pet", "hid": "skel", "D": u.get("D"), "owner": u, "team": u.get("team"), "lvl": u.get("lvl"), "life": 9.0, "x": q.get("x"), "z": q.get("z"), "dir": u.get("dir"), "hp": (u.get("max", NAN) * 0.13), "max": (u.get("max", NAN) * 0.13), "spd": 6.4, "r": 0.42, "atk": (self.atkd(u) * 0.36), "res": 0.0, "boons": [], "sinkD": 0.9, "st": newSt({"sink": 0.45, "stun": 0.45})})
			k += 1.0

func equip(u = null, gear = null, charm = null):
	for g in gear:
		if _g(TROPHIES, g):
			_call(_g(TROPHIES, g).get("f"), [u])
	if _g(CHARMS, charm):
		_call(_g(CHARMS, charm).get("f"), [u])
	var S = setOf(gear, charm)
	if S:
		_call(_g(SETS, S.get("id")).get("f"), [u])
		u.set2 = S.get("id")
		if (S.get("n", NAN) > 2.0):
			u.set3 = S.get("id")
	self.restat(u)
	u.hp = u.get("max")

func cheat(e = null, S = null):
	if ((e.get("set3") == "mountain") and (not e.get("saved"))):
		e.saved = 1.0
		e.hp = (e.get("max", NAN) * 0.25)
		e.st = newSt({"inv": 1.1})
		e.dots = []
		self.emit("fx", {"n": "saved", "u": e.get("id"), "x": e.get("x"), "z": e.get("z"), "d": e.get("dir"), "team": e.get("team")})
		return true
	if ((e.get("set3") == "under") and (not e.get("saved"))):
		e.saved = 1.0
		e.hp = 1.0
		e.st = newSt({"inv": 3.2})
		e.dots = []
		e.ghostT = 3.0
		e.killer = S
		self.emit("fx", {"n": "lastwalk", "u": e.get("id"), "x": e.get("x"), "z": e.get("z"), "d": e.get("dir"), "team": e.get("team")})
		return true
	return false

func streaks(K = null, e = null):
	var end = (e.get("streak") if e.get("streak") else 0.0)
	e.streak = 0.0
	e.multi = 0.0
	if (not K):
		return {"end": end}
	K.multi = (((K.get("multi") if K.get("multi") else 0.0) + 1.0) if ((self.t - (K.get("multiT") if K.get("multiT") != null else -99.0)) < 9.0) else 1.0)
	K.multiT = self.t
	K.streak = ((K.get("streak") if K.get("streak") else 0.0) + 1.0)
	if (end >= 3.0):
		self.xp(K, (12.0 + (6.0 * minf(end, 8.0))))
	return {"end": end, "multi": K.get("multi"), "streak": K.get("streak")}

func worth(u = null):
	var s = u.get("stats")
	return ((((((u.get("k", NAN) * 3.0) + (u.get("as", NAN) * 1.5)) - (u.get("d", NAN) * 1.2)) + (u.get("dmgDone", NAN) / 1300.0)) + (((s.get("heal", NAN) + s.get("shield", NAN)) + s.get("guard", NAN)) / 550.0)) + (s.get("hold", NAN) / 9.0))

func best(team = null):
	return _g(_sort(_filter(self.units, (func(u = null): return (((team == null) or _same(u.get("team"), team)) if (u.get("kind") == "hero") else false))), (func(a = null, b = null): return (self.worth(b) - self.worth(a)))), 0.0)

func burst(u = null):
	var B = u.get("boom")
	if (not B):
		return
	u.boom = null
	self.emit("fx", {"n": "funeral", "u": u.get("owner").get("id"), "x": u.get("x"), "z": u.get("z"), "r": B.get("r"), "d": 0.0, "team": u.get("team")})
	self.circle(u.get("owner"), u.get("x"), u.get("z"), B.get("r"), B.get("o"))

func fireAlt(u = null, i = null, c = null):
	var d = c.get("d")
	var x = c.get("x")
	var z = c.get("z")
	var a = _g(u.get("D").get("ab"), i)
	var p = self.pow(u)
	var F = (func(n = null, o = null): return _f164(u, d, n, o))
	var ab = (2.0 if (i == 3.0) else 1.0)
	var ok = (func(): return ((not u.get("dead")) and (not self.over)))
	var S = sin(d)
	var C = cos(d)
	var leap = (func(h = null, t = null, end = null): return _f165(x, u, z, h, t, end))
	var spread = (func(n = null, half = null, o = null): return _f166(u, S, C, d, n, half, o))
	var ALT = {"wukong": [(func(): return _f168(F, a, ok, u, p, ab)), (func(): return _f169(F, u, S, C, d)), (func(): return _f170(F, u, d, a, p, ab)), (func(): return _f172(F, u, ok, a, p, ab))], "tang": [(func(): return _f175(F, a, u, d, p, ab)), (func(): return _f176(F, x, z, a, u, p, ab)), (func(): return _f178(u, S, C, a, p, ab)), (func(): return _f180(u, F, a, p, ab))], "sha": [(func(): return _f183(F, spread, a, p, ab)), (func(): return _f184(u, x, z, a, p, ab, F)), (func(): return _f186(F, a, u, p, ab)), (func(): return _f187(F, x, z, a, u, p, ab))], "bajie": [(func(): return _f191(F, a, u, p, ab)), (func(): return _f192(F, u, a, p)), (func(): return _f193(F, leap, u, a, p, ab)), (func(): return _f195(F, a, u, d, p, ab))], "dragon": [(func(): return _f196(F, spread, a, p, ab)), (func(): return _f197(F, u, a, p, ab)), (func(): return _f198(F, u, p, ab, d, a)), (func(): return _f199(F, x, z, a, u, p, ab))], "fan": [(func(): return _f203(F, a, u, d, p, ab)), (func(): return _f204(F, u, p, ab)), (func(): return _f205(F, leap, u, a, p, ab)), (func(): return _f207(F, x, z, a, u, p, ab))], "bull": [(func(): return _f209(F, a, u, d, p, ab)), (func(): return _f212(F, a, u, p, ab)), (func(): return _f213(F, u, d, a, p, ab, S, C)), (func(): return _f216(F, a, u, p, ab))], "bone": [(func(): return _f217(F, a, u, p, ab)), (func(): return _f218(u, a, d, S, C, p, ab)), (func(): return _f220(F, u, p, ab, d, a)), (func(): return _f221(F, a, u, p, ab))]}
	_call(_g(_g(ALT, u.get("hid")), i), [])

func _f14(t = null):
	var K = [[0.0, 0.3], [50.0, 0.42], [110.0, 0.64], [160.0, 1.2], [195.0, 4.0], [225.0, 8.0], [250.0, 9.6], [270.0, 13.0]]
	if true:
		var i = 1.0
		while (i < float(K.size())):
			if (t < _gn(_g(K, i), 0.0)):
				return lerp_(_g(_g(K, (i - 1.0)), 1.0), _g(_g(K, i), 1.0), ((t - _gn(_g(K, (i - 1.0)), 0.0)) / (_gn(_g(K, i), 0.0) - _gn(_g(K, (i - 1.0)), 0.0))))
			i += 1.0
	return 13.0

func _f16(u = null):
	u.maxB += 0.2

func _f17(u = null):
	u.powB += 0.18

func _f18(u = null):
	u.atkB += 0.2

func _f19(u = null):
	u.spdB += 0.12

func _f20(u = null):
	u.cdB += 0.2

func _f21(u = null):
	u.ls += 0.12

func _f22(u = null):
	u.burn += 1.0

func _f23(u = null):
	u.dr = (1.0 - ((1.0 - u.get("dr", NAN)) * 0.88))

func _f24(u = null):
	u.asB += 0.22

func _f25(u = null):
	u.siege += 0.35

func _f26(u = null):
	u.powB += 0.06

func _f27(u = null):
	u.atkB += 0.05

func _f28(u = null):
	u.maxB += 0.07

func _f29(u = null):
	u.cdB += 0.06

func _f30(u = null):
	u.ls += 0.04

func _f31(u = null):
	u.spdB += 0.05

func _f32(u = null):
	u.dr = (1.0 - ((1.0 - u.get("dr", NAN)) * 0.95))

func _f33(u = null):
	u.dodgeB = 1.0

func _f34(u = null):
	u.burn += 0.45

func _f35(u = null):
	u.asB += 0.05

func _f36(u = null):
	u.powB += 0.04

func _f37(u = null):
	u.maxB += 0.04

func _f38(u = null):
	u.atkB += 0.04

func _f39(u = null):
	u.cdB += 0.04

func _f40(u = null):
	u.ls += 0.03

func _f41(u = null):
	pass

func _f42(u = null):
	u.maxB += 0.05

func _f43(u = null):
	u.asB += 0.05

func _f44(u = null):
	u.cdB += 0.05

func _f45(u = null):
	u.ls += 0.03

func _f46(n, pool):
	var soft = (func(h = null): return (_g(HEROES, h).get("range", NAN) > 5.0))
	var sup = (func(h = null): return (not (not _g(HEROES, h).get("sup"))))
	var A = [self.o.get("hero")]
	var B = []
	for T in [B, A, A, B, B]:
		if ((float(A.size()) + float(B.size())) >= (n * 2.0)):
			break
		if (float(T.size()) >= n):
			continue
		var has = _some(T, sup)
		var far = _some(T, soft)
		var fits = [(func(h = null): return ((not _same(_call(sup, [h]), has)) and (not (far and _call(soft, [h]))))), (func(h = null): return (not _same(_call(sup, [h]), has))), (func(): return true)]
		var f = (_find(fits, (func(f = null): return _some(pool, f))) if (n > 1.0) else _g(fits, 2.0))
		_push(T, _g(_splice(pool, _find_index(pool, f), 1.0), 0.0))
	while (float(A.size()) < n):
		_push(A, _pop(pool))
	while (float(B.size()) < n):
		_push(B, _pop(pool))
	return [A, B]

func _f47(L, mid, k = null, s = null):
	var p = _g(L, (mid + k))
	var o = {"x": (_gn(p, 0.0) + (_gn(p, 2.0) * s)), "z": (_gn(p, 1.0) + (_gn(p, 3.0) * s))}
	pushIn(o, 0.8)
	return o

func _f48(at, P, u = null, i = null):
	u.dummy = _call(at, [(2.0 if (i == 1.0) else 1.0), ((i - 1.0) * 3.0)])
	u.get("dummy").dir = atan2((P.get("x", NAN) - u.get("dummy").get("x", NAN)), (P.get("z", NAN) - u.get("dummy").get("z", NAN)))
	u.lvl = 9.0
	self.restat(u)
	u.hp = u.get("max")
	u.x = u.get("dummy").get("x")
	u.z = u.get("dummy").get("z")
	u.dir = u.get("dummy").get("dir")

func _f52(e, n = null, r = null):
	if r == null: r = 17.0
	var L = _filter(self.units, (func(h = null): return ((dist(h, e) < r) if (((h.get("kind") == "hero") and (not h.get("dead"))) and (not _same(h.get("team"), e.get("team")))) else ((not _same(h.get("team"), e.get("team"))) if ((h.get("kind") == "hero") and (not h.get("dead"))) else ((h.get("kind") == "hero") and (not h.get("dead")))))))
	_each(L, (func(h = null): return self.xp(h, (n / pow(float(L.size()), 0.6)))))

func _f54(u, rr, arc, D, e = null):
	var d = dist(u, e)
	return _and((((d < (1.0 + e.get("r", NAN))) or (absf(angDiff(atan2((e.get("x", NAN) - u.get("x", NAN)), (e.get("z", NAN) - u.get("z", NAN))), u.get("dir"))) < arc)) if (d < (rr + e.get("r", NAN))) else false), func(): return ((not D.get("sweep")) if (not D.get("sweep")) else self.inSight(u, e)))

func _f55(u, rr, L):
	if u.get("dead"):
		return
	self.emit("fx", {"n": "claws", "u": u.get("id"), "x": u.get("x"), "z": u.get("z"), "d": u.get("dir"), "r": rr, "team": u.get("team")})
	for e in L:
		if ((not e.get("dead")) and (dist(u, e) < ((rr + e.get("r", NAN)) + 1.0))):
			self.hit(u, e, {"dmg": (self.atkd(u) * 0.85), "look": u.get("hid"), "big": 1.0})

func _f53(u, fin, g, D, range_, T, step):
	if (u.get("dead") or (u.get("st").get("stun", NAN) > 0.0)):
		return
	var o = {"dmg": (self.atkd(u) * (1.5 if fin else 1.0)), "look": u.get("hid"), "big": (fin if fin else g)}
	if u.get("burn"):
		o.burn = ((9.0 * u.get("burn", NAN)) * self.pow(u))
		o.burnT = 2.5
	if fin:
		if (u.get("hid") == "sha"):
			o.slow = 0.45
			o.slowT = 1.6
		if (u.get("hid") == "tang"):
			o.stun = 0.22
		if (u.get("hid") == "wukong"):
			o.kb = 0.5
		if (u.get("hid") == "bajie"):
			o.slow = 0.3
		if (u.get("hid") == "bull"):
			o.kb = 0.8
		if (u.get("hid") == "fan"):
			o.kb = 1.1
	var arc = (PI if (fin and (((u.get("hid") == "wukong") or (u.get("hid") == "sha")) or (u.get("hid") == "tang"))) else (D.get("arc", NAN) * (1.4 if g else 1.0)))
	var rr = (range_ * (1.15 if fin else 1.0))
	var n = 0.0
	var fed = 0.0
	var L = _sort(self.foes(u, (func(e = null): return _f54(u, rr, arc, D, e))), (func(a = null, b = null): return (float(_same(b, T)) - float(_same(a, T)))))
	for e in L:
		self.hit(u, e, _assign({}, [o, {"dmg": (o.get("dmg", NAN) * ((0.75 if D.get("sweep") else 0.6) if n else 1.0))}]))
		n += 1.0
		if (not (e.get("st").get("inv", NAN) > 0.0)):
			fed += 1.0
	if ((D.get("res") == "spirit") and fed):
		u.res = minf(100.0, (((u.get("res", NAN) + 8.0) + (2.0 * minf(4.0, fed))) + (5.0 if fin else 0.0)))
	if ((D.get("res") == "tide") and fed):
		u.res = minf(100.0, (u.get("res", NAN) + 4.0))
	if ((D.get("res") == "gale") and (u.get("res", NAN) >= 95.0)):
		u.res -= 45.0
		self.proj({"src": u, "team": u.get("team"), "x": (u.get("x", NAN) + (sin(u.get("dir", NAN)) * 2.0)), "z": (u.get("z", NAN) + (cos(u.get("dir", NAN)) * 2.0)), "dir": u.get("dir"), "spd": 23.0, "range": 12.0, "r": 1.3, "look": "gale", "pierce": 1.0, "cover": 1.0, "o": {"dmg": (self.atkd(u) * 1.9), "look": "fan", "kb": 0.7, "big": 1.0}})
		self.emit("shoot", {"u": u.get("id"), "look": "wind"})
	self.emit("swing", {"u": u.get("id"), "step": step, "fin": fin, "dir": u.get("dir"), "r": rr, "n": n, "arc": (D.get("arc") if D.get("sweep") else 0.0)})
	if (fin and (u.get("set3") == "beast")):
		self.after(0.14, (func(): return _f55(u, rr, L)))

func _f57(u, range_, D, T):
	if (not u.get("dead")):
		self.proj({"src": u, "team": u.get("team"), "x": (u.get("x", NAN) + (sin(u.get("dir", NAN)) * 0.7)), "z": (u.get("z", NAN) + (cos(u.get("dir", NAN)) * 0.7)), "dir": u.get("dir"), "spd": 24.0, "range": (range_ + 2.5), "look": D.get("shot"), "home": T, "r": 0.35, "o": {"dmg": (self.atkd(u) * 0.85), "look": D.get("shot")}, "cover": 1.0, "basic": true})
		self.emit("shoot", {"u": u.get("id"), "look": D.get("shot")})

func _f56(u, D, range_, T, fin):
	if (u.get("dead") or (u.get("st").get("stun", NAN) > 0.0)):
		return
	var o = {"dmg": self.atkd(u), "look": D.get("shot")}
	if u.get("burn"):
		o.burn = ((9.0 * u.get("burn", NAN)) * self.pow(u))
		o.burnT = 2.5
	self.proj({"src": u, "team": u.get("team"), "x": (u.get("x", NAN) + (sin(u.get("dir", NAN)) * 0.7)), "z": (u.get("z", NAN) + (cos(u.get("dir", NAN)) * 0.7)), "dir": u.get("dir"), "spd": 24.0, "range": (range_ + 2.5), "look": D.get("shot"), "home": T, "r": 0.35, "o": o, "cover": 1.0, "splash": (3.0 if ((u.get("hid") == "dragon") and fin) else 0.0), "basic": true})
	self.emit("shoot", {"u": u.get("id"), "look": D.get("shot")})
	if (fin and (u.get("set3") == "beast")):
		self.after(0.1, (func(): return _f57(u, range_, D, T)))

func _f58(u, d, n = null, o = null):
	if o == null: o = {}
	return self.emit("fx", _assign({"n": n, "u": u.get("id"), "x": u.get("x"), "z": u.get("z"), "d": d, "team": u.get("team")}, [o]))

func _f59(F, a, u, d, p, ab):
	_call(F, ["pillar", {"len": a.get("range")}])
	self.line(u, d, a.get("range"), a.get("width"), {"dmg": (120.0 * p), "kb": 2.6, "kd": d, "ab": ab, "big": 1.0})

func _f60(F, d, u):
	_call(F, ["hair"])
	if true:
		var k = -1.0
		while (k < 2.0):
			var s = (d + (k * 1.5))
			self.unit({"kind": "pet", "hid": "wukong", "D": u.get("D"), "owner": u, "team": u.get("team"), "lvl": u.get("lvl"), "life": 7.0, "x": (u.get("x", NAN) + (sin(s) * 1.8)), "z": (u.get("z", NAN) + (cos(s) * 1.8)), "dir": d, "hp": (u.get("max", NAN) * 0.25), "max": (u.get("max", NAN) * 0.25), "spd": 7.4, "r": 0.5, "atk": (self.atkd(u) * 0.4), "res": 0.0, "boons": []})
			k += 1.0

func _f63(F, u, a, p, ab):
	_call(F, ["slam", {"x": u.get("x"), "z": u.get("z"), "r": a.get("radius"), "c": "#ffd76a"}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (115.0 * p), "slow": 0.4, "slowT": 1.6, "ab": ab, "big": 1.0})

func _f62(x, u, z, F, a, p, ab):
	var D = maxf(2.0, hyp((x - u.get("x", NAN)), (z - u.get("z", NAN))))
	self.dash(u, atan2((x - u.get("x", NAN)), (z - u.get("z", NAN))), D, (D / 0.55), {"h": 4.2, "inv": false, "cloud": 1.0, "end": (func(): return _f63(F, u, a, p, ab))})

func _f65(o, d, a, p, ab):
	self.line(o, d, a.get("range"), a.get("width"), {"dmg": (225.0 * p), "air": 0.7, "ab": ab, "big": 1.0, "look": "wukong"})

func _f64(F, u, p, ab, a, d):
	_call(F, ["giant"])
	u.get("st").giant = 7.0
	self.shield(u, (u.get("max", NAN) * 0.32), 7.0)
	self.circle(u, u.get("x"), u.get("z"), 4.0, {"dmg": (50.0 * p), "kb": 1.2, "ab": ab})
	var o = {"x": u.get("x"), "z": u.get("z"), "team": u.get("team"), "owner": u, "D": u.get("D"), "r": 0.0}
	_call(F, ["seapillar", {"len": a.get("range"), "w": a.get("width")}])
	self.after(0.62, (func(): return _f65(o, d, a, p, ab)))

func _f66(F, u, d, a, p, ab):
	_call(F, ["vajra"])
	self.dash(u, d, a.get("range"), 34.0, {"w": a.get("width"), "o": {"dmg": (56.0 * p), "ab": ab, "look": "tang"}, "ghost": 1.0})

func _f68(u, X, Z, p, ab):
	self.circle(u, X, Z, 4.3, {"dmg": (70.0 * p), "stun": 0.3, "ab": ab, "big": 1.0, "look": "tang"})

func _f67(F, a, u, p, ab, d):
	_call(F, ["wheel", {"r": a.get("radius")}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (40.0 * p), "pull": 1.0, "slow": 0.5, "slowT": 0.8, "ab": ab})
	var X = (u.get("x", NAN) + (sin(d) * 1.1))
	var Z = (u.get("z", NAN) + (cos(d) * 1.1))
	_call(F, ["palm", {"x": X, "z": Z, "r": 4.3}])
	self.after(0.4, (func(): return _f68(u, X, Z, p, ab)))

func _f70(u, p, e = null):
	self.aid(u, e, "cleanse", 0.0, 2.0)
	self.aid(u, e, "heal", (88.0 * p), 2.0)

func _f69(F, u, d, a, p, ab):
	_call(F, ["bell"])
	self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "dir": d, "spd": 17.0, "cover": 1.0, "range": a.get("range"), "r": (a.get("width", NAN) / 2.0), "look": "peal", "pierce": 1.0, "o": {"dmg": (90.0 * p), "kb": 0.8, "kd": d, "ab": ab, "big": 1.0}, "aidR": a.get("aid").get("r"), "aid": (func(e = null): return _f70(u, p, e))})

func _f72(u, x, z, a, p, ab):
	self.circle(u, x, z, a.get("radius"), {"dmg": (70.0 * p), "stun": 0.7, "ab": ab, "big": 1.0, "look": "tang"})

func _f74(live, d, k, u, x, z, F, a, p, ab):
	if (not _call(live, [])):
		return
	var s = (d + (k * 2.4))
	var last = (k == 8.0)
	u.x = (x + (sin(s) * 2.9))
	u.z = (z + (cos(s) * 2.9))
	pushIn(u, 0.5)
	u.dir = (s + PI)
	_call(F, ["toll", {"x": x, "z": z, "sx": u.get("x"), "sz": u.get("z"), "d": u.get("dir"), "k": k, "r": a.get("radius")}])
	self.circle(u, x, z, (a.get("radius", NAN) + (1.5 if last else 0.0)), ({"dmg": (120.0 * p), "kb": 3.0, "air": 0.5, "ab": ab, "big": 1.0, "look": "tang"} if last else {"dmg": (27.0 * p), "slow": 0.45, "slowT": 0.4, "ab": ab, "look": "tang"}))

func _f71(u, F, x, z, a, p, ab, d):
	u.get("st").inv = 2.35
	u.get("st").hide = 2.3
	_call(F, ["mark", {"x": x, "z": z, "r": a.get("radius"), "t": 0.42, "foe": 1.0}])
	_call(F, ["greatbell", {"x": x, "z": z, "r": a.get("radius")}])
	var live = (func(): return (not self.over))
	self.after(0.42, (func(): return _f72(u, x, z, a, p, ab)))
	self.after(1.62, (func(): return _and(_call(live, []), func(): return _call(F, ["palm", {"x": x, "z": z, "r": (a.get("radius", NAN) + 1.5), "great": 1.0}]))))
	if true:
		var k = 0.0
		while (k < 9.0):
			self.after(((0.62 + (k * 0.18)) - (0.02 if (k == 8.0) else 0.0)), (func(): return _f74(live, d, k, u, x, z, F, a, p, ab)))
			k += 1.0

func _f75(u, a, F, p, ab):
	var e = _g(_sort(self.friends(u, a.get("range")), (func(q = null, w = null): return ((q.get("hp", NAN) / q.get("max", NAN)) - (w.get("hp", NAN) / w.get("max", NAN))))), 0.0)
	_call(F, ["wards"])
	self.guardWith(u, u, (5.0 if e else 7.0), 8.0)
	if e:
		self.guardWith(u, e, 4.0, 8.0)
	self.circle(u, u.get("x"), u.get("z"), 3.2, {"dmg": (34.0 * p), "slow": 0.25, "slowT": 1.0, "ab": ab})

func _f77(F, a, u, p, ab, Z = null):
	_call(F, ["pitend", {"x": Z.get("x"), "z": Z.get("z"), "r": a.get("radius")}])
	self.circle(u, Z.get("x"), Z.get("z"), a.get("radius"), {"dmg": (52.0 * p), "sink": 0.95, "ab": ab, "big": 1.0})
	self.pour(u, Z.get("x"), Z.get("z"), a.get("radius"), 5.0, ab)

func _f76(u, x, z, a, p, ab, F):
	self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "sand", "r": a.get("radius"), "dur": 3.0, "tick": 0.5, "o": {"dmg": (20.0 * p), "ab": ab, "slow": 0.5, "slowT": 0.7}, "end": (func(Z = null): return _f77(F, a, u, p, ab, Z))})

func _f78(F, u, d, a, p, ab):
	_call(F, ["river"])
	self.dash(u, d, a.get("range"), 21.0, {"w": a.get("width"), "o": {"dmg": (70.0 * p), "kb": 1.5, "ab": ab, "look": "sha"}, "water": 1.0, "onHit": (func(e = null): return self.heal(u, (u.get("max", NAN) * (0.03 if (e.get("kind") == "hero") else 0.01)))), "aidR": a.get("aid").get("r"), "aid": (func(e = null): return self.aid(u, e, "shield", (74.0 * p), 2.0, 3.5))})
	if true:
		var k = 0.0
		while (k < 4.0):
			var q = {"x": (u.get("x", NAN) + (sin(d) * (1.0 + (k * 2.3)))), "z": (u.get("z", NAN) + (cos(d) * (1.0 + (k * 2.3))))}
			pushIn(q, 0.3)
			self.after((k * 0.11), (func(): return self.pour(u, q.get("x"), q.get("z"), 2.0, 6.0, ab)))
			k += 1.0

func _f80(F, a, u, d, p, ab):
	_call(F, ["flood", {"len": a.get("range"), "w": a.get("width")}])
	self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "dir": d, "spd": 19.0, "range": a.get("range"), "r": (a.get("width", NAN) / 2.0), "look": "flood", "pierce": 1.0, "o": {"dmg": (205.0 * p), "kb": 5.0, "kd": d, "stun": 0.7, "ab": ab, "big": 1.0}})
	if true:
		var k = 0.0
		while (k < 6.0):
			var q = {"x": (u.get("x", NAN) + (sin(d) * (2.0 + (k * 3.7)))), "z": (u.get("z", NAN) + (cos(d) * (2.0 + (k * 3.7))))}
			if (walkDist(q.get("x"), q.get("z")) < 0.0):
				self.after((0.1 + (k * 0.2)), (func(): return self.pour(u, q.get("x"), q.get("z"), 2.9, 5.5, ab)))
			k += 1.0

func _f82(F, a, u, d, p, ab):
	_call(F, ["rake", {"r": a.get("range"), "half": a.get("angle")}])
	self.cone(u, d, a.get("range"), a.get("angle"), {"dmg": (90.0 * p), "pull": 1.0, "slow": 0.35, "slowT": 1.4, "ab": ab, "big": 1.0})

func _f86(u, e, p):
	if (not u.get("dead")):
		self.aid(u, e, "heal", (32.0 * p), 1.0)

func _f83(F, u, a, p):
	_call(F, ["feast"])
	self.shield(u, (u.get("max", NAN) * 0.16), 4.0)
	if true:
		var k = 0.0
		while (k < 5.0):
			self.after((k * 0.4), (func(): return self.heal(u, (u.get("max", NAN) * 0.046))))
			k += 1.0
	for e in self.friends(u, a.get("aid").get("r")):
		if true:
			var k2 = 0.0
			while (k2 < 3.0):
				self.after((0.3 + (k2 * 0.5)), (func(): return _f86(u, e, p)))
				k2 += 1.0

func _f87(F, u, d, a, p, ab):
	_call(F, ["charge"])
	self.dash(u, d, a.get("range"), 18.0, {"w": a.get("width"), "o": {"dmg": (90.0 * p), "stun": 0.7, "kb": 1.6, "ab": ab, "big": 1.0}, "dust": 1.0})

func _f89(F, u, a, p, ab):
	_call(F, ["belly", {"x": u.get("x"), "z": u.get("z"), "r": a.get("radius")}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (215.0 * p), "stun": 1.25, "ab": ab, "big": 1.0})

func _f88(x, u, z, F, a, p, ab):
	var D = maxf(2.0, hyp((x - u.get("x", NAN)), (z - u.get("z", NAN))))
	_call(F, ["mark", {"x": x, "z": z, "r": a.get("radius"), "t": 0.9, "foe": 1.0}])
	u.get("st").inv = 0.75
	u.get("st").huge = 1.15
	self.dash(u, atan2((x - u.get("x", NAN)), (z - u.get("z", NAN))), D, (D / 0.9), {"h": 10.0, "end": (func(): return _f89(F, u, a, p, ab))})

func _f90(F, u, d, a, p, ab):
	_call(F, ["steed"])
	self.haste(u, 0.4, 2.6)
	self.dash(u, d, a.get("range"), 24.0, {"w": a.get("width"), "o": {"dmg": (60.0 * p), "ab": ab}, "water": 1.0})

func _f91(F, a, u, d, p, ab):
	_call(F, ["truedragon", {"len": a.get("range"), "w": a.get("width")}])
	self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "dir": d, "spd": 24.0, "range": a.get("range"), "r": (a.get("width", NAN) / 2.0), "look": "dragonhit", "pierce": 1.0, "hidden": 1.0, "o": {"dmg": (235.0 * p), "slow": 0.5, "slowT": 2.0, "air": 0.5, "ab": ab, "big": 1.0}})

func _f92(F, a, u, d, p, ab):
	_call(F, ["gust", {"r": a.get("range"), "half": a.get("angle")}])
	self.cone(u, d, a.get("range"), a.get("angle"), {"dmg": (110.0 * p), "kb": 3.9, "slow": 0.2, "slowT": 1.0, "slam": (60.0 * p), "ab": ab, "big": 1.0})
	for e in self.friends(u, a.get("aid").get("r")):
		self.aid(u, e, "haste", 0.3, 0.0, 2.5)

func _f93(F, u, d, a, p, ab):
	_call(F, ["leaf"])
	self.haste(u, 0.25, 1.2)
	u.get("st").inv = maxf(u.get("st").get("inv", NAN), 0.26)
	self.dash(u, d, a.get("range"), 21.0, {"h": 1.2, "w": a.get("width"), "o": {"dmg": (46.0 * p), "ab": ab}, "leaf": 1.0})

func _f96(u, F, a, k, d, p, ab):
	if u.get("dead"):
		return
	_call(F, ["fanbeat", {"r": a.get("range"), "half": a.get("angle"), "k": k}])
	self.cone(u, d, a.get("range"), a.get("angle"), {"dmg": (82.0 * p), "kb": 2.6, "kd": d, "slow": 0.4, "slowT": 1.2, "ab": ab, "big": (k == 3.0)})
	if (not k):
		for e in self.friends(u, 10.0):
			self.aid(u, e, "haste", 0.3, 3.0, 3.5)

func _f94(F, a, u, d, p, ab):
	_call(F, ["tempest", {"r": a.get("range"), "half": a.get("angle")}])
	if true:
		var k = 0.0
		while (k < 4.0):
			self.after((k * 0.22), (func(): return _f96(u, F, a, k, d, p, ab)))
			k += 1.0

func _f99(k, u, d, p, ab):
	var D = (1.8 + (k * 2.9))
	self.circle(u, (u.get("x", NAN) + (sin(d) * D)), (u.get("z", NAN) + (cos(d) * D)), 1.5, {"dmg": (88.0 * p), "slow": 0.3, "slowT": 1.0, "ab": ab, "big": 1.0, "look": "fire"})

func _f97(F, a, u, d, p, ab):
	_call(F, ["fissure", {"len": a.get("range")}])
	if true:
		var k = 0.0
		while (k < 4.0):
			self.after((k * 0.1), (func(): return _f99(k, u, d, p, ab)))
			k += 1.0

func _f100(F, a, u, p, ab):
	_call(F, ["roar", {"r": a.get("radius")}])
	self.shield(u, (u.get("max", NAN) * 0.18), 4.0)
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (60.0 * p), "stun": 0.8, "ab": ab, "big": 1.0})

func _f101(F, u, d, a, p, ab):
	_call(F, ["charge"])
	self.dash(u, d, a.get("range"), 19.0, {"w": a.get("width"), "o": {"dmg": (90.0 * p), "air": 0.7, "kb": 1.0, "ab": ab, "big": 1.0}, "fire": 1.0})

func _f103(F, x, z, a, u, p, ab):
	_call(F, ["volcano", {"x": x, "z": z, "r": a.get("radius")}])
	self.circle(u, x, z, a.get("radius"), {"dmg": (165.0 * p), "air": 0.7, "ab": ab, "big": 1.0, "look": "fire"})
	self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "fire", "r": a.get("radius"), "dur": 4.0, "tick": 0.5, "o": {"dmg": (24.0 * p), "slow": 0.2, "slowT": 0.6, "ab": ab, "look": "fire"}})

func _f102(F, x, z, a, u, p, ab):
	_call(F, ["mark", {"x": x, "z": z, "r": a.get("radius"), "t": 0.55, "foe": 1.0}])
	self.after(0.55, (func(): return _f103(F, x, z, a, u, p, ab)))

func _f104(u, F, x, z, a, p, ab):
	var n = minf(5.0, (1.0 + floorf(((u.get("res", NAN) + 0.01) / 20.0))))
	u.res -= ((n - 1.0) * 20.0)
	_call(F, ["bouquet", {"x": x, "z": z, "r": a.get("radius"), "k": n}])
	self.circle(u, x, z, a.get("radius"), {"dmg": (44.0 * p), "rot": 1.0, "slow": 0.3, "slowT": 1.2, "ab": ab, "big": 1.0, "look": "bone"})
	self.raise(u, x, z, n)

func _f105(u, a, d, p, ab):
	var T = self.bestTarget(u, a.get("range"), d, 1.2)
	self.proj({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "dir": d, "spd": 15.0, "cover": 1.0, "range": (a.get("range", NAN) + 5.0), "r": 0.7, "look": "skull", "home": (T if ((T and (not (T.get("kind") == "tower"))) and (not (T.get("kind") == "core"))) else null), "turn": 9.0, "o": {"dmg": (74.0 * p), "rot": 2.0, "heal": 0.7, "weak": 3.0, "ab": ab, "big": 1.0}})

func _f106(F, u, d):
	_call(F, ["disguise"])
	self.unit({"kind": "pet", "hid": "bone", "D": u.get("D"), "owner": u, "team": u.get("team"), "lvl": u.get("lvl"), "life": 3.5, "decoy": 1.0, "x": u.get("x"), "z": u.get("z"), "dir": u.get("dir"), "hp": (u.get("max", NAN) * 0.3), "max": (u.get("max", NAN) * 0.3), "spd": 0.0, "r": 0.5, "atk": 0.0, "res": 0.0, "boons": []})
	u.get("st").guise = 5.0
	u.get("st").inv = 0.35
	self.haste(u, 0.28, 5.0)
	self.emit("fx", {"n": "mask", "u": u.get("id"), "x": u.get("x"), "z": u.get("z"), "d": d, "team": u.get("team")})

func _f108(u, x, z, a, p, ab):
	self.reap(u, x, z, a.get("radius"), (26.0 * p))
	self.circle(u, x, z, a.get("radius"), {"dmg": (80.0 * p), "root": 1.5, "ab": ab, "big": 1.0})
	self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "cage", "r": a.get("radius"), "dur": 1.8, "tick": 0.4, "o": {"dmg": (28.0 * p), "rot": 1.0, "ab": ab, "slow": 0.3, "slowT": 0.6}})

func _f107(F, x, z, a, u, p, ab):
	_call(F, ["cage", {"x": x, "z": z, "r": a.get("radius")}])
	self.after(0.35, (func(): return _f108(u, x, z, a, p, ab)))

func _f109(g, team, L, lane, late, type = null, k = null):
	var big = (type == "big")
	var rng = (type == "cast")
	var hp = ((520.0 if big else (150.0 if rng else 215.0)) * g)
	var pi = (((float(L.size()) - 1.0) - (0.0 if rng else (2.0 if big else 1.0))) if team else (0.0 if rng else (2.0 if big else 1.0)))
	var p = _g(L, pi)
	var q = ((((k - 1.0) * 1.5) + (0.7 if rng else 0.0)) * (-fwd(team)))
	self.unit({"kind": "minion", "mt": type, "big": big, "team": team, "lane": lane, "pi": pi, "x": (_gn(p, 0.0) + (_gn(p, 2.0) * q)), "z": (_gn(p, 1.0) + (_gn(p, 3.0) * q)), "dir": (0.0 if team else PI), "hp": hp, "max": hp, "atk": (((36.0 if big else (17.0 if rng else 14.0)) * g) * (1.35 if late else 1.0)), "spd": (5.0 if late else 4.4), "range": (6.5 if rng else 1.5), "r": (0.8 if big else 0.42), "as": (1.5 if rng else 1.2), "late": late})

func _f117(w):
	self.emit("fx", {"n": "vent", "x": w.get("x"), "z": w.get("z"), "r": w.get("r"), "team": -1.0})
	for e in self.units:
		if ((((((not e.get("dead")) and (not (e.get("kind") == "tower"))) and (not (e.get("kind") == "core"))) and (not (e.get("kind") == "boss"))) and (not (e.get("dash") and e.get("dash").get("h")))) and (hyp((e.get("x", NAN) - w.get("x", NAN)), (e.get("z", NAN) - w.get("z", NAN))) < (w.get("r", NAN) + (e.get("r", NAN) * 0.5)))):
			self.hurt(null, e, ((e.get("max", NAN) * 0.3) if (e.get("kind") == "minion") else (e.get("max", NAN) * 0.1)), {"ab": 1.0})
			if (not e.get("dead")):
				self.status(null, e, {"air": 0.6})
			self.emit("hit", {"x": e.get("x"), "z": e.get("z"), "to": e.get("id"), "look": "fire", "big": 1.0})

func _f129(lane, u, b, R, W, L = null, l = null):
	if ((not (lane == null)) and (not _same(l, lane))):
		return
	if true:
		var i = 0.0
		while (i < float(L.size())):
			var d = (((_gn(_g(L, i), 0.0) - u.get("x", NAN)) ** 2.0) + ((_gn(_g(L, i), 1.0) - u.get("z", NAN)) ** 2.0))
			if (d < b[0]):
				b[0] = d
				R[0] = i
				W[0] = l
			i += 1.0

func _f132(u, T, o):
	if ((not u.get("dead")) and (not T.get("dead"))):
		self.hit(u, T, o)

func _f136(u, go, x = null, z = null, T = null):
	steer(u.get("x"), u.get("z"), x, z, 0.85)
	_call(go[0], [T])

func _f137(u, dt, T = null):
	self.avoid(u, T)
	var s = self.speed(u)
	u.x += ((NAV.get("x", NAN) * s) * dt)
	u.z += ((NAV.get("z", NAN) * s) * dt)
	var _t138 = s
	u.mv = _t138
	u.moving = _t138
	u.dir += (angDiff(atan2(NAV.get("x", NAN), NAV.get("z", NAN)), u.get("dir")) * minf(1.0, (dt * 5.0)))
	if (_put(u, "still", ((u.get("still") if u.get("still") else 0.0) + dt)) > 1.2):
		if (hyp((u.get("x", NAN) - (u.get("nx0") if u.get("nx0") != null else 99.0)), (u.get("z", NAN) - (u.get("nz0") if u.get("nz0") != null else 99.0))) < 0.6):
			u.slim = (self.t + 2.0)
		u.still = 0.0
		u.nx0 = u.get("x")
		u.nz0 = u.get("z")

func _f140(u, w, base, k, K, solo, o):
	if (u.get("dead") or (not _same(u.get("team"), w[0].get("team")))):
		return
	self.emit("bosshit", _assign({"u": u}, [w[0]]))
	for e in self.units:
		if ((((e.get("dead") or e.get("sleep")) or _same(e.get("team"), u.get("team"))) or (e.get("dash") and (e.get("dash").get("h", NAN) > 2.0))) or (not self.inWarn(w[0], e, (e.get("r", NAN) * 0.5)))):
			continue
		var str_ = ((e.get("kind") == "tower") or (e.get("kind") == "core"))
		self.hit(u, e, _assign({"dmg": ((base * k) * ((K.get("siege", NAN) * (0.75 if solo else 1.0)) if str_ else (1.5 if (e.get("kind") == "minion") else 1.0))), "big": 1.0, "look": w[0].get("look")}, [o]))

func _f139(u, d, t, n, X, base, K, solo, w0 = null, k = null, o = null):
	var w = [w0]
	w[0] = _assign({"x": u.get("x"), "z": u.get("z"), "d": d, "r": 0.0, "r0": 0.0, "half": 0.0, "len": 0.0, "w": 0.0, "t": (t / 2.0), "team": u.get("team"), "look": (X.get("look") if (n == "special") else "blow"), "n": n}, [w[0]])
	w[0].dur = w[0].get("t")
	w[0].fire = (func(): return _f140(u, w, base, k, K, solo, o))
	_push(self.warn, w[0])
	self.emit("tele", {"w": w[0], "u": u})

func _f143(u, l, d):
	if ((not u.get("dead")) and (l > 1.5)):
		self.dash(u, d, l, (l / 0.45), {"h": 3.0})

func _f144(u, d, l2):
	if (not u.get("dead")):
		self.dash(u, d, (l2[0] - 1.0), ((l2[0] - 1.0) / 0.4))

func _f145(u):
	u.team = 2.0
	u.hp = u.get("max")
	u.tgt = null
	u.act = null

func _f146(p = null):
	if p.get("dead"):
		self.emit("projend", {"p": p})
	return (not p.get("dead"))

func _f148(h = null):
	h.get("ai").job = "boss"

func _f150(u, e = null):
	var d = dist(u, e)
	return (d if ((d < 4.0) or clearLine(u.get("x"), u.get("z"), e.get("x"), e.get("z"), 0.4)) else walkLen(u.get("x"), u.get("z"), e.get("x"), e.get("z")))

func _f151(A, u, x = null, z = null, stop = null):
	if stop == null: stop = 0.6
	A.go = 1.0
	A.gx = x
	A.gz = z
	A.stop = stop
	if (MAP.get("pads") and (not (u.get("padT", NAN) > 0.0))):
		var l = walkLen(u.get("x"), u.get("z"), x, z)
		if (l > 16.0):
			var bs = (l - 5.0)
			for p in MAP.get("pads"):
				var v = (walkLen(u.get("x"), u.get("z"), p.get("x"), p.get("z")) + walkLen(_g(p.get("to"), 0.0), _g(p.get("to"), 1.0), x, z))
				if (v < bs):
					bs = v
					A.gx = p.get("x")
					A.gz = p.get("z")
					A.stop = 0.1
	self.head(u)

func _f152(u, c, dx = null, dz = null):
	var a = atan2(dx, dz)
	for q in [0.0, 0.8, -0.8, 1.6, -1.6, 2.6, -2.6]:
		if ((q == 2.6) or (walkDist((u.get("x", NAN) + (sin((a + q)) * 2.2)), (u.get("z", NAN) + (cos((a + q)) * 2.2))) < -0.4)):
			c.mx = sin((a + q))
			c.mz = cos((a + q))
			return

func _f153(S, u, c, e = null, lead = null):
	var x = e.get("x")
	var z = e.get("z")
	if ((lead and e.get("moving")) and (S.get("err", NAN) < 0.3)):
		var t = (dist(u, e) / lead)
		var mx = (e.get("cmd").get("mx") if e.get("cmd") else sin(e.get("dir", NAN)))
		var mz = (e.get("cmd").get("mz") if e.get("cmd") else cos(e.get("dir", NAN)))
		x += (((mx * e.get("moving", NAN)) * t) * 0.7)
		z += (((mz * e.get("moving", NAN)) * t) * 0.7)
	var er = (((self.rnd() - 0.5) * 2.0) * S.get("err", NAN))
	var a = (atan2((x - u.get("x", NAN)), (z - u.get("z", NAN))) + er)
	c.ax = sin(a)
	c.az = cos(a)
	c.ad = hyp((x - u.get("x", NAN)), (z - u.get("z", NAN)))

func _f154(c, u, S, near, aimAt, a = null, i = null):
	if (((c.get("cast", NAN) < 0.0) and (not self.canCast(u, i))) and (self.rnd() < S.get("cast", NAN))):
		if (a.get("ai") == "heal"):
			c.cast = i
		else:
			if ((a.get("aim") == "dash") or (a.get("ai") == "flee")):
				c.ax = c.get("mx")
				c.az = c.get("mz")
				c.ad = a.get("range")
				if (c.get("mx") or c.get("mz")):
					c.cast = i
			else:
				if (((((a.get("ai") == "zone") or (a.get("ai") == "pull")) or (a.get("ai") == "near")) or (a.get("ai") == "dmg")) and (dist(near, u) < a.get("range", NAN))):
					_call(aimAt, [near])
					c.cast = i

func _f155(u, S, c, i = null, x = null, z = null):
	var a = (atan2((x - u.get("x", NAN)), (z - u.get("z", NAN))) + ((self.rnd() - 0.5) * S.get("err", NAN)))
	c.cast = i
	c.ax = sin(a)
	c.az = cos(a)
	c.ad = hyp((x - u.get("x", NAN)), (z - u.get("z", NAN)))
	return true

func _f156(F, need, u, on, can, D, go):
	var E = _sort(_filter(F, (func(e = null): return ((e.get("hp", NAN) < (e.get("max", NAN) * 0.98)) or (e.get("st").get("slow", NAN) > 0.4)))), (func(a = null, b = null): return (_call(need, [b]) - _call(need, [a]))))
	var w = _g(E, 0.0)
	if w:
		var far = dist(u, w)
		var q = _call(on, [w])
		var N = _call(need, [w])
		if ((((u.get("hid") == "tang") and _call(can, [2.0])) and (far < (4.6 if _g(D.get("ab"), 2.0).get("alt") else _g(D.get("ab"), 2.0).get("range", NAN)))) and ((N > 0.3) or ((w.get("st").get("slow", NAN) > 0.5) and q))):
			return _call(go, [2.0, w.get("x"), w.get("z")])
		if ((((u.get("hid") == "dragon") and _call(can, [1.0])) and (far < (4.0 if _g(D.get("ab"), 1.0).get("alt") else (_g(D.get("ab"), 1.0).get("range", NAN) + 1.5)))) and (N > 0.32)):
			var l = ((minf(2.2, dist(q, w)) / _or(dist(q, w), 1.0)) if q else 0.0)
			return _call(go, [1.0, (w.get("x", NAN) + (((q.get("x", NAN) - w.get("x", NAN)) * l) if q else 0.0)), (w.get("z", NAN) + (((q.get("z", NAN) - w.get("z", NAN)) * l) if q else 0.0))])
		if (((((u.get("hid") == "bajie") and _call(can, [1.0])) and (far < 6.5)) and (N > 0.42)) and (u.get("hp", NAN) < (u.get("max", NAN) * 0.97))):
			return _call(go, [1.0, w.get("x"), w.get("z")])
		if (((N > 0.45) and q) and (dist(q, w) < 5.5)):
			var d = dist(u, q)
			var i = _find(_or(_g({"dragon": [0.0], "sha": [1.0], "bone": [1.0, 0.0], "fan": [0.0, 1.0], "tang": [1.0], "bull": [1.0]}, u.get("hid")), []), (func(i = null): return _and(_call(can, [i]), func(): return (d < ((_g(D.get("ab"), i).get("radius", NAN) if (_g(D.get("ab"), i).get("radius") and (_g(D.get("ab"), i).get("aim") == "self")) else _g(D.get("ab"), i).get("range", NAN)) - 0.3)))))
			if (not (i == null)):
				return _call(go, [i, q.get("x"), q.get("z")])
	if (((u.get("hid") == "sha") and (not _g(D.get("ab"), 0.0).get("alt"))) and _call(can, [0.0])):
		var e = _find(F, (func(e = null): return _and(_and(((not (e.get("ward", NAN) > 0.0)) and (dist(e, u) < 9.0)), func(): return _call(on, [e])), func(): return (e.get("hp", NAN) < (e.get("max", NAN) * 0.9)))))
		if e:
			return _call(go, [0.0, e.get("x"), e.get("z")])
	if ((((u.get("hid") == "sha") and _call(can, [2.0])) and (u.get("hp", NAN) > (u.get("max", NAN) * 0.3))) and (not (u.get("st").get("root", NAN) > 0.0))):
		var e2 = _g(_sort(_filter(F, (func(e = null): return _and(_and(((e.get("sh", NAN) <= 0.0) and (dist(e, u) < (5.0 if _g(D.get("ab"), 2.0).get("alt") else 7.5))), func(): return _call(on, [e])), func(): return (((e.get("hp", NAN) < (e.get("max", NAN) * 0.85)) if (e.get("hp", NAN) < (e.get("max", NAN) * 0.85)) else e.get("dash")) if ((e.get("hp", NAN) < (e.get("max", NAN) * 0.85)) if (e.get("hp", NAN) < (e.get("max", NAN) * 0.85)) else e.get("dash")) else (dist(_call(on, [e]), e) < 6.0))))), (func(a = null, b = null): return (_call(need, [b]) - _call(need, [a])))), 0.0)
		if (e2 and clearLine(u.get("x"), u.get("z"), e2.get("x"), e2.get("z"), 0.3)):
			return _call(go, [2.0, e2.get("x"), e2.get("z")])

func _f158(u, p, e = null):
	if (self.t < e.get("wetA", NAN)):
		return
	e.wetA = (self.t + 0.35)
	if _same(e, u):
		self.heal(u, (2.0 * p), true)
	if (not ((e.get("st").get("haste", NAN) > 0.3) and (e.get("hasteA", NAN) > 0.22))):
		self.haste(e, 0.22, 0.7)

func _f162(T, u):
	if (not T.get("dead")):
		self.hit(u, T, {"dmg": (self.atkd(u) * 0.8), "look": "bone", "big": 1.0})
		self.emit("fx", {"n": "claws", "u": u.get("id"), "x": u.get("x"), "z": u.get("z"), "d": u.get("dir"), "r": 3.0, "team": u.get("team")})

func _f161(u, T, range_, per, fin):
	if (u.get("dead") or (u.get("st").get("stun", NAN) > 0.0)):
		return
	if (((T.get("dead") or ((dist(u, T) - T.get("r", NAN)) > (range_ + 1.6))) or self.unseen(T)) or (not self.inSight(u, T))):
		u.hold = 0.0
		u.held = 0.0
		return
	u.hold = (minf(5.0, (u.get("hold", NAN) + 1.0)) if (_same(u.get("held"), T.get("id")) and ((self.t - u.get("heldT", NAN)) < (per * 1.7))) else 0.0)
	u.held = T.get("id")
	u.heldT = self.t
	var amb = (u.get("ambush", NAN) > self.t)
	u.ambush = 0.0
	var o = {"dmg": ((self.atkd(u) * (0.46 + (0.08 * u.get("hold", NAN)))) * (2.8 if amb else 1.0)), "rot": (2.0 if amb else (1.0 if fin else 0.0)), "look": "bone", "big": amb}
	if u.get("burn"):
		o.burn = ((6.0 * u.get("burn", NAN)) * self.pow(u))
		o.burnT = 2.5
	if amb:
		o.fear = 1.1
	var n = self.hit(u, T, o)
	if ((not (T.get("kind") == "tower")) and (not (T.get("kind") == "core"))):
		self.heal(u, (n * (0.19 if (T.get("kind") == "hero") else 0.09)), true)
	self.emit("drain", {"u": u.get("id"), "to": T.get("id"), "k": u.get("hold"), "amb": amb})
	if ((fin and (u.get("set3") == "beast")) and (not T.get("dead"))):
		self.after(0.1, (func(): return _f162(T, u)))

func _f164(u, d, n = null, o = null):
	if o == null: o = {}
	return self.emit("fx", _assign({"n": n, "u": u.get("id"), "x": u.get("x"), "z": u.get("z"), "d": d, "team": u.get("team")}, [o]))

func _f165(x, u, z, h = null, t = null, end = null):
	var D = maxf(1.5, hyp((x - u.get("x", NAN)), (z - u.get("z", NAN))))
	self.dash(u, atan2((x - u.get("x", NAN)), (z - u.get("z", NAN))), D, (D / t), {"h": h, "cloud": 0.0, "end": end})

func _f166(u, S, C, d, n = null, half = null, o = null):
	var cap = JMap.new()
	if true:
		var k = 0.0
		while (k < n):
			self.proj(_assign({"src": u, "team": u.get("team"), "x": (u.get("x", NAN) + (S * 0.6)), "z": (u.get("z", NAN) + (C * 0.6)), "dir": (d + (lerp_((-half), half, (k / (n - 1.0))) if (n > 1.0) else 0.0)), "cap": cap, "most": 3.0}, [o]))
			k += 1.0

func _f168(F, a, ok, u, p, ab):
	_call(F, ["whirlstaff", {"r": a.get("radius")}])
	for k in [0.0, 1.0]:
		self.after((0.1 + (k * 0.3)), (func(): return _and(_call(ok, []), func(): return self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (48.0 * p), "kb": (2.2 if k else 0.5), "ab": ab, "big": k}))))

func _f169(F, u, S, C, d):
	_call(F, ["onehair", {"x": (u.get("x", NAN) + (S * 1.8)), "z": (u.get("z", NAN) + (C * 1.8))}])
	self.unit({"kind": "pet", "hid": "wukong", "D": u.get("D"), "owner": u, "team": u.get("team"), "lvl": u.get("lvl"), "life": 9.0, "x": (u.get("x", NAN) + (S * 1.8)), "z": (u.get("z", NAN) + (C * 1.8)), "dir": d, "hp": (u.get("max", NAN) * 0.5), "max": (u.get("max", NAN) * 0.5), "spd": 7.2, "r": 0.85, "scale": 1.6, "atk": (self.atkd(u) * 0.66), "res": 0.0, "boons": []})

func _f171(F, u, top, e = null):
	_call(F, ["stolen", {"x": e.get("x"), "z": e.get("z")}])
	self.shield(u, minf(top, (maxf(0.0, u.get("sh", NAN)) + (u.get("max", NAN) * (0.06 if (e.get("kind") == "hero") else 0.015)))), 3.0)

func _f170(F, u, d, a, p, ab):
	_call(F, ["thief"])
	var top = (u.get("max", NAN) * 0.12)
	self.dash(u, d, a.get("range"), 28.0, {"w": a.get("width"), "ghost": 1.0, "o": {"dmg": (72.0 * p), "ab": ab, "look": "wukong"}, "onHit": (func(e = null): return _f171(F, u, top, e))})

func _f174(ok, F, u, a, k, p, ab):
	if (not _call(ok, [])):
		return
	_call(F, ["stamp", {"x": u.get("x"), "z": u.get("z"), "r": a.get("radius"), "k": k}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": ((98.0 if (k > 1.0) else 74.0) * p), "air": 0.5, "ab": ab, "big": 1.0, "look": "wukong"})

func _f172(F, u, ok, a, p, ab):
	_call(F, ["giant"])
	u.get("st").giant = 7.0
	self.shield(u, (u.get("max", NAN) * 0.22), 7.0)
	if true:
		var k = 0.0
		while (k < 3.0):
			self.after((0.3 + (k * 0.6)), (func(): return _f174(ok, F, u, a, k, p, ab)))
			k += 1.0

func _f175(F, a, u, d, p, ab):
	_call(F, ["footsteps", {"len": a.get("range")}])
	self.dash(u, d, a.get("range"), 28.0, {"w": a.get("width"), "o": {"dmg": (50.0 * p), "ab": ab, "look": "tang"}, "ghost": 1.0, "onHit": (func(e = null): return self.heal(u, (u.get("max", NAN) * (0.045 if (e.get("kind") == "hero") else 0.013))))})

func _f177(u, x, z, a, p, ab):
	self.circle(u, x, z, a.get("radius"), {"dmg": (104.0 * p), "stun": 0.5, "ab": ab, "big": 1.0, "look": "tang"})

func _f176(F, x, z, a, u, p, ab):
	_call(F, ["mark", {"x": x, "z": z, "r": a.get("radius"), "t": 0.42, "foe": 1.0}])
	_call(F, ["palm", {"x": x, "z": z, "r": 4.3}])
	self.after(0.4, (func(): return _f177(u, x, z, a, p, ab)))

func _f179(u, p, e = null):
	self.aid(u, e, "heal", ((13.0 if _same(e, u) else 32.0) * p), 2.0)
	if (not _same(e, u)):
		self.aid(u, e, "cleanse", 0.0, 2.0)

func _f178(u, S, C, a, p, ab):
	var q = {"x": (u.get("x", NAN) + (S * 1.5)), "z": (u.get("z", NAN) + (C * 1.5))}
	pushIn(q, 0.3)
	self.zone({"src": u, "team": u.get("team"), "x": q.get("x"), "z": q.get("z"), "look": "belltower", "r": a.get("radius"), "dur": 3.4, "tick": 1.0, "beat": "belltoll", "o": {"dmg": (32.0 * p), "slow": 0.25, "slowT": 0.7, "ab": ab, "look": "tang"}, "aidR": a.get("aid").get("r"), "aid": (func(e = null): return _f179(u, p, e))})

func _f181(u, X, Z, a, p, ab, under, T):
	self.circle(u, X, Z, a.get("radius"), {"dmg": (70.0 * p), "kb": 3.0, "kx": X, "kz": Z, "ab": ab, "big": 1.0, "look": "tang"})
	for e in _call(under, []):
		e.get("st").inv = maxf((e.get("st").get("inv") if e.get("st").get("inv") else 0.0), T)

func _f182(F, X, Z, a, u, p, ab, under):
	if self.over:
		return
	_call(F, ["roofend", {"x": X, "z": Z, "r": (a.get("radius", NAN) + 2.0)}])
	self.circle(u, X, Z, (a.get("radius", NAN) + 2.0), {"dmg": (165.0 * p), "kb": 4.0, "kx": X, "kz": Z, "stun": 0.6, "ab": ab, "big": 1.0, "look": "tang"})
	for e in _call(under, []):
		self.aid(u, e, "heal", ((110.0 if _same(e, u) else 190.0) * p), 3.0)

func _f180(u, F, a, p, ab):
	var X = u.get("x")
	var Z = u.get("z")
	var T = 2.0
	_call(F, ["bellroof", {"x": X, "z": Z, "r": a.get("radius"), "t": T}])
	var under = (func(): return _filter(([u] + _filter(self.units, (func(e = null): return ((not e.get("dead")) if (((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) and (not _same(e, u))) else ((not _same(e, u)) if ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team"))) else ((e.get("kind") == "hero") and _same(e.get("team"), u.get("team")))))))), (func(e = null): return (hyp((e.get("x", NAN) - X), (e.get("z", NAN) - Z)) < (a.get("radius", NAN) + 0.5)))))
	self.after(0.3, (func(): return _f181(u, X, Z, a, p, ab, under, T)))
	self.after((0.3 + T), (func(): return _f182(F, X, Z, a, u, p, ab, under)))

func _f183(F, spread, a, p, ab):
	_call(F, ["mouths"])
	_call(spread, [9.0, 0.6, {"spd": 17.0, "range": a.get("range"), "r": 0.5, "look": "mouth", "cover": 1.0, "most": 4.0, "o": {"dmg": (46.0 * p), "slow": 0.25, "slowT": 1.2, "ab": ab}}])

func _f185(F, a, u, p, ab, Z = null):
	_call(F, ["poolburst", {"x": Z.get("x"), "z": Z.get("z"), "r": a.get("radius")}])
	self.circle(u, Z.get("x"), Z.get("z"), a.get("radius"), {"dmg": (58.0 * p), "air": 0.55, "ab": ab, "big": 1.0})
	self.pour(u, Z.get("x"), Z.get("z"), 3.8, 5.0, ab)

func _f184(u, x, z, a, p, ab, F):
	self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "whirlpool", "r": a.get("radius"), "dur": 2.1, "tick": 0.3, "o": {"dmg": (12.0 * p), "tug": 0.34, "kx": x, "kz": z, "slow": 0.25, "slowT": 0.4, "ab": ab}, "end": (func(Z = null): return _f185(F, a, u, p, ab, Z))})

func _f186(F, a, u, p, ab):
	_call(F, ["banks", {"r": a.get("radius")}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (72.0 * p), "kb": 2.3, "slow": 0.2, "slowT": 1.0, "ab": ab, "big": 1.0})
	self.shield(u, (80.0 * p), 3.5)
	for e in self.friends(u, (a.get("radius", NAN) + 0.6)):
		self.aid(u, e, "shield", (110.0 * p), 2.0, 3.5)
	self.pour(u, u.get("x"), u.get("z"), 4.6, 5.0, ab)

func _f190(F, x, z, a, u, p, ab):
	_call(F, ["spoutfall", {"x": x, "z": z, "r": (a.get("radius", NAN) + 1.0)}])
	self.circle(u, x, z, (a.get("radius", NAN) + 1.0), {"dmg": (92.0 * p), "slow": 0.4, "slowT": 2.0, "ab": ab, "big": 1.0})
	self.pour(u, x, z, a.get("radius"), 5.0, ab)

func _f188(F, x, z, a, u, p, ab):
	_call(F, ["spout", {"x": x, "z": z, "r": a.get("radius"), "t": 1.5}])
	var L = self.foes(u, (func(e = null): return (hyp((e.get("x", NAN) - x), (e.get("z", NAN) - z)) < (a.get("radius", NAN) + e.get("r", NAN)))))
	for e in L:
		self.hit(u, e, {"dmg": (48.0 * p), "air": 1.4, "tug": 0.5, "kx": x, "kz": z, "ab": ab, "big": 1.0})
	if true:
		var k = 1.0
		while (k < 5.0):
			self.after((k * 0.3), (func(): return self.circle(u, x, z, a.get("radius"), {"dmg": (22.0 * p), "ab": ab})))
			k += 1.0
	self.after(1.5, (func(): return _f190(F, x, z, a, u, p, ab)))

func _f187(F, x, z, a, u, p, ab):
	_call(F, ["mark", {"x": x, "z": z, "r": a.get("radius"), "t": 0.4, "foe": 1.0}])
	self.after(0.4, (func(): return _f188(F, x, z, a, u, p, ab)))

func _f191(F, a, u, p, ab):
	_call(F, ["rakespin", {"r": a.get("radius")}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (82.0 * p), "burn": (16.0 * p), "burnT": 3.0, "slow": 0.25, "slowT": 1.4, "ab": ab, "big": 1.0})

func _f192(F, u, a, p):
	_call(F, ["feast", {"big": 1.0}])
	self.shield(u, (u.get("max", NAN) * 0.4), 5.0)
	self.heal(u, (u.get("max", NAN) * 0.09))
	for e in self.friends(u, a.get("aid").get("r")):
		self.aid(u, e, "shield", (92.0 * p), 1.0, 4.0)

func _f194(F, u, a, p, ab):
	_call(F, ["pigdrop", {"x": u.get("x"), "z": u.get("z"), "r": a.get("radius")}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (100.0 * p), "stun": 0.8, "ab": ab, "big": 1.0})

func _f193(F, leap, u, a, p, ab):
	_call(F, ["charge"])
	_call(leap, [3.8, 0.55, (func(): return _f194(F, u, a, p, ab))])

func _f195(F, a, u, d, p, ab):
	_call(F, ["downhill", {"len": a.get("range"), "w": a.get("width")}])
	u.get("st").huge = 1.45
	u.get("st").inv = 1.2
	self.dash(u, d, a.get("range"), 16.0, {"w": a.get("width"), "roll": 1.0, "dust": 1.0, "o": {"dmg": (220.0 * p), "stun": 1.1, "kb": 2.4, "ab": ab, "big": 1.0}, "end": (func(): return _call(F, ["pigdrop", {"x": u.get("x"), "z": u.get("z"), "r": 4.0}]))})

func _f196(F, spread, a, p, ab):
	_call(F, ["hail"])
	_call(spread, [5.0, a.get("angle"), {"spd": 26.0, "range": a.get("range"), "r": 0.5, "look": "hail", "cover": 1.0, "o": {"dmg": (50.0 * p), "slow": 0.22, "slowT": 1.1, "ab": ab}}])

func _f197(F, u, a, p, ab):
	_call(F, ["owncloud"])
	self.haste(u, 0.22, 4.0)
	self.zone({"src": u, "team": u.get("team"), "follow": u, "look": "rain", "r": a.get("radius"), "dur": 4.0, "tick": 0.4, "o": {"dmg": (27.0 * p), "slow": 0.2, "slowT": 0.5, "ab": ab}, "aidR": a.get("aid").get("r"), "aid": (func(e = null): return self.aid(u, e, "heal", ((15.0 if _same(e, u) else 27.0) * p), 1.0))})

func _f198(F, u, p, ab, d, a):
	_call(F, ["sink"])
	self.zone({"src": u, "team": u.get("team"), "x": u.get("x"), "z": u.get("z"), "look": "puddle", "r": 3.3, "dur": 2.6, "tick": 0.4, "o": {"dmg": (17.0 * p), "slow": 0.42, "slowT": 0.7, "ab": ab}})
	u.get("st").hide = 0.8
	self.haste(u, 0.3, 1.8)
	self.dash(u, d, a.get("range"), 22.0, {"under": 1.0, "end": (func(): return _call(F, ["surface", {"x": u.get("x"), "z": u.get("z")}]))})

func _f202(u, s, p, ab):
	self.circle(u, s.get("x"), s.get("z"), 2.5, {"dmg": (62.0 * p), "slow": 0.4, "slowT": 1.3, "ab": ab, "big": 1.0})

func _f201(u, x, z, a, k, F, p, ab):
	if self.over:
		return
	var E = self.foes(u, (func(e = null): return ((hyp((e.get("x", NAN) - x), (e.get("z", NAN) - z)) < a.get("radius", NAN)) if ((not (e.get("kind") == "tower")) and (not (e.get("kind") == "core"))) else ((not (e.get("kind") == "tower")) and (not (e.get("kind") == "core"))))))
	var H = _filter(E, (func(e = null): return (e.get("kind") == "hero")))
	var T = (_g((H if float(H.size()) else E), _i((self.rnd() * (float(H.size()) if float(H.size()) else float(E.size()))))) if fmod(k, 2.0) else fmod(k, 2.0))
	var w = (self.rnd() * TAU)
	var q = ((a.get("radius", NAN) * 0.85) * sqrt(self.rnd()))
	var s = ({"x": T.get("x"), "z": T.get("z")} if T else {"x": (x + (sin(w) * q)), "z": (z + (cos(w) * q))})
	_call(F, ["icespear", {"x": s.get("x"), "z": s.get("z"), "r": 2.5, "t": 0.34}])
	self.after(0.34, (func(): return _f202(u, s, p, ab)))

func _f199(F, x, z, a, u, p, ab):
	_call(F, ["fourseas", {"x": x, "z": z, "r": a.get("radius"), "t": 3.2}])
	if true:
		var k = 0.0
		while (k < 12.0):
			self.after((0.2 + (k * 0.24)), (func(): return _f201(u, x, z, a, k, F, p, ab)))
			k += 1.0

func _f203(F, a, u, d, p, ab):
	_call(F, ["comehere", {"r": a.get("range"), "half": a.get("angle")}])
	self.cone(u, d, a.get("range"), a.get("angle"), {"dmg": (98.0 * p), "tug": 0.55, "slow": 0.35, "slowT": 1.5, "ab": ab, "big": 1.0})
	for e in self.friends(u, a.get("aid").get("r")):
		self.aid(u, e, "haste", 0.3, 0.0, 2.5)

func _f204(F, u, p, ab):
	_call(F, ["lastword"])
	self.haste(u, 0.2, 5.0)
	self.shield(u, (u.get("max", NAN) * 0.08), 4.0)
	self.zone({"src": u, "team": u.get("team"), "follow": u, "orbit": 3.0, "spin": 4.6, "look": "twist", "r": 2.4, "dur": 5.0, "tick": 0.22, "o": {"dmg": (35.0 * p), "kb": 1.2, "slow": 0.3, "slowT": 1.0, "ab": ab}})

func _f206(F, u, a, p, ab):
	_call(F, ["gustdown", {"x": u.get("x"), "z": u.get("z"), "r": (a.get("radius", NAN) + 1.0)}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (80.0 * p), "kb": 2.8, "ab": ab, "big": 1.0})
	self.haste(u, 0.2, 1.2)

func _f205(F, leap, u, a, p, ab):
	_call(F, ["leaf"])
	_call(leap, [3.8, 0.5, (func(): return _f206(F, u, a, p, ab))])

func _f208(F, a, u, p, ab, Z = null):
	_call(F, ["stormend", {"x": Z.get("x"), "z": Z.get("z"), "r": a.get("radius")}])
	self.circle(u, Z.get("x"), Z.get("z"), a.get("radius"), {"dmg": (128.0 * p), "kb": 4.4, "kx": Z.get("x"), "kz": Z.get("z"), "air": 0.8, "ab": ab, "big": 1.0})

func _f207(F, x, z, a, u, p, ab):
	_call(F, ["bigstorm", {"x": x, "z": z, "r": a.get("radius"), "t": 2.5}])
	self.zone({"src": u, "team": u.get("team"), "x": x, "z": z, "look": "none", "r": a.get("radius"), "dur": 2.5, "tick": 0.3, "o": {"dmg": (19.0 * p), "tug": 0.4, "kx": x, "kz": z, "slow": 0.3, "slowT": 0.5, "ab": ab}, "end": (func(Z = null): return _f208(F, a, u, p, ab, Z))})

func _f211(k, u, at, d, p, ab):
	var D = (1.9 + (k * 2.4))
	for e in self.foes(u):
		if _some(at, (func(q = null): return (hyp(((e.get("x", NAN) - u.get("x", NAN)) - (sin((d + q)) * D)), ((e.get("z", NAN) - u.get("z", NAN)) - (cos((d + q)) * D))) < (1.45 + e.get("r", NAN))))):
			self.hit(u, e, {"dmg": (86.0 * p), "slow": 0.25, "slowT": 1.0, "ab": ab, "big": 1.0, "look": "fire"})

func _f209(F, a, u, d, p, ab):
	_call(F, ["threedoors", {"len": a.get("range")}])
	var at = [-0.46, 0.0, 0.46]
	if true:
		var k = 0.0
		while (k < 3.0):
			self.after((k * 0.1), (func(): return _f211(k, u, at, d, p, ab)))
			k += 1.0

func _f212(F, a, u, p, ab):
	_call(F, ["anger", {"r": a.get("radius")}])
	u.get("st").rage = 5.0
	self.haste(u, 0.22, 5.0)
	self.shield(u, (u.get("max", NAN) * 0.1), 4.0)
	self.circle(u, u.get("x"), u.get("z"), 4.0, {"dmg": (34.0 * p), "ab": ab})
	for e in self.friends(u, a.get("aid").get("r")):
		e.get("st").rage = 5.0
		self.aid(u, e, "haste", 0.2, 1.0, 5.0)

func _f214(u, e = null):
	if (((e.get("kind") == "hero") and u.get("dash")) and (not u.get("dash").get("grab"))):
		u.get("dash").grab = e
		e.casting = null
		e.dash = null

func _f215(F, u, S, C, p, ab):
	_call(F, ["throwdown", {"x": (u.get("x", NAN) + (S * 1.4)), "z": (u.get("z", NAN) + (C * 1.4)), "r": 3.0}])
	self.circle(u, (u.get("x", NAN) + (S * 1.4)), (u.get("z", NAN) + (C * 1.4)), 3.0, {"dmg": (52.0 * p), "air": 0.6, "ab": ab, "big": 1.0, "look": "fire"})

func _f213(F, u, d, a, p, ab, S, C):
	_call(F, ["charge"])
	self.dash(u, d, a.get("range"), 18.0, {"w": a.get("width"), "fire": 1.0, "o": {"dmg": (58.0 * p), "stun": 0.35, "ab": ab, "big": 1.0}, "onHit": (func(e = null): return _f214(u, e)), "end": (func(): return _f215(F, u, S, C, p, ab))})

func _f216(F, a, u, p, ab):
	_call(F, ["whitebull", {"r": a.get("radius")}])
	u.get("st").giant = 7.0
	self.shield(u, (u.get("max", NAN) * 0.12), 6.0)
	self.circle(u, u.get("x"), u.get("z"), (a.get("radius", NAN) + 0.6), {"dmg": (66.0 * p), "air": 0.6, "ab": ab, "big": 1.0, "look": "fire"})
	self.zone({"src": u, "team": u.get("team"), "follow": u, "look": "embers", "r": a.get("radius"), "dur": 7.0, "tick": 0.5, "o": {"dmg": (11.0 * p), "slow": 0.12, "slowT": 0.6, "ab": ab, "look": "fire"}})

func _f217(F, a, u, p, ab):
	_call(F, ["ribs", {"r": a.get("radius")}])
	self.circle(u, u.get("x"), u.get("z"), a.get("radius"), {"dmg": (66.0 * p), "rot": 2.0, "root": 1.0, "ab": ab, "big": 1.0})

func _f218(u, a, d, S, C, p, ab):
	var L = _sort(self.foes(u, (func(e = null): return _and(_and(_and(_and(((dist(u, e) < a.get("range", NAN)) and (not (e.get("kind") == "tower"))), func(): return (not (e.get("kind") == "core"))), func(): return self.attackable(e)), func(): return (not self.unseen(e))), func(): return (absf(angDiff(atan2((e.get("x", NAN) - u.get("x", NAN)), (e.get("z", NAN) - u.get("z", NAN))), d)) < 1.3)))), (func(q = null, w = null): return (((dist(u, q) - (6.0 if (q.get("kind") == "hero") else 0.0)) - dist(u, w)) + (6.0 if (w.get("kind") == "hero") else 0.0))))
	var cap = JMap.new()
	if true:
		var k = 0.0
		while (k < 3.0):
			self.proj({"src": u, "team": u.get("team"), "x": (u.get("x", NAN) + (S * 0.6)), "z": (u.get("z", NAN) + (C * 0.6)), "dir": (d + ((k - 1.0) * 0.55)), "spd": 14.0, "cover": 1.0, "range": (a.get("range", NAN) + 5.0), "r": 0.6, "look": "soul", "home": (_g(L, fmod(k, maxf(1.0, float(L.size())))) if _g(L, fmod(k, maxf(1.0, float(L.size())))) else null), "turn": 7.0, "cap": cap, "most": 2.0, "o": {"dmg": (46.0 * p), "rot": 1.0, "heal": 0.65, "weak": 1.8, "ab": ab}})
			k += 1.0

func _f220(F, u, p, ab, d, a):
	_call(F, ["disguise"])
	self.unit({"kind": "pet", "hid": "bone", "D": u.get("D"), "owner": u, "team": u.get("team"), "lvl": u.get("lvl"), "life": 2.6, "decoy": 1.0, "boom": {"r": 3.8, "o": {"dmg": (62.0 * p), "rot": 2.0, "slow": 0.4, "slowT": 1.5, "ab": ab, "big": 1.0, "look": "bone"}}, "x": u.get("x"), "z": u.get("z"), "dir": u.get("dir"), "hp": (u.get("max", NAN) * 0.14), "max": (u.get("max", NAN) * 0.14), "spd": 0.0, "r": 0.5, "atk": 0.0, "res": 0.0, "boons": []})
	u.get("st").hide = 0.9
	u.get("st").inv = 0.4
	self.haste(u, 0.3, 1.4)
	self.dash(u, d, a.get("range"), 26.0, {"ghost": 1.0})

func _f221(F, a, u, p, ab):
	_call(F, ["graves", {"r": a.get("radius")}])
	self.shield(u, (u.get("max", NAN) * 0.22), 5.0)
	self.haste(u, 0.2, 5.0)
	self.zone({"src": u, "team": u.get("team"), "follow": u, "look": "bonestorm", "r": a.get("radius"), "dur": 5.0, "tick": 0.4, "o": {"dmg": (26.0 * p), "rot": 1.0, "heal": 0.4, "slow": 0.22, "slowT": 0.6, "ab": ab, "look": "bone"}})

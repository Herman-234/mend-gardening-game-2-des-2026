// Moonpetal Valley — all content data: crops, neighbours, upgrades, seasons.
// Every name, price and story here is original, written for this game.

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', rain: 0.35, blurb: 'Soft rain wakes the valley.' },
  { name: 'Summer', color: '#f2b705', rain: 0.15, blurb: 'Long sun, fast growth, thirsty soil.' },
  { name: 'Autumn', color: '#d97b29', rain: 0.30, blurb: 'Harvest moons and falling leaves.' },
  { name: 'Winter', color: '#7fb2d9', rain: 0.20, blurb: 'Frost slows all but the hardy.' },
];

// 24 crops. season: 0 Spring, 1 Summer, 2 Autumn, 3 Winter.
// days: days of watering to mature. water: moisture a plot drinks per day.
// seed: price to buy one seed. sell: coins for one harvest.
export const CROPS = [
  { id: 'pea', name: 'Pea Sprout', season: 0, days: 3, water: 1, seed: 4, sell: 12, leaf: '#5da244', fruit: '#8ed081', blurb: 'Climbs anything, even worries.' },
  { id: 'carrot', name: 'Sunset Carrot', season: 0, days: 4, water: 1, seed: 5, sell: 15, leaf: '#4c8a3f', fruit: '#e88030', blurb: 'Sweetest when the nights stay cool.' },
  { id: 'lettuce', name: 'Cloud Lettuce', season: 0, days: 3, water: 1, seed: 4, sell: 11, leaf: '#9ed67a', fruit: '#c8ec9a', blurb: 'Soft as a morning cloud.' },
  { id: 'strawberry', name: 'Ember Strawberry', season: 0, days: 5, water: 2, seed: 8, sell: 24, leaf: '#3f7a37', fruit: '#e83a4e', blurb: 'Red as the coals of spring.' },
  { id: 'radish', name: 'Ruby Radish', season: 0, days: 2, water: 1, seed: 3, sell: 9, leaf: '#5da244', fruit: '#d6336c', blurb: 'The impatient gardener\u2019s friend.' },
  { id: 'tulip', name: 'Dawn Tulip', season: 0, days: 4, water: 1, seed: 6, sell: 18, leaf: '#4c8a3f', fruit: '#f2a541', blurb: 'Opens with the first light.' },
  { id: 'tomato', name: 'Sun Tomato', season: 1, days: 5, water: 2, seed: 7, sell: 22, leaf: '#3f7a37', fruit: '#e23b2e', blurb: 'Drinks the summer whole.' },
  { id: 'corn', name: 'Golden Corn', season: 1, days: 6, water: 2, seed: 8, sell: 26, leaf: '#7a9a3f', fruit: '#f2c230', blurb: 'Taller than the gardener by July.' },
  { id: 'sunflower', name: 'Sun Disc', season: 1, days: 5, water: 1, seed: 6, sell: 20, leaf: '#5da244', fruit: '#f2b705', blurb: 'Turns its face to follow the sun.' },
  { id: 'melon', name: 'Moon Watermelon', season: 1, days: 7, water: 3, seed: 12, sell: 40, leaf: '#3f7a37', fruit: '#2e8b57', blurb: 'Heavy, cool, and worth the wait.' },
  { id: 'chilli', name: 'Fire Chilli', season: 1, days: 4, water: 1, seed: 6, sell: 19, leaf: '#4c8a3f', fruit: '#d92b1f', blurb: 'One bite and the summer bites back.' },
  { id: 'basil', name: 'Sweet Basil', season: 1, days: 3, water: 1, seed: 5, sell: 14, leaf: '#6aa84f', fruit: '#8fce6e', blurb: 'Smells like every good kitchen.' },
  { id: 'pumpkin', name: 'Lantern Pumpkin', season: 2, days: 6, water: 2, seed: 9, sell: 30, leaf: '#4c8a3f', fruit: '#e88030', blurb: 'Carved by autumn into a lantern.' },
  { id: 'potato', name: 'Earth Potato', season: 2, days: 4, water: 1, seed: 5, sell: 14, leaf: '#5da244', fruit: '#c9a86a', blurb: 'Humble, hidden, and always there.' },
  { id: 'moonpetal', name: 'Moonpetal', season: 2, days: 6, water: 2, seed: 50, sell: 400, leaf: '#7a6fb0', fruit: '#e8e6ff', blurb: 'Blooms only on the 7th night of a season. Harvest it before dawn or wait a whole season.' },
  { id: 'mushroom', name: 'Glow Mushroom', season: 2, days: 3, water: 1, seed: 6, sell: 18, leaf: '#8a7a5c', fruit: '#b8e986', blurb: 'Glows faintly where the leaves fall.' },
  { id: 'kale', name: 'Iron Kale', season: 2, days: 4, water: 1, seed: 5, sell: 15, leaf: '#3f6b4f', fruit: '#6aa84f', blurb: 'Frost only makes it sweeter.' },
  { id: 'apple', name: 'Orchard Apple', season: 2, days: 7, water: 2, seed: 14, sell: 45, leaf: '#4c8a3f', fruit: '#d92b1f', blurb: 'One tree fed the whole village once.' },
  { id: 'cabbage', name: 'Frost Cabbage', season: 3, days: 5, water: 1, seed: 6, sell: 18, leaf: '#7fb2a0', fruit: '#a8d5ba', blurb: 'Wears the frost like a coat.' },
  { id: 'leek', name: 'Snow Leek', season: 3, days: 4, water: 1, seed: 5, sell: 15, leaf: '#8fce6e', fruit: '#e8f5e9', blurb: 'Stands straight through the snow.' },
  { id: 'garlic', name: 'Warding Garlic', season: 3, days: 5, water: 1, seed: 6, sell: 19, leaf: '#6aa84f', fruit: '#f5f0dc', blurb: 'Keeps more than colds away.' },
  { id: 'snowberry', name: 'Snowberry', season: 3, days: 6, water: 1, seed: 10, sell: 32, leaf: '#5a7a8c', fruit: '#ffffff', blurb: 'White berries on a white field.' },
  { id: 'squash', name: 'Winter Squash', season: 3, days: 6, water: 2, seed: 8, sell: 26, leaf: '#4c8a3f', fruit: '#d9a441', blurb: 'Stores summer inside its skin.' },
  { id: 'frostberry', name: 'Frostberry', season: 3, days: 7, water: 2, seed: 12, sell: 38, leaf: '#7a9ab0', fruit: '#a8d8ff', blurb: 'Sweet only after the first hard frost.' },
];

// 6 neighbours. Each visits the garden and brings a real effect.
export const NEIGHBOURS = [
  { id: 'mira', name: 'Mira', role: 'Beekeeper', story: 'Her bees pollinate the whole valley.', effect: 'Bees: +1 growth to every watered plot today.' },
  { id: 'tomas', name: 'Old Tomas', role: 'Retired Gardener', story: 'He taught your grandmother to garden.', effect: 'Lesson: tilling is free today.' },
  { id: 'pip', name: 'Pip', role: 'Seed Merchant', story: 'Travels with rare seeds in his coat.', effect: 'Rare stock: Moonpetal seeds half price today.' },
  { id: 'sari', name: 'Sari', role: 'Village Cook', story: 'Buys harvest for her kitchen.', effect: 'Kitchen: harvest sells for +25% today.' },
  { id: 'budi', name: 'Budi', role: 'Builder', story: 'Builds anything for the right price.', effect: 'Builder: upgrades 10% cheaper today.' },
  { id: 'luna', name: 'Luna', role: 'Moon Watcher', story: 'Reads the moon for planting.', effect: 'Forecast: she warns of rain and Moonpetal nights.' },
];

// 21 upgrades. effect: a short key the world logic applies.
export const UPGRADES = [
  { id: 'copper-can', name: 'Copper Can', cost: 60, effect: 'can+1', desc: 'Watering gives +1 moisture.' },
  { id: 'iron-can', name: 'Iron Can', cost: 140, effect: 'can+2', desc: 'Watering gives +2 moisture.' },
  { id: 'golden-can', name: 'Golden Can', cost: 320, effect: 'can+3', desc: 'Watering gives +3 moisture.' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 200, effect: 'sprinkler', desc: 'Waters one full row every morning.' },
  { id: 'compost', name: 'Compost Bin', cost: 120, effect: 'growth+1', desc: 'Fertilized plots grow +1 per day.' },
  { id: 'greenhouse', name: 'Greenhouse', cost: 450, effect: 'greenhouse', desc: 'Winter no longer slows growth.' },
  { id: 'scarecrow', name: 'Scarecrow', cost: 90, effect: 'yield+1', desc: 'Crows stay away: +1 harvest per plot.' },
  { id: 'beehive', name: 'Beehive', cost: 180, effect: 'growth+1', desc: 'Bees hurry every watered plot.' },
  { id: 'pump', name: 'Well Pump', cost: 150, effect: 'tank+4', desc: 'Water tank holds +4.' },
  { id: 'barrow', name: 'Wheelbarrow', cost: 110, effect: 'sell+5', desc: 'Selling earns +5%.' },
  { id: 'pouch', name: 'Seed Pouch', cost: 80, effect: 'seed-10', desc: 'Seeds cost 10% less.' },
  { id: 'fertilizer', name: 'Fertilizer Bag', cost: 70, effect: 'fert+1', desc: 'Fertilizing doubles growth for a day.' },
  { id: 'mulch', name: 'Mulch', cost: 60, effect: 'mulch', desc: 'Soil dries half as fast.' },
  { id: 'lantern', name: 'Lantern', cost: 100, effect: 'moon+1', desc: '+1 Moonpetal per harvest.' },
  { id: 'moonwell', name: 'Moonwell', cost: 400, effect: 'moonfast', desc: 'Moonpetal matures one day sooner.' },
  { id: 'barrel', name: 'Rain Barrel', cost: 130, effect: 'barrel', desc: 'Stores rain: auto-waters 3 plots on dry days.' },
  { id: 'shed', name: 'Tool Shed', cost: 160, effect: 'tank+4', desc: 'Tools stay sharp: tank +4.' },
  { id: 'stall', name: 'Market Stall', cost: 170, effect: 'sell+5', desc: 'Selling earns +5%.' },
  { id: 'gnome', name: 'Garden Gnome', cost: 50, effect: 'yield+1', desc: 'Lucky gnome: +1 harvest per plot.' },
  { id: 'trellis', name: 'Trellis', cost: 140, effect: 'growth+1', desc: 'Climbers grow +1 per day.' },
  { id: 'vault', name: 'Seed Vault', cost: 220, effect: 'seed-10', desc: 'Seeds cost 10% less.' },
];

export const GRID_COLS = 8;
export const GRID_ROWS = 5;
export const DAYS_PER_SEASON = 7;
export const WIN_COINS = 5000;

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

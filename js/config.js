export default {
  // World settings
  world: {
    size: 50,
    tileSize: 1,
    initialResources: {
      wood: 50,
      stone: 20,
      food: 100,
      water: 100
    }
  },
  
  // Colonist settings
  colonist: {
    moveSpeed: 2,
    workSpeed: 1,
    hungerRate: 0.1,
    thirstRate: 0.15,
    restRate: 0.05,
    initialStats: {
      hunger: 100,
      thirst: 100,
      energy: 100
    }
  },
  
  // Building types and costs
  buildings: {
    house: {
      name: "House",
      cost: { wood: 20, stone: 5 },
      size: { width: 2, height: 2 },
      buildTime: 10,
      capacity: 2
    },
    farm: {
      name: "Farm",
      cost: { wood: 10 },
      size: { width: 3, height: 3 },
      buildTime: 5,
      productionRate: { food: 0.5 }
    },
    well: {
      name: "Well",
      cost: { stone: 15 },
      size: { width: 2, height: 2 },
      buildTime: 8,
      productionRate: { water: 1 }
    },
    lumberMill: {
      name: "Lumber Mill",
      cost: { wood: 15, stone: 5 },
      size: { width: 3, height: 2 },
      buildTime: 7,
      productionRate: { wood: 0.3 }
    },
    quarry: {
      name: "Quarry",
      cost: { wood: 10, stone: 5 },
      size: { width: 3, height: 3 },
      buildTime: 12,
      productionRate: { stone: 0.2 }
    }
  },
  
  // Resource settings
  resources: {
    wood: { name: "Wood", color: "#8B4513" },
    stone: { name: "Stone", color: "#808080" },
    food: { name: "Food", color: "#228B22" },
    water: { name: "Water", color: "#1E90FF" }
  }
};


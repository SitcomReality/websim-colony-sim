import { Building } from '../entities/Building.js';
import config from '../config.js';

export class BuildingManager {
  constructor(world, resourceManager) {
    this.world = world;
    this.resourceManager = resourceManager;
    this.buildings = {};
    this.buildingCounter = 0;
    this.inProgressBuildings = {};
    this.isDirty = false;
  }
  
  update(deltaTime) {
    // Update all in-progress buildings
    for (const id in this.inProgressBuildings) {
      const building = this.inProgressBuildings[id];
      
      building.constructionProgress += deltaTime;
      
      // Check if building is complete
      if (building.constructionProgress >= building.constructionTime) {
        // Complete the building
        this.completeBuilding(id);
      }
    }
  }
  
  canAfford(buildingType) {
    const buildingConfig = config.buildings[buildingType];
    if (!buildingConfig) return false;
    
    return this.resourceManager.hasResources(buildingConfig.cost);
  }
  
  canBuild(buildingType, x, y) {
    const buildingConfig = config.buildings[buildingType];
    if (!buildingConfig) return false;
    
    // Check if we can afford it
    if (!this.canAfford(buildingType)) return false;
    
    // Check if the location is valid
    return this.world.canBuildAt(x, y, buildingConfig.size.width, buildingConfig.size.height);
  }
  
  startConstruction(buildingType, position) {
    if (!this.canBuild(buildingType, position.x, position.y)) {
      return null;
    }
    
    const buildingConfig = config.buildings[buildingType];
    
    // Deduct resources
    for (const [resourceType, amount] of Object.entries(buildingConfig.cost)) {
      this.resourceManager.removeResource(resourceType, amount);
    }
    
    // Create a new building entity
    const buildingId = `building-${this.buildingCounter++}`;
    const building = new Building({
      id: buildingId,
      type: buildingType,
      x: position.x,
      y: position.y,
      width: buildingConfig.size.width,
      height: buildingConfig.size.height,
      constructionTime: buildingConfig.buildTime,
      capacity: buildingConfig.capacity || 0,
      productionRate: buildingConfig.productionRate || {}
    });
    
    // Add to in-progress buildings
    this.inProgressBuildings[buildingId] = building;
    
    // Add entity to world
    this.world.addEntity(building);
    
    this.isDirty = true;
    return building;
  }
  
  completeBuilding(buildingId) {
    const building = this.inProgressBuildings[buildingId];
    
    if (!building) return;
    
    // Mark building as complete
    building.isUnderConstruction = false;
    building.constructionProgress = 0;
    
    // Move from in-progress to completed buildings
    this.buildings[buildingId] = building;
    delete this.inProgressBuildings[buildingId];
    
    this.isDirty = true;
  }
  
  demolishBuilding(buildingId) {
    let building;
    
    // Check both complete and in-progress buildings
    if (this.buildings[buildingId]) {
      building = this.buildings[buildingId];
      delete this.buildings[buildingId];
    } else if (this.inProgressBuildings[buildingId]) {
      building = this.inProgressBuildings[buildingId];
      delete this.inProgressBuildings[buildingId];
    }
    
    if (building) {
      // Remove from world
      this.world.removeEntity(buildingId);
      
      // Return some resources (Maybe half of the cost)
      const buildingConfig = config.buildings[building.type];
      
      if (buildingConfig && buildingConfig.cost) {
        for (const [resourceType, amount] of Object.entries(buildingConfig.cost)) {
          this.resourceManager.addResource(resourceType, Math.floor(amount / 2));
        }
      }
      
      this.isDirty = true;
    }
  }
  
  getBuilding(buildingId) {
    return this.buildings[buildingId] || this.inProgressBuildings[buildingId] || null;
  }
  
  getAllBuildings() {
    return {
      ...this.buildings,
      ...this.inProgressBuildings
    };
  }
  
  getBuildingsByType(type) {
    const result = [];
    
    for (const building of Object.values(this.buildings)) {
      if (building.type === type) {
        result.push(building);
      }
    }
    
    return result;
  }
  
  getAllBuildingCapacity() {
    let totalCapacity = 0;
    
    for (const building of Object.values(this.buildings)) {
      if (building.type === 'house') {
        totalCapacity += building.capacity;
      }
    }
    
    return totalCapacity;
  }
  
  serialize() {
    return {
      buildings: Object.values(this.buildings).map(b => b.serialize()),
      inProgressBuildings: Object.values(this.inProgressBuildings).map(b => b.serialize()),
      buildingCounter: this.buildingCounter
    };
  }
  
  deserialize(data) {
    this.buildings = {};
    this.inProgressBuildings = {};
    
    if (data.buildings) {
      for (const buildingData of data.buildings) {
        const building = new Building({});
        building.deserialize(buildingData);
        this.buildings[building.id] = building;
        this.world.addEntity(building);
      }
    }
    
    if (data.inProgressBuildings) {
      for (const buildingData of data.inProgressBuildings) {
        const building = new Building({});
        building.deserialize(buildingData);
        this.inProgressBuildings[building.id] = building;
        this.world.addEntity(building);
      }
    }
    
    if (data.buildingCounter) {
      this.buildingCounter = data.buildingCounter;
    }
  }
}


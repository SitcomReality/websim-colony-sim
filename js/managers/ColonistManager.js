import { Colonist } from '../entities/Colonist.js';
import config from '../config.js';

export class ColonistManager {
  constructor(world) {
    this.world = world;
    this.colonists = {};
    this.colonistCounter = 0;
    this.isDirty = false;
  }
  
  update(deltaTime) {
    for (const colonist of Object.values(this.colonists)) {
      colonist.update(deltaTime);
      
      // Update needs
      this.updateColonistNeeds(colonist, deltaTime);
      
      // Handle dead colonists
      if (colonist.isDead) {
        this.removeColonist(colonist.id);
      }
    }
  }
  
  updateColonistNeeds(colonist, deltaTime) {
    // Decrease hunger
    colonist.hunger -= config.colonist.hungerRate * deltaTime;
    
    // Decrease thirst
    colonist.thirst -= config.colonist.thirstRate * deltaTime;
    
    // Decrease energy
    colonist.energy -= config.colonist.restRate * deltaTime;
    
    // Check for death conditions
    if (colonist.hunger <= 0 || colonist.thirst <= 0) {
      colonist.isDead = true;
    }
    
    this.isDirty = true;
  }
  
  spawnColonist(position) {
    const colonistId = `colonist-${this.colonistCounter++}`;
    
    const colonist = new Colonist({
      id: colonistId,
      x: position.x,
      y: position.y,
      // Initialize with default stats
      hunger: config.colonist.initialStats.hunger,
      thirst: config.colonist.initialStats.thirst,
      energy: config.colonist.initialStats.energy,
      moveSpeed: config.colonist.moveSpeed
    });
    
    this.colonists[colonistId] = colonist;
    this.world.addEntity(colonist);
    
    this.isDirty = true;
    return colonist;
  }
  
  removeColonist(colonistId) {
    const colonist = this.colonists[colonistId];
    
    if (colonist) {
      // Remove from world
      this.world.removeEntity(colonistId);
      
      // Remove from our list
      delete this.colonists[colonistId];
      
      this.isDirty = true;
    }
  }
  
  getColonist(colonistId) {
    return this.colonists[colonistId] || null;
  }
  
  getAllColonists() {
    return { ...this.colonists };
  }
  
  findIdleColonist() {
    for (const colonist of Object.values(this.colonists)) {
      if (colonist.task === null && !colonist.isDead) {
        return colonist;
      }
    }
    
    return null;
  }
  
  moveColonistTo(colonistId, x, y) {
    const colonist = this.getColonist(colonistId);
    
    if (!colonist) return false;
    
    // Find path to destination
    const path = this.world.findPath(
      Math.floor(colonist.x),
      Math.floor(colonist.y),
      Math.floor(x),
      Math.floor(y)
    );
    
    // If path found, set it
    if (path) {
      colonist.setPath(path);
      this.isDirty = true;
      return true;
    }
    
    return false;
  }
  
  assignTask(colonistId, task) {
    const colonist = this.getColonist(colonistId);
    
    if (!colonist) return false;
    
    colonist.task = task;
    this.isDirty = true;
    return true;
  }
  
  clearTask(colonistId) {
    const colonist = this.getColonist(colonistId);
    
    if (!colonist) return false;
    
    colonist.task = null;
    colonist.clearPath();
    this.isDirty = true;
    return true;
  }
  
  serialize() {
    return {
      colonists: Object.values(this.colonists).map(c => c.serialize()),
      colonistCounter: this.colonistCounter
    };
  }
  
  deserialize(data) {
    this.colonists = {};
    
    if (data.colonists) {
      for (const colonistData of data.colonists) {
        const colonist = new Colonist({});
        colonist.deserialize(colonistData);
        this.colonists[colonist.id] = colonist;
        this.world.addEntity(colonist);
      }
    }
    
    if (data.colonistCounter) {
      this.colonistCounter = data.colonistCounter;
    }
  }
}


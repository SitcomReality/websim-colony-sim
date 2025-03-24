export class ResourceManager {
  constructor(initialResources) {
    this.resources = { ...initialResources };
    this.isDirty = false;
  }
  
  update(deltaTime) {
    // Process resource production from buildings etc.
  }
  
  getResource(type) {
    return this.resources[type] || 0;
  }
  
  addResource(type, amount) {
    if (!this.resources[type]) {
      this.resources[type] = 0;
    }
    
    this.resources[type] += amount;
    this.isDirty = true;
    
    return this.resources[type];
  }
  
  removeResource(type, amount) {
    if (!this.resources[type] || this.resources[type] < amount) {
      return false;
    }
    
    this.resources[type] -= amount;
    this.isDirty = true;
    
    return true;
  }
  
  hasResources(resources) {
    for (const [type, amount] of Object.entries(resources)) {
      if (!this.resources[type] || this.resources[type] < amount) {
        return false;
      }
    }
    
    return true;
  }
  
  serialize() {
    return { ...this.resources };
  }
  
  deserialize(data) {
    this.resources = { ...data };
  }
}


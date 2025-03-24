export class Building {
  constructor({
    id,
    type,
    x,
    y,
    width,
    height,
    constructionTime,
    capacity,
    productionRate
  }) {
    this.id = id;
    this.type = type;
    this.entityType = 'building';
    
    this.x = x;
    this.y = y;
    this.width = width || 1;
    this.height = height || 1;
    
    // Building properties
    this.isUnderConstruction = true;
    this.constructionTime = constructionTime || 10;
    this.constructionProgress = 0;
    this.capacity = capacity || 0;
    this.productionRate = productionRate || {};
    
    // For rendering
    this.renderHeight = 1;
  }
  
  update(deltaTime) {
    // Buildings might produce resources over time
    if (!this.isUnderConstruction) {
      // Generate resources based on production rate
      // This will be handled by resource manager
    }
  }
  
  serialize() {
    return {
      id: this.id,
      type: this.type,
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      isUnderConstruction: this.isUnderConstruction,
      constructionTime: this.constructionTime,
      constructionProgress: this.constructionProgress,
      capacity: this.capacity,
      productionRate: this.productionRate
    };
  }
  
  deserialize(data) {
    this.id = data.id;
    this.type = data.type;
    this.entityType = 'building';
    this.x = data.x;
    this.y = data.y;
    this.width = data.width;
    this.height = data.height;
    this.isUnderConstruction = data.isUnderConstruction;
    this.constructionTime = data.constructionTime;
    this.constructionProgress = data.constructionProgress;
    this.capacity = data.capacity;
    this.productionRate = data.productionRate;
    this.renderHeight = 1;
  }
}


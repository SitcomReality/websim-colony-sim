export class Colonist {
  constructor({
    id,
    x,
    y,
    hunger,
    thirst,
    energy,
    moveSpeed
  }) {
    this.id = id;
    this.entityType = 'colonist';
    
    this.x = x;
    this.y = y;
    this.height = 1;
    
    // Stats
    this.hunger = hunger || 100;
    this.thirst = thirst || 100;
    this.energy = energy || 100;
    this.moveSpeed = moveSpeed || 2;
    
    // State
    this.isDead = false;
    this.isMoving = false;
    this.path = null;
    this.currentPathIndex = 0;
    this.task = null;
  }
  
  update(deltaTime) {
    if (this.isDead) return;
    
    // Update movement along path
    this.updateMovement(deltaTime);
    
    // Update task
    this.updateTask(deltaTime);
  }
  
  updateMovement(deltaTime) {
    if (!this.path || this.currentPathIndex >= this.path.length) {
      this.isMoving = false;
      return;
    }
    
    this.isMoving = true;
    
    // Get the next waypoint
    const waypoint = this.path[this.currentPathIndex];
    
    // Calculate direction and distance
    const dx = waypoint.x - this.x;
    const dy = waypoint.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // If we're close enough, move to the next waypoint
    if (distance < 0.1) {
      this.currentPathIndex++;
      return;
    }
    
    // Normalize direction
    const dirX = dx / distance;
    const dirY = dy / distance;
    
    // Move toward waypoint
    const moveDistance = this.moveSpeed * deltaTime;
    
    if (moveDistance >= distance) {
      // Snap to waypoint
      this.x = waypoint.x;
      this.y = waypoint.y;
      this.currentPathIndex++;
    } else {
      // Move toward waypoint
      this.x += dirX * moveDistance;
      this.y += dirY * moveDistance;
    }
  }
  
  updateTask(deltaTime) {
    if (!this.task) return;
    
    // If we're moving to a task target and haven't reached it yet, don't update the task
    if (this.isMoving) return;
    
    // We've reached the task location, execute it
    switch (this.task.type) {
      case 'build':
        // Progress the building construction
        // This will be handled by the building manager
        break;
      case 'gather':
        // Progress resource gathering
        this.task.progress += deltaTime;
        if (this.task.progress >= this.task.data.duration) {
          this.task.isComplete = true;
        }
        break;
      case 'eat':
      case 'drink':
      case 'rest':
        // Progress the need fulfillment
        this.task.progress += deltaTime;
        if (this.task.progress >= this.task.data.duration) {
          this.task.isComplete = true;
        }
        break;
    }
  }
  
  setPath(path) {
    this.path = path;
    this.currentPathIndex = 0;
    this.isMoving = true;
  }
  
  clearPath() {
    this.path = null;
    this.currentPathIndex = 0;
    this.isMoving = false;
  }
  
  serialize() {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      hunger: this.hunger,
      thirst: this.thirst,
      energy: this.energy,
      moveSpeed: this.moveSpeed,
      isDead: this.isDead,
      task: this.task ? this.task.id : null
    };
  }
  
  deserialize(data) {
    this.id = data.id;
    this.entityType = 'colonist';
    this.x = data.x;
    this.y = data.y;
    this.height = 1;
    this.hunger = data.hunger;
    this.thirst = data.thirst;
    this.energy = data.energy;
    this.moveSpeed = data.moveSpeed;
    this.isDead = data.isDead;
    this.isMoving = false;
    this.path = null;
    this.currentPathIndex = 0;
    this.task = null;  // The task will be set by the task manager
  }
}


import { Renderer } from './Renderer.js';
import { Camera } from './Camera.js';
import { TerrainGenerator } from './TerrainGenerator.js';
import { Terrain } from './Terrain.js';

export class World {
  constructor(size, tileSize) {
    this.size = size;
    this.tileSize = tileSize;
    
    // Create rendering components
    this.renderer = new Renderer();
    this.camera = new Camera(this.renderer.width, this.renderer.height);
    
    // Initialize terrain
    this.terrain = new Terrain(size);
    this.terrainGenerator = new TerrainGenerator();
    
    // Entities collections
    this.entities = new Map();
    
    // Initialize the renderer with the camera
    this.renderer.setCamera(this.camera);
    
    // Force first render
    this.render();
  }
  
  generate() {
    console.log("Generating world...");
    // Generate terrain using the terrain generator
    this.terrainGenerator.generate(this.terrain);
    console.log("World generation complete");
    // Force first render after generation
    this.render();
  }
  
  update(deltaTime) {
    // Update all entities in the world
    for (let entity of this.entities.values()) {
      entity.update(deltaTime);
    }
    
    // Update camera
    this.camera.update(deltaTime);
  }
  
  render() {
    // Clear the canvas
    this.renderer.clear();
    
    // Render terrain
    this.renderer.renderTerrain(this.terrain);
    
    // Render all entities
    for (let entity of this.entities.values()) {
      this.renderer.renderEntity(entity);
    }
  }
  
  addEntity(entity) {
    this.entities.set(entity.id, entity);
  }
  
  removeEntity(entityId) {
    this.entities.delete(entityId);
  }
  
  getEntity(entityId) {
    return this.entities.get(entityId);
  }
  
  findEntitiesInArea(x, y, width, height) {
    const result = [];
    
    for (let entity of this.entities.values()) {
      if (entity.x >= x && entity.x < x + width &&
          entity.y >= y && entity.y < y + height) {
        result.push(entity);
      }
    }
    
    return result;
  }
  
  getTileAt(x, y) {
    // Get the terrain tile at the specified coordinates
    return this.terrain.getTile(x, y);
  }
  
  isTileOccupied(x, y) {
    // Check if any entity occupies this tile
    for (let entity of this.entities.values()) {
      if (Math.floor(entity.x) === Math.floor(x) && 
          Math.floor(entity.y) === Math.floor(y)) {
        return true;
      }
    }
    
    return false;
  }
  
  canBuildAt(x, y, width, height) {
    // Check if the area is valid for building
    for (let dx = 0; dx < width; dx++) {
      for (let dy = 0; dy < height; dy++) {
        const tx = Math.floor(x) + dx;
        const ty = Math.floor(y) + dy;
        
        // Check if the tile is within world bounds
        if (tx < 0 || tx >= this.size || ty < 0 || ty >= this.size) {
          return false;
        }
        
        // Check if the tile is buildable terrain
        const tile = this.getTileAt(tx, ty);
        if (!tile || !tile.buildable) {
          return false;
        }
        
        // Check if the tile is occupied by an entity
        if (this.isTileOccupied(tx, ty)) {
          return false;
        }
      }
    }
    
    return true;
  }
  
  findPath(startX, startY, endX, endY) {
    // Pathfinding algorithm (A*)
    // This is a simplified implementation
    // A full A* implementation would be needed for a real game
    
    const open = [];
    const closed = new Set();
    const startNode = { x: startX, y: startY, g: 0, h: 0, f: 0, parent: null };
    startNode.h = this.heuristic(startX, startY, endX, endY);
    startNode.f = startNode.g + startNode.h;
    open.push(startNode);
    
    while (open.length > 0) {
      // Find the node with the lowest f score
      let current = null;
      let lowestFIndex = 0;
      
      for (let i = 0; i < open.length; i++) {
        if (current === null || open[i].f < current.f) {
          current = open[i];
          lowestFIndex = i;
        }
      }
      
      // Remove current from open list
      open.splice(lowestFIndex, 1);
      
      // If we've reached the end
      if (current.x === endX && current.y === endY) {
        // Build and return the path
        const path = [];
        while (current !== null) {
          path.unshift({ x: current.x, y: current.y });
          current = current.parent;
        }
        return path;
      }
      
      // Add current to closed list
      closed.add(`${current.x},${current.y}`);
      
      // Check all adjacent tiles
      const directions = [
        { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 },
        { x: 1, y: -1 }, { x: 1, y: 1 }, { x: -1, y: 1 }, { x: -1, y: -1 }
      ];
      
      for (const dir of directions) {
        const neighborX = current.x + dir.x;
        const neighborY = current.y + dir.y;
        
        // Skip if outside world bounds
        if (neighborX < 0 || neighborX >= this.size || 
            neighborY < 0 || neighborY >= this.size) {
          continue;
        }
        
        // Skip if in closed list
        if (closed.has(`${neighborX},${neighborY}`)) {
          continue;
        }
        
        // Skip if not walkable
        const tile = this.getTileAt(neighborX, neighborY);
        if (!tile || !tile.walkable || this.isTileOccupied(neighborX, neighborY)) {
          continue;
        }
        
        // Calculate new g score
        const isDiagonal = dir.x !== 0 && dir.y !== 0;
        const moveCost = isDiagonal ? 1.4 : 1; // 1.4 ≈ sqrt(2) for diagonal movement
        const newG = current.g + moveCost;
        
        // Check if this path is better
        let found = false;
        for (let i = 0; i < open.length; i++) {
          if (open[i].x === neighborX && open[i].y === neighborY) {
            found = true;
            if (newG < open[i].g) {
              open[i].g = newG;
              open[i].f = newG + open[i].h;
              open[i].parent = current;
            }
            break;
          }
        }
        
        if (!found) {
          const neighbor = {
            x: neighborX,
            y: neighborY,
            g: newG,
            h: this.heuristic(neighborX, neighborY, endX, endY),
            parent: current
          };
          neighbor.f = neighbor.g + neighbor.h;
          open.push(neighbor);
        }
      }
    }
    
    // No path found
    return null;
  }
  
  heuristic(x1, y1, x2, y2) {
    // Manhattan distance
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
  }
  
  serialize() {
    return {
      size: this.size,
      terrain: this.terrain.serialize(),
      // We don't serialize entities here as they are managed by other systems
    };
  }
  
  deserialize(data) {
    if (data.size) this.size = data.size;
    if (data.terrain) this.terrain.deserialize(data.terrain);
  }
}
export class Terrain {
  constructor(size) {
    this.size = size;
    this.tiles = {};
    this.isDirty = true;
  }
  
  getTile(x, y) {
    const key = `${x},${y}`;
    return this.tiles[key];
  }
  
  setTile(x, y, tileData) {
    const key = `${x},${y}`;
    this.tiles[key] = tileData;
    this.isDirty = true;
  }
  
  removeTile(x, y) {
    const key = `${x},${y}`;
    delete this.tiles[key];
    this.isDirty = true;
  }
  
  getNeighbors(x, y) {
    const neighbors = [];
    const directions = [
      { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }
    ];
    
    for (const dir of directions) {
      const nx = x + dir.x;
      const ny = y + dir.y;
      
      if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
        const tile = this.getTile(nx, ny);
        if (tile) {
          neighbors.push(tile);
        }
      }
    }
    
    return neighbors;
  }
  
  serialize() {
    return {
      size: this.size,
      tiles: this.tiles
    };
  }
  
  deserialize(data) {
    this.size = data.size || this.size;
    this.tiles = data.tiles || {};
    this.isDirty = true;
  }
}


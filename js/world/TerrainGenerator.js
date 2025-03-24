export class TerrainGenerator {
  constructor() {
    this.seed = Math.random() * 10000;
  }
  
  generate(terrain) {
    // Generate terrain using simplex or perlin noise
    // This is a simplified implementation
    
    for (let y = 0; y < terrain.size; y++) {
      for (let x = 0; x < terrain.size; x++) {
        // Generate height using noise function
        const height = this.noise(x, y) * 2;
        
        // Determine tile type based on height
        let type;
        if (height < 0.2) {
          type = 'water';
        } else if (height < 0.3) {
          type = 'sand';
        } else if (height < 0.7) {
          type = 'grass';
        } else if (height < 0.9) {
          type = 'dirt';
        } else {
          type = 'stone';
        }
        
        // Set walkable and buildable properties based on type
        const walkable = type !== 'water';
        const buildable = type === 'grass' || type === 'dirt';
        
        // Create tile
        terrain.setTile(x, y, {
          x,
          y,
          height,
          type,
          walkable,
          buildable
        });
      }
    }
    
    // Mark terrain as dirty so renderer can update
    terrain.isDirty = true;
  }
  
  noise(x, y) {
    // Improved noise function
    const nx = x / 15 + this.seed;
    const ny = y / 15 + this.seed;
    
    // Create more varied terrain with multiple noise functions
    const base = (Math.sin(nx) * Math.cos(ny)) * 0.25 + 0.5;
    const detail = (Math.sin(nx * 2) * Math.cos(ny * 2)) * 0.1;
    
    return base + detail;
  }
  
  setSeed(seed) {
    this.seed = seed;
  }
}
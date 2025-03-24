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
    // Simple noise function (this should be replaced with a proper noise function)
    // In a real implementation, you would use Perlin or Simplex noise
    
    // This is just a placeholder implementation
    const nx = x / 10 + this.seed;
    const ny = y / 10 + this.seed;
    
    return (Math.sin(nx) + Math.cos(ny)) * 0.25 + 0.5;
  }
  
  setSeed(seed) {
    this.seed = seed;
  }
}


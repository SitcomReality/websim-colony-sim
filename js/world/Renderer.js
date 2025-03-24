import * as THREE from 'three';

export class Renderer {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    
    // Create the THREE.js renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
    
    // Create lights
    this.setupLights();
    
    // Create camera - we'll replace this with the passed in camera
    this.camera = null;
    
    // Create meshes container
    this.meshes = new Map();
    
    // Handle window resize
    window.addEventListener('resize', this.onResize.bind(this));
  }
  
  setupLights() {
    // Add stronger ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);
    
    // Add directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
    
    // Add hemisphere light for better outdoor lighting
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    this.scene.add(hemisphereLight);
  }
  
  setCamera(camera) {
    this.camera = camera;
    this.scene.add(camera.threeCamera);
  }
  
  onResize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    
    // Update renderer
    this.renderer.setSize(this.width, this.height);
    
    // Update camera aspect ratio
    if (this.camera) {
      this.camera.resize(this.width, this.height);
    }
  }
  
  clear() {
    this.renderer.clear();
  }
  
  renderTerrain(terrain) {
    // If terrain mesh doesn't exist, create it
    if (!this.meshes.has('terrain')) {
      this.createTerrainMesh(terrain);
    }
    
    // Update terrain mesh if needed
    if (terrain.isDirty) {
      this.updateTerrainMesh(terrain);
      terrain.isDirty = false;
    }
  }
  
  createTerrainMesh(terrain) {
    const geometry = new THREE.PlaneGeometry(
      terrain.size, 
      terrain.size, 
      terrain.size - 1, 
      terrain.size - 1
    );
    
    // Rotate plane to be horizontal
    geometry.rotateX(-Math.PI / 2);
    
    // Create a color array for vertices
    const colors = [];
    const vertices = [];
    
    // Set the height and color for each vertex
    for (let y = 0; y < terrain.size; y++) {
      for (let x = 0; x < terrain.size; x++) {
        const tile = terrain.getTile(x, y);
        if (tile) {
          // Set vertex height based on terrain
          const vertexIndex = y * terrain.size + x;
          geometry.attributes.position.setZ(vertexIndex, tile.height);
          
          // Set color based on terrain type
          const color = this.getTerrainColor(tile.type);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
    
    // Add colors to geometry
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    // Create material with vertex colors
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true
    });
    
    // Create mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(terrain.size / 2, 0, terrain.size / 2);
    this.scene.add(mesh);
    
    // Store mesh for later updates
    this.meshes.set('terrain', mesh);
  }
  
  updateTerrainMesh(terrain) {
    const mesh = this.meshes.get('terrain');
    if (!mesh) return;
    
    // Update heights and colors
    const geometry = mesh.geometry;
    const colors = [];
    
    for (let y = 0; y < terrain.size; y++) {
      for (let x = 0; x < terrain.size; x++) {
        const tile = terrain.getTile(x, y);
        if (tile) {
          // Update vertex height
          const vertexIndex = y * terrain.size + x;
          geometry.attributes.position.setZ(vertexIndex, tile.height);
          
          // Update color
          const color = this.getTerrainColor(tile.type);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
    
    // Update the colors attribute
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    // Mark attributes for update
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    
    // Update bounding box
    geometry.computeBoundingBox();
  }
  
  getTerrainColor(type) {
    // Return color based on terrain type
    switch (type) {
      case 'grass':
        return new THREE.Color(0x7CFC00);
      case 'dirt':
        return new THREE.Color(0x8B4513);
      case 'sand':
        return new THREE.Color(0xF4A460);
      case 'stone':
        return new THREE.Color(0x808080);
      case 'water':
        return new THREE.Color(0x1E90FF);
      case 'snow':
        return new THREE.Color(0xFFFAFA);
      default:
        return new THREE.Color(0x7CFC00); // Default to grass
    }
  }
  
  renderEntity(entity) {
    // Get or create entity mesh
    let mesh = this.meshes.get(entity.id);
    
    if (!mesh) {
      mesh = this.createEntityMesh(entity);
      this.meshes.set(entity.id, mesh);
      this.scene.add(mesh);
    }
    
    // Update entity mesh position and rotation
    mesh.position.set(entity.x, entity.height, entity.y);
    
    // Update entity animation if applicable
    if (entity.animation) {
      // Update mesh based on animation state
    }
  }
  
  createEntityMesh(entity) {
    let geometry, material, mesh;
    
    // Create different meshes based on entity type
    switch (entity.type) {
      case 'colonist':
        // Simple colonist representation
        geometry = new THREE.CylinderGeometry(0.3, 0.3, 1, 8);
        material = new THREE.MeshLambertMaterial({ color: 0x00FF00 });
        break;
        
      case 'building':
        // Building representation
        geometry = new THREE.BoxGeometry(entity.width, entity.height, entity.depth);
        material = new THREE.MeshLambertMaterial({ color: 0xA0522D });
        break;
        
      case 'resource':
        // Resource representation
        geometry = new THREE.SphereGeometry(0.3, 8, 8);
        material = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
        break;
        
      default:
        // Default simple box
        geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        material = new THREE.MeshLambertMaterial({ color: 0xFF0000 });
    }
    
    mesh = new THREE.Mesh(geometry, material);
    
    // Adjust mesh position to account for height
    if (entity.type === 'colonist') {
      mesh.position.y = 0.5; // Half height
    } else if (entity.type === 'building') {
      mesh.position.y = entity.height / 2;
    }
    
    return mesh;
  }
  
  removeEntity(entityId) {
    const mesh = this.meshes.get(entityId);
    if (mesh) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
      this.meshes.delete(entityId);
    }
  }
  
  render() {
    if (this.camera) {
      this.renderer.render(this.scene, this.camera.threeCamera);
    }
  }
  
  get domElement() {
    return this.canvas;
  }
}
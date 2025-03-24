import * as THREE from 'three';

export class Camera {
  constructor(width, height) {
    // Create a perspective camera
    this.threeCamera = new THREE.PerspectiveCamera(
      45, // Field of view
      width / height, // Aspect ratio
      0.1, // Near plane
      1000 // Far plane
    );
    
    // Initial position looking down at the world
    this.threeCamera.position.set(25, 25, 25);
    this.threeCamera.lookAt(25, 0, 25);
    
    // Camera controls
    this.target = new THREE.Vector3(25, 0, 25);
    this.distance = 25;
    this.minDistance = 5;
    this.maxDistance = 50;
    
    // Rotation angles in radians
    this.theta = Math.PI / 4; // horizontal angle
    this.phi = Math.PI / 4; // vertical angle
    
    // Limits for phi (to prevent flipping the camera)
    this.minPhi = 0.1;
    this.maxPhi = Math.PI / 2 - 0.1;
    
    // Camera movement
    this.moveSpeed = 0.5;
    this.rotateSpeed = 0.01;
    this.zoomSpeed = 0.1;
    
    // Update the camera position
    this.updatePosition();
  }
  
  resize(width, height) {
    this.threeCamera.aspect = width / height;
    this.threeCamera.updateProjectionMatrix();
  }
  
  update(deltaTime) {
    // This method would handle camera movement based on input
    // It would be called from the game loop
  }
  
  moveTo(x, y) {
    this.target.x = x;
    this.target.z = y;
    this.updatePosition();
  }
  
  move(dx, dy) {
    this.target.x += dx;
    this.target.z += dy;
    this.updatePosition();
  }
  
  rotate(dTheta, dPhi) {
    this.theta += dTheta;
    this.phi = Math.max(this.minPhi, Math.min(this.maxPhi, this.phi + dPhi));
    this.updatePosition();
  }
  
  zoom(amount) {
    this.distance = Math.max(this.minDistance, Math.min(this.maxDistance, this.distance - amount));
    this.updatePosition();
  }
  
  updatePosition() {
    // Convert spherical coordinates to Cartesian
    const x = this.target.x + this.distance * Math.sin(this.phi) * Math.cos(this.theta);
    const y = this.target.y + this.distance * Math.cos(this.phi);
    const z = this.target.z + this.distance * Math.sin(this.phi) * Math.sin(this.theta);
    
    this.threeCamera.position.set(x, y, z);
    this.threeCamera.lookAt(this.target);
  }
  
  screenToWorld(screenX, screenY, canvasWidth, canvasHeight) {
    // Convert screen coordinates to normalized device coordinates (-1 to +1)
    const normalizedX = (screenX / canvasWidth) * 2 - 1;
    const normalizedY = -(screenY / canvasHeight) * 2 + 1;
    
    // Create a ray from the camera position through the screen point
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(normalizedX, normalizedY), this.threeCamera);
    
    // Define a plane at y=0 (ground plane)
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    
    // Calculate intersection with the plane
    const intersection = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, intersection);
    
    // Return world coordinates
    return { x: intersection.x, y: intersection.z };
  }
}


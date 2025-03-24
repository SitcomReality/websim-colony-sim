export class InputManager {
  constructor(domElement) {
    this.domElement = domElement;
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseWorldX = 0;
    this.mouseWorldY = 0;
    this.isMouseDown = false;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.keys = {};
    this.selectedTile = null;
    this.selectedEntity = null;
    this.callbacks = {
      click: [],
      drag: [],
      key: [],
      buildMode: []
    };
    
    this.buildMode = false;
    this.buildingType = null;
    
    this.bindEvents();
  }
  
  bindEvents() {
    // Mouse events
    this.domElement.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.domElement.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.domElement.addEventListener('mouseup', this.onMouseUp.bind(this));
    this.domElement.addEventListener('click', this.onClick.bind(this));
    
    // Add zoom with mouse wheel
    this.domElement.addEventListener('wheel', this.onWheel.bind(this));
    
    // Keyboard events
    window.addEventListener('keydown', this.onKeyDown.bind(this));
    window.addEventListener('keyup', this.onKeyUp.bind(this));
    
    // Prevent context menu
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  
  onMouseDown(event) {
    this.isMouseDown = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
  }
  
  onMouseMove(event) {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;
    
    // Convert screen coordinates to world coordinates
    // This will be implemented by the calling code which has access to camera
    
    if (this.isMouseDown) {
      // Check if we've moved enough to consider this a drag
      const dx = event.clientX - this.dragStartX;
      const dy = event.clientY - this.dragStartY;
      
      if (!this.isDragging && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        this.isDragging = true;
      }
      
      if (this.isDragging) {
        this.callbacks.drag.forEach(callback => callback({
          x: this.mouseX,
          y: this.mouseY,
          dx,
          dy
        }));
      }
    }
  }
  
  onMouseUp(event) {
    this.isMouseDown = false;
    
    if (this.isDragging) {
      this.isDragging = false;
    }
  }
  
  onClick(event) {
    if (this.isDragging) return;
    
    // Convert click to world coordinates (will be implemented by camera/renderer)
    const worldCoords = { x: this.mouseWorldX, y: this.mouseWorldY };
    
    this.callbacks.click.forEach(callback => callback({
      x: event.clientX,
      y: event.clientY,
      worldX: worldCoords.x,
      worldY: worldCoords.y,
      button: event.button
    }));
    
    if (this.buildMode && this.buildingType) {
      this.callbacks.buildMode.forEach(callback => callback({
        x: worldCoords.x,
        y: worldCoords.y,
        buildingType: this.buildingType
      }));
    }
  }
  
  onKeyDown(event) {
    this.keys[event.key] = true;
    
    this.callbacks.key.forEach(callback => callback({
      key: event.key,
      state: 'down',
      shift: event.shiftKey,
      ctrl: event.ctrlKey,
      alt: event.altKey
    }));
  }
  
  onKeyUp(event) {
    this.keys[event.key] = false;
    
    this.callbacks.key.forEach(callback => callback({
      key: event.key,
      state: 'up',
      shift: event.shiftKey,
      ctrl: event.ctrlKey,
      alt: event.altKey
    }));
  }
  
  onWheel(event) {
    event.preventDefault();
    const zoomAmount = event.deltaY * 0.05;
    this.callbacks.key.forEach(callback => callback({
      key: 'wheel',
      wheelDelta: zoomAmount,
      state: 'wheel'
    }));
  }
  
  isKeyPressed(key) {
    return this.keys[key] === true;
  }
  
  setWorldCoordinates(x, y) {
    this.mouseWorldX = x;
    this.mouseWorldY = y;
  }
  
  enterBuildMode(buildingType) {
    this.buildMode = true;
    this.buildingType = buildingType;
  }
  
  exitBuildMode() {
    this.buildMode = false;
    this.buildingType = null;
  }
  
  on(eventType, callback) {
    if (this.callbacks[eventType]) {
      this.callbacks[eventType].push(callback);
    }
    return () => this.off(eventType, callback);
  }
  
  off(eventType, callback) {
    if (this.callbacks[eventType]) {
      this.callbacks[eventType] = this.callbacks[eventType].filter(cb => cb !== callback);
    }
  }
  
  setSelectedTile(tile) {
    this.selectedTile = tile;
  }
  
  setSelectedEntity(entity) {
    this.selectedEntity = entity;
  }
}
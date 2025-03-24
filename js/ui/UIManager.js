export class UIManager {
  constructor(resourceManager, buildingManager, colonistManager, inputManager) {
    this.resourceManager = resourceManager;
    this.buildingManager = buildingManager;
    this.colonistManager = colonistManager;
    this.inputManager = inputManager;
    
    // DOM elements
    this.resourcesList = document.getElementById('resources-list');
    this.buildingsList = document.getElementById('buildings-list');
    this.colonistsList = document.getElementById('colonists-list');
    
    // Set up event handlers
    this.setupEventHandlers();
    
    // Initialize UI
    this.refresh();
  }
  
  setupEventHandlers() {
    // Handle building selection
    this.inputManager.on('click', (event) => {
      if (this.inputManager.buildMode) {
        // Try to build at the clicked location
        this.buildingManager.startConstruction(
          this.inputManager.buildingType,
          { x: event.worldX, y: event.worldY }
        );
        
        // Exit build mode
        this.inputManager.exitBuildMode();
      }
    });
  }
  
  update(deltaTime) {
    // Update UI elements that need continuous updates
  }
  
  refresh() {
    this.updateResourcesList();
    this.updateBuildingsList();
    this.updateColonistsList();
  }
  
  updateResourcesList() {
    if (!this.resourcesList) return;
    
    const resources = this.resourceManager.serialize();
    
    this.resourcesList.innerHTML = '';
    
    for (const [type, amount] of Object.entries(resources)) {
      const resourceItem = document.createElement('div');
      resourceItem.className = 'resource-item';
      resourceItem.innerHTML = `
        <span>${type}</span>
        <span>${Math.floor(amount)}</span>
      `;
      this.resourcesList.appendChild(resourceItem);
    }
  }
  
  updateBuildingsList() {
    if (!this.buildingsList) return;
    
    this.buildingsList.innerHTML = '';
    
    // Add buttons for each building type
    const buildingTypes = [
      { id: 'house', name: 'House' },
      { id: 'farm', name: 'Farm' },
      { id: 'well', name: 'Well' },
      { id: 'lumberMill', name: 'Lumber Mill' },
      { id: 'quarry', name: 'Quarry' }
    ];
    
    for (const building of buildingTypes) {
      const buildingButton = document.createElement('button');
      buildingButton.className = 'building-button';
      buildingButton.textContent = building.name;
      
      // Check if we can afford this building
      const canAfford = this.buildingManager.canAfford(building.id);
      if (!canAfford) {
        buildingButton.classList.add('disabled');
        buildingButton.disabled = true;
      }
      
      buildingButton.addEventListener('click', () => {
        this.inputManager.enterBuildMode(building.id);
      });
      
      this.buildingsList.appendChild(buildingButton);
    }
  }
  
  updateColonistsList() {
    if (!this.colonistsList) return;
    
    this.colonistsList.innerHTML = '';
    
    const colonists = this.colonistManager.getAllColonists();
    
    for (const colonist of Object.values(colonists)) {
      const colonistItem = document.createElement('div');
      colonistItem.className = 'colonist-item';
      
      const status = colonist.isDead ? 'Dead' : 
                    colonist.task ? `Working on ${colonist.task.type}` : 'Idle';
      
      colonistItem.innerHTML = `
        <div>Colonist ${colonist.id.split('-')[1]}</div>
        <div>Status: ${status}</div>
        <div>
          <span>H: ${Math.floor(colonist.hunger)}</span>
          <span>T: ${Math.floor(colonist.thirst)}</span>
          <span>E: ${Math.floor(colonist.energy)}</span>
        </div>
      `;
      
      this.colonistsList.appendChild(colonistItem);
    }
  }
}


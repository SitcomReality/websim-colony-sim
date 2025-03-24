import { World } from './world/World.js';
import { InputManager } from './core/InputManager.js';
import { NetworkManager } from './core/NetworkManager.js';
import { UIManager } from './ui/UIManager.js';
import { GameLoop } from './core/GameLoop.js';
import { ResourceManager } from './managers/ResourceManager.js';
import { ColonistManager } from './managers/ColonistManager.js';
import { BuildingManager } from './managers/BuildingManager.js';
import { TaskManager } from './managers/TaskManager.js';
import config from './config.js';

class Game {
  constructor() {
    this.networkManager = new NetworkManager();
    this.resourceManager = new ResourceManager(config.world.initialResources);
    this.world = new World(config.world.size, config.world.tileSize);
    this.inputManager = new InputManager(this.world.renderer.domElement);
    this.buildingManager = new BuildingManager(this.world, this.resourceManager);
    this.colonistManager = new ColonistManager(this.world);
    this.taskManager = new TaskManager(this.buildingManager, this.colonistManager, this.resourceManager);
    this.uiManager = new UIManager(
      this.resourceManager, 
      this.buildingManager, 
      this.colonistManager, 
      this.inputManager
    );
    this.gameLoop = new GameLoop(this.update.bind(this));
    
    // Camera setup for input handling
    this.world.camera.updatePosition();
    
    this.lastTime = 0;
    this.initialized = false;
  }
  
  async initialize() {
    console.log("Initializing game...");
    
    // Initialize the network connection
    await this.networkManager.initialize();
    
    // Set up network event handlers
    this.setupNetworkHandlers();
    
    // Set up initial game state
    this.initializeGameState();
    
    // Start the game loop
    this.gameLoop.start();
    
    this.initialized = true;
    console.log("Game initialized successfully");
  }
  
  setupNetworkHandlers() {
    // Listen for room state updates
    this.networkManager.subscribeRoomState((roomState) => {
      console.log("Room state update received:", roomState);
      this.handleRoomStateUpdate(roomState);
    });
    
    // Listen for presence updates (other players)
    this.networkManager.subscribePresence((presence) => {
      console.log("Presence update received:", presence);
      this.handlePresenceUpdate(presence);
    });
    
    // Listen for presence update requests
    this.networkManager.subscribePresenceUpdateRequests((request, fromClientId) => {
      console.log("Presence update request received:", request, fromClientId);
      this.handlePresenceUpdateRequest(request, fromClientId);
    });
  }
  
  initializeGameState() {
    console.log("Initializing game state...");
    console.log("Peers:", this.networkManager.peers);
    
    // If we're the first player, initialize the world
    if (!this.networkManager.peers || Object.keys(this.networkManager.peers).length <= 1) {
      console.log("Initializing new world as first player...");
      // Generate a new world and sync it
      this.world.generate();
      
      // Force initial render
      this.world.render();
      
      this.syncWorldState();
      
      // Add initial colonists
      this.colonistManager.spawnColonist({ x: 25, y: 25 });
      this.colonistManager.spawnColonist({ x: 26, y: 26 });
      this.syncColonists();
    } else {
      console.log("Joining existing world...");
    }
    
    // Initialize player-specific state
    this.initializePlayerState();
  }
  
  initializePlayerState() {
    // Set up player-specific data
    const playerData = {
      camera: {
        x: config.world.size / 2,
        y: config.world.size / 2,
        zoom: 10
      },
      selection: null
    };
    
    // Broadcast our initial presence
    this.networkManager.updatePresence(playerData);
  }
  
  syncWorldState() {
    this.networkManager.updateRoomState({
      world: this.world.serialize(),
      resources: this.resourceManager.serialize(),
      buildings: this.buildingManager.serialize(),
      colonists: this.colonistManager.serialize(),
      tasks: this.taskManager.serialize()
    });
  }
  
  syncColonists() {
    this.networkManager.updateRoomState({
      colonists: this.colonistManager.serialize()
    });
  }
  
  handleRoomStateUpdate(roomState) {
    if (!this.initialized) return;
    
    // Update the world if it exists
    if (roomState.world) {
      this.world.deserialize(roomState.world);
    }
    
    // Update managers
    if (roomState.resources) {
      this.resourceManager.deserialize(roomState.resources);
    }
    
    if (roomState.buildings) {
      this.buildingManager.deserialize(roomState.buildings);
    }
    
    if (roomState.colonists) {
      this.colonistManager.deserialize(roomState.colonists);
    }
    
    if (roomState.tasks) {
      this.taskManager.deserialize(roomState.tasks);
    }
    
    // Refresh UI
    this.uiManager.refresh();
  }
  
  handlePresenceUpdate(presence) {
    // Handle other players' camera positions, selections, etc.
    // This could be used for showing where other players are looking
    // or what they have selected
  }
  
  handlePresenceUpdateRequest(request, fromClientId) {
    // Handle requests from other players
    if (request.type === 'build') {
      // Someone is requesting to build something
      this.buildingManager.startConstruction(
        request.buildingType,
        request.position
      );
      this.syncWorldState();
    } else if (request.type === 'assignTask') {
      // Someone is requesting to assign a task
      this.taskManager.createTask(request.taskData);
      this.syncWorldState();
    }
  }
  
  update(timestamp) {
    const deltaTime = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    
    if (!this.initialized) return;
    
    // Update each system
    this.world.update(deltaTime);
    this.colonistManager.update(deltaTime);
    this.taskManager.update(deltaTime);
    this.buildingManager.update(deltaTime);
    this.resourceManager.update(deltaTime);
    
    // Sync changes if we have any
    if (this.taskManager.isDirty || this.buildingManager.isDirty || 
        this.colonistManager.isDirty || this.resourceManager.isDirty) {
      this.syncWorldState();
      
      // Reset dirty flags after sync
      this.taskManager.isDirty = false;
      this.buildingManager.isDirty = false;
      this.colonistManager.isDirty = false;
      this.resourceManager.isDirty = false;
    }
    
    // Update the UI
    this.uiManager.update(deltaTime);
    
    // Render the world
    this.world.render();
  }
}

// Initialize the game when the page loads
window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.initialize();
});
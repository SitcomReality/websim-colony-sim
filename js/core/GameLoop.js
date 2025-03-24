export class GameLoop {
  constructor(updateCallback) {
    this.updateCallback = updateCallback;
    this.lastTimestamp = 0;
    this.running = false;
    this.animationFrameId = null;
  }
  
  start() {
    if (this.running) return;
    
    this.running = true;
    this.lastTimestamp = performance.now();
    this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
  }
  
  stop() {
    if (!this.running) return;
    
    this.running = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
  
  loop(timestamp) {
    if (!this.running) return;
    
    // Call the update callback with the current timestamp
    this.updateCallback(timestamp);
    
    // Request the next frame
    this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
  }
}


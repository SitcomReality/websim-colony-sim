import { Task } from '../entities/Task.js';

export class TaskManager {
  constructor(buildingManager, colonistManager, resourceManager) {
    this.buildingManager = buildingManager;
    this.colonistManager = colonistManager;
    this.resourceManager = resourceManager;
    this.tasks = {};
    this.taskCounter = 0;
    this.isDirty = false;
  }
  
  update(deltaTime) {
    // Update all tasks
    for (const taskId in this.tasks) {
      const task = this.tasks[taskId];
      
      // Check if task is completed
      if (task.isComplete) {
        this.completeTask(taskId);
        continue;
      }
      
      // Check if task is assigned but colonist no longer has it
      if (task.assignedColonistId) {
        const colonist = this.colonistManager.getColonist(task.assignedColonistId);
        
        if (!colonist || colonist.task?.id !== taskId) {
          // Unassign the task
          task.assignedColonistId = null;
          this.isDirty = true;
        }
      }
      
      // Try to assign unassigned high-priority tasks
      if (!task.assignedColonistId) {
        this.tryAssignTask(task);
      }
    }
  }
  
  createTask(taskData) {
    const taskId = `task-${this.taskCounter++}`;
    
    const task = new Task({
      id: taskId,
      type: taskData.type,
      position: taskData.position,
      target: taskData.target,
      priority: taskData.priority || 1,
      data: taskData.data || {}
    });
    
    this.tasks[taskId] = task;
    this.isDirty = true;
    
    // Try to assign it immediately
    this.tryAssignTask(task);
    
    return task;
  }
  
  tryAssignTask(task) {
    // Find an idle colonist
    const colonist = this.colonistManager.findIdleColonist();
    
    if (!colonist) return false;
    
    // Assign the task
    task.assignedColonistId = colonist.id;
    this.colonistManager.assignTask(colonist.id, task);
    
    // If the task has a position, move the colonist there
    if (task.position) {
      this.colonistManager.moveColonistTo(colonist.id, task.position.x, task.position.y);
    }
    
    this.isDirty = true;
    return true;
  }
  
  completeTask(taskId) {
    const task = this.tasks[taskId];
    
    if (!task) return;
    
    // If task has a colonist assigned, clear their task
    if (task.assignedColonistId) {
      this.colonistManager.clearTask(task.assignedColonistId);
    }
    
    // Handle task completion effects
    this.handleTaskCompletion(task);
    
    // Remove the task
    delete this.tasks[taskId];
    this.isDirty = true;
  }
  
  handleTaskCompletion(task) {
    switch (task.type) {
      case 'build':
        // Building is handled by building manager
        break;
      case 'gather':
        // Add resources
        if (task.data.resourceType && task.data.amount) {
          this.resourceManager.addResource(task.data.resourceType, task.data.amount);
        }
        break;
      case 'eat':
        // Update colonist hunger
        if (task.assignedColonistId) {
          const colonist = this.colonistManager.getColonist(task.assignedColonistId);
          if (colonist) {
            colonist.hunger = Math.min(100, colonist.hunger + (task.data.amount || 50));
          }
        }
        break;
      case 'drink':
        // Update colonist thirst
        if (task.assignedColonistId) {
          const colonist = this.colonistManager.getColonist(task.assignedColonistId);
          if (colonist) {
            colonist.thirst = Math.min(100, colonist.thirst + (task.data.amount || 50));
          }
        }
        break;
      case 'rest':
        // Update colonist energy
        if (task.assignedColonistId) {
          const colonist = this.colonistManager.getColonist(task.assignedColonistId);
          if (colonist) {
            colonist.energy = Math.min(100, colonist.energy + (task.data.amount || 50));
          }
        }
        break;
    }
  }
  
  cancelTask(taskId) {
    const task = this.tasks[taskId];
    
    if (!task) return;
    
    // If task has a colonist assigned, clear their task
    if (task.assignedColonistId) {
      this.colonistManager.clearTask(task.assignedColonistId);
    }
    
    // Remove the task
    delete this.tasks[taskId];
    this.isDirty = true;
  }
  
  getTask(taskId) {
    return this.tasks[taskId] || null;
  }
  
  getAllTasks() {
    return { ...this.tasks };
  }
  
  serialize() {
    return {
      tasks: Object.values(this.tasks).map(t => t.serialize()),
      taskCounter: this.taskCounter
    };
  }
  
  deserialize(data) {
    this.tasks = {};
    
    if (data.tasks) {
      for (const taskData of data.tasks) {
        const task = new Task({});
        task.deserialize(taskData);
        this.tasks[task.id] = task;
      }
    }
    
    if (data.taskCounter) {
      this.taskCounter = data.taskCounter;
    }
  }
}


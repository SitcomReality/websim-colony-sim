export class Task {
  constructor({
    id,
    type,
    position,
    target,
    priority,
    data
  }) {
    this.id = id;
    this.type = type;  // build, gather, eat, drink, rest, etc.
    this.position = position;  // Where the task should be performed
    this.target = target;  // What entity the task targets (optional)
    this.priority = priority || 1;
    this.data = data || {};  // Additional task-specific data
    
    this.assignedColonistId = null;
    this.progress = 0;
    this.isComplete = false;
  }
  
  serialize() {
    return {
      id: this.id,
      type: this.type,
      position: this.position,
      target: this.target,
      priority: this.priority,
      data: this.data,
      assignedColonistId: this.assignedColonistId,
      progress: this.progress,
      isComplete: this.isComplete
    };
  }
  
  deserialize(data) {
    this.id = data.id;
    this.type = data.type;
    this.position = data.position;
    this.target = data.target;
    this.priority = data.priority;
    this.data = data.data;
    this.assignedColonistId = data.assignedColonistId;
    this.progress = data.progress;
    this.isComplete = data.isComplete;
  }
}


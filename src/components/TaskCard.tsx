import React from "react";
import type { Task } from "../types";
import { Draggable } from "@hello-pangea/dnd";
import { Trash2 } from "lucide-react";
import { useDeleteTask } from "../api/tasks";

interface Props {
  task: Task;
  index: number;
}

const TaskCard: React.FC<Props> = ({ task, index }) => {
  const deleteTask = useDeleteTask();

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteTask.mutate(task.id);
    }
  };
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="premium-card p-3 mb-3"
        >
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h6 className="fw-bold mb-0 text-dark">{task.title}</h6>
            <button
              className="btn btn-link p-0 text-muted opacity-50 hover-danger"
              onClick={handleDelete}
              disabled={deleteTask.isPending}
            >
              <Trash2 size={16} />
            </button>
          </div>
          <p className="text-muted small mb-3">{task.description}</p>
          <div className="mt-2 text-start">
            <span className={`task-badge priority-${task.priority}`}>
              {task.priority}
            </span>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;

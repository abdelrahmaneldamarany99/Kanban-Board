import React from "react";
import { Droppable } from "@hello-pangea/dnd";
import type { Task, TaskColumn as TaskColumnType } from "../types";
import TaskCard from "./TaskCard";
import { Plus } from "lucide-react";

interface Props {
  id: string;
  title: string;
  tasks: Task[];
  count: number;
  onAddTask: (columnId: TaskColumnType) => void;
}

const TaskColumn: React.FC<Props> = ({
  id,
  title,
  tasks,
  count,
  onAddTask,
}) => {
  return (
    <div className="col-lg-3 col-md-6 mb-4">
      <div className="kanban-column">
        <div className="column-header pb-0 mb-4">
          <h6 className="fw-bold mb-0 d-flex align-items-center gap-2 text-uppercase letter-spacing-wide">
            <span className={`column-dot dot-${id}`}>•</span>
            {title}
            <span className="ms-1 text-muted opacity-50 fw-normal">
              {count}
            </span>
          </h6>
          <button
            className="btn btn-light btn-sm rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: "28px", height: "28px" }}
            onClick={() => onAddTask(id as any)}
          >
            <Plus size={16} />
          </button>
        </div>

        <Droppable droppableId={id}>
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="column-tasks-container"
            >
              {tasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))}
              {provided.placeholder}

              <button
                className="btn btn-outline-secondary w-100 border-dashed py-2 small mt-2 d-flex align-items-center justify-content-center gap-2"
                style={{ borderStyle: "dashed", borderRadius: "12px" }}
                onClick={() => onAddTask(id as any)}
              >
                <Plus size={14} /> Add task
              </button>
            </div>
          )}
        </Droppable>
      </div>
    </div>
  );
};

export default TaskColumn;

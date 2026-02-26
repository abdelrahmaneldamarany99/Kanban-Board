import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import type { TaskPriority, TaskColumn, Task } from "../types";
import { useAddTask, useTasks } from "../api/tasks";

interface Props {
  show: boolean;
  onHide: () => void;
  defaultColumn: TaskColumn;
}

const AddTaskModal: React.FC<Props> = ({ show, onHide, defaultColumn }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");

  const { data: tasks = [] } = useTasks();
  const addTaskMutation = useAddTask();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Calculate order based on priority
    // High priority -> 0 (top)
    // Medium/Low -> maxOrder + 1000 (bottom)
    const columnTasks = tasks.filter((t) => t.column === defaultColumn);
    let order = 0;

    if (priority !== "high" && columnTasks.length > 0) {
      const maxOrder = Math.max(...columnTasks.map((t) => t.order ?? 0));
      order = maxOrder + 1000;
    } else if (priority === "high" && columnTasks.length > 0) {
      const minOrder = Math.min(...columnTasks.map((t) => t.order ?? 0));
      order = minOrder - 1000;
    }

    addTaskMutation.mutate(
      {
        title,
        description,
        priority,
        column: defaultColumn,
        order,
      },
      {
        onSuccess: () => {
          setTitle("");
          setDescription("");
          setPriority("medium");
          onHide();
        },
      }
    );
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="fw-bold">Add New Task</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="pt-3">
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold text-muted text-uppercase">
              Title
            </Form.Label>
            <Form.Control
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="border-0 bg-light py-2 rounded-3"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold text-muted text-uppercase">
              Description
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Add more details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border-0 bg-light py-2 rounded-3"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold text-muted text-uppercase">
              Priority
            </Form.Label>
            <Form.Select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="border-0 bg-light py-2 rounded-3"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Form.Select>
          </Form.Group>
          <div className="small text-muted mb-2">
            Column:{" "}
            <span className="text-primary fw-semibold">{defaultColumn}</span>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button
            variant="light"
            onClick={onHide}
            className="rounded-pill px-4"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            className="rounded-pill px-4 shadow-sm"
            disabled={addTaskMutation.isPending}
          >
            {addTaskMutation.isPending ? "Adding..." : "Add Task"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AddTaskModal;

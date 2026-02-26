import React, { useState, useMemo } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import type { DropResult } from "@hello-pangea/dnd";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "./store";
import { setSearchQuery } from "./store/boardSlice";
import { useTasks, useUpdateTask } from "./api/tasks";
import TaskColumn from "./components/TaskColumn";
import AddTaskModal from "./components/AddTaskModal";
import { Search } from "lucide-react";
import type { TaskColumn as IColumn } from "./types";
import logo from "./assets/logo.png";

const App: React.FC = () => {
  const dispatch = useDispatch();
  const { searchQuery } = useSelector((state: RootState) => state.board);
  const { data: tasks = [], isLoading } = useTasks();
  const updateTask = useUpdateTask();

  const [showAddModal, setShowAddModal] = useState(false);
  const [activeColumn, setActiveColumn] = useState<IColumn>("backlog");

  const handleOpenAddModal = (columnId: IColumn) => {
    setActiveColumn(columnId);
    setShowAddModal(true);
  };

  const columns: { id: IColumn; title: string }[] = [
    { id: "backlog", title: "To Do" },
    { id: "in_progress", title: "In Progress" },
    { id: "review", title: "In Review" },
    { id: "done", title: "Done" },
  ];

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const matchesSearch =
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [tasks, searchQuery]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const task = tasks.find((t) => t.id === draggableId);
    if (!task) return;

    // Get all tasks in the destination column, sorted
    const destTasks = filteredTasks.filter(
      (t) => t.column === destination.droppableId
    );

    let newOrder: number;

    if (destTasks.length === 0) {
      newOrder = 1000;
    } else if (destination.index === 0) {
      // Dropped at the top
      newOrder = destTasks[0].order - 1000;
    } else if (destination.index >= destTasks.length) {
      // Dropped at the bottom
      newOrder = destTasks[destTasks.length - 1].order + 1000;
    } else {
      // Dropped between two tasks
      const prevTask = destTasks[destination.index - 1];
      const nextTask = destTasks[destination.index];
      newOrder = (prevTask.order + nextTask.order) / 2;
    }

    updateTask.mutate({
      ...task,
      column: destination.droppableId as IColumn,
      order: newOrder,
    });
  };

  if (isLoading)
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
        <div
          className="spinner-border text-primary mb-3"
          role="status"
          style={{ width: "3rem", height: "3rem" }}
        >
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );

  return (
    <div className="min-vh-100 bg-light">
      <main className="container p-4">
        <header className="d-flex justify-content-between align-items-center mb-5 px-2 px-lg-0">
          <div className="d-flex align-items-center gap-3">
            <img
              src={logo}
              style={{ width: "100px", height: "100px" }}
              alt="logo"
            />
            <h4 className="fw-bold mt-0 text-dark text-bold">Kanban Board</h4>
            <br />
            <span className="text-muted small border-start ps-3">
              {tasks.length} tasks
            </span>
          </div>
          <div className="position-relative">
            <Search
              className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
              size={18}
            />
            <input
              type="text"
              className="form-control ps-5 border-0 shadow-sm rounded-pill"
              placeholder="Search tasks..."
              style={{ width: "320px" }}
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            />
          </div>
        </header>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="row g-4">
            {columns.map((col) => (
              <TaskColumn
                key={col.id}
                id={col.id}
                title={col.title}
                tasks={filteredTasks.filter((t) => t.column === col.id)}
                count={filteredTasks.filter((t) => t.column === col.id).length}
                onAddTask={handleOpenAddModal}
              />
            ))}
          </div>
        </DragDropContext>
      </main>

      <AddTaskModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        defaultColumn={activeColumn}
      />
    </div>
  );
};

export default App;

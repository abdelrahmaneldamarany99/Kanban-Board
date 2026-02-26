export type TaskPriority = "low" | "medium" | "high";
export type TaskColumn = "backlog" | "in_progress" | "review" | "done";

export interface Task {
  id: string;
  title: string;
  description: string;
  column: TaskColumn;
  priority: TaskPriority;
  order: number;
}

export interface BoardState {
  searchQuery: string;
  filterPriority: TaskPriority | "all";
}

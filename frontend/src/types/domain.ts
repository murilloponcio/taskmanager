export type User = {
  id: string;
  name: string;
  email: string;
};

export type ProjectRole = "OWNER" | "MEMBER";
export type ColumnKey = "TODO" | "DOING" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type ProjectSummary = {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  owner: User;
  createdAt: string;
  updatedAt: string;
  _count: {
    tasks: number;
    members: number;
  };
};

export type ProjectMember = {
  id: string;
  userId: string;
  projectId: string;
  role: ProjectRole;
  createdAt: string;
  user: User;
};

export type Comment = {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: User;
};

export type Task = {
  id: string;
  projectId: string;
  columnId: string;
  creatorId: string;
  assigneeId: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  position: number;
  createdAt: string;
  updatedAt: string;
  creator: User;
  assignee: User | null;
  comments: Comment[];
};

export type BoardColumn = {
  id: string;
  projectId: string;
  key: ColumnKey;
  title: string;
  order: number;
  tasks: Task[];
};

export type ProjectBoard = {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: User;
  members: ProjectMember[];
  columns: BoardColumn[];
};

export type AuthResponse = {
  token: string;
  user: User;
};

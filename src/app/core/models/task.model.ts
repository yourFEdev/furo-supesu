export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskAssignee {
  id: string;
  name: string;
  avatar: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;

  createdBy: string;
  assigneeId: string | null;
  assignee: TaskAssignee | null;

  position: number;
  dueDate: string | null;
  completedAt: string | null;
  commentsCount: number;

  createdAt: string;
  updatedAt: string;
}

// Dipakai saat membuat task baru
export interface TaskRequest {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId?: string | null;
  dueDate: string | null;
  position?: number;
}

// Dipakai saat update: parsial, dan projectId tidak boleh dikirim
export type UpdateTaskRequest = Partial<Omit<TaskRequest, 'projectId'>>;

export interface TaskPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface TaskListResponse {
  success: boolean;
  data: Task[];
  meta: {
    pagination: TaskPagination;
  };
}

export interface TaskDetailResponse {
  success: boolean;
  data: Task;
}

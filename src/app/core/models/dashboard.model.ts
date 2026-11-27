export interface DashboardProject {
  id: string;
  name: string;
  description: string;
  status: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  recentProjects: DashboardProject[];
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

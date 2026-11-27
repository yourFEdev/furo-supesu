export type ProjectStatus = 'active';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProjectListResponse {
  success: boolean;
  data: Project[];
  meta: {
    pagination: ProjectPagination;
  };
}

export interface ProjectDetailResponse {
  success: boolean;
  data: Project;
}

export interface ProjectRequest {
  name: string;
  description: string;
  status: ProjectStatus;
}


export type UpdateProjectRequest = Partial<ProjectRequest>;

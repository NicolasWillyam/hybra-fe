import { Project } from "../entities/project.entity";

export interface CreateProjectInput {
  key: string;
  name: string;
  description?: string;
}

export interface ProjectRepository {
  getProjects(): Promise<Project[]>;
  getProjectById(id: string): Promise<Project>;
  createProject(input: CreateProjectInput): Promise<Project>;
}

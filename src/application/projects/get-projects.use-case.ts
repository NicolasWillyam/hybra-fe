import { ProjectRepository } from "@/domain/repositories/project.repository";

export class GetProjectsUseCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  execute() {
    return this.projectRepository.getProjects();
  }
}

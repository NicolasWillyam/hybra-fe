import { Project } from "@/domain/entities/project.entity";
import {
  CreateProjectInput,
  ProjectRepository,
} from "@/domain/repositories/project.repository";
import { HttpClient } from "../http/http-client";
import { ProjectMapper } from "../mappers/project.mapper";

const STORAGE_KEY = "hpro_mvp_projects";

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "proj-hpro-mvp",
    key: "HPRO",
    name: "H-Pro Core MVP",
    description: "Quản lý công việc, phân công và theo dõi tiến độ nhóm",
    ownerId: "system",
    memberIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export class HttpProjectRepository implements ProjectRepository {
  constructor(
    private readonly http: HttpClient,
    private readonly useLocalFallback: boolean = true,
  ) {}

  private readLocal(): Project[] {
    if (typeof window === "undefined") return DEFAULT_PROJECTS;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_PROJECTS),
      );
      return DEFAULT_PROJECTS;
    }
    return JSON.parse(raw) as Project[];
  }

  private writeLocal(projects: Project[]) {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
  }

  async getProjects(): Promise<Project[]> {
    try {
      const list = await this.http.get<Record<string, unknown>[]>("/projects");
      return list.map(ProjectMapper.toDomain);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      return this.readLocal();
    }
  }

  async getProjectById(id: string): Promise<Project> {
    try {
      const dto = await this.http.get<Record<string, unknown>>(
        `/projects/${id}`,
      );
      return ProjectMapper.toDomain(dto);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const found = this.readLocal().find((p) => p.id === id);
      if (!found) throw err;
      return found;
    }
  }

  async createProject(input: CreateProjectInput): Promise<Project> {
    try {
      const dto = await this.http.post<Record<string, unknown>>(
        "/projects",
        input,
      );
      return ProjectMapper.toDomain(dto);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const list = this.readLocal();
      const created: Project = {
        id: `proj-${Date.now()}`,
        key: input.key.toUpperCase(),
        name: input.name,
        description: input.description,
        ownerId: "current-user",
        memberIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.writeLocal([created, ...list]);
      return created;
    }
  }
}

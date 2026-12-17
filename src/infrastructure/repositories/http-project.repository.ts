import { Project } from "@/domain/entities/project.entity";
import {
  CreateProjectInput,
  ProjectRepository,
} from "@/domain/repositories/project.repository";
import { HttpClient } from "../http/http-client";
import { ProjectMapper } from "../mappers/project.mapper";

const STORAGE_KEY = "hpro_mvp_projects";

export interface GetProjectsOptions {
  offset?: number;
  limit?: number;
}

type RawRecord = Record<string, unknown>;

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
  } as unknown as Project,
];

function unwrapPayload(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "data" in raw) {
    const data = (raw as { data?: unknown }).data;
    if (data !== undefined && data !== null) {
      return data;
    }
  }
  return raw;
}

function extractItems(raw: unknown): RawRecord[] {
  const payload = unwrapPayload(raw);

  if (Array.isArray(payload)) {
    return payload as RawRecord[];
  }

  if (payload && typeof payload === "object") {
    const record = payload as { items?: unknown; projects?: unknown };
    if (Array.isArray(record.items)) {
      return record.items as RawRecord[];
    }
    if (Array.isArray(record.projects)) {
      return record.projects as RawRecord[];
    }
  }

  return [];
}

function mapToDomain(raw: RawRecord): Project {
  const mapper = ProjectMapper as unknown as {
    toDomain?: (item: RawRecord) => Project;
    prototype?: { toDomain?: (item: RawRecord) => Project };
  };

  if (typeof mapper.toDomain === "function") {
    return mapper.toDomain(raw);
  }
  if (typeof mapper.prototype?.toDomain === "function") {
    return mapper.prototype.toDomain(raw);
  }

  return raw as unknown as Project;
}

export class HttpProjectRepository implements ProjectRepository {
  constructor(
    private readonly http: HttpClient,
    private readonly useLocalFallback: boolean = true,
  ) {}

  private readLocal(): Project[] {
    if (typeof window === "undefined") return DEFAULT_PROJECTS;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(DEFAULT_PROJECTS),
        );
        return DEFAULT_PROJECTS;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Project[]) : DEFAULT_PROJECTS;
    } catch {
      return DEFAULT_PROJECTS;
    }
  }

  private writeLocal(projects: Project[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Bỏ qua nếu localStorage đầy hoặc bị chặn
    }
  }

  async getProjects(options: GetProjectsOptions = {}): Promise<Project[]> {
    const offset = options.offset ?? 0;
    const limit = options.limit ?? 20;

    try {
      const query = new URLSearchParams({
        offset: String(offset),
        limit: String(limit),
      }).toString();

      const response = await this.http.get<unknown>(`/projects?${query}`);
      const items = extractItems(response);
      return items.map(mapToDomain);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      return this.readLocal();
    }
  }

  async getProjectById(id: string): Promise<Project> {
    try {
      const response = await this.http.get<unknown>(`/projects/${id}`);
      const payload = unwrapPayload(response) as RawRecord;
      return mapToDomain(payload);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const found = this.readLocal().find((p) => p.id === id);
      if (!found) throw err;
      return found;
    }
  }

  async createProject(input: CreateProjectInput): Promise<Project> {
    try {
      const response = await this.http.post<unknown>("/projects", input);
      const payload = unwrapPayload(response) as RawRecord;
      return mapToDomain(payload);
    } catch (err) {
      if (!this.useLocalFallback) throw err;
      const list = this.readLocal();
      const now = new Date().toISOString();
      const created = {
        id: `proj-${Date.now()}`,
        key: input.key.toUpperCase(),
        name: input.name,
        description: input.description ?? null,
        ownerId: "current-user",
        leadId: "current-user",
        memberIds: [],
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      } as unknown as Project;

      this.writeLocal([created, ...list]);
      return created;
    }
  }
}

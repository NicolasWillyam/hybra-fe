import { Project } from "@/domain/entities/project.entity";

export class ProjectMapper {
  static toDomain(dto: Record<string, unknown>): Project {
    return {
      id: String(dto.id),
      key: String(dto.key ?? "HPRO"),
      name: String(dto.name ?? ""),
      description: dto.description ? String(dto.description) : undefined,
      ownerId: String(dto.ownerId ?? ""),
      memberIds: Array.isArray(dto.memberIds) ? dto.memberIds.map(String) : [],
      createdAt: String(dto.createdAt ?? new Date().toISOString()),
      updatedAt: String(dto.updatedAt ?? new Date().toISOString()),
    };
  }
}

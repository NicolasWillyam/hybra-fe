import { User } from "@/domain/entities/user.entity";

export interface UserDto {
  id: string;
  email: string;
  fullName?: string;
  name?: string;
  profile?: {
    fullName?: string;
    avatarUrl?: string;
  };
  avatarUrl?: string;
  isActive?: boolean;
  isEmailVerified?: boolean;
  roles?: Array<string | { name: string }>;
  permissions?: Array<string | { code: string; name?: string }>;
}

export class UserMapper {
  static toDomain(dto: UserDto): User {
    return {
      id: dto.id,
      email: dto.email,
      fullName: dto.fullName || dto.profile?.fullName || dto.name || dto.email.split("@")[0],
      avatarUrl: dto.avatarUrl || dto.profile?.avatarUrl,
      isActive: dto.isActive ?? true,
      isEmailVerified: dto.isEmailVerified ?? false,
      roles: (dto.roles ?? []).map((r) => (typeof r === "string" ? r : r.name)),
      permissions: (dto.permissions ?? []).map((p) => (typeof p === "string" ? p : p.code)),
    };
  }
}

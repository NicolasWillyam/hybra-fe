import { User } from "@/domain/entities/user.entity";
import { UpdateProfileInput, UserRepository } from "@/domain/repositories/user.repository";
import { PaginatedResult, PaginationParams } from "@/shared/types/pagination.types";
import { HttpClient } from "../http/http-client";
import { UserDto, UserMapper } from "../mappers/user.mapper";

export class HttpUserRepository implements UserRepository {
  constructor(private readonly http: HttpClient) {}

  async getMe(): Promise<User> {
    const dto = await this.http.get<UserDto>("/users/me");
    return UserMapper.toDomain(dto);
  }

  async getUsers(params?: PaginationParams): Promise<PaginatedResult<User>> {
    const res = await this.http.get<UserDto[] | { items: UserDto[]; total: number; page: number; limit: number }>(
      "/users",
      { params: { ...params } }
    );

    if (Array.isArray(res)) {
      return {
        items: res.map(UserMapper.toDomain),
        total: res.length,
        page: params?.page ?? 1,
        limit: params?.limit ?? res.length,
      };
    }

    return {
      items: (res.items ?? []).map(UserMapper.toDomain),
      total: res.total ?? 0,
      page: res.page ?? 1,
      limit: res.limit ?? 20,
    };
  }

  async getUserById(id: string): Promise<User> {
    const dto = await this.http.get<UserDto>(`/users/${id}`);
    return UserMapper.toDomain(dto);
  }

  async updateUser(id: string, input: Partial<User>): Promise<User> {
    const dto = await this.http.patch<UserDto>(`/users/${id}`, input);
    return UserMapper.toDomain(dto);
  }

  async updateProfile(id: string, input: UpdateProfileInput): Promise<User> {
    const dto = await this.http.patch<UserDto>(`/users/${id}/profile`, input);
    return UserMapper.toDomain(dto);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await this.http.patch("/users/me/password", { currentPassword, newPassword });
  }

  async deleteUser(id: string): Promise<void> {
    await this.http.delete(`/users/${id}`);
  }
}

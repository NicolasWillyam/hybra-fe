import { PaginatedResult, PaginationParams } from "@/shared/types/pagination.types";
import { User } from "../entities/user.entity";

export interface UpdateProfileInput {
  fullName?: string;
  avatarUrl?: string;
}

export interface UserRepository {
  getMe(): Promise<User>;
  getUsers(params?: PaginationParams): Promise<PaginatedResult<User>>;
  getUserById(id: string): Promise<User>;
  updateUser(id: string, input: Partial<User>): Promise<User>;
  updateProfile(id: string, input: UpdateProfileInput): Promise<User>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  deleteUser(id: string): Promise<void>;
}

// src/infrastructure/repositories/http-user.repository.ts
import { BaseApiRepository } from "./base-api.client";

export class HttpUserRepository extends BaseApiRepository {
  getMe() {
    return this.get("/users/me");
  }

  getUsers() {
    return this.get("/users");
  }

  updateProfile(id: string, data: unknown) {
    return this.patch(`/users/${id}/profile`, data);
  }

  updateMyPassword(data: unknown) {
    return this.patch("/users/me/password", data);
  }
}

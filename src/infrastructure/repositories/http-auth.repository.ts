import { AuthTokens } from "@/domain/entities/auth-session.entity";
import { User } from "@/domain/entities/user.entity";
import { AuthRepository, LoginInput, RegisterInput } from "@/domain/repositories/auth.repository";
import { HttpClient } from "../http/http-client";
import { UserDto, UserMapper } from "../mappers/user.mapper";

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  async login(input: LoginInput): Promise<{ user: User; tokens: AuthTokens }> {
    const res = await this.http.post<{
      accessToken: string;
      refreshToken?: string;
      user?: UserDto;
    }>("/auth/login", input, { skipAuthRefresh: true });

    this.http.setAccessToken(res.accessToken);
    const user = res.user ? UserMapper.toDomain(res.user) : await this.getMe();

    return {
      user,
      tokens: {
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      },
    };
  }

  async register(input: RegisterInput): Promise<void> {
    await this.http.post("/auth/register", input, { skipAuthRefresh: true });
  }

  async refresh(refreshToken?: string): Promise<AuthTokens> {
    const res = await this.http.post<{ accessToken: string; refreshToken?: string }>(
      "/auth/refresh",
      refreshToken ? { refreshToken } : {},
      { skipAuthRefresh: true }
    );
    this.http.setAccessToken(res.accessToken);
    return res;
  }

  async logout(): Promise<void> {
    try {
      await this.http.post("/auth/logout");
    } finally {
      this.http.setAccessToken(null);
    }
  }

  async getMe(): Promise<User> {
    const dto = await this.http.get<UserDto>("/auth/me");
    return UserMapper.toDomain(dto);
  }

  async forgotPassword(email: string): Promise<void> {
    await this.http.post("/auth/forgot-password", { email }, { skipAuthRefresh: true });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.http.post("/auth/reset-password", { token, newPassword }, { skipAuthRefresh: true });
  }

  async verifyEmail(token: string): Promise<void> {
    await this.http.post("/auth/verify-email", { token }, { skipAuthRefresh: true });
  }

  async resendVerification(email: string): Promise<void> {
    await this.http.post("/auth/resend-verification", { email }, { skipAuthRefresh: true });
  }
}

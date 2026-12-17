import { AuthTokens } from "@/domain/entities/auth-session.entity";
import { User } from "@/domain/entities/user.entity";
import {
  AuthRepository,
  LoginInput,
  RegisterCompleteInput,
  RegisterCompleteResult,
  RegisterInput,
} from "@/domain/repositories/auth.repository";
import { HttpClient } from "../http/http-client";
import { UserDto, UserMapper } from "../mappers/user.mapper";
import { tokenStorage } from "@/infrastructure/auth/token-storage";

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  async login(input: LoginInput): Promise<{ user: User; tokens: AuthTokens }> {
    const res = await this.http.post<{
      accessToken: string;
      refreshToken?: string;
      tokenType?: string;
      expiresIn?: number;
      user?: UserDto;
    }>("/auth/login", input, { skipAuthRefresh: true });

    console.log("login res:", res);

    this.http.setAccessToken(res.accessToken);
    tokenStorage.save(res);

    const user = res.user ? UserMapper.toDomain(res.user) : await this.getMe();
    console.log("login user:", user);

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
    const res = await this.http.post<{
      accessToken: string;
      refreshToken?: string;
    }>("/auth/refresh", refreshToken ? { refreshToken } : {}, {
      skipAuthRefresh: true,
    });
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
    await this.http.post(
      "/auth/forgot-password",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.http.post(
      "/auth/reset-password",
      { token, newPassword },
      { skipAuthRefresh: true },
    );
  }

  async verifyEmail(token: string): Promise<void> {
    await this.http.post(
      "/auth/verify-email",
      { token },
      { skipAuthRefresh: true },
    );
  }

  async resendVerification(email: string): Promise<void> {
    await this.http.post(
      "/auth/resend-verification",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async requestRegisterOtp(email: string): Promise<void> {
    await this.http.post(
      "/auth/register/request-otp",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async verifyRegisterOtp(email: string, otp: string): Promise<string> {
    const data = await this.http.post<{
      registrationTicket?: string;
      data?: { registrationTicket?: string };
    }>("/auth/register/verify-otp", { email, otp }, { skipAuthRefresh: true });

    const ticket =
      data.registrationTicket ?? data.data?.registrationTicket ?? "";
    if (!ticket) {
      throw new Error("Missing registrationTicket");
    }
    return ticket;
  }

  async resendRegisterOtp(email: string): Promise<void> {
    await this.http.post(
      "/auth/register/resend-otp",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async completeRegistration(
    input: RegisterCompleteInput,
  ): Promise<RegisterCompleteResult> {
    const data = await this.http.post<{
      accessToken?: string;
      token?: string;
      data?: { accessToken?: string; token?: string };
    }>("/auth/register/complete", input, { skipAuthRefresh: true });

    const accessToken =
      data.accessToken ??
      data.token ??
      data.data?.accessToken ??
      data.data?.token;

    if (accessToken) {
      this.http.setAccessToken(accessToken);
    }

    return { accessToken };
  }
}

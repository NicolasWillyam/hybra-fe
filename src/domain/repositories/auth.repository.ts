import { AuthTokens } from "../entities/auth-session.entity";
import { User } from "../entities/user.entity";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthRepository {
  login(input: LoginInput): Promise<{ user: User; tokens: AuthTokens }>;
  register(input: RegisterInput): Promise<void>;
  refresh(refreshToken?: string): Promise<AuthTokens>;
  logout(): Promise<void>;
  getMe(): Promise<User>;
  forgotPassword(email: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;
  verifyEmail(token: string): Promise<void>;
  resendVerification(email: string): Promise<void>;
}

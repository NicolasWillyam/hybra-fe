import type {
  AuthRepository,
  RegisterCompleteInput,
  RegisterCompleteResult,
} from "@/domain/repositories/auth.repository";

export class CompleteRegistrationUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(input: RegisterCompleteInput): Promise<RegisterCompleteResult> {
    return this.authRepository.completeRegistration({
      registrationTicket: input.registrationTicket,
      username: input.username.trim(),
      password: input.password,
    });
  }
}
